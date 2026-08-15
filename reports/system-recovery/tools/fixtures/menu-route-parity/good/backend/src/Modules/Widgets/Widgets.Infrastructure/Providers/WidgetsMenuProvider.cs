using Core.Application.Abstractions.Seeding;

namespace Widgets.Infrastructure.Providers;

public sealed class WidgetsMenuProvider : IModuleMenuProvider
{
    public string ModuleName => "Widgets";

    public WorkspaceDefinition Workspace => new(
        Key: "widgets",
        NameEn: "Widgets",
        NameAr: "Widgets",
        HomeRoute: "/widgets"
    );

    public IReadOnlyList<MenuItemDefinition> GetMenuItems() =>
        new List<MenuItemDefinition>
        {
            new(
                Slug: "widgets-list",
                NameEn: "Widgets",
                NameAr: "Widgets",
                Route: "/widgets",
                SortOrder: 1
            ),
        }.AsReadOnly();
}
