using Core.Application.Abstractions;
using Core.Infrastructure.Database;
using LookupFixture.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LookupFixture.Infrastructure.Persistence;

/// <summary>
    /// /// LookupFixture module database context.
    /// /// NOTE: Audit logs and notifications are centralized in the Identity module.
    /// /// This DbContext does NOT implement IAuditDbContext or INotificationDbContext.
    /// /// </summary>
public abstract class LookupFixtureDbContext : BaseDbContext
{
public LookupFixtureDbContext(
DbContextOptions options,
DatabaseOptions databaseOptions,
ICurrentUser? currentUser = null)
: base(options, databaseOptions, currentUser)
{
}

    /// <summary>
    /// The logical module name used for schema and connection resolution.
    /// </summary>
    protected override string? ModuleName => "LookupFixture";

    /// <summary>
    /// Dedicated schema for the LookupFixture module (default: "lookupfixture").
    /// </summary>
    protected override string? Schema => base.Schema ?? "lookupfixture";

// ── DbSets ──────────────────────────────────────────────
public DbSet<Asset> Assets => Set<Asset>();

                protected override void OnModelCreating(ModelBuilder modelBuilder)
                {
                base.OnModelCreating(modelBuilder);
                modelBuilder.ApplyConfigurationsFromAssembly(typeof(LookupFixtureDbContext).Assembly);
                ApplyTenantFilters(modelBuilder);
                ApplyRowSecurityFilters(modelBuilder);
                }
                }
