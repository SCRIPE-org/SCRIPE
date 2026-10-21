using System.ComponentModel.DataAnnotations;

namespace LookupFixture.Application.DTOs;

/// <summary>
      /// Request DTO for creating a asset
      /// </summary>
public sealed record CreateAssetRequest(
[Required] [MaxLength(200)] string Name,
[MaxLength(500)] string? Description
);