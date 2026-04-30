using Microsoft.EntityFrameworkCore;
using PhotoGallery.Api.Data;
using PhotoGallery.Api.DTOs.Common;
using PhotoGallery.Api.DTOs.Photos;
using PhotoGallery.Api.Models;
using PhotoGallery.Api.Services.Images;

namespace PhotoGallery.Api.Services.Photos
{
    public class PhotoService : IPhotoService
    {
        private readonly IImageService _imageService;
        private readonly ApplicationDbContext _context;
        public PhotoService(IImageService imageService, ApplicationDbContext context)
        {
            _imageService = imageService;
            _context = context;
        }
        public async Task<PagedResult<PhotoListItemDto>> GetByAlbumAsync(Guid albumId, int page = 1, int pageSize = 5)
        {
            page = page < 1 ? 1 : page;
            pageSize = pageSize is < 1 or > 20 ? 5 : pageSize;
            var query = _context.Photos
                .Where(p => p.AlbumId == albumId);
            var totalCount = await query.CountAsync();
            var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);
            if (totalPages > 0 && page > totalPages)
            {
                page = totalPages;
            }
            var skip = (page - 1) * pageSize;
            var items = await query
                .OrderByDescending(p => p.CreatedAt)
                .Skip(skip)
                .Take(pageSize)
                .Select(p => new PhotoListItemDto
                {
                    Id = p.Id,
                    FilePath = p.FilePath,
                    ThumbnailFilePath = p.ThumbnailFilePath,
                    CreatedAt = p.CreatedAt,
                    LikesCount = p.Reactions.Count(r => r.Type == ReactionType.Like),
                    DislikesCount = p.Reactions.Count(r => r.Type == ReactionType.Dislike)
                }).ToListAsync();

            return new PagedResult<PhotoListItemDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }
        public async Task<PhotoListItemDto?> UploadAsync(Guid albumId, string userId, bool isAdmin, IFormFile file)
        {
            var album = await _context.Albums
                .FirstOrDefaultAsync(album => album.Id == albumId);
            if (album == null) return null;
            if (!isAdmin && album.UserId != userId) return null;

            var image = await _imageService.SaveImageAsync(file);
            var photo = new Photo
            {
                Id = Guid.NewGuid(),
                AlbumId = albumId,
                CreatedAt = DateTime.UtcNow,
                FilePath = image.FilePath,
                ThumbnailFilePath = image.ThumbnailFilePath
            };
            _context.Photos.Add(photo);
            await _context.SaveChangesAsync();
            return new PhotoListItemDto
            {
                Id = photo.Id,
                CreatedAt = photo.CreatedAt,
                FilePath = photo.FilePath,
                ThumbnailFilePath = photo.ThumbnailFilePath,
                LikesCount = 0,
                DislikesCount = 0
            };
        }
        public async Task<bool> DeleteAsync(Guid photoId, string userId, bool isAdmin)
        {
            var photo = await _context.Photos
                .Include(p => p.Album)
                .FirstOrDefaultAsync(p => p.Id == photoId);
            if (photo == null) return false;
            if (!isAdmin && photo.Album.UserId != userId) return false; 
            var filePath = photo.FilePath;
            var thumbnailFilePath = photo.ThumbnailFilePath;
            _context.Photos.Remove(photo);
            await _context.SaveChangesAsync();
            _imageService.DeleteImage(filePath, thumbnailFilePath);
            return true;
        }
    }
}
