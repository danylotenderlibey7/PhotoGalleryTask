using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PhotoGallery.Api.DTOs.Photos;
using PhotoGallery.Api.Services.Photos;
using System.Security.Claims;

namespace PhotoGallery.Api.Controllers
{
    [ApiController]
    public class PhotosController : ControllerBase
    {
        private readonly IPhotoService _photoService;
        public PhotosController(IPhotoService photoService)
        {
            _photoService = photoService;
        }

        [HttpGet("api/albums/{albumId:guid}/photos")]
        [AllowAnonymous]
        public async Task<IActionResult> GetByAlbumAsync(Guid albumId, int page = 1, int pageSize = 5)
        {
            var result = await _photoService.GetByAlbumAsync(albumId, page, pageSize);
            return Ok(result);
        }

        [HttpPost("api/albums/{albumId:guid}/photos")]
        [Authorize]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadAsync(Guid albumId, [FromForm] UploadPhotoRequest request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();
            if (request.File == null || request.File.Length == 0) return BadRequest("File is required.");
            var isAdmin = User.IsInRole("Admin");
            var result = await _photoService.UploadAsync(albumId,userId,isAdmin,request.File);
            if (result == null) return NotFound();
            return Ok(result);
        }

        [HttpDelete("api/photos/{photoId:guid}")]
        [Authorize]
        public async Task<IActionResult> DeleteAsync(Guid photoId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();
            var isAdmin = User.IsInRole("Admin");
            var deleted = await _photoService.DeleteAsync(photoId, userId, isAdmin);
            if (!deleted) return NotFound();
            return NoContent();
        }
    }
}