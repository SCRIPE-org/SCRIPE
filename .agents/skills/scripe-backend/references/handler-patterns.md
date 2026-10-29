# SCRIPE Backend Handler & CQRS Reference Patterns

Standards for implementing AstraFlow CQRS command and query handlers returning `Result<T>`.

---

## 1. Command Handler Pattern (State Mutation)

```csharp
namespace Scripe.Module.Venue.Application.Commands;

public record CreateCourtCommand(
    string Name,
    CourtSurface Surface,
    decimal HourlyRate,
    bool IsIndoor) : ICommand<Result<CourtResponse>>;

public class CreateCourtCommandHandler : ICommandHandler<CreateCourtCommand, Result<CourtResponse>>
{
    private readonly ICourtRepository _courtRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateCourtCommandHandler(
        ICourtRepository courtRepository,
        IUnitOfWork unitOfWork)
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

        return Result<CourtResponse>.Success(CourtMapper.ToResponse(court));
    }
}
```

---

## 2. Query Handler Pattern (Data Retrieval)

```csharp
namespace Scripe.Module.Venue.Application.Queries;

public record GetCourtByIdQuery(Guid Id) : IQuery<Result<CourtResponse>>;

public class GetCourtByIdQueryHandler : IQueryHandler<GetCourtByIdQuery, Result<CourtResponse>>
{
    private readonly ICourtRepository _courtRepository;

    public GetCourtByIdQueryHandler(ICourtRepository courtRepository)
    {
        _courtRepository = courtRepository;
    }

    public async Task<Result<CourtResponse>> Handle(GetCourtByIdQuery request, CancellationToken ct)
    {
        var court = await _courtRepository.GetByIdAsync(request.Id, ct);
        if (court == null)
        {
            return Result<CourtResponse>.Fail("Court not found.");
        }

        return Result<CourtResponse>.Success(CourtMapper.ToResponse(court));
    }
}
```

---

## 3. Background Worker Pattern (`IAutoRegisteredJob`)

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
