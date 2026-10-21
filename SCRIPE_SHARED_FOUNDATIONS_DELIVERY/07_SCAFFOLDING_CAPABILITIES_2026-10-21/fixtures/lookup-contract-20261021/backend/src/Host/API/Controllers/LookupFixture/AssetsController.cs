using Asp.Versioning;
using Core.Application.Common;
using Core.Application.Authorization;
using Core.Infrastructure.Architecture;
using LookupFixture.Application.Commands;
using LookupFixture.Application.DTOs;
using LookupFixture.Application.Queries;
using AstraFlow.Mediator;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace API.Controllers;

/// <summary>
      /// Asset management endpoints
      /// </summary>
[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
[BelongsToModule("LookupFixture")]
[Authorize]
[AdminOnly]
[EnableRateLimiting("per-user")]
public class AssetsController : ControllerBase
{
private readonly ISender _mediator;

public AssetsController(ISender mediator)
{
_mediator = mediator;
}

/// <summary>
      /// Get paginated list of assets
      /// </summary>
[HttpGet]
[PermissionRequired("assets.view")]
[ProducesResponseType(typeof(PagedResult<AssetListResponse>), StatusCodes.Status200OK)]
      public async Task<IActionResult> GetAssets(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20,
            [FromQuery] string? search = null,
            CancellationToken ct = default)
            {
            // P5.3: Cap pageSize to prevent abuse
            pageSize = Math.Min(pageSize, 100);

            var query = new GetAssetsQuery(page, pageSize, search);
            var result = await _mediator.Send(query, ct);

            return result.IsSuccess
            ? Ok(result.Value)
            : BadRequest(new { error = result.Error.Message });
            }

            /// <summary>
                  /// Get asset by ID
                  /// </summary>
            [HttpGet("{id}")]
            [PermissionRequired("assets.view")]
            [ProducesResponseType(typeof(AssetResponse), StatusCodes.Status200OK)]
            [ProducesResponseType(StatusCodes.Status404NotFound)]
            public async Task<IActionResult> GetAsset(string id, CancellationToken ct = default)
                  {
                  var query = new GetAssetByIdQuery(id);
                  var result = await _mediator.Send(query, ct);

                  return result.IsSuccess
                  ? Ok(result.Value)
                  : NotFound(new { error = result.Error.Message });
                  }

                  /// <summary>
                        /// Create a new asset
                        /// </summary>
                  [HttpPost]
                  [PermissionRequired("assets.create")]
                  [ProducesResponseType(typeof(object), StatusCodes.Status201Created)]
                  [ProducesResponseType(StatusCodes.Status400BadRequest)]
                  [ProducesResponseType(StatusCodes.Status409Conflict)]
                  public async Task<IActionResult> CreateAsset(
                        [FromBody] CreateAssetRequest request,
                        CancellationToken ct = default)
                        {
                        var command = new CreateAssetCommand(
                        request.Name,
                        request.Description
                        );

                        var result = await _mediator.Send(command, ct);

                        if (!result.IsSuccess)
                        {
                        return result.Error.Type switch
                        {
                        ErrorType.Conflict => Conflict(new { error = result.Error.Message }),
                        _ => BadRequest(new { error = result.Error.Message }),
                        };
                        }

                        return Created($"/api/v1/assets/{result.Value}", new { id = result.Value });
                        }

                        /// <summary>
                              /// Update a asset
                              /// </summary>
                        [HttpPut("{id}")]
                        [PermissionRequired("assets.update")]
                        [ProducesResponseType(StatusCodes.Status204NoContent)]
                        [ProducesResponseType(StatusCodes.Status404NotFound)]
                        public async Task<IActionResult> UpdateAsset(
                              string id,
                              [FromBody] UpdateAssetRequest request,
                              CancellationToken ct = default)
                              {
                              var command = new UpdateAssetCommand(
                              id,
                              request.Name,
                              request.Description,
                              request.IsActive ?? true
                              );

                              var result = await _mediator.Send(command, ct);

                              if (!result.IsSuccess)
                              {
                              return result.Error.Type switch
                              {
                              ErrorType.Conflict => Conflict(new { error = result.Error.Message }),
                              ErrorType.NotFound => NotFound(new { error = result.Error.Message }),
                              _ => BadRequest(new { error = result.Error.Message }),
                              };
                              }

                              return NoContent();
                              }

                              /// <summary>
                                    /// Delete a asset (soft delete)
                                    /// </summary>
                              [HttpDelete("{id}")]
                              [PermissionRequired("assets.delete")]
                              [ProducesResponseType(StatusCodes.Status204NoContent)]
                              [ProducesResponseType(StatusCodes.Status404NotFound)]
                              public async Task<IActionResult> DeleteAsset(string id, CancellationToken ct =
                                    default)
                                    {
                                    var command = new DeleteAssetCommand(id);
                                    var result = await _mediator.Send(command, ct);

                                    return result.IsSuccess
                                    ? NoContent()
                                    : NotFound(new { error = result.Error.Message });
                                    }
                                    }
