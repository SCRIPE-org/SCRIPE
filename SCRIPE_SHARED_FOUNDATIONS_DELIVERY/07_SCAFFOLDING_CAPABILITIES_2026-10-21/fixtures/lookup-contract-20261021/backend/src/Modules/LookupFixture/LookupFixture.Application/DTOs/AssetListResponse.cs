namespace LookupFixture.Application.DTOs;

/// <summary>
      /// Response DTO for asset list (GET list)
      /// </summary>
public sealed record AssetListResponse(
string Id,
string Name,
string? Description,
bool IsActive,
DateTime CreatedAt
);