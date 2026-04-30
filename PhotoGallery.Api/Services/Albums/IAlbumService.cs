using PhotoGallery.Api.DTOs.Albums;
using PhotoGallery.Api.DTOs.Common;

namespace PhotoGallery.Api.Services.Albums
{
    public interface IAlbumService
    {
        Task<PagedResult<AlbumListItemDto>> GetAllAsync(int page, int pageSize);
        Task<PagedResult<AlbumListItemDto>> GetMyAsync(string userId, int page, int pageSize);
        Task<AlbumListItemDto> CreateAsync(string userId, CreateAlbumRequest request);
        Task<bool> DeleteAsync(Guid albumId, string userId, bool isAdmin);
    }
}
