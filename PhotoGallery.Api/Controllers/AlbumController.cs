using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PhotoGallery.Api.DTOs.Albums;
using PhotoGallery.Api.Services.Albums;
using System.Security.Claims;

namespace PhotoGallery.Api.Controllers
{
    [ApiController]
    [Route("api/albums")]
    public class AlbumsController : ControllerBase
    {
        private readonly IAlbumService _albumService;
        public AlbumsController(IAlbumService albumService)
        {
            _albumService = albumService;
        }
        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAllAsync(int page = 1, int pageSize = 5)
        {
            var result = await _albumService.GetAllAsync(page, pageSize);
            return Ok(result);
        }
        [Authorize]
        [HttpGet("my")]
        public async Task<IActionResult> GetMyAsync(int page = 1, int pageSize = 5)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();
            var result = await _albumService.GetMyAsync(userId, page, pageSize);
            return Ok(result);
        }
        [Authorize]
        [HttpPost]
        public async Task<IActionResult> CreateAsync(CreateAlbumRequest request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();
            var result = await _albumService.CreateAsync(userId, request);
            return Ok(result);
        }
        [Authorize]
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeleteAsync(Guid id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();
            bool isAdmin = User.IsInRole("Admin");
            var deleted = await _albumService.DeleteAsync(id, userId, isAdmin);
            if (!deleted) return NotFound();
            return NoContent();
        }
    }
}
