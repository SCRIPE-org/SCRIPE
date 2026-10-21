using System.Reflection;
using AstraFlow.Mapper;
using Microsoft.Extensions.DependencyInjection;
using Core.Application.Abstractions;
using LookupFixture.Application.Services;

namespace LookupFixture.Application;

/// <summary>
/// LookupFixture Application layer DI registration
/// </summary>
public static class DependencyInjection
{
    /// <summary>
    /// Add LookupFixture Application services.
    /// </summary>
    public static IServiceCollection AddLookupFixtureApplication(
        this IServiceCollection services)
    {
        // ── Entity-Type Registry (cross-module entity-type catalog) ────────────
        services.AddSingleton<IEntityTypeCatalog, LookupFixtureEntityTypeCatalog>();
        services.AddScoped<IEntityExistenceChecker, LookupFixtureEntityExistenceChecker>();

        services.AddScoped<IObjectMappingRule, Mapping.AssetMappingRule>();

        return services;
    }

    /// <summary>
    /// Get assembly for SCRIPE mediator registration
    /// </summary>
    public static Assembly GetAssembly() => typeof(DependencyInjection).Assembly;
}
