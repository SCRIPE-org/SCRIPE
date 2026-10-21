using Core.Application.Abstractions.Seeding;

namespace LookupFixture.Infrastructure.Providers;

/// <summary>
/// LookupFixture module menu provider.
///
/// Declares an isolated workspace for LookupFixture in the Nexus primary rail.
/// Each workspace gets its own secondary-rail navigation, fully isolated from
/// the admin workspace unless you set Workspace.Key = "admin".
///
/// WORKSPACE KEY: "lookup-fixture"  |  SORT ORDER: 10 (adjust as needed)
///
/// MENU SMART-SYNC: The MenuItemSeeder uses Slug as the natural sync key.
/// New items are inserted; existing items update metadata but preserve
/// admin-set overrides (IsSystem = false on the MenuItem entity).
///
/// TO MERGE INTO ADMIN WORKSPACE: Change Key to "admin", NameEn to "Administration",
/// NameAr to "الإدارة", Icon to "ShieldCheck", SortOrder to 1, ColorHue to 270.
/// </summary>
public sealed class LookupFixtureMenuProvider : IModuleMenuProvider
{
    public string ModuleName => "LookupFixture";

    public WorkspaceDefinition Workspace => new(
        Key: "lookup-fixture",
        NameEn: "LookupFixture",
        NameAr: "LookupFixture",
        Icon: "LayoutGrid",
        SortOrder: 10,
        ColorHue: 220,
        ColorChroma: 0.18,
        Type: WorkspaceType.Module,
        ContextScope: WorkspaceContextScope.TenantOnly
        ,
        FeatureFlag: "LookupFixture.Access"
        ,
        HomeRoute: "/lookup-fixture"
                    );

    public IReadOnlyList<MenuItemDefinition> GetMenuItems() =>
        new List<MenuItemDefinition>
        {
            // ═══════════════════════════════════════════════════
            //  GROUP: Asset Management
            // ═══════════════════════════════════════════════════
            new(
                Slug: "lookup-fixture-group",
                NameEn: "LookupFixture",
                NameAr: "LookupFixture",
                Icon: "LayoutGrid",
                SortOrder: 1,
                Children: new List<MenuItemDefinition>
                {
                    new(Slug: "assets", NameEn: "Assets",
                        NameAr: "Assets",
                        Route: "/assets", Icon: "List", SortOrder: 1,
                        Resource: "assets"),
                }.AsReadOnly()
            ),
        }.AsReadOnly();
}
