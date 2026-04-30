using Microsoft.Extensions.Options;
using PhotoGallery.Api.Options;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

namespace PhotoGallery.Api.Services.Images
{
    public class ImageService : IImageService
    {
        private readonly UploadOptions _uploadOptions;
        private readonly IWebHostEnvironment _environment;
        public ImageService(IOptions<UploadOptions> uploadOptions, IWebHostEnvironment environment)
        {
            _uploadOptions = uploadOptions.Value;
            _environment = environment;
        }
        public async Task<ImageSaveResult> SaveImageAsync(IFormFile file)
        {
            if (file == null) throw new InvalidOperationException("File is required.");
            if (file.Length == 0) throw new InvalidOperationException("File is empty.");
            if (file.Length > _uploadOptions.MaxFileSizeBytes) 
                throw new InvalidOperationException("File is too large.");
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!_uploadOptions.AllowedExtensions.Contains(extension))
                throw new InvalidOperationException("File type isn't allowed");

            var fileName = $"{Guid.NewGuid():N}{extension}";
            var photosDirectory = Path.Combine(_environment.WebRootPath, _uploadOptions.PhotosPath);
            var thumbnailsDirectory = Path.Combine(_environment.WebRootPath, _uploadOptions.ThumbnailsPath);
            Directory.CreateDirectory(photosDirectory);
            Directory.CreateDirectory(thumbnailsDirectory);
            var photoFullPath = Path.Combine(photosDirectory, fileName);
            var thumbnailFullPath = Path.Combine(thumbnailsDirectory, fileName);

            await using (var stream = new FileStream(photoFullPath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            using var image = await Image.LoadAsync(photoFullPath);
            image.Mutate(x => x.Resize(new ResizeOptions
            {
                Size = new Size(_uploadOptions.ThumbnailWidth, _uploadOptions.ThumbnailHeight),
                Mode = ResizeMode.Crop
            }));
            await image.SaveAsync(thumbnailFullPath);

            var filePath = "/" + Path.Combine(_uploadOptions.PhotosPath, fileName).Replace("\\", "/");
            var thumbnailFilePath = "/" + Path.Combine(_uploadOptions.ThumbnailsPath, fileName).Replace("\\", "/");
            return new ImageSaveResult
            {
                FilePath = filePath,
                ThumbnailFilePath = thumbnailFilePath
            };
        }
        public void DeleteImage(string filePath, string thumbnailFilePath)
        {
            DeleteFileIfExists(filePath);
            DeleteFileIfExists(thumbnailFilePath);
        }
        private void DeleteFileIfExists(string relativeUrlPath)
        {
            if (string.IsNullOrWhiteSpace(relativeUrlPath)) return;

            var relativePath = relativeUrlPath.TrimStart('/').Replace("/", Path.DirectorySeparatorChar.ToString());
            var fullPath = Path.Combine(_environment.WebRootPath, relativePath);

            if (File.Exists(fullPath)) File.Delete(fullPath);
        }
    }
}
