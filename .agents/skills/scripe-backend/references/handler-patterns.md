# SCRIPE Backend Handler & CQRS Reference Patterns

Standards for implementing AstraFlow 2.2.0 CQRS command and query handlers returning `Result<T>`.

---

## 1. Command Handler Pattern (State Mutation)

In SCRIPE, `ICommand<TResult>` is defined in `Core.Application.Abstractions` as `IRequest<Result<TResult>>`. Therefore, command records must specify `ICommand<TResponse>` directly—**never wrap with `Result<T>`** to prevent double-wrapping `Result<Result<T>>`. Handlers implement `IRequestHandler<TCommand, Result<TResponse>>` from `AstraFlow.Mediator`.

```csharp
using AstraFlow.Mediator;
using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Idempotency;
using Scripe.Module.Venue.Application.DTOs;
using Scripe.Module.Venue.Application.Mapping;
using Scripe.Module.Venue.Domain.Entities;
using Scripe.Module.Venue.Domain.Events;
using Scripe.Module.Venue.Domain.Interfaces;

namespace Scripe.Module.Venue.Application.Commands;

public sealed record CreateCourtCommand(
    string Name,
    CourtSurface Surface,
    decimal HourlyRate,
    bool IsIndoor,
    string? IdempotencyKey = null
) : ICommand<CourtResponse>, IIdempotentCommand
{
    public string? IdempotencyKey { get; init; } = IdempotencyContext.ResolveAmbientKey(IdempotencyKey);
}

public sealed class CreateCourtCommandHandler : IRequestHandler<CreateCourtCommand, Result<CourtResponse>>
{
    private readonly ICourtRepository _courtRepository;
    private readonly IVenueUnitOfWork _unitOfWork;

    public CreateCourtCommandHandler(
        ICourtRepository courtRepository,
        IVenueUnitOfWork unitOfWork)
    {
        _courtRepository = courtRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<CourtResponse>> Handle(CreateCourtCommand request, CancellationToken ct)
    {
        // Business Invariant Guard: Return Result.Fail, NEVER throw business exceptions
        if (await _courtRepository.ExistsByNameAsync(request.Name, ct))
        {
            return Result<CourtResponse>.Fail($"Court with name '{request.Name}' already exists.");
        }

        var court = new Court
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Surface = request.Surface,
            HourlyRate = request.HourlyRate,
            IsIndoor = request.IsIndoor
        };

        // Domain event dispatched via Outbox after SaveChangesAsync
        court.AddDomainEvent(new CourtCreatedEvent(court.Id, court.Name));

        await _courtRepository.AddAsync(court, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        // Compile-time source generated mapping via [AstraGenerateMapping]
        return Result<CourtResponse>.Success(CourtMapper.ToResponse(court));
    }
}
```

---

## 2. Query Handler Pattern (Data Retrieval)

Queries implement `IQuery<TResponse>` and handlers implement `IRequestHandler<TQuery, TResponse>` from `AstraFlow.Mediator`. All read-only queries **MUST** utilize `.AsNoTracking()`.

```csharp
using AstraFlow.Mediator;
using Core.Application.Abstractions;
using Core.Application.Common;
using Scripe.Module.Venue.Application.DTOs;
using Scripe.Module.Venue.Application.Mapping;
using Scripe.Module.Venue.Domain.Interfaces;

namespace Scripe.Module.Venue.Application.Queries;

public sealed record GetCourtByIdQuery(Guid Id) : IQuery<Result<CourtResponse>>;

public sealed class GetCourtByIdQueryHandler : IRequestHandler<GetCourtByIdQuery, Result<CourtResponse>>
{
    private readonly ICourtRepository _courtRepository;

    public GetCourtByIdQueryHandler(ICourtRepository courtRepository)
    {
        _courtRepository = courtRepository;
    }

    public async Task<Result<CourtResponse>> Handle(GetCourtByIdQuery request, CancellationToken ct)
    {
        // ICourtRepository.GetByIdAsync enforces AsNoTracking()
        var court = await _courtRepository.GetByIdAsync(request.Id, ct);
        if (court == null)
        {
            return Result<CourtResponse>.Fail("Court not found.");
        }

        // Compile-time source generated mapping via [AstraGenerateMapping]
        return Result<CourtResponse>.Success(CourtMapper.ToResponse(court));
    }
}
```

---

## 3. Domain Event & Notification Handler Pattern

Domain events reside in `{Module}.Domain/Events/` and reference `AstraFlow.Contracts` directly. Handlers reside in `{Module}.Application/EventHandlers/` and implement `INotificationHandler<T>` from `AstraFlow.Mediator`.

```csharp
// 1. Domain Event (Scripe.Module.Venue.Domain/Events/CourtCreatedEvent.cs)
using AstraFlow.Contracts;

namespace Scripe.Module.Venue.Domain.Events;

public sealed record CourtCreatedEvent(Guid CourtId, string Name) : INotification;

// 2. Notification Handler (Scripe.Module.Venue.Application/EventHandlers/CourtCreatedEventHandler.cs)
using AstraFlow.Mediator;
using Microsoft.Extensions.Logging;
using Scripe.Module.Venue.Domain.Events;

namespace Scripe.Module.Venue.Application.EventHandlers;

public sealed class CourtCreatedEventHandler : INotificationHandler<CourtCreatedEvent>
{
    private readonly ILogger<CourtCreatedEventHandler> _logger;

    public CourtCreatedEventHandler(ILogger<CourtCreatedEventHandler> logger)
    {
        _logger = logger;
    }

    public Task Handle(CourtCreatedEvent notification, CancellationToken ct)
    {
        _logger.LogInformation("Domain event handled: Court {CourtId} created ({Name})", notification.CourtId, notification.Name);
        return Task.CompletedTask;
    }
}
```

---

## 4. Compile-Time Source Generated Mapper Pattern (`[AstraGenerateMapping]`)

Mappers reside in `{Module}.Application/Mapping/` as static partial classes with `[AstraGenerateMapping]` methods. The Roslyn incremental source generator emits direct scalar property assignments at compile-time with zero runtime reflection.

```csharp
using AstraFlow.Mapper;
using Scripe.Module.Venue.Application.DTOs;

namespace Scripe.Module.Venue.Application.Mapping;

using Entity = Scripe.Module.Venue.Domain.Entities.Court;

public static partial class CourtMapper
{
    [AstraGenerateMapping]
    public static partial CourtResponse ToResponse(Entity entity);

    [AstraGenerateMapping]
    public static partial CourtListResponse ToListResponse(Entity entity);
}
```

> **Prerequisite:** The target `Application.csproj` must reference `AstraFlow.Generators`:  
> `<PackageReference Include="AstraFlow.Generators" OutputItemType="Analyzer" ReferenceOutputAssembly="false" PrivateAssets="all" />`

---

## 5. Unit Testing Handlers with `AstraFlow.Testing`

Unit tests utilize `AstraFlow.Testing` doubles (`FakeMediator`, `FakeSender`, `FakePublisher`, `HandlerTestHarness`) rather than mock objects:

```csharp
using AstraFlow.Testing;
using Xunit;

public class CreateCourtCommandHandlerTests
{
    [Fact]
    public async Task Handle_ReturnsSuccess_WhenValid()
    {
        var fakeSender = new FakeSender();
        fakeSender.RegisterResponse<CreateCourtCommand, Result<CourtResponse>>(
            Result<CourtResponse>.Success(new CourtResponse { Id = Guid.NewGuid(), Name = "Center Court" }));

        var response = await fakeSender.Send(new CreateCourtCommand("Center Court", CourtSurface.Hard, 100m, false));
        Assert.True(response.IsSuccess);
        Assert.Equal("Center Court", response.Value.Name);
    }
}
```

---

## 6. Background Worker Pattern (`IAutoRegisteredJob`)

Background jobs automatically register with DI and the scheduler:

```csharp
namespace Scripe.Module.Venue.Infrastructure.Jobs;

public class ExpireUnpaidReservationsJob : IAutoRegisteredJob
{
    private readonly IReservationRepository _reservations;
    private readonly ILogger<ExpireUnpaidReservationsJob> _logger;

    public ExpireUnpaidReservationsJob(
        IReservationRepository reservations,
        ILogger<ExpireUnpaidReservationsJob> logger)
    {
        _reservations = reservations;
        _logger = logger;
    }

    public string CronExpression => "0 */15 * * *"; // Every 15 minutes

    public async Task ExecuteAsync(CancellationToken ct)
    {
        _logger.LogInformation("Checking for expired reservations at {Time}", DateTime.UtcNow);
        await _reservations.ExpireOverduePendingAsync(DateTime.UtcNow.AddMinutes(-30), ct);
    }
}
```
