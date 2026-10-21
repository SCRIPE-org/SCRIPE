using AstraFlow.Mediator;
using Core.Application.Abstractions;
using Core.Application.Caching;

namespace LookupFixture.Application.Commands;

/// <summary>
/// Create a new asset
/// </summary>
public sealed record CreateAssetCommand(
string Name,
string? Description
) : ICommand<string>, IRequireFeature, IInvalidatesCache
{
    public string RequiredFeatureName => "LookupFixture.Enabled";
    public string[] CachePrefixesToInvalidate => ["Assets:"];
}

/// <summary>
/// Update an existing asset
/// </summary>
public sealed record UpdateAssetCommand(
string Id,
string Name,
string? Description,
bool IsActive
) : ICommand, IRequireFeature, IInvalidatesCache
{
    public string RequiredFeatureName => "LookupFixture.Enabled";
    public string[] CachePrefixesToInvalidate => ["Assets:"];
}

/// <summary>
/// Delete a asset (soft delete)
/// </summary>
public sealed record DeleteAssetCommand(string Id) : ICommand, IRequireFeature, IInvalidatesCache
{
    public string RequiredFeatureName => "LookupFixture.Enabled";
    public string[] CachePrefixesToInvalidate => ["Assets:"];
}
