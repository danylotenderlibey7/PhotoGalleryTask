namespace PhotoGallery.Api.Services.Images
{
    public interface IImageService
    {
        Task<ImageSaveResult> SaveImageAsync(IFormFile file);
        void DeleteImage(string filePath, string thumbnailFilePath);
    }
}
