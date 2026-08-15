using Core.Application.Abstractions.Seeding;

namespace Gadgets.Infrastructure.Providers;

// BUG: declares routes with no matching frontend page at all -- matches F-08's
// OrganizationCore shape (a module with menu entries but zero frontend build).
public sealed class GadgetsMenuProvider : IModuleMenuProvider
{
    public string ModuleName => "Gadgets";

    public WorkspaceDefinition Workspace => new(
        Key: "gadgets",
        NameEn: "Gadgets",
        NameAr: "Gadgets",
        HomeRoute: "/gadgets"
    );

    public IReadOnlyList<MenuItemDefinition> GetMenuItems() =>
        new List<MenuItemDefinition>
        {
            new(
                Slug: "gadgets-list",
                NameEn: "Gadgets",
                NameAr: "Gadgets",
                Route: "/gadgets/list",
                SortOrder: 1
            ),
        }.AsReadOnly();
}
