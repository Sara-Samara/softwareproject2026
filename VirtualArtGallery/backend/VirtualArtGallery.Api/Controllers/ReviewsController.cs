using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;  
using Microsoft.Extensions.Logging;   
using VirtualArtGallery.Application.DTOs.Auth;
using VirtualArtGallery.Application.DTOs.Reviews;
using VirtualArtGallery.Application.Services;
using VirtualArtGallery.Infrastructure.Data;  

namespace VirtualArtGallery.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReviewsController : BaseApiController  
{
    private readonly ReviewService _reviewService;
    private readonly ApplicationDbContext _context;  
    private readonly ILogger<ReviewsController> _logger;  
    public ReviewsController(
        ReviewService reviewService,
        ApplicationDbContext context,  
        ILogger<ReviewsController> logger) 
    {
        _reviewService = reviewService;
        _context = context;  
        _logger = logger;  
    }


    // ── Reviews ────────────────────────────────────────────────────────────────
    
    [HttpPost]
    public async Task<IActionResult> CreateReview([FromBody] CreateReviewRequestDto dto)
    {
        var userId = RequireCurrentUserId();  // استخدام الدالة الموجودة
        var result = await _reviewService.CreateReviewAsync(userId, dto);
        return ToActionResult(result);  // استخدام ToActionResult بدل HandleResult
    }
    
    [HttpPut("{reviewId}")]
    public async Task<IActionResult> UpdateReview(Guid reviewId, [FromBody] UpdateReviewRequestDto dto)
    {
        var userId = RequireCurrentUserId();
        var result = await _reviewService.UpdateReviewAsync(userId, reviewId, dto);
        return ToActionResult(result);
    }
    
    [HttpDelete("{reviewId}")]
    public async Task<IActionResult> DeleteReview(Guid reviewId)
    {
        var userId = RequireCurrentUserId();
        var result = await _reviewService.DeleteReviewAsync(userId, reviewId);
        return ToActionResult(result);
    }
    
    [HttpGet("artwork/{artworkId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetArtworkReviews(Guid artworkId, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
    {
        var result = await _reviewService.GetArtworkReviewsAsync(artworkId, page, pageSize);
        return ToActionResult(result);
    }
    
    // ── Comments ───────────────────────────────────────────────────────────────
    
    [HttpPost("comments")]
    public async Task<IActionResult> CreateComment([FromBody] CreateCommentRequestDto dto)
    {
        var userId = RequireCurrentUserId();
        var result = await _reviewService.CreateCommentAsync(userId, dto);
        return ToActionResult(result);
    }
    
    [HttpDelete("comments/{commentId}")]
    public async Task<IActionResult> DeleteComment(Guid commentId)
    {
        var userId = RequireCurrentUserId();
        var result = await _reviewService.DeleteCommentAsync(userId, commentId);
        return ToActionResult(result);
    }
    
    // ── Likes ──────────────────────────────────────────────────────────────────
    
    [HttpPost("artwork/{artworkId}/like")]
    public async Task<IActionResult> ToggleLike(Guid artworkId)
    {
        var userId = RequireCurrentUserId();
        var result = await _reviewService.ToggleLikeAsync(userId, artworkId);
        return ToActionResult(result);
    }
    
    [HttpGet("artwork/{artworkId}/like-status")]
    [AllowAnonymous]
    public async Task<IActionResult> GetLikeStatus(Guid artworkId)
    {
        var userId = GetCurrentUserId();  // استخدام GetCurrentUserId (قد يكون null)
        if (userId == null)
        {
            var likesCount = await GetLikesCount(artworkId);
            return Ok(new LikeResponseDto(false, likesCount));
        }
            
        var result = await _reviewService.GetLikeStatusAsync(userId, artworkId);
        return ToActionResult(result);
    }
    
    private async Task<int> GetLikesCount(Guid artworkId)
    {
        var result = await _reviewService.GetLikeStatusAsync("", artworkId);
        return result.IsSuccess && result.Value != null ? result.Value.LikesCount : 0;
    }
    
    // ── Follows ────────────────────────────────────────────────────────────────
    
    [HttpPost("follow/{artistId}")]
    public async Task<IActionResult> ToggleFollow(string artistId)
    {
        var followerId = RequireCurrentUserId();
        var result = await _reviewService.ToggleFollowAsync(followerId, artistId);
        return ToActionResult(result);
    }
    
    [HttpGet("follow-status/{artistId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetFollowStatus(string artistId)
    {
        var followerId = GetCurrentUserId();
        if (followerId == null)
        {
            var followersCount = await GetFollowersCount(artistId);
            return Ok(new FollowResponseDto(false, followersCount, 0));
        }
                
        var result = await _reviewService.GetFollowStatusAsync(followerId, artistId);
        return ToActionResult(result);
    }
    
    private async Task<int> GetFollowersCount(string userId)
    {
        var result = await _reviewService.GetFollowersAsync(userId, 1, 1);
        return result.IsSuccess && result.Value != null ? result.Value.Count : 0;
    }
    
    [HttpGet("followers/{userId}")]
    public async Task<IActionResult> GetFollowers(string userId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await _reviewService.GetFollowersAsync(userId, page, pageSize);
        return ToActionResult(result);
    }
    
    [HttpGet("following/{userId}")]
    public async Task<IActionResult> GetFollowing(string userId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await _reviewService.GetFollowingAsync(userId, page, pageSize);
        return ToActionResult(result);
    }
    
    // ── Analytics ──────────────────────────────────────────────────────────────
    
    // backend/VirtualArtGallery.Api/Controllers/ReviewsController.cs

/// <summary>
/// Get artist statistics (public)
/// </summary>
[HttpGet("artist/{artistId}/stats")]
[AllowAnonymous]
[ProducesResponseType(typeof(ArtistStatsDto), 200)]
[ProducesResponseType(404)]
public async Task<IActionResult> GetArtistStats(string artistId)
{
    try
    {
        // ✅ تأكد من أن artistId موجود
        if (string.IsNullOrEmpty(artistId))
            return NotFound(new { error = "Artist ID is required" });
        
        // ✅ تحقق من وجود الفنان
        var artist = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == artistId && u.UserType == Core.Enums.UserType.Artist);
        
        if (artist == null)
            return NotFound(new { error = "Artist not found" });
        
        var result = await _reviewService.GetArtistStatsAsync(artistId);
        
        if (!result.IsSuccess)
            return NotFound(new { error = result.Error ?? "Artist not found" });
        
        return Ok(result.Value);
    }
    catch (Exception ex)
    {
        _logger.LogError(ex, "Error getting artist stats for {ArtistId}", artistId);
        return NotFound(new { error = "Artist not found" });
    }
}
}