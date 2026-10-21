using Core.Application.Abstractions;
using Core.Application.Common;
using NSubstitute;
using LookupFixture.Application.Services;
using LookupFixture.Domain.Interfaces;

namespace LookupFixture.Application.Tests.Services;

public sealed class AssetEntityLookupProviderTests
{
    private const string EntityKey = "lookupfixture.asset";
    private const string Resource = "assets";
    private static readonly Guid TenantId = Guid.Parse("11111111-1111-1111-1111-111111111111");
    private static readonly Guid ChildTenantId = Guid.Parse("22222222-2222-2222-2222-222222222222");

    private readonly IAssetRepository _repository = Substitute.For<IAssetRepository>();
    private readonly IRestrictedFieldsResolver _restrictedFields = Substitute.For<IRestrictedFieldsResolver>();
    private readonly AssetEntityLookupProvider _provider;

    public AssetEntityLookupProviderTests()
    {
        _restrictedFields.GetRestrictedFieldsAsync(Resource, Arg.Any<CancellationToken>())
            .Returns(Task.FromResult(new HashSet<string>(StringComparer.OrdinalIgnoreCase)));
        _provider = new AssetEntityLookupProvider(_repository, _restrictedFields);
    }

    [Fact]
    public void Provider_declares_both_required_registry_safety_guards()
    {
        Assert.True(_provider.EnforcesScopeInSearchQuery);
        Assert.True(_provider.EnforcesFieldVisibilityForResolution);
    }

    [Fact]
    public async Task Search_pushes_authorized_tenant_scope_to_repository()
    {
        _repository.GetLookupPagedAsync(Arg.Any<int>(), Arg.Any<int>(), Arg.Any<string?>(),
                Arg.Any<IReadOnlyList<Guid>?>(), Arg.Any<bool>(), Arg.Any<CancellationToken>())
            .Returns(Task.FromResult<(IReadOnlyList<Asset>, int, bool)>((Array.Empty<Asset>(), 0, false)));

        var scope = EntityLookupScope.ForTenants([TenantId, ChildTenantId]);
        var page = await _provider.SearchAsync(new EntityLookupRequest(EntityKey, "sample", 2, 20), scope, default);

        Assert.Empty(page.Items);
        await _repository.Received(1).GetLookupPagedAsync(2, 20, "sample",
            Arg.Is<IReadOnlyList<Guid>?>(ids => ids != null && ids.SequenceEqual([TenantId, ChildTenantId])),
            false, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Resolve_pushes_the_exact_authorized_hierarchy_scope_to_repository()
    {
        var entityId = Guid.NewGuid();
        var tenantIds = new[] { TenantId, ChildTenantId };
        _repository.GetLookupByIdAsync(entityId, Arg.Any<IReadOnlyList<Guid>?>(), Arg.Any<bool>(), Arg.Any<CancellationToken>())
            .Returns(Task.FromResult<Asset?>(null));

        var resolved = await _provider.ResolveAsync(
            EntityKey, entityId, EntityLookupScope.ForTenants(tenantIds), default);

        Assert.Null(resolved);
        await _repository.Received(1).GetLookupByIdAsync(entityId,
            Arg.Is<IReadOnlyList<Guid>?>(ids => ids != null && ids.SequenceEqual(tenantIds)),
            false, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Search_passes_platform_scope_without_inventing_tenant_ids()
    {
        _repository.GetLookupPagedAsync(Arg.Any<int>(), Arg.Any<int>(), Arg.Any<string?>(),
                Arg.Any<IReadOnlyList<Guid>?>(), Arg.Any<bool>(), Arg.Any<CancellationToken>())
            .Returns(Task.FromResult<(IReadOnlyList<Asset>, int, bool)>((Array.Empty<Asset>(), 0, false)));

        var page = await _provider.SearchAsync(
            new EntityLookupRequest(EntityKey, "sample", 1, 20), EntityLookupScope.PlatformWide, default);

        Assert.Empty(page.Items);
        await _repository.Received(1).GetLookupPagedAsync(1, 20, "sample", null, true,
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Search_propagates_candidate_truncation_signal()
    {
        _repository.GetLookupPagedAsync(Arg.Any<int>(), Arg.Any<int>(), Arg.Any<string?>(),
                Arg.Any<IReadOnlyList<Guid>?>(), Arg.Any<bool>(), Arg.Any<CancellationToken>())
            .Returns(Task.FromResult<(IReadOnlyList<Asset>, int, bool)>((Array.Empty<Asset>(), 500, true)));

        var page = await _provider.SearchAsync(
            new EntityLookupRequest(EntityKey, null, 1, 20), EntityLookupScope.ForTenants([TenantId]), default);

        Assert.True(page.MayHaveMoreResults);
        Assert.Equal(500, page.TotalCount);
    }

    [Fact]
    public async Task Restricted_search_or_projection_field_stops_before_repository_query()
    {
        _restrictedFields.GetRestrictedFieldsAsync(Resource, Arg.Any<CancellationToken>())
            .Returns(Task.FromResult(new HashSet<string>([nameof(Asset.Name)], StringComparer.OrdinalIgnoreCase)));

        var page = await _provider.SearchAsync(
            new EntityLookupRequest(EntityKey, "sample", 1, 10), EntityLookupScope.ForTenants([TenantId]), default);

        Assert.Empty(page.Items);
        await _repository.DidNotReceive().GetLookupPagedAsync(Arg.Any<int>(), Arg.Any<int>(), Arg.Any<string?>(),
            Arg.Any<IReadOnlyList<Guid>?>(), Arg.Any<bool>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Unknown_key_and_restricted_by_id_projection_fail_closed()
    {
        var unknown = await _provider.SearchAsync(
            new EntityLookupRequest("other.entity", null, 1, 10), EntityLookupScope.ForTenants([TenantId]), default);
        Assert.Empty(unknown.Items);

        _restrictedFields.GetRestrictedFieldsAsync(Resource, Arg.Any<CancellationToken>())
            .Returns(Task.FromResult(new HashSet<string>([nameof(Asset.Name)], StringComparer.OrdinalIgnoreCase)));
        var resolved = await _provider.ResolveAsync(EntityKey, Guid.NewGuid(), EntityLookupScope.ForTenants([TenantId]), default);

        Assert.Null(resolved);
        await _repository.DidNotReceive().GetLookupByIdAsync(Arg.Any<Guid>(), Arg.Any<IReadOnlyList<Guid>?>(), Arg.Any<bool>(), Arg.Any<CancellationToken>());
    }
}
