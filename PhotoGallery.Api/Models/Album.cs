namespace PhotoGallery.Api.Models
{
    public class Album
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = null!;
        public ApplicationUser User { get; set; } = null!;
        public string UserId { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public List<Photo> Photos { get; set; } = [];
    }
}