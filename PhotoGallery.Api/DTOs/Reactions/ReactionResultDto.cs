using PhotoGallery.Api.Models;

namespace PhotoGallery.Api.DTOs.Reactions
{
    public class ReactionResultDto
    {
        public Guid PhotoId { get; set; }
        public int LikesCount { get; set; }
        public int DislikesCount { get; set; }
        public ReactionType? CurrentUserReaction { get; set; }
    }
}
