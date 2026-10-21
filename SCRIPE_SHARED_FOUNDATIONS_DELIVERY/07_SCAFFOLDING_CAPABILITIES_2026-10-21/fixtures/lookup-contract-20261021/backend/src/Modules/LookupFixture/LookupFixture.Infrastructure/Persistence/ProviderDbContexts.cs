using Core.Application.Abstractions;
using Core.Infrastructure.Database;
using Microsoft.EntityFrameworkCore;

namespace LookupFixture.Infrastructure.Persistence;

/// <summary>
/// SQL Server specific DbContext for LookupFixture module.
/// </summary>
public sealed class SqlServerLookupFixtureDbContext : LookupFixtureDbContext
{
    public SqlServerLookupFixtureDbContext(
        DbContextOptions<SqlServerLookupFixtureDbContext> options,
        DatabaseOptions databaseOptions,
        ICurrentUser? currentUser = null)
        : base(options, databaseOptions, currentUser)
    {
    }
}

/// <summary>
/// Oracle specific DbContext for LookupFixture module.
/// </summary>
public sealed class OracleLookupFixtureDbContext : LookupFixtureDbContext
{
    public OracleLookupFixtureDbContext(
        DbContextOptions<OracleLookupFixtureDbContext> options,
        DatabaseOptions databaseOptions,
        ICurrentUser? currentUser = null)
        : base(options, databaseOptions, currentUser)
    {
    }
}

/// <summary>
/// PostgreSQL specific DbContext for LookupFixture module.
/// </summary>
public sealed class PostgreSqlLookupFixtureDbContext : LookupFixtureDbContext
{
    public PostgreSqlLookupFixtureDbContext(
        DbContextOptions<PostgreSqlLookupFixtureDbContext> options,
        DatabaseOptions databaseOptions,
        ICurrentUser? currentUser = null)
        : base(options, databaseOptions, currentUser)
    {
    }
}
