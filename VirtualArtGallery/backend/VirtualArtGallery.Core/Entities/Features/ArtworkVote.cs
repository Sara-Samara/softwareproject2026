using System;

namespace VirtualArtGallery.Core.Entities.Features;

public class ArtworkVote
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    // ✅ غير من string إلى Guid
    public Guid ArtworkId { get; set; } 
    
    public string UserId { get; set; } = string.Empty;
    public DateTime VotedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation properties
    public Artwork? Artwork { get; set; }
    public ApplicationUser? User { get; set; }
}