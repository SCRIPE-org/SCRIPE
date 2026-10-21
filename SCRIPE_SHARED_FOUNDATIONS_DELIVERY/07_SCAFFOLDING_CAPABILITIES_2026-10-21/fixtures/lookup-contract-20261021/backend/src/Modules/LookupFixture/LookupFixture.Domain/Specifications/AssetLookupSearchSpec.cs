using System.Linq.Expressions;
using Core.Domain.Abstractions;
using LookupFixture.Domain.Entities;

namespace LookupFixture.Domain.Specifications;

/// <summary>Explicit name-only search allowlist for the generated initial entity picker.</summary>
public sealed class AssetLookupSearchSpec : Specification<Asset>
{
    private readonly string _search;

    public AssetLookupSearchSpec(string search) => _search = search.Trim().ToLowerInvariant();

    public override Expression<Func<Asset, bool>> ToExpression() =>
        e => e.Name.ToLower().Contains(_search);
}
