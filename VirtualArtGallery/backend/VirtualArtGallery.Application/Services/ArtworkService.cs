using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using VirtualArtGallery.Application.Common;
using VirtualArtGallery.Application.DTOs.Analytics;
using VirtualArtGallery.Application.DTOs.Artworks;
using VirtualArtGallery.Core.Constants;
using VirtualArtGallery.Core.Entities;
using VirtualArtGallery.Core.Enums;
using VirtualArtGallery.Core.Interfaces;
using VirtualArtGallery.Infrastructure.Data;

namespace VirtualArtGallery.Application.Services;

/// <summary>
/// Handles all artwork CRUD operations for the logged-in artist.
/// Image upload/deletion is delegated to ICloudStorageService.
/// 3D placement data is saved/retrieved as part of each artwork record.
/// </summary>
public class ArtworkService
{
    private readonly ApplicationDbContext _db;
    private readonly ICloudStorageService _storage;

    public ArtworkService(ApplicationDbContext db, ICloudStorageService storage)
    {
        _db = db;
        _storage = storage;
    }

    // ── Read ───────────────────────────────────────────────────────────────────

    /// <summary>Returns all artworks owned by an artist (published + drafts).</summary>
    public async Task<Result<List<ArtworkDto>>> GetMyArtworksAsync(string artistId)
    {
        var artworks = await _db.Artworks
            .Where(a => a.ArtistId == artistId)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        return Result<List<ArtworkDto>>.Success(artworks.Select(MapToDto).ToList());
    }

    /// <summary>Returns all PUBLISHED artworks for a specific artist (public gallery view).</summary>
    public async Task<Result<List<ArtworkDto>>> GetPublishedArtworksForArtistAsync(string artistId)
    {
        var artworks = await _db.Artworks
            .Include(a => a.Artist)
            .Where(a => a.ArtistId == artistId && a.IsPublished)
            .OrderBy(a => a.CreatedAt)
            .ToListAsync();

        return Result<List<ArtworkDto>>.Success(artworks.Select(MapToDto).ToList());
    }

    /// <summary>Returns a single artwork by ID — accessible by owner or if published.</summary>
    public async Task<Result<ArtworkDto>> GetByIdAsync(Guid id, string? requestingUserId)
    {
        var artwork = await _db.Artworks
            .Include(a => a.Artist)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (artwork == null)
            return Result<ArtworkDto>.NotFound("Artwork not found.");

        // Only owner can see unpublished artworks
        if (!artwork.IsPublished && artwork.ArtistId != requestingUserId)
            return Result<ArtworkDto>.Forbidden("This artwork is not published.");

        return Result<ArtworkDto>.Success(MapToDto(artwork));
    }

    // ── Create ─────────────────────────────────────────────────────────────────

    /// <summary>
    /// Creates a new artwork record. The image file is uploaded first, then
    /// the resulting URL is stored with the metadata.
    /// </summary>
    public async Task<Result<ArtworkDto>> CreateAsync(
        string artistId,
        CreateArtworkRequestDto dto,
        IFormFile imageFile)
    {
        // Validate file
        var fileValidation = ValidateImageFile(imageFile);
        if (!fileValidation.IsSuccess)
            return Result<ArtworkDto>.Failure(fileValidation.Error!);

        // Upload image to Blob Storage
        string imageUrl;
        try
        {
            await using var stream = imageFile.OpenReadStream();
            imageUrl = await _storage.UploadFileAsync(
                stream,
                imageFile.FileName,
                imageFile.ContentType,
                AppConstants.BlobContainers.ArtworkImages);
        }
        catch (Exception ex)
        {
            return Result<ArtworkDto>.Failure($"Image upload failed: {ex.Message}");
        }

        var artwork = new Artwork
        {
            Title = dto.Title,
            Description = dto.Description,
            ImageUrl = imageUrl,
            ArtistId = artistId,
            Dimensions = dto.Dimensions,
            Materials = dto.Materials,
            Year = dto.Year,
            Price = dto.Price,
            ArtworkType = dto.ArtworkType,
            AudioUrl = dto.AudioUrl,  // ✅ أضف هذا
            PositionX = dto.PositionX,
            PositionY = dto.PositionY,
            PositionZ = dto.PositionZ,
            RotationX = dto.RotationX,
            RotationY = dto.RotationY,
            RotationZ = dto.RotationZ,
            ScaleX = dto.ScaleX,
            ScaleY = dto.ScaleY,
            ScaleZ = dto.ScaleZ,
            IsPublished = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _db.Artworks.Add(artwork);
        await _db.SaveChangesAsync();

        // Reload to include navigation (Artist name)
        await _db.Entry(artwork).Reference(a => a.Artist).LoadAsync();

        return Result<ArtworkDto>.Success(MapToDto(artwork));
    }

    /// <summary>
    /// Partial update (PATCH). Only updates fields that are provided (non-null).
    /// </summary>
    public async Task<Result<ArtworkDto>> UpdateAsync(
        Guid id,
        string artistId,
        UpdateArtworkRequestDto dto)
    {
        var artwork = await _db.Artworks
            .Include(a => a.Artist)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (artwork == null)
            return Result<ArtworkDto>.NotFound("Artwork not found.");

        if (artwork.ArtistId != artistId)
            return Result<ArtworkDto>.Forbidden("You do not own this artwork.");

        var originalRowVersion = artwork.RowVersion;

        // Apply only the fields that were provided
        if (dto.Title != null) artwork.Title = dto.Title;
        if (dto.Description != null) artwork.Description = dto.Description;
        if (dto.Dimensions != null) artwork.Dimensions = dto.Dimensions;
        if (dto.Materials != null) artwork.Materials = dto.Materials;
        if (dto.Year.HasValue) artwork.Year = dto.Year;
        if (dto.Price.HasValue) artwork.Price = dto.Price;
        if (dto.ArtworkType.HasValue) artwork.ArtworkType = dto.ArtworkType.Value;
        if (dto.IsPublished.HasValue) artwork.IsPublished = dto.IsPublished.Value;
        if (dto.AudioUrl != null) artwork.AudioUrl = dto.AudioUrl;  // ✅ أضف هذا

        // 3D placement data
        if (dto.PositionX.HasValue) artwork.PositionX = dto.PositionX.Value;
        if (dto.PositionY.HasValue) artwork.PositionY = dto.PositionY.Value;
        if (dto.PositionZ.HasValue) artwork.PositionZ = dto.PositionZ.Value;
        if (dto.RotationX.HasValue) artwork.RotationX = dto.RotationX.Value;
        if (dto.RotationY.HasValue) artwork.RotationY = dto.RotationY.Value;
        if (dto.RotationZ.HasValue) artwork.RotationZ = dto.RotationZ.Value;
        if (dto.ScaleX.HasValue) artwork.ScaleX = dto.ScaleX.Value;
        if (dto.ScaleY.HasValue) artwork.ScaleY = dto.ScaleY.Value;
        if (dto.ScaleZ.HasValue) artwork.ScaleZ = dto.ScaleZ.Value;

        artwork.UpdatedAt = DateTime.UtcNow;

        try
        {
            await _db.SaveChangesAsync();
            return Result<ArtworkDto>.Success(MapToDto(artwork));
        }
        catch (DbUpdateConcurrencyException ex)
        {
            var entry = ex.Entries.First();
            var databaseValues = await entry.GetDatabaseValuesAsync();
            
            if (databaseValues == null)
            {
                return Result<ArtworkDto>.NotFound("Artwork was deleted by another user.");
            }
            
            var databaseArtwork = (Artwork)databaseValues.ToObject();
            
            var conflicts = new List<string>();
            if (databaseArtwork.Title != artwork.Title) conflicts.Add($"Title (was: '{databaseArtwork.Title}')");
            if (databaseArtwork.Price != artwork.Price) conflicts.Add($"Price (was: ${databaseArtwork.Price})");
            if (databaseArtwork.IsPublished != artwork.IsPublished) conflicts.Add($"Published status");
            
            var conflictMessage = conflicts.Any() 
                ? $"This artwork was modified by another user. Conflicts: {string.Join(", ", conflicts)}. Please refresh and try again."
                : "This artwork was modified by another user. Please refresh and try again.";
            
            return Result<ArtworkDto>.Failure(conflictMessage, 409);
        }
    }

    /// <summary>
    /// Bulk-updates 3D positions for multiple artworks at once.
    /// Called by the Gallery Layout Editor when the artist saves their arrangement.
    /// </summary>
    public async Task<Result> BulkUpdatePositionsAsync(string artistId, List<UpdateArtworkPositionDto> positions)
    {
        var ids = positions.Select(p => p.ArtworkId).ToList();

        var artworks = await _db.Artworks
            .Where(a => ids.Contains(a.Id) && a.ArtistId == artistId)
            .ToListAsync();

        // Verify all artworks belong to this artist
        if (artworks.Count != positions.Count)
            return Result.Failure("One or more artworks not found or not owned by you.");

        foreach (var artwork in artworks)
        {
            var update = positions.First(p => p.ArtworkId == artwork.Id);
            artwork.PositionX = update.PositionX;
            artwork.PositionY = update.PositionY;
            artwork.PositionZ = update.PositionZ;
            artwork.RotationX = update.RotationX;
            artwork.RotationY = update.RotationY;
            artwork.RotationZ = update.RotationZ;
            artwork.ScaleX = update.ScaleX;
            artwork.ScaleY = update.ScaleY;
            artwork.ScaleZ = update.ScaleZ;
            artwork.UpdatedAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();
        return Result.Success();
    }

    /// <summary>Replaces the artwork's image file in Blob Storage.</summary>
    public async Task<Result<ArtworkDto>> UpdateImageAsync(Guid id, string artistId, IFormFile newImage)
    {
        var artwork = await _db.Artworks
            .Include(a => a.Artist)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (artwork == null) return Result<ArtworkDto>.NotFound("Artwork not found.");
        if (artwork.ArtistId != artistId) return Result<ArtworkDto>.Forbidden("You do not own this artwork.");

        var fileValidation = ValidateImageFile(newImage);
        if (!fileValidation.IsSuccess) return Result<ArtworkDto>.Failure(fileValidation.Error!);

        // Delete old image
        await _storage.DeleteFileAsync(artwork.ImageUrl, AppConstants.BlobContainers.ArtworkImages);

        // Upload replacement
        await using var stream = newImage.OpenReadStream();
        artwork.ImageUrl = await _storage.UploadFileAsync(
            stream, newImage.FileName, newImage.ContentType, AppConstants.BlobContainers.ArtworkImages);
        artwork.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Result<ArtworkDto>.Success(MapToDto(artwork));
    }

    // ── Delete ─────────────────────────────────────────────────────────────────

    public async Task<Result> DeleteAsync(Guid id, string artistId)
    {
        var artwork = await _db.Artworks.FirstOrDefaultAsync(a => a.Id == id);

        if (artwork == null) return Result.NotFound("Artwork not found.");
        if (artwork.ArtistId != artistId) return Result.Failure("You do not own this artwork.", 403);

        // Delete blob first to avoid orphaned files
        await _storage.DeleteFileAsync(artwork.ImageUrl, AppConstants.BlobContainers.ArtworkImages);

        _db.Artworks.Remove(artwork);
        await _db.SaveChangesAsync();
        return Result.Success();
    }

    // ── Search Methods ─────────────────────────────────────────────────────────

    /// <summary>
    /// Search artworks with advanced filters.
    /// Supports: query (title/artist), price range, artwork type, sorting, pagination.
    /// </summary>
    public async Task<SearchResultDto<ArtworkDto>> SearchArtworksAsync(
        string? query,
        decimal? minPrice,
        decimal? maxPrice,
        ArtworkType? artworkType,
        string? sortBy,
        int page,
        int pageSize)
    {
        var queryable = _db.Artworks
            .Include(a => a.Artist)
            .Include(a => a.Likes)
            .Include(a => a.Reviews)
            .Where(a => a.IsPublished);
        
        // Filter by query (title or artist name)
        if (!string.IsNullOrEmpty(query))
        {
            queryable = queryable.Where(a => 
                a.Title.Contains(query) || 
                (a.Artist != null && a.Artist.DisplayName != null && a.Artist.DisplayName.Contains(query)));
        }
        
        // Filter by price range
        if (minPrice.HasValue)
            queryable = queryable.Where(a => a.Price >= minPrice.Value);
        if (maxPrice.HasValue)
            queryable = queryable.Where(a => a.Price <= maxPrice.Value);
        
        // Filter by artwork type
        if (artworkType.HasValue)
            queryable = queryable.Where(a => a.ArtworkType == artworkType.Value);
        
        // Sort
        queryable = sortBy switch
        {
            "newest" => queryable.OrderByDescending(a => a.CreatedAt),
            "oldest" => queryable.OrderBy(a => a.CreatedAt),
            "price_asc" => queryable.OrderBy(a => a.Price),
            "price_desc" => queryable.OrderByDescending(a => a.Price),
            "most_liked" => queryable.OrderByDescending(a => a.Likes.Count),
            "top_rated" => queryable.OrderByDescending(a => a.Reviews.Average(r => r.Rating)),
            _ => queryable.OrderByDescending(a => a.CreatedAt)
        };
        
        var totalCount = await queryable.CountAsync();
        var items = await queryable
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
        
        var dtos = items.Select(MapToDto).ToList();
        
        return new SearchResultDto<ArtworkDto>
        {
            Items = dtos,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
            HasNextPage = page * pageSize < totalCount,
            HasPrevPage = page > 1
        };
    }

    /// <summary>
    /// Get search suggestions based on partial query.
    /// Returns matching artwork titles and artist names.
    /// </summary>
    public async Task<string[]> GetSearchSuggestionsAsync(string query)
    {
        if (string.IsNullOrEmpty(query) || query.Length < 2)
            return Array.Empty<string>();
        
        var suggestions = new List<string>();
        
        // Get matching artwork titles
        var matchingTitles = await _db.Artworks
            .Where(a => a.IsPublished && a.Title.Contains(query))
            .Select(a => a.Title)
            .Distinct()
            .Take(5)
            .ToListAsync();
        suggestions.AddRange(matchingTitles);
        
        // Get matching artist names
        var matchingArtists = await _db.Users
            .Where(u => u.DisplayName != null && u.DisplayName.Contains(query))
            .Select(u => u.DisplayName!)
            .Take(3)
            .ToListAsync();
        suggestions.AddRange(matchingArtists);
        
        // Add common suggestions based on query if we don't have enough
        if (suggestions.Count < 5)
        {
            suggestions.Add($"{query} painting");
            suggestions.Add($"{query} art");
            suggestions.Add($"abstract {query}");
            suggestions.Add($"modern {query}");
            suggestions.Add($"{query} artist");
        }
        
        return suggestions.Distinct().Take(8).ToArray();
    }

    // ── Analytics Methods ──────────────────────────────────────────────────────

    public async Task<AnalyticsSummaryDto> GetAnalyticsSummaryAsync(string artistId)
    {
        var artworks = await _db.Artworks
            .Include(a => a.Likes)
            .Include(a => a.Reviews)
            .Where(a => a.ArtistId == artistId)
            .ToListAsync();

        var totalArtworks = artworks.Count;
        var totalLikes = artworks.Sum(a => a.LikesCount);
        var totalReviews = artworks.Sum(a => a.ReviewsCount);
        var averageRating = artworks.Where(a => a.ReviewsCount > 0)
            .Select(a => a.AverageRating)
            .DefaultIfEmpty(0)
            .Average();
        var totalFollowers = await _db.Follows.CountAsync(f => f.FollowedId == artistId);
        
        var artworkIds = artworks.Select(a => a.Id.ToString()).ToList();
        var orders = await _db.OrderItems
            .Include(oi => oi.Order)
            .Where(oi => artworkIds.Contains(oi.ArtworkId))
            .ToListAsync();
        
        var totalSales = orders.Sum(oi => oi.Price * oi.Quantity);
        var totalOrders = orders.Select(oi => oi.OrderId).Distinct().Count();

        return new AnalyticsSummaryDto
        {
            TotalArtworks = totalArtworks,
            TotalLikes = totalLikes,
            TotalReviews = totalReviews,
            TotalFollowers = totalFollowers,
            AverageRating = Math.Round(averageRating, 1),
            TotalSales = totalSales,
            TotalOrders = totalOrders
        };
    }

    public async Task<List<SalesDataDto>> GetSalesDataAsync(string artistId, int months)
    {
        var startDate = DateTime.UtcNow.AddMonths(-months);
        
        var artworkIds = await _db.Artworks
            .Where(a => a.ArtistId == artistId)
            .Select(a => a.Id.ToString())
            .ToListAsync();
        
        var orderItems = await _db.OrderItems
            .Include(oi => oi.Order)
            .Where(oi => oi.Order != null && artworkIds.Contains(oi.ArtworkId) && oi.Order.CreatedAt >= startDate)
            .ToListAsync();

        var sales = orderItems
            .Where(oi => oi.Order != null)  
            .GroupBy(oi => new { oi.Order!.CreatedAt.Year, oi.Order!.CreatedAt.Month })
            .Select(g => new SalesDataDto
            {
                Month = $"{g.Key.Year}-{g.Key.Month:D2}",
                Total = g.Sum(oi => oi.Price * oi.Quantity)
            })
            .OrderBy(d => d.Month)
            .ToList();

        return sales;
    }

    public async Task<List<InteractionsDataDto>> GetInteractionsDataAsync(string artistId, int months)
    {
        var startDate = DateTime.UtcNow.AddMonths(-months);

        var likes = await _db.Likes
            .Include(l => l.Artwork!)
            .Where(l => l.Artwork != null && l.Artwork.ArtistId == artistId && l.CreatedAt >= startDate)
            .ToListAsync();

        var interactions = likes
            .GroupBy(l => new { l.CreatedAt.Year, l.CreatedAt.Month })
            .Select(g => new InteractionsDataDto
            {
                Month = $"{g.Key.Year}-{g.Key.Month:D2}",
                Likes = g.Count(),
                Comments = 0,
                Views = 0
            })
            .OrderBy(d => d.Month)
            .ToList();

        return interactions;
    }

    // ── Private Helpers ────────────────────────────────────────────────────────

    private static Result ValidateImageFile(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return Result.Failure("Image file is required.");

        if (file.Length > AppConstants.FileUpload.MaxFileSizeBytes)
            return Result.Failure($"File size exceeds the {AppConstants.FileUpload.MaxFileSizeBytes / 1024 / 1024}MB limit.");

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AppConstants.FileUpload.AllowedImageExtensions.Contains(extension))
            return Result.Failure($"Allowed file types: {string.Join(", ", AppConstants.FileUpload.AllowedImageExtensions)}");

        return Result.Success();
    }

    // ✅ دالة MapToDto محدثة مع AudioUrl
    private static ArtworkDto MapToDto(Artwork a) => new(
        Id: a.Id,
        Title: a.Title,
        Description: a.Description,
        ImageUrl: a.ImageUrl,
        ArtistId: a.ArtistId,
        ArtistName: a.Artist?.DisplayName ?? a.Artist?.Email,
        Dimensions: a.Dimensions,
        Materials: a.Materials,
        Year: a.Year,
        Price: a.Price,
        ArtworkType: a.ArtworkType,
        IsPublished: a.IsPublished,
        AudioUrl: a.AudioUrl,  // ✅ أضف هذا
        PositionX: a.PositionX,
        PositionY: a.PositionY,
        PositionZ: a.PositionZ,
        RotationX: a.RotationX,
        RotationY: a.RotationY,
        RotationZ: a.RotationZ,
        ScaleX: a.ScaleX,
        ScaleY: a.ScaleY,
        ScaleZ: a.ScaleZ,
        CreatedAt: a.CreatedAt,
        UpdatedAt: a.UpdatedAt
    );
}