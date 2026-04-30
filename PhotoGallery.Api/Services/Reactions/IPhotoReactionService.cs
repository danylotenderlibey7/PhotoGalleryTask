using PhotoGallery.Api.DTOs.Reactions;
using PhotoGallery.Api.Models;

namespace PhotoGallery.Api.Services.Reactions
{
    public interface IPhotoReactionService
    {
        Task<ReactionResultDto?> ToggleAsync(Guid photoId, string userId, ReactionType reactionType);
    }
}