namespace PhotoGallery.Api.Models
{
    public class PhotoReaction
    {
        public Guid Id { get; set; }
        public Photo Photo { get; set; } = null!;
        public Guid PhotoId { get; set; }
        public ApplicationUser User { get; set; } = null!;
        public string UserId { get; set; } = null!;
        public ReactionType Type { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
