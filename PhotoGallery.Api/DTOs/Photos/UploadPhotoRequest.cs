namespace PhotoGallery.Api.DTOs.Photos
{
    public class UploadPhotoRequest
    {
        public IFormFile File { get; set; } = null!;
    }
}