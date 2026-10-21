using Core.Domain.Abstractions;

namespace LookupFixture.Application.Abstractions;

/// <summary>
      /// Module-specific Unit of Work to prevent DI collisions in multi-database architectures.
      /// Ensures that LookupFixture module handlers strictly commit transactions to the LookupFixtureDbContext.
      /// </summary>
public interface ILookupFixtureUnitOfWork : IUnitOfWork
{
}