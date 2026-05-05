// backend/VirtualArtGallery.Api/Controllers/AudioController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VirtualArtGallery.Application.Services;

namespace VirtualArtGallery.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AudioController : BaseApiController
{
    private readonly AudioService _audioService;
    private readonly ArtworkService _artworkService;

    public AudioController(
        AudioService audioService,
        ArtworkService artworkService)
    {
        _audioService = audioService;
        _artworkService = artworkService;
    }

    /// <summary>
    /// Generate an audio guide for a specific artwork
    /// </summary>
    [HttpGet("generate/{artworkId}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AudioGuideResponse), 200)]
    [ProducesResponseType(404)]
    [ProducesResponseType(500)]
    public async Task<IActionResult> GenerateAudioGuide(Guid artworkId)
    {
        var artworkResult = await _artworkService.GetByIdAsync(artworkId, null);
        
        if (!artworkResult.IsSuccess || artworkResult.Value == null)
            return NotFound(new { error = "Artwork not found" });

        var result = await _audioService.GenerateAudioGuideAsync(
            artworkId.ToString(),
            artworkResult.Value.Title,
            artworkResult.Value.Description,
            artworkResult.Value.ArtistName
        );

        if (!result.IsSuccess)
            return StatusCode(500, new { error = result.Error });

        return Ok(result.Value);
    }
}