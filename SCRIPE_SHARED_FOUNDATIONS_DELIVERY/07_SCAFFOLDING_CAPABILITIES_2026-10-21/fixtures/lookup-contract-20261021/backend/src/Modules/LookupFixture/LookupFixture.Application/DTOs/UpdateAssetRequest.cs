using System.ComponentModel.DataAnnotations;

namespace LookupFixture.Application.DTOs;

/// <summary>
      /// Request DTO for updating a asset
      /// </summary>
public sealed record UpdateAssetRequest(
[Required] [MaxLength(200)] string Name,
[MaxLength(500)] string? Description,
bool? IsActive
);