using Core.Domain.Abstractions;
using Core.Application.Abstractions.Seeding;
using Core.Infrastructure;
using Core.Infrastructure.Architecture;
using Core.Infrastructure.BackgroundJobs;
using Core.Infrastructure.Database;
using Core.Infrastructure.Persistence;
using LookupFixture.Application;
using LookupFixture.Application.Abstractions;
using LookupFixture.Application.Services;
using LookupFixture.Domain.Interfaces;
using LookupFixture.Infrastructure.BackgroundJobs;
using LookupFixture.Infrastructure.Providers;
using LookupFixture.Infrastructure.Persistence;
using LookupFixture.Infrastructure.Persistence.Repositories;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace LookupFixture.Infrastructure;

/// <summary>
/// LookupFixture module dependency injection registration.
/// NOTE: Audit logs and notifications are centralized in the Identity module.
/// This module does NOT register IAuditDbContext or INotificationDbContext.
/// </summary>
public static class DependencyInjection
{
    /// <summary>
    /// Add LookupFixture module services
    /// </summary>
    public static IServiceCollection AddLookupFixtureModule(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // Register Application services (mapping rules)
        services.AddLookupFixtureApplication();

        // Multi-Database Architecture
        services.AddModuleMultiProviderDatabase<
            LookupFixtureDbContext,
            SqlServerLookupFixtureDbContext,
            OracleLookupFixtureDbContext,
            PostgreSqlLookupFixtureDbContext
        >(configuration, "LookupFixture");

        // Register LookupFixture context in the outbox processing registry
        services.AddOutboxProcessing<LookupFixtureDbContext>();

        // Register UnitOfWork for LookupFixture context
        services.AddScoped<ILookupFixtureUnitOfWork, LookupFixtureUnitOfWork>();

        // Register repositories
        services.AddScoped<IAssetRepository, AssetRepository>();
        services.AddScoped<Core.Application.Abstractions.IEntityLookupProvider, AssetEntityLookupProvider>();

        // Register soft-delete cleanup background job (IAutoRegisteredJob — auto-discovered by all providers)
        services.AddScoped<LookupFixtureSoftDeleteCleanupJob>();
        services.AddScoped<IAutoRegisteredJob>(sp =>
            sp.GetRequiredService<LookupFixtureSoftDeleteCleanupJob>());

        // Register module in the Module Registry
        services.AddSingleton<IModuleRegistration>(new LookupFixtureModuleRegistration());

        // Register module seeder for CLI seed command (scripe db seed)
        services.AddSingleton<IModuleSeeder, LookupFixtureModuleSeeder>();

        // Register permission + menu providers (auto-discovered by DatabaseSeeder at startup)
        // The DatabaseSeeder calls GetServices<IModulePermissionProvider>() and
        // GetServices<IModuleMenuProvider>() — no manual edits to PermissionSeeder.cs needed.
        services.AddSingleton<IModulePermissionProvider, LookupFixturePermissionProvider>();
        services.AddSingleton<IModuleMenuProvider, LookupFixtureMenuProvider>();

        return services;
    }
}

/// <summary>
/// LookupFixture module registration (auto-registers in ModuleRegistry at startup)
/// </summary>
internal class LookupFixtureModuleRegistration : IModuleRegistration
{
    public void Register(ModuleRegistry registry)
    {
        registry.Register("LookupFixture", "/api/v1/assets", "1.0");
    }
}
