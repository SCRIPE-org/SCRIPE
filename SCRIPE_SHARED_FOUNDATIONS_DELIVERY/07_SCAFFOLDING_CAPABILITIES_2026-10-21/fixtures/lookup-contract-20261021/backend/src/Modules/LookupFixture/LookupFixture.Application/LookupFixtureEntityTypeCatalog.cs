using Core.Application.Abstractions;

namespace LookupFixture.Application;

/// <summary>
/// Registers LookupFixture's entity type(s) with the cross-module entity-type
/// registry (see Core.Application.Abstractions.IEntityTypeRegistry). Consumed by
/// Custom Fields and other cross-module features that resolve entity types by key.
/// </summary>
public sealed class LookupFixtureEntityTypeCatalog : IEntityTypeCatalog
{
    public void Register(IEntityTypeRegistry registry)
    {
        // TODO: DisplayNameAr below is a placeholder (same text as DisplayNameEn) --
        // the generator cannot translate an arbitrary entity name. Replace with a
        // real Arabic translation before this entity type ships.
        registry.Register("lookupfixture.asset", "LookupFixture", "Asset", "Asset", "assets");
    }
}
