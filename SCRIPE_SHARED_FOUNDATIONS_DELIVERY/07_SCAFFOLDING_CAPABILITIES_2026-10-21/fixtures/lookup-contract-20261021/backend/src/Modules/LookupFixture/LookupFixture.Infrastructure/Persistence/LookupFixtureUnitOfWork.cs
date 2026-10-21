using Core.Infrastructure.Persistence;
using LookupFixture.Application.Abstractions;

namespace LookupFixture.Infrastructure.Persistence;

/// <summary>
      /// LookupFixture-specific Unit of Work.
      /// Extends the core UnitOfWork to strictly inject and wrap LookupFixtureDbContext.
      /// </summary>
public sealed class LookupFixtureUnitOfWork : UnitOfWork, ILookupFixtureUnitOfWork
{
public LookupFixtureUnitOfWork(LookupFixtureDbContext context) : base(context)
{
}
}