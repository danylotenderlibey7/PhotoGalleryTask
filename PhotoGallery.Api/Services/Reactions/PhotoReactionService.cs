using Microsoft.EntityFrameworkCore;
using PhotoGallery.Api.Data;
using PhotoGallery.Api.DTOs.Reactions;
using PhotoGallery.Api.Models;

namespace PhotoGallery.Api.Services.Reactions
{
    public class PhotoReactionService : IPhotoReactionService
    {
        private readonly ApplicationDbContext _context;
        public PhotoReactionService(ApplicationDbContext context)
        {
            _context = context;
        }
        public async Task<ReactionResultDto?> ToggleAsync(Guid photoId, string userId, ReactionType reactionType)
        {
            var photoExists = await _context.Photos
                    .AnyAsync(p => p.Id == photoId);
            if (!photoExists) return null;
            var existingReaction = await _context.PhotoReactions
                .SingleOrDefaultAsync(r => r.PhotoId == photoId && r.UserId == userId);
            ReactionType? currentUserReaction;
            if (existingReaction == null)
            {
                var newReaction = new PhotoReaction
                {
                    Id = Guid.NewGuid(),
                    UserId = userId,
                    PhotoId = photoId,
                    CreatedAt = DateTime.UtcNow,
                    Type = reactionType
                };
                _context.PhotoReactions.Add(newReaction);
                currentUserReaction = reactionType;
            }
            else if (existingReaction.Type == reactionType) 
            {
                _context.PhotoReactions.Remove(existingReaction);
                currentUserReaction = null;
            }
            else
            {
                existingReaction.Type = reactionType;
                currentUserReaction = reactionType;
            }

            await _context.SaveChangesAsync();
            var likesCount = await _context.PhotoReactions
                .CountAsync(r => r.PhotoId == photoId && r.Type == ReactionType.Like);
            var dislikesCount = await _context.PhotoReactions
                .CountAsync(r => r.PhotoId == photoId && r.Type == ReactionType.Dislike);

            return new ReactionResultDto
            {
                PhotoId = photoId,
                CurrentUserReaction = currentUserReaction,
                LikesCount = likesCount,
                DislikesCount = dislikesCount
            };
        }
    }
}
