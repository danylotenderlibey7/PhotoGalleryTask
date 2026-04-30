using Microsoft.AspNetCore.Identity;

namespace PhotoGallery.Api.Models
{
    public class ApplicationUser : IdentityUser
    {
        public List<Album> Albums { get; set; } = [];
        public List<PhotoReaction> PhotoReactions { get; set; } = [];
    }
}
