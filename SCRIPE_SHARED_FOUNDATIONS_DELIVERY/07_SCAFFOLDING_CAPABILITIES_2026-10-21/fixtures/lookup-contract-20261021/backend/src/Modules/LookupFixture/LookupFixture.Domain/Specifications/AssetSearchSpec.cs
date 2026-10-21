using System.Linq.Expressions;
using Core.Domain.Abstractions;
using LookupFixture.Domain.Entities;

namespace LookupFixture.Domain.Specifications;

/// <summary>
      /// Search specification for Asset entities.
      /// Filters by Name or Description (case-insensitive contains).
      /// </summary>
public sealed class AssetSearchSpec : Specification<Asset>
      {
      private readonly string _search;

      public AssetSearchSpec(string search) => _search = search.ToLowerInvariant();

      public override Expression<Func<Asset, bool>> ToExpression() =>
            e =>
            e.Name.ToLower().Contains(_search)
            || (e.Description != null && e.Description.ToLower().Contains(_search));
            }