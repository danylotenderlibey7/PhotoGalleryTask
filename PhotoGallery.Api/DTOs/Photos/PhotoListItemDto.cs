namespace PhotoGallery.Api.DTOs.Photos
{
    public class PhotoListItemDto
    {
        public Guid Id { get; set; }
        public string FilePath { get; set; } = null!;
        public string ThumbnailFilePath { get; set; } = null!;
        public int LikesCount { get; set; }
        public int DislikesCount { get; set; }
        public DateTime CreatedAt { get; set; }

    }
}
