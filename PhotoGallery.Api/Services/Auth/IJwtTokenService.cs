using PhotoGallery.Api.Models;

namespace PhotoGallery.Api.Services.Auth
{
    public interface IJwtTokenService
    {
        JwtTokenResult CreateToken(ApplicationUser user, IEnumerable<string> roles);
    }
}
