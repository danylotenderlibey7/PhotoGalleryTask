using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PhotoGallery.Api.DTOs.Reactions;
using PhotoGallery.Api.Services.Reactions;
using System.Security.Claims;

namespace PhotoGallery.Api.Controllers
{
    [ApiController]
    [Route("api/photos/{photoId:guid}/reaction")]
    public class ReactionController : ControllerBase
    {
        private readonly IPhotoReactionService _photoReactionService;
        public ReactionController(IPhotoReactionService photoReactionService)
        {
            _photoReactionService = photoReactionService;
        }
        [HttpPut]
        [Authorize]
        public async Task<IActionResult> ToggleAsync(Guid photoId, SetReactionRequest request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();
            var result = await _photoReactionService.ToggleAsync(photoId, userId, request.Type);
            if (result == null) return NotFound();
            return Ok(result);
        }
    }
}
