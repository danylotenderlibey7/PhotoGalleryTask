namespace PhotoGallery.Api.Options
{
    public class UploadOptions
    {
        public long MaxFileSizeBytes { get; set; }
        public string[] AllowedExtensions { get; set; } = [];
        public string PhotosPath { get; set; } = null!;
        public string ThumbnailsPath { get; set; } = null!;
        public int ThumbnailWidth { get; set; }
        public int ThumbnailHeight { get; set; }
    }
}