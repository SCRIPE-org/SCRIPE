using Core.Domain.Abstractions;
using LookupFixture.Domain.Entities;

namespace LookupFixture.Domain.Interfaces;

using Entity = Entities.Asset;

/// <summary>
      /// Asset repository interface
      /// </summary>
public interface IAssetRepository : IRepository<Entity, Guid>
      {
      /// <summary>
            /// Get paginated list of assets with optional search
            /// </summary>
      Task<(IReadOnlyList<Entity> Items, int TotalCount)> GetPagedAsync(
            int page,
            int pageSize,
            string? search = null,
            CancellationToken ct = default
            );

      Task<(IReadOnlyList<Entity> Items, int TotalCount, bool MayHaveMoreResults)> GetLookupPagedAsync(
            int page, int pageSize, string? search, IReadOnlyList<Guid>? tenantIds,
            bool includePlatformRows, CancellationToken ct = default);

      Task<Entity?> GetLookupByIdAsync(Guid entityId, IReadOnlyList<Guid>? tenantIds,
            bool includePlatformRows, CancellationToken ct = default);

            /// <summary>
                  /// Check if a asset with the given name already exists
                  /// </summary>
            Task<bool> NameExistsAsync(string name, Guid? excludeId = null, CancellationToken ct = default);
                  }
