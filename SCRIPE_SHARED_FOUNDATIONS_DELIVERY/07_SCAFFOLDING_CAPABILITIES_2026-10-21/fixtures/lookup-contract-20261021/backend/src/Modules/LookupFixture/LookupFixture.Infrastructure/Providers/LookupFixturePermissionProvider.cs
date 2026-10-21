using Core.Application.Abstractions.Seeding;

namespace LookupFixture.Infrastructure.Providers;

/// <summary>
/// LookupFixture module permission provider.
///
/// Owns all CRUD permissions for LookupFixture entities and supplies them
/// to the global PermissionSeeder via the IModulePermissionProvider DI pattern.
/// </summary>
public sealed class LookupFixturePermissionProvider : IModulePermissionProvider
{
    public string ModuleName => "LookupFixture";

    public IReadOnlyList<PermissionDefinition> GetPermissions() =>
        new List<PermissionDefinition>
        {
            // ── Asset Management ──
            new(
                Resource: "assets",
                Action: "view",
                DescriptionEn: "View the list of assets and their basic information.",
                DescriptionAr: "عرض قائمة Assets ومعلوماتهم الأساسية.",
                NameEn: "View Assets",
                NameAr: "عرض Assets",
                Category: "LookupFixture Management",
                RequiredModule: "LookupFixture"
            ),
            new(
                Resource: "assets",
                Action: "create",
                DescriptionEn: "Create new asset records.",
                DescriptionAr: "إنشاء سجلات Asset جديدة.",
                NameEn: "Create Asset",
                NameAr: "إنشاء Asset",
                Category: "LookupFixture Management",
                RequiredModule: "LookupFixture"
            ),
            new(
                Resource: "assets",
                Action: "update",
                DescriptionEn: "Modify existing asset details.",
                DescriptionAr: "تعديل تفاصيل Asset الحالي.",
                NameEn: "Update Asset",
                NameAr: "تعديل Asset",
                Category: "LookupFixture Management",
                RequiredModule: "LookupFixture"
            ),
            new(
                Resource: "assets",
                Action: "delete",
                DescriptionEn: "Delete a asset record (soft delete).",
                DescriptionAr: "حذف سجل Asset (حذف مؤقت).",
                NameEn: "Delete Asset",
                NameAr: "حذف Asset",
                Category: "LookupFixture Management",
                RequiredModule: "LookupFixture"
            ),
                    }.AsReadOnly();
}
