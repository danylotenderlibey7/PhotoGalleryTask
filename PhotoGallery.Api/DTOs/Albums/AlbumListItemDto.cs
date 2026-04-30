namespace PhotoGallery.Api.DTOs.Albums
{
    public class AlbumListItemDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = null!;
        public string OwnerEmail { get; set; } = null!;
        public int PhotosCount { get; set; }
        public string? CoverThumbnailUrl { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
