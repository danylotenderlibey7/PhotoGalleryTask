using PhotoGallery.Api.DTOs.Common;
using PhotoGallery.Api.DTOs.Photos;

namespace PhotoGallery.Api.Services.Photos
{
    public interface IPhotoService
    {
        Task<PagedResult<PhotoListItemDto>> GetByAlbumAsync(Guid albumId, int page, int pageSize);
        Task<PhotoListItemDto?> UploadAsync(Guid albumId, string userId, bool isAdmin, IFormFile file);
        Task<bool> DeleteAsync(Guid photoId, string userId, bool isAdmin);
    }
}
