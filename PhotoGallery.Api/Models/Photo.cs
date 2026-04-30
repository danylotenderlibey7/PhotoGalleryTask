namespace PhotoGallery.Api.Models
{
    public class Photo
    {
        public Guid Id { get; set; }
        public Album Album { get; set; } = null!;
        public Guid AlbumId { get; set; }
        public string FilePath { get; set; } = null!;
        public string ThumbnailFilePath { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
        public List<PhotoReaction> Reactions { get; set; } = [];
    }
}
