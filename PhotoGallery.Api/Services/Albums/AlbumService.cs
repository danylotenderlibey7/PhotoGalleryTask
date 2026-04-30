using Microsoft.EntityFrameworkCore;
using PhotoGallery.Api.Data;
using PhotoGallery.Api.DTOs.Albums;
using PhotoGallery.Api.DTOs.Common;
using PhotoGallery.Api.Models;

namespace PhotoGallery.Api.Services.Albums
{
    public class AlbumService: IAlbumService
    {
        private readonly ApplicationDbContext _context;
        public AlbumService(ApplicationDbContext context)
        {
            _context = context;
        }
        public async Task<PagedResult<AlbumListItemDto>> GetAllAsync(int page, int pageSize)
        {
            page = page < 1 ? 1 : page;
            pageSize = pageSize is < 1 or > 20 ? 5 : pageSize;
            var skip = (page - 1) * pageSize;
            var query = _context.Albums.AsQueryable();
            var totalCount = await query.CountAsync();
            var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);
            if (totalPages > 0 && page > totalPages)
            {
                page = totalPages;
            }
            var items = await query
                .OrderByDescending(album => album.CreatedAt)
                .Select(album => new AlbumListItemDto
                {
                    Id = album.Id,
                    Title = album.Title,
                    OwnerEmail = album.User.Email ?? string.Empty,
                    PhotosCount = album.Photos.Count,
                    CoverThumbnailUrl = album.Photos
                        .OrderBy(photo => photo.CreatedAt)
                        .Select(photo => photo.ThumbnailFilePath)
                        .FirstOrDefault(),
                    CreatedAt = album.CreatedAt
                })
                .Skip(skip)
                .Take(pageSize)
                .ToListAsync();
            return new PagedResult<AlbumListItemDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }
        public async Task<PagedResult<AlbumListItemDto>> GetMyAsync(string userId, int page, int pageSize)
        {
            page = page < 1 ? 1 : page;
            pageSize = pageSize is < 1 or > 20 ? 5 : pageSize;
            var skip = (page - 1) * pageSize;
            var query = _context.Albums
                .Where(alb=>alb.UserId == userId);
            var totalCount = await query.CountAsync();
            var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);
            if (totalPages > 0 && page > totalPages)
            {
                page = totalPages;
            }
            var items = await query
                .OrderByDescending(album => album.CreatedAt)
                .Select(album => new AlbumListItemDto
                {
                    Id = album.Id,
                    Title = album.Title,
                    OwnerEmail = album.User.Email ?? string.Empty,
                    PhotosCount = album.Photos.Count,
                    CoverThumbnailUrl = album.Photos
                        .OrderBy(photo => photo.CreatedAt)
                        .Select(photo => photo.ThumbnailFilePath)
                        .FirstOrDefault(),
                    CreatedAt = album.CreatedAt
                })
                .Skip(skip)
                .Take(pageSize)
                .ToListAsync();
            return new PagedResult<AlbumListItemDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }
        public async Task<AlbumListItemDto> CreateAsync(string userId, CreateAlbumRequest request)
        {
            var album = new Album
            {
                Id = Guid.NewGuid(),
                Title = request.Title.Trim(),
                UserId = userId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            _context.Albums.Add(album);
            await _context.SaveChangesAsync();
            return new AlbumListItemDto
            {
                Id = album.Id,
                Title = album.Title,
                OwnerEmail = string.Empty,
                PhotosCount = 0,
                CoverThumbnailUrl = null,
                CreatedAt = album.CreatedAt
            };
        }
        public async Task<bool> DeleteAsync(Guid albumId, string userId, bool isAdmin)
        {
            var album = await _context.Albums
                .FirstOrDefaultAsync(album => album.Id == albumId);
            if (album == null)  return false;
            if (!isAdmin && album.UserId != userId) return false;
            _context.Albums.Remove(album);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
