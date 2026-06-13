# Signup & Onboarding Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the hardcoded signup discovery + static recommendation scorer with a fully data-driven Intelligence Engine, rebuild every signup step with Aurora Refined visuals (dark+light, EN/AR+RTL, spring motion), and add a platform-only admin area to manage questions and rules — all on existing clean-architecture rails.

**Architecture:** Phase 1 extends the Entitlements module with 4 new entities + 3-provider migrations + public onboarding endpoints + idempotent seeders that migrate today's hardcoded content. Phase 2 wires the platform-only admin (permissions, menu, controllers, frontend CRUD pages). Phase 3 rebuilds the entire frontend experience consuming the engine, with Aurora Refined theming.

**Tech Stack:**  
Backend: .NET 10, EF Core 9, Clean Architecture (DDD/CQRS/AstraFlow), MediatR, FluentValidation, SQL Server + Oracle + PostgreSQL migrations.  
Frontend: Next.js 16 App Router, Framer Motion, Tailwind CSS v3, shadcn/ui, TanStack Query, Zustand, Lucide icons, Zod.

---

## PHASE 1 — ENGINE BACKEND

### Task 1: Domain Entity — `OnboardingQuestion`

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/OnboardingQuestion.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/OnboardingAnswerOption.cs`

**Step 1: Write domain entities**

Create `OnboardingQuestion.cs`:
```csharp
using Core.Domain.Primitives;

namespace Entitlements.Domain.Entities;

public sealed class OnboardingQuestion : AuditableEntity<Guid>
{
    public string Key { get; private set; } = default!;
    public Guid? EditionCategoryId { get; private set; }
    public QuestionType QuestionType { get; private set; }
    public int MinSelections { get; private set; }
    public int MaxSelections { get; private set; }
    public bool IsRequired { get; private set; }
    public int SortOrder { get; private set; }
    public string? DependsOnQuestionKey { get; private set; }
    public string? DependsOnAnswerValue { get; private set; }
    public string LabelEn { get; private set; } = default!;
    public string LabelAr { get; private set; } = default!;
    public string? HintEn { get; private set; }
    public string? HintAr { get; private set; }
    public string? IconKey { get; private set; }
    public bool IsActive { get; private set; }
    public bool IsSystem { get; private set; }

    public virtual EditionCategory? EditionCategory { get; private set; }
    public virtual ICollection<OnboardingAnswerOption> Options { get; private set; } = new List<OnboardingAnswerOption>();

    private OnboardingQuestion() { }

    public static OnboardingQuestion Create(
        string key, Guid? editionCategoryId, QuestionType questionType,
        int minSelections, int maxSelections, bool isRequired, int sortOrder,
        string labelEn, string labelAr, string? hintEn = null, string? hintAr = null,
        string? iconKey = null, string? dependsOnQuestionKey = null, string? dependsOnAnswerValue = null,
        bool isSystem = false)
    {
        return new OnboardingQuestion
        {
            Id = Guid.NewGuid(),
            Key = key,
            EditionCategoryId = editionCategoryId,
            QuestionType = questionType,
            MinSelections = minSelections,
            MaxSelections = maxSelections,
            IsRequired = isRequired,
            SortOrder = sortOrder,
            LabelEn = labelEn,
            LabelAr = labelAr,
            HintEn = hintEn,
            HintAr = hintAr,
            IconKey = iconKey,
            DependsOnQuestionKey = dependsOnQuestionKey,
            DependsOnAnswerValue = dependsOnAnswerValue,
            IsActive = true,
            IsSystem = isSystem
        };
    }

    public void Update(string labelEn, string labelAr, string? hintEn, string? hintAr,
        string? iconKey, int sortOrder, bool isActive)
    {
        LabelEn = labelEn;
        LabelAr = labelAr;
        HintEn = hintEn;
        HintAr = hintAr;
        IconKey = iconKey;
        SortOrder = sortOrder;
        IsActive = isActive;
    }
}

public enum QuestionType { SingleSelect = 0, MultiSelect = 1 }
```

Create `OnboardingAnswerOption.cs`:
```csharp
using Core.Domain.Primitives;

namespace Entitlements.Domain.Entities;

public sealed class OnboardingAnswerOption : AuditableEntity<Guid>
{
    public Guid OnboardingQuestionId { get; private set; }
    public string Value { get; private set; } = default!;
    public string LabelEn { get; private set; } = default!;
    public string LabelAr { get; private set; } = default!;
    public string? SublabelEn { get; private set; }
    public string? SublabelAr { get; private set; }
    public string? IconKey { get; private set; }
    public int SortOrder { get; private set; }
    public int SignalWeight { get; private set; }
    public bool IsActive { get; private set; }

    public virtual OnboardingQuestion Question { get; private set; } = default!;

    private OnboardingAnswerOption() { }

    public static OnboardingAnswerOption Create(
        Guid questionId, string value, string labelEn, string labelAr,
        string? sublabelEn = null, string? sublabelAr = null,
        string? iconKey = null, int sortOrder = 0, int signalWeight = 0)
    {
        return new OnboardingAnswerOption
        {
            Id = Guid.NewGuid(),
            OnboardingQuestionId = questionId,
            Value = value,
            LabelEn = labelEn,
            LabelAr = labelAr,
            SublabelEn = sublabelEn,
            SublabelAr = sublabelAr,
            IconKey = iconKey,
            SortOrder = sortOrder,
            SignalWeight = signalWeight,
            IsActive = true
        };
    }

    public void Update(string labelEn, string labelAr, string? sublabelEn, string? sublabelAr,
        string? iconKey, int sortOrder, int signalWeight, bool isActive)
    {
        LabelEn = labelEn;
        LabelAr = labelAr;
        SublabelEn = sublabelEn;
        SublabelAr = sublabelAr;
        IconKey = iconKey;
        SortOrder = sortOrder;
        SignalWeight = signalWeight;
        IsActive = isActive;
    }
}
```

**Step 2: Verify build**
```
cd SCRIPE-Backend && dotnet build --no-restore 2>&1 | tail -5
```
Expected: 0 Error(s)

**Step 3: Commit**
```bash
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/OnboardingQuestion.cs
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/OnboardingAnswerOption.cs
git commit -m "feat(entitlements): add OnboardingQuestion and OnboardingAnswerOption domain entities"
```

---

### Task 2: Domain Entities — `RecommendationRule` + `SignupSessionAnswer`

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/RecommendationRule.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/SignupSessionAnswer.cs`

**Step 1: Write entities**

Create `RecommendationRule.cs`:
```csharp
using Core.Domain.Primitives;

namespace Entitlements.Domain.Entities;

public sealed class RecommendationRule : AuditableEntity<Guid>
{
    public string Name { get; private set; } = default!;
    public Guid? EditionCategoryId { get; private set; }
    public string ConditionJson { get; private set; } = default!;
    public int? RecommendedTierLevel { get; private set; }
    public Guid? RecommendedEditionId { get; private set; }
    public int ScoreBonus { get; private set; }
    public string ReasonEn { get; private set; } = default!;
    public string ReasonAr { get; private set; } = default!;
    public int Priority { get; private set; }
    public bool IsActive { get; private set; }
    public bool IsSystem { get; private set; }

    public virtual EditionCategory? EditionCategory { get; private set; }
    public virtual Edition? RecommendedEdition { get; private set; }

    private RecommendationRule() { }

    public static RecommendationRule Create(
        string name, Guid? editionCategoryId, string conditionJson,
        int? recommendedTierLevel, Guid? recommendedEditionId,
        int scoreBonus, string reasonEn, string reasonAr,
        int priority, bool isSystem = false)
    {
        return new RecommendationRule
        {
            Id = Guid.NewGuid(),
            Name = name,
            EditionCategoryId = editionCategoryId,
            ConditionJson = conditionJson,
            RecommendedTierLevel = recommendedTierLevel,
            RecommendedEditionId = recommendedEditionId,
            ScoreBonus = scoreBonus,
            ReasonEn = reasonEn,
            ReasonAr = reasonAr,
            Priority = priority,
            IsActive = true,
            IsSystem = isSystem
        };
    }

    public void Update(string conditionJson, int? recommendedTierLevel, Guid? recommendedEditionId,
        int scoreBonus, string reasonEn, string reasonAr, int priority, bool isActive)
    {
        ConditionJson = conditionJson;
        RecommendedTierLevel = recommendedTierLevel;
        RecommendedEditionId = recommendedEditionId;
        ScoreBonus = scoreBonus;
        ReasonEn = reasonEn;
        ReasonAr = reasonAr;
        Priority = priority;
        IsActive = isActive;
    }
}
```

Create `SignupSessionAnswer.cs`:
```csharp
using Core.Domain.Primitives;

namespace Entitlements.Domain.Entities;

public sealed class SignupSessionAnswer : Entity<Guid>
{
    public string SignupSessionRef { get; private set; } = default!;
    public string QuestionKey { get; private set; } = default!;
    public string ValueJson { get; private set; } = default!;
    public DateTime AnsweredAt { get; private set; }

    private SignupSessionAnswer() { }

    public static SignupSessionAnswer Create(string sessionRef, string questionKey, string valueJson)
    {
        return new SignupSessionAnswer
        {
            Id = Guid.NewGuid(),
            SignupSessionRef = sessionRef,
            QuestionKey = questionKey,
            ValueJson = valueJson,
            AnsweredAt = DateTime.UtcNow
        };
    }
}
```

**Step 2: Build + commit**
```bash
dotnet build --no-restore 2>&1 | tail -5
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/RecommendationRule.cs
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/SignupSessionAnswer.cs
git commit -m "feat(entitlements): add RecommendationRule and SignupSessionAnswer domain entities"
```

---

### Task 3: Repository Interfaces (Domain Layer)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Interfaces/IOnboardingQuestionRepository.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Interfaces/IRecommendationRuleRepository.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Interfaces/ISignupSessionAnswerRepository.cs`

**Step 1: First read an existing repository interface** to match the exact style. Look at:
`SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Interfaces/IEditionRepository.cs`

**Step 2: Write interfaces**

`IOnboardingQuestionRepository.cs`:
```csharp
using Entitlements.Domain.Entities;

namespace Entitlements.Domain.Interfaces;

public interface IOnboardingQuestionRepository
{
    Task<OnboardingQuestion?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<OnboardingQuestion?> GetByKeyAsync(string key, CancellationToken ct = default);
    Task<IReadOnlyList<OnboardingQuestion>> GetFlowQuestionsAsync(Guid? categoryId, string lang, CancellationToken ct = default);
    Task<IReadOnlyList<OnboardingQuestion>> GetAllAsync(CancellationToken ct = default);
    Task AddAsync(OnboardingQuestion entity, CancellationToken ct = default);
    void Update(OnboardingQuestion entity);
    void Remove(OnboardingQuestion entity);
}
```

`IRecommendationRuleRepository.cs`:
```csharp
using Entitlements.Domain.Entities;

namespace Entitlements.Domain.Interfaces;

public interface IRecommendationRuleRepository
{
    Task<RecommendationRule?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<RecommendationRule?> GetByNameAsync(string name, CancellationToken ct = default);
    Task<IReadOnlyList<RecommendationRule>> GetActiveRulesAsync(Guid? categoryId, CancellationToken ct = default);
    Task<IReadOnlyList<RecommendationRule>> GetAllAsync(CancellationToken ct = default);
    Task AddAsync(RecommendationRule entity, CancellationToken ct = default);
    void Update(RecommendationRule entity);
    void Remove(RecommendationRule entity);
}
```

`ISignupSessionAnswerRepository.cs`:
```csharp
using Entitlements.Domain.Entities;

namespace Entitlements.Domain.Interfaces;

public interface ISignupSessionAnswerRepository
{
    Task<IReadOnlyList<SignupSessionAnswer>> GetBySessionRefAsync(string sessionRef, CancellationToken ct = default);
    Task AddAsync(SignupSessionAnswer entity, CancellationToken ct = default);
    Task DeleteBySessionRefAsync(string sessionRef, CancellationToken ct = default);
}
```

**Step 3: Build + commit**
```bash
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Interfaces/
git commit -m "feat(entitlements): add onboarding repository interfaces"
```

---

### Task 4: EF Core Configurations (3-provider compatible)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Configurations/OnboardingQuestionConfiguration.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Configurations/OnboardingAnswerOptionConfiguration.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Configurations/RecommendationRuleConfiguration.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Configurations/SignupSessionAnswerConfiguration.cs`

**Step 1: Read an existing configuration** to match style (e.g., `EditionConfiguration.cs`). Check how `RowVersion` is configured and any provider-specific patterns.

**Step 2: Write configurations**

`OnboardingQuestionConfiguration.cs`:
```csharp
using Entitlements.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Entitlements.Infrastructure.Persistence.Configurations;

public sealed class OnboardingQuestionConfiguration : IEntityTypeConfiguration<OnboardingQuestion>
{
    public void Configure(EntityTypeBuilder<OnboardingQuestion> builder)
    {
        builder.ToTable("OnboardingQuestions");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Key).IsRequired().HasMaxLength(100);
        builder.HasIndex(x => x.Key).IsUnique();

        builder.Property(x => x.QuestionType).IsRequired();
        builder.Property(x => x.MinSelections).IsRequired();
        builder.Property(x => x.MaxSelections).IsRequired();
        builder.Property(x => x.IsRequired).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.DependsOnQuestionKey).HasMaxLength(100);
        builder.Property(x => x.DependsOnAnswerValue).HasMaxLength(200);
        builder.Property(x => x.LabelEn).IsRequired().HasMaxLength(500);
        builder.Property(x => x.LabelAr).IsRequired().HasMaxLength(500);
        builder.Property(x => x.HintEn).HasMaxLength(1000);
        builder.Property(x => x.HintAr).HasMaxLength(1000);
        builder.Property(x => x.IconKey).HasMaxLength(100);
        builder.Property(x => x.IsActive).IsRequired();
        builder.Property(x => x.IsSystem).IsRequired();

        builder.Property(x => x.RowVersion).IsRowVersion();

        builder.HasOne(x => x.EditionCategory)
            .WithMany()
            .HasForeignKey(x => x.EditionCategoryId)
            .OnDelete(DeleteBehavior.SetNull)
            .IsRequired(false);

        builder.HasMany(x => x.Options)
            .WithOne(x => x.Question)
            .HasForeignKey(x => x.OnboardingQuestionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
```

`OnboardingAnswerOptionConfiguration.cs`:
```csharp
public sealed class OnboardingAnswerOptionConfiguration : IEntityTypeConfiguration<OnboardingAnswerOption>
{
    public void Configure(EntityTypeBuilder<OnboardingAnswerOption> builder)
    {
        builder.ToTable("OnboardingAnswerOptions");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Value).IsRequired().HasMaxLength(200);
        builder.HasIndex(x => new { x.OnboardingQuestionId, x.Value }).IsUnique();

        builder.Property(x => x.LabelEn).IsRequired().HasMaxLength(500);
        builder.Property(x => x.LabelAr).IsRequired().HasMaxLength(500);
        builder.Property(x => x.SublabelEn).HasMaxLength(500);
        builder.Property(x => x.SublabelAr).HasMaxLength(500);
        builder.Property(x => x.IconKey).HasMaxLength(100);
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.SignalWeight).IsRequired();
        builder.Property(x => x.IsActive).IsRequired();
        builder.Property(x => x.RowVersion).IsRowVersion();
    }
}
```

`RecommendationRuleConfiguration.cs`:
```csharp
public sealed class RecommendationRuleConfiguration : IEntityTypeConfiguration<RecommendationRule>
{
    public void Configure(EntityTypeBuilder<RecommendationRule> builder)
    {
        builder.ToTable("RecommendationRules");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Name).IsRequired().HasMaxLength(200);
        builder.HasIndex(x => x.Name).IsUnique();

        builder.Property(x => x.ConditionJson).IsRequired().HasMaxLength(4000);
        builder.Property(x => x.ReasonEn).IsRequired().HasMaxLength(1000);
        builder.Property(x => x.ReasonAr).IsRequired().HasMaxLength(1000);
        builder.Property(x => x.ScoreBonus).IsRequired();
        builder.Property(x => x.Priority).IsRequired();
        builder.Property(x => x.IsActive).IsRequired();
        builder.Property(x => x.IsSystem).IsRequired();
        builder.Property(x => x.RowVersion).IsRowVersion();

        builder.HasOne(x => x.EditionCategory)
            .WithMany()
            .HasForeignKey(x => x.EditionCategoryId)
            .OnDelete(DeleteBehavior.SetNull)
            .IsRequired(false);

        builder.HasOne(x => x.RecommendedEdition)
            .WithMany()
            .HasForeignKey(x => x.RecommendedEditionId)
            .OnDelete(DeleteBehavior.SetNull)
            .IsRequired(false);
    }
}
```

`SignupSessionAnswerConfiguration.cs`:
```csharp
public sealed class SignupSessionAnswerConfiguration : IEntityTypeConfiguration<SignupSessionAnswer>
{
    public void Configure(EntityTypeBuilder<SignupSessionAnswer> builder)
    {
        builder.ToTable("SignupSessionAnswers");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.SignupSessionRef).IsRequired().HasMaxLength(256);
        builder.HasIndex(x => x.SignupSessionRef);

        builder.Property(x => x.QuestionKey).IsRequired().HasMaxLength(100);
        builder.Property(x => x.ValueJson).IsRequired().HasMaxLength(4000);
        builder.Property(x => x.AnsweredAt).IsRequired();
    }
}
```

**Step 3: Register configs in DbContext**
Read `EntitlementsDbContext.cs` (or equivalent) to find where `OnModelCreating` applies configurations, then add:
```csharp
modelBuilder.ApplyConfiguration(new OnboardingQuestionConfiguration());
modelBuilder.ApplyConfiguration(new OnboardingAnswerOptionConfiguration());
modelBuilder.ApplyConfiguration(new RecommendationRuleConfiguration());
modelBuilder.ApplyConfiguration(new SignupSessionAnswerConfiguration());
```
Also add `DbSet<>` properties in the DbContext (read file first to find the right location):
```csharp
public DbSet<OnboardingQuestion> OnboardingQuestions => Set<OnboardingQuestion>();
public DbSet<OnboardingAnswerOption> OnboardingAnswerOptions => Set<OnboardingAnswerOption>();
public DbSet<RecommendationRule> RecommendationRules => Set<RecommendationRule>();
public DbSet<SignupSessionAnswer> SignupSessionAnswers => Set<SignupSessionAnswer>();
```

**Step 4: Build + commit**
```bash
dotnet build --no-restore 2>&1 | tail -5
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Configurations/
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/
git commit -m "feat(entitlements): add EF Core configurations for onboarding entities"
```

---

### Task 5: EF Migrations (3 providers: SqlServer, Oracle, PostgreSql)

**Step 1: Check migration folder structure**
```
ls SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Migrations/
```
Expected: `SqlServer/`, `Oracle/`, `PostgreSql/` directories.

**Step 2: Run scripe CLI to add migrations for all 3 providers**
```bash
scripe db add-migration AddOnboardingEngine -m Entitlements -p SqlServer
scripe db add-migration AddOnboardingEngine -m Entitlements -p Oracle
scripe db add-migration AddOnboardingEngine -m Entitlements -p PostgreSql
```
Each should generate a migration file under the corresponding provider folder.

**Step 3: Verify migration files exist**
```bash
ls SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Migrations/SqlServer/ | tail -3
ls SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Migrations/Oracle/ | tail -3
ls SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Migrations/PostgreSql/ | tail -3
```

**Step 4: Build**
```bash
dotnet build --no-restore 2>&1 | tail -5
```
Expected: 0 Error(s)

**Step 5: Commit**
```bash
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Migrations/
git commit -m "feat(entitlements): add AddOnboardingEngine migration (SqlServer, Oracle, PostgreSql)"
```

---

### Task 6: Repository Implementations

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Repositories/OnboardingQuestionRepository.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Repositories/RecommendationRuleRepository.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Repositories/SignupSessionAnswerRepository.cs`

**Step 1: Read an existing repository implementation** (e.g., `EditionRepository.cs`) to match the DbContext injection pattern.

**Step 2: Write `OnboardingQuestionRepository.cs`**
```csharp
using Entitlements.Domain.Entities;
using Entitlements.Domain.Interfaces;
using Entitlements.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Entitlements.Infrastructure.Persistence.Repositories;

internal sealed class OnboardingQuestionRepository : IOnboardingQuestionRepository
{
    private readonly EntitlementsDbContext _db;
    public OnboardingQuestionRepository(EntitlementsDbContext db) => _db = db;

    public async Task<OnboardingQuestion?> GetByIdAsync(Guid id, CancellationToken ct)
        => await _db.OnboardingQuestions
            .Include(q => q.Options)
            .FirstOrDefaultAsync(q => q.Id == id && !q.IsDeleted, ct);

    public async Task<OnboardingQuestion?> GetByKeyAsync(string key, CancellationToken ct)
        => await _db.OnboardingQuestions
            .Include(q => q.Options)
            .FirstOrDefaultAsync(q => q.Key == key && !q.IsDeleted, ct);

    public async Task<IReadOnlyList<OnboardingQuestion>> GetFlowQuestionsAsync(Guid? categoryId, string lang, CancellationToken ct)
        => await _db.OnboardingQuestions
            .Include(q => q.Options.Where(o => o.IsActive))
            .Where(q => q.IsActive && !q.IsDeleted &&
                        (q.EditionCategoryId == null || q.EditionCategoryId == categoryId))
            .OrderBy(q => q.SortOrder)
            .ToListAsync(ct);

    public async Task<IReadOnlyList<OnboardingQuestion>> GetAllAsync(CancellationToken ct)
        => await _db.OnboardingQuestions
            .Include(q => q.Options)
            .Where(q => !q.IsDeleted)
            .OrderBy(q => q.SortOrder)
            .ToListAsync(ct);

    public async Task AddAsync(OnboardingQuestion entity, CancellationToken ct)
        => await _db.OnboardingQuestions.AddAsync(entity, ct);

    public void Update(OnboardingQuestion entity)
        => _db.OnboardingQuestions.Update(entity);

    public void Remove(OnboardingQuestion entity)
    {
        entity.SoftDelete(DateTime.UtcNow);
        _db.OnboardingQuestions.Update(entity);
    }
}
```

Write `RecommendationRuleRepository.cs` and `SignupSessionAnswerRepository.cs` similarly (adapt the query patterns to their entities).

**Step 3: Register repositories in `DependencyInjection.cs`**
Read `DependencyInjection.cs` and add near the other repository registrations:
```csharp
services.AddScoped<IOnboardingQuestionRepository, OnboardingQuestionRepository>();
services.AddScoped<IRecommendationRuleRepository, RecommendationRuleRepository>();
services.AddScoped<ISignupSessionAnswerRepository, SignupSessionAnswerRepository>();
```

**Step 4: Build + commit**
```bash
dotnet build --no-restore 2>&1 | tail -5
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Repositories/
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/DependencyInjection.cs
git commit -m "feat(entitlements): add onboarding repository implementations and DI registration"
```

---

### Task 7: `ConditionJson` Matcher Service

This service evaluates a `RecommendationRule.ConditionJson` against the user's collected answers. It is **pure logic, no I/O** — ideal for unit testing.

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Services/ConditionJsonMatcher.cs`
- Create: `SCRIPE-Backend/tests/Entitlements.Application.Tests/Services/ConditionJsonMatcherTests.cs`

**Step 1: Write the failing tests first**

```csharp
namespace Entitlements.Application.Tests.Services;

public sealed class ConditionJsonMatcherTests
{
    [Fact]
    public void Matches_when_single_value_equals()
    {
        var answers = new Dictionary<string, string[]>
        {
            ["team_size"] = ["51-200"]
        };
        var result = ConditionJsonMatcher.Matches("""{"team_size":"51-200"}""", answers);
        Assert.True(result);
    }

    [Fact]
    public void No_match_when_single_value_differs()
    {
        var answers = new Dictionary<string, string[]> { ["team_size"] = ["2-10"] };
        Assert.False(ConditionJsonMatcher.Matches("""{"team_size":"51-200"}""", answers));
    }

    [Fact]
    public void Matches_when_multi_value_contains_required_item()
    {
        var answers = new Dictionary<string, string[]>
        {
            ["priorities"] = ["security", "analytics"]
        };
        Assert.True(ConditionJsonMatcher.Matches("""{"priorities":["security"]}""", answers));
    }

    [Fact]
    public void No_match_when_multi_value_missing_required_item()
    {
        var answers = new Dictionary<string, string[]> { ["priorities"] = ["analytics"] };
        Assert.False(ConditionJsonMatcher.Matches("""{"priorities":["security"]}""", answers));
    }

    [Fact]
    public void Matches_compound_condition_all_keys_must_match()
    {
        var answers = new Dictionary<string, string[]>
        {
            ["team_size"] = ["51-200"],
            ["priorities"] = ["compliance", "scale"]
        };
        Assert.True(ConditionJsonMatcher.Matches(
            """{"team_size":"51-200","priorities":["compliance"]}""", answers));
    }

    [Fact]
    public void No_match_when_one_key_of_compound_fails()
    {
        var answers = new Dictionary<string, string[]>
        {
            ["team_size"] = ["2-10"],
            ["priorities"] = ["compliance"]
        };
        Assert.False(ConditionJsonMatcher.Matches(
            """{"team_size":"51-200","priorities":["compliance"]}""", answers));
    }

    [Fact]
    public void Empty_condition_always_matches()
    {
        var answers = new Dictionary<string, string[]> { ["team_size"] = ["2-10"] };
        Assert.True(ConditionJsonMatcher.Matches("{}", answers));
    }

    [Fact]
    public void Missing_key_in_answers_does_not_match()
    {
        var answers = new Dictionary<string, string[]>();
        Assert.False(ConditionJsonMatcher.Matches("""{"team_size":"solo"}""", answers));
    }
}
```

**Step 2: Run tests — expect FAIL**
```bash
dotnet test SCRIPE-Backend/tests/Entitlements.Application.Tests \
  --filter "ConditionJsonMatcherTests" --no-build 2>&1 | tail -10
```
Expected: build error (type not yet defined)

**Step 3: Implement `ConditionJsonMatcher.cs`**
```csharp
using System.Text.Json;

namespace Entitlements.Application.Services;

/// <summary>
/// Evaluates a RecommendationRule's ConditionJson against a user's collected answers.
/// ConditionJson is a flat JSON object: keys are question keys, values are either a
/// string (exact match) or a string array (the answers must contain ALL listed values).
/// Pure static — no I/O, no side effects.
/// </summary>
public static class ConditionJsonMatcher
{
    public static bool Matches(string conditionJson, IReadOnlyDictionary<string, string[]> answers)
    {
        using var doc = JsonDocument.Parse(conditionJson);
        var root = doc.RootElement;

        foreach (var prop in root.EnumerateObject())
        {
            if (!answers.TryGetValue(prop.Name, out var userValues))
                return false;

            if (prop.Value.ValueKind == JsonValueKind.String)
            {
                var required = prop.Value.GetString()!;
                if (!userValues.Any(v => string.Equals(v, required, StringComparison.OrdinalIgnoreCase)))
                    return false;
            }
            else if (prop.Value.ValueKind == JsonValueKind.Array)
            {
                foreach (var item in prop.Value.EnumerateArray())
                {
                    var required = item.GetString()!;
                    if (!userValues.Any(v => string.Equals(v, required, StringComparison.OrdinalIgnoreCase)))
                        return false;
                }
            }
        }
        return true;
    }
}
```

**Step 4: Run tests — expect PASS**
```bash
dotnet test SCRIPE-Backend/tests/Entitlements.Application.Tests \
  --filter "ConditionJsonMatcherTests" -v n 2>&1 | tail -15
```
Expected: all 8 tests PASS

**Step 5: Commit**
```bash
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Services/ConditionJsonMatcher.cs
git add SCRIPE-Backend/tests/Entitlements.Application.Tests/Services/ConditionJsonMatcherTests.cs
git commit -m "feat(entitlements): add ConditionJsonMatcher service with full unit test coverage"
```

---

### Task 8: `GetOnboardingFlowQuery` (public, replaces Q1/Q2/Q3 frontend constants)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Onboarding/GetOnboardingFlow/GetOnboardingFlowQuery.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Onboarding/GetOnboardingFlow/GetOnboardingFlowQueryHandler.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Onboarding/GetOnboardingFlow/OnboardingFlowDto.cs`

**Step 1: Write DTOs**

`OnboardingFlowDto.cs`:
```csharp
namespace Entitlements.Application.Queries.Onboarding.GetOnboardingFlow;

public sealed record OnboardingFlowDto(
    IReadOnlyList<OnboardingQuestionDto> Questions
);

public sealed record OnboardingQuestionDto(
    string Key,
    string QuestionType,      // "single_select" | "multi_select"
    int MinSelections,
    int MaxSelections,
    bool IsRequired,
    int SortOrder,
    string? DependsOnQuestionKey,
    string? DependsOnAnswerValue,
    string Label,
    string? Hint,
    string? IconKey,
    IReadOnlyList<OnboardingAnswerOptionDto> Options
);

public sealed record OnboardingAnswerOptionDto(
    string Value,
    string Label,
    string? Sublabel,
    string? IconKey,
    int SortOrder,
    int SignalWeight
);
```

**Step 2: Write query + handler**

`GetOnboardingFlowQuery.cs`:
```csharp
using Core.Application.Abstractions.CQRS;
using Core.Application.Common;

namespace Entitlements.Application.Queries.Onboarding.GetOnboardingFlow;

public sealed record GetOnboardingFlowQuery(
    string? CategoryId,   // null = return Q1 categories only
    string Lang = "en"
) : IQuery<Result<OnboardingFlowDto>>;
```

`GetOnboardingFlowQueryHandler.cs`:
```csharp
using Core.Application.Common;
using Entitlements.Domain.Interfaces;

namespace Entitlements.Application.Queries.Onboarding.GetOnboardingFlow;

internal sealed class GetOnboardingFlowQueryHandler
    : IRequestHandler<GetOnboardingFlowQuery, Result<OnboardingFlowDto>>
{
    private readonly IOnboardingQuestionRepository _questions;
    private readonly IEditionCategoryRepository _categories;

    public GetOnboardingFlowQueryHandler(
        IOnboardingQuestionRepository questions,
        IEditionCategoryRepository categories)
    {
        _questions = questions;
        _categories = categories;
    }

    public async Task<Result<OnboardingFlowDto>> Handle(
        GetOnboardingFlowQuery request, CancellationToken ct)
    {
        bool isAr = string.Equals(request.Lang, "ar", StringComparison.OrdinalIgnoreCase);

        Guid? categoryId = null;
        if (!string.IsNullOrWhiteSpace(request.CategoryId))
        {
            var cat = await _categories.GetByNameAsync(request.CategoryId, ct);
            if (cat is null)
                return Result<OnboardingFlowDto>.Failure("Category not found.");
            categoryId = cat.Id;
        }

        var questions = await _questions.GetFlowQuestionsAsync(categoryId, request.Lang, ct);

        var dtos = questions
            .Select(q => new OnboardingQuestionDto(
                Key: q.Key,
                QuestionType: q.QuestionType == Entities.QuestionType.MultiSelect
                    ? "multi_select" : "single_select",
                MinSelections: q.MinSelections,
                MaxSelections: q.MaxSelections,
                IsRequired: q.IsRequired,
                SortOrder: q.SortOrder,
                DependsOnQuestionKey: q.DependsOnQuestionKey,
                DependsOnAnswerValue: q.DependsOnAnswerValue,
                Label: isAr ? q.LabelAr : q.LabelEn,
                Hint: isAr ? q.HintAr : q.HintEn,
                IconKey: q.IconKey,
                Options: q.Options
                    .Where(o => o.IsActive)
                    .OrderBy(o => o.SortOrder)
                    .Select(o => new OnboardingAnswerOptionDto(
                        Value: o.Value,
                        Label: isAr ? o.LabelAr : o.LabelEn,
                        Sublabel: isAr ? o.SublabelAr : o.SublabelEn,
                        IconKey: o.IconKey,
                        SortOrder: o.SortOrder,
                        SignalWeight: o.SignalWeight
                    )).ToList()
            )).ToList();

        return Result<OnboardingFlowDto>.Success(new OnboardingFlowDto(dtos));
    }
}
```

**Step 3: Build + commit**
```bash
dotnet build --no-restore 2>&1 | tail -5
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Onboarding/
git commit -m "feat(entitlements): add GetOnboardingFlowQuery handler"
```

---

### Task 9: `GetOnboardingRecommendationQuery` (rule-driven, replaces static scorer)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Onboarding/GetOnboardingRecommendation/GetOnboardingRecommendationQuery.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Onboarding/GetOnboardingRecommendation/GetOnboardingRecommendationQueryHandler.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Onboarding/GetOnboardingRecommendation/OnboardingRecommendationDto.cs`
- Create: `SCRIPE-Backend/tests/Entitlements.Application.Tests/Queries/GetOnboardingRecommendationTests.cs`

**Step 1: Write DTO**

`OnboardingRecommendationDto.cs`:
```csharp
namespace Entitlements.Application.Queries.Onboarding.GetOnboardingRecommendation;

public sealed record OnboardingRecommendationDto(
    Guid RecommendedEditionId,
    string RecommendedEditionName,
    int Score,
    IReadOnlyList<string> Reasons   // localized reason strings
);
```

**Step 2: Write query**

```csharp
public sealed record GetOnboardingRecommendationQuery(
    string? CategoryKey,
    string AnswersJson,       // JSON: {"team_size":"51-200","priorities":["compliance"]}
    string Lang = "en"
) : IQuery<Result<OnboardingRecommendationDto>>;
```

**Step 3: Write handler**

```csharp
internal sealed class GetOnboardingRecommendationQueryHandler
    : IRequestHandler<GetOnboardingRecommendationQuery, Result<OnboardingRecommendationDto>>
{
    private readonly IRecommendationRuleRepository _rules;
    private readonly IEditionRepository _editions;
    private readonly IEditionCategoryRepository _categories;
    private readonly IOnboardingQuestionRepository _questions;

    // ... constructor

    public async Task<Result<OnboardingRecommendationDto>> Handle(
        GetOnboardingRecommendationQuery request, CancellationToken ct)
    {
        bool isAr = string.Equals(request.Lang, "ar", StringComparison.OrdinalIgnoreCase);

        // Parse answers
        var parsedAnswers = ParseAnswers(request.AnswersJson);

        // Resolve category
        Guid? categoryId = null;
        if (!string.IsNullOrWhiteSpace(request.CategoryKey))
        {
            var cat = await _categories.GetByNameAsync(request.CategoryKey, ct);
            categoryId = cat?.Id;
        }

        // Load editions in category (exclude contact-sales)
        var editions = await _editions.GetPublicEditionsByCategoryAsync(categoryId, ct);
        var scorable = editions.Where(e =>
            !string.Equals(e.CheckoutMode, "contact-sales", StringComparison.OrdinalIgnoreCase))
            .ToList();

        if (!scorable.Any())
            return Result<OnboardingRecommendationDto>.Failure("No scorable editions found.");

        // Load active rules
        var rules = await _rules.GetActiveRulesAsync(categoryId, ct);

        // Load answer options for SignalWeights
        var questions = await _questions.GetFlowQuestionsAsync(categoryId, request.Lang, ct);
        var optionWeights = questions
            .SelectMany(q => q.Options)
            .Where(o => o.IsActive && o.SignalWeight != 0)
            .ToDictionary(o => (o.Question.Key, o.Value), o => o.SignalWeight);

        // Score each edition
        var scores = new Dictionary<Guid, (int score, List<string> reasons)>();
        foreach (var edition in scorable)
        {
            int score = edition.TierLevel * 100; // base

            // Signal weights from chosen options
            foreach (var (qKey, values) in parsedAnswers)
            {
                foreach (var v in values)
                {
                    if (optionWeights.TryGetValue((qKey, v), out var w))
                        score += w;
                }
            }

            var reasons = new List<string>();

            // Rule bonuses
            foreach (var rule in rules.OrderBy(r => r.Priority))
            {
                if (!ConditionJsonMatcher.Matches(rule.ConditionJson, parsedAnswers))
                    continue;

                bool applies = rule.RecommendedTierLevel.HasValue
                    ? edition.TierLevel == rule.RecommendedTierLevel.Value
                    : rule.RecommendedEditionId == edition.Id;

                if (applies)
                {
                    score += rule.ScoreBonus;
                    reasons.Add(isAr ? rule.ReasonAr : rule.ReasonEn);
                }
            }

            scores[edition.Id] = (score, reasons);
        }

        var best = scorable
            .OrderByDescending(e => scores[e.Id].score)
            .ThenByDescending(e => e.TierLevel)
            .First();

        var (bestScore, bestReasons) = scores[best.Id];

        return Result<OnboardingRecommendationDto>.Success(new OnboardingRecommendationDto(
            RecommendedEditionId: best.Id,
            RecommendedEditionName: isAr ? best.DisplayNameAr ?? best.Name : best.DisplayNameEn ?? best.Name,
            Score: bestScore,
            Reasons: bestReasons
        ));
    }

    private static IReadOnlyDictionary<string, string[]> ParseAnswers(string json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new Dictionary<string, string[]>();
        using var doc = System.Text.Json.JsonDocument.Parse(json);
        var result = new Dictionary<string, string[]>();
        foreach (var prop in doc.RootElement.EnumerateObject())
        {
            if (prop.Value.ValueKind == System.Text.Json.JsonValueKind.String)
                result[prop.Name] = [prop.Value.GetString()!];
            else if (prop.Value.ValueKind == System.Text.Json.JsonValueKind.Array)
                result[prop.Name] = prop.Value.EnumerateArray()
                    .Select(x => x.GetString()!).ToArray();
        }
        return result;
    }
}
```

**Step 4: Write scoring tests** (verify rule-driven output matches static scorer behavior for same inputs)

`GetOnboardingRecommendationTests.cs` — test with a seeded in-memory set of rules matching today's `GetSignupRecommendationQueryHandler` behavior. Key invariants:
- `team_size=solo` → tier 0 (Free)  
- `team_size=51-200, priorities=[compliance]` → tier 2 (Ultra)
- `team_size=200+` → tier 2 or 3 (Enterprise blocked; highest non-contact-sales wins)

**Step 5: Build + test + commit**
```bash
dotnet build --no-restore 2>&1 | tail -5
dotnet test SCRIPE-Backend/tests/Entitlements.Application.Tests --filter "GetOnboardingRecommendation" -v n 2>&1 | tail -20
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Onboarding/
git add SCRIPE-Backend/tests/
git commit -m "feat(entitlements): add rule-driven GetOnboardingRecommendationQuery handler with tests"
```

---

### Task 10: `SubmitOnboardingAnswerCommand`

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Onboarding/SubmitOnboardingAnswer/SubmitOnboardingAnswerCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Onboarding/SubmitOnboardingAnswer/SubmitOnboardingAnswerCommandHandler.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Onboarding/SubmitOnboardingAnswer/SubmitOnboardingAnswerValidator.cs`

**Step 1: Write command, handler, validator**

```csharp
public sealed record SubmitOnboardingAnswerCommand(
    string SessionRef,
    string QuestionKey,
    string[] Values       // single-select = 1 item; multi-select = n items
) : ICommand<Result<Unit>>;
```

Handler: calls `ISignupSessionAnswerRepository.AddAsync`, then `IUnitOfWork.SaveChangesAsync`. No auth required (public endpoint, rate-limited at controller level).

Validator:
```csharp
public sealed class SubmitOnboardingAnswerValidator : AbstractValidator<SubmitOnboardingAnswerCommand>
{
    public SubmitOnboardingAnswerValidator()
    {
        RuleFor(x => x.SessionRef).NotEmpty().MaximumLength(256);
        RuleFor(x => x.QuestionKey).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Values).NotNull().Must(v => v.Length > 0)
            .WithMessage("At least one answer value is required.");
    }
}
```

**Step 2: Build + commit**
```bash
dotnet build --no-restore 2>&1 | tail -5
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Onboarding/
git commit -m "feat(entitlements): add SubmitOnboardingAnswerCommand"
```

---

### Task 11: Public `OnboardingController` Endpoints

**Files:**
- Create: `SCRIPE-Backend/src/Host/API/Controllers/Auth/OnboardingController.cs`

**Step 1: Write the controller**

```csharp
using Core.Application.Abstractions;
using Entitlements.Application.Commands.Onboarding.SubmitOnboardingAnswer;
using Entitlements.Application.Queries.Onboarding.GetOnboardingFlow;
using Entitlements.Application.Queries.Onboarding.GetOnboardingRecommendation;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers.Auth;

[ApiController]
[Route("api/v1/auth/signup/onboarding")]
[AllowAnonymous]
[EnableRateLimiting("auth")]   // same strict rate-limit as existing auth endpoints
public sealed class OnboardingController : ControllerBase
{
    private readonly IMediator _mediator;
    public OnboardingController(IMediator mediator) => _mediator = mediator;

    /// GET /auth/signup/onboarding/flow?lang=en
    /// GET /auth/signup/onboarding/flow?category=erp&lang=ar
    [HttpGet("flow")]
    [ProducesResponseType(typeof(OnboardingFlowDto), 200)]
    public async Task<IActionResult> GetFlow(
        [FromQuery] string? category = null,
        [FromQuery] string lang = "en",
        CancellationToken ct = default)
    {
        var result = await _mediator.Send(new GetOnboardingFlowQuery(category, lang), ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
    }

    /// GET /auth/signup/onboarding/recommendation?category=erp&answers={...}&lang=en
    [HttpGet("recommendation")]
    [ProducesResponseType(typeof(OnboardingRecommendationDto), 200)]
    public async Task<IActionResult> GetRecommendation(
        [FromQuery] string? category = null,
        [FromQuery] string answers = "{}",
        [FromQuery] string lang = "en",
        CancellationToken ct = default)
    {
        var result = await _mediator.Send(new GetOnboardingRecommendationQuery(category, answers, lang), ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
    }

    /// POST /auth/signup/onboarding/answer
    [HttpPost("answer")]
    [ProducesResponseType(204)]
    public async Task<IActionResult> SubmitAnswer(
        [FromBody] SubmitOnboardingAnswerCommand command,
        CancellationToken ct = default)
    {
        var result = await _mediator.Send(command, ct);
        return result.IsSuccess ? NoContent() : BadRequest(result.Error);
    }
}
```

**Step 2: Build + run backend smoke test**
```bash
dotnet build --no-restore 2>&1 | tail -5
# Verify the 3 new routes appear in swagger at runtime (optional manual check)
```

**Step 3: Commit**
```bash
git add SCRIPE-Backend/src/Host/API/Controllers/Auth/OnboardingController.cs
git commit -m "feat(api): add public OnboardingController with flow, recommendation, and answer endpoints"
```

---

### Task 12: Idempotent Seeders (migrate hardcoded content into DB)

This is the most important migration: today's `discoveryConstants.ts` (`TEAM_SIZES`, `PRIORITIES_GENERAL/ERP/HEALTHCARE`) and `GetSignupRecommendationQueryHandler` scoring table become seeded data.

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/OnboardingQuestionSeeder.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/OnboardingRecommendationRuleSeeder.cs`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/EntitlementsStartupSeeder.cs`

**Step 1: Write `OnboardingQuestionSeeder.cs`**

The seeder must upsert by stable `Key` (not `Id`) so it is safe to re-run:

```csharp
public static class OnboardingQuestionSeeder
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var questionRepo = scope.ServiceProvider.GetRequiredService<IOnboardingQuestionRepository>();
        var categoryRepo = scope.ServiceProvider.GetRequiredService<IEditionCategoryRepository>();
        var unitOfWork = scope.ServiceProvider.GetRequiredService<IEntitlementsUnitOfWork>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>()
            .CreateLogger("OnboardingQuestionSeeder");

        var general = await categoryRepo.GetByNameAsync("general", default);
        var erp = await categoryRepo.GetByNameAsync("erp", default);
        var healthcare = await categoryRepo.GetByNameAsync("healthcare", default);

        // ── Q: team_size (global — shown to all) ──
        await UpsertQuestion(questionRepo, "team_size", null, QuestionType.SingleSelect,
            1, 1, true, 10,
            "How large is your team?", "ما هو حجم فريقك؟",
            "We'll match you to a plan that scales with you.",
            "سنوافقك على خطة تنمو معك.",
            "users", isSystem: true);

        // ── Q: general_priorities (general category) ──
        await UpsertQuestion(questionRepo, "general_priorities", general?.Id, QuestionType.MultiSelect,
            1, 3, true, 20,
            "What matters most to you?", "ما الأهم بالنسبة لك؟",
            "Pick up to 3 priorities. We use these to find the best plan.",
            "اختر حتى 3 أولويات. نستخدمها للعثور على أفضل خطة.",
            "target", isSystem: true);

        // ── Q: erp_priorities (erp category) ──
        await UpsertQuestion(questionRepo, "erp_priorities", erp?.Id, QuestionType.MultiSelect,
            1, 3, true, 20,
            "What are your ERP priorities?", "ما هي أولويات نظام ERP لديك؟",
            null, null, "settings-2", isSystem: true);

        // ── Q: healthcare_priorities (healthcare category) ──
        await UpsertQuestion(questionRepo, "healthcare_priorities", healthcare?.Id, QuestionType.MultiSelect,
            1, 3, true, 20,
            "What are your clinical priorities?", "ما هي الأولويات السريرية لديك؟",
            null, null, "heart-pulse", isSystem: true);

        await unitOfWork.SaveChangesAsync(default);

        // ── Seed answer options for team_size ──
        await SeedTeamSizeOptions(questionRepo, unitOfWork);

        // ── Seed answer options for priorities ──
        await SeedPriorityOptions(questionRepo, unitOfWork, general, erp, healthcare);

        logger.LogInformation("OnboardingQuestionSeeder complete.");
    }

    private static async Task UpsertQuestion(
        IOnboardingQuestionRepository repo, string key, Guid? categoryId,
        QuestionType type, int min, int max, bool required, int order,
        string labelEn, string labelAr, string? hintEn, string? hintAr,
        string? iconKey, bool isSystem)
    {
        var existing = await repo.GetByKeyAsync(key, default);
        if (existing is null)
        {
            var q = OnboardingQuestion.Create(key, categoryId, type, min, max, required, order,
                labelEn, labelAr, hintEn, hintAr, iconKey, isSystem: isSystem);
            await repo.AddAsync(q, default);
        }
        else
        {
            existing.Update(labelEn, labelAr, hintEn, hintAr, iconKey, order, existing.IsActive);
            repo.Update(existing);
        }
    }

    private static async Task SeedTeamSizeOptions(
        IOnboardingQuestionRepository repo, IEntitlementsUnitOfWork uow)
    {
        var q = await repo.GetByKeyAsync("team_size", default);
        if (q is null) return;

        // Options translated from discoveryConstants.ts TEAM_SIZES
        var options = new[]
        {
            ("solo",    "Just me",    "أنا فقط",    null, null, "user",          0,   0),
            ("2-10",    "2 – 10",     "٢ – ١٠",     null, null, "users",         10,  50),
            ("11-50",   "11 – 50",    "١١ – ٥٠",    null, null, "users-round",   20,  80),
            ("51-200",  "51 – 200",   "٥١ – ٢٠٠",   null, null, "building-2",    30,  150),
            ("200+",    "200+",       "٢٠٠+",       null, null, "landmark",      40,  200),
        };

        foreach (var (value, en, ar, subEn, subAr, icon, order, weight) in options)
        {
            var existing = q.Options.FirstOrDefault(o => o.Value == value);
            if (existing is null)
            {
                var opt = OnboardingAnswerOption.Create(q.Id, value, en, ar, subEn, subAr, icon, order, weight);
                // Note: adding options directly needs a method on the repo or via context
                // Read how existing options are added in EditionSeeder for the exact pattern
            }
        }
        await uow.SaveChangesAsync(default);
    }

    // ... SeedPriorityOptions: migrate PRIORITIES_GENERAL/ERP/HEALTHCARE from discoveryConstants.ts
}
```

> **Important note for implementing developer:** The exact EF Core pattern for adding child entities (Options) depends on whether you can add via the parent's collection and call SaveChanges, or need a separate `IOnboardingAnswerOptionRepository`. Check `EditionSeeder.cs` for how `EditionFeature` child rows are added — follow the same pattern.

**Step 2: Write `OnboardingRecommendationRuleSeeder.cs`**

Seed rules that reproduce the current static scoring logic from `GetSignupRecommendationQueryHandler`. Key rules (map directly from the existing handler):

| Rule name (stable key) | Condition | RecommendedTierLevel | ScoreBonus | ReasonEn |
|---|---|---|---|---|
| `base-solo-free` | `{"team_size":"solo"}` | 0 | 200 | Perfect for individuals — always free |
| `team-growth-standard` | `{"team_size":"2-10"}` | 1 | 120 | Great fit for small growing teams |
| `team-mid-ultra` | `{"team_size":"51-200"}` | 2 | 200 | Designed for mid-size organisations |
| `team-large-ultra` | `{"team_size":"200+"}` | 2 | 350 | Handles large-scale operations |
| `priority-compliance` | `{"priorities":["compliance"]}` | 2 | 150 | HIPAA-ready · compliance built in |
| `priority-security` | `{"priorities":["security"]}` | 2 | 150 | Advanced security & audit logging |
| `priority-scale-api` | `{"priorities":["scale"]}` | 2 | 80 | API-first · built for scale |
| `priority-support` | `{"priorities":["support"]}` | 2 | 120 | Dedicated support included |

Each is upserted by `Name` (stable key).

**Step 3: Register seeders in `EntitlementsStartupSeeder.cs`**

Read the file, then add:
```csharp
_logger.LogInformation("Entitlements module startup: Seeding onboarding questions...");
await OnboardingQuestionSeeder.SeedAsync(_serviceProvider);

_logger.LogInformation("Entitlements module startup: Seeding onboarding recommendation rules...");
await OnboardingRecommendationRuleSeeder.SeedAsync(_serviceProvider);
```
(After the existing EditionSeeder call.)

**Step 4: Build + commit**
```bash
dotnet build --no-restore 2>&1 | tail -5
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/EntitlementsStartupSeeder.cs
git commit -m "feat(entitlements): add idempotent OnboardingQuestion and RecommendationRule seeders"
```

---

### Task 13: Phase 1 Full Test Pass

**Step 1: Run all backend tests**
```bash
cd SCRIPE-Backend
dotnet test --no-build 2>&1 | tail -20
```
Expected: all existing tests + new tests PASS. 0 failures.

**Step 2: Run scripe check**
```bash
scripe check 2>&1 | tail -10
```
Expected: exit 0, no build errors or warnings (except pre-existing 4 CS warnings).

**Step 3: Apply migration to dev DB**
```bash
scripe db update -m Entitlements
```
Expected: migration applied, 4 new tables created.

**Step 4: Commit any fixes, then tag Phase 1 complete**
```bash
git commit -m "feat(entitlements): Phase 1 complete — Intelligence Engine backend with data-driven onboarding"
```

---

## PHASE 2 — PLATFORM ADMIN

### Task 14: Feature Flag + Permission Additions

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Providers/EntitlementsFeatureProvider.cs`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Providers/EntitlementsPermissionProvider.cs`

**Step 1: Add feature flag to `EntitlementsFeatureProvider.cs`**

Read the file first. Then add at the end of the `GetFeatures()` list (after the last existing entry):
```csharp
new("Entitlements.Onboarding.Enabled",
    "Onboarding Engine", "محرك الإعداد",
    "Enable platform-owned onboarding question management and recommendation rules",
    null, "Boolean", "false", "Modules", 430),
```

**Step 2: Add permissions to `EntitlementsPermissionProvider.cs`**

Read the file. Add a new `// ═══ ONBOARDING MANAGEMENT ═══` section at the end of `GetPermissions()`:
```csharp
// ═══ ONBOARDING MANAGEMENT ═══
new("onboarding-questions", "view",
    "View onboarding questions and their answer options.",
    "عرض أسئلة الإعداد وخيارات الإجابة.",
    "View Questions", "عرض الأسئلة",
    "Onboarding Management", "Entitlements", "Entitlements.Onboarding.Enabled"),

new("onboarding-questions", "create",
    "Create new onboarding questions.",
    "إنشاء أسئلة إعداد جديدة.",
    "Create Questions", "إنشاء أسئلة",
    "Onboarding Management", "Entitlements", "Entitlements.Onboarding.Enabled"),

new("onboarding-questions", "update",
    "Update onboarding questions and their answer options.",
    "تحديث أسئلة الإعداد وخياراتها.",
    "Update Questions", "تحديث الأسئلة",
    "Onboarding Management", "Entitlements", "Entitlements.Onboarding.Enabled"),

new("onboarding-questions", "delete",
    "Delete non-system onboarding questions.",
    "حذف أسئلة الإعداد غير النظامية.",
    "Delete Questions", "حذف الأسئلة",
    "Onboarding Management", "Entitlements", "Entitlements.Onboarding.Enabled"),

new("onboarding-rules", "view",
    "View recommendation rules.",
    "عرض قواعد التوصية.",
    "View Rules", "عرض القواعد",
    "Onboarding Management", "Entitlements", "Entitlements.Onboarding.Enabled"),

new("onboarding-rules", "create",
    "Create recommendation rules.",
    "إنشاء قواعد توصية.",
    "Create Rules", "إنشاء قواعد",
    "Onboarding Management", "Entitlements", "Entitlements.Onboarding.Enabled"),

new("onboarding-rules", "update",
    "Update recommendation rules.",
    "تحديث قواعد التوصية.",
    "Update Rules", "تحديث القواعد",
    "Onboarding Management", "Entitlements", "Entitlements.Onboarding.Enabled"),

new("onboarding-rules", "delete",
    "Delete non-system recommendation rules.",
    "حذف قواعد التوصية غير النظامية.",
    "Delete Rules", "حذف القواعد",
    "Onboarding Management", "Entitlements", "Entitlements.Onboarding.Enabled"),
```

**Step 3: Build + commit**
```bash
dotnet build --no-restore 2>&1 | tail -5
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Providers/
git commit -m "feat(entitlements): add Onboarding feature flag and 8 platform-only permissions"
```

---

### Task 15: Menu Items — `EntitlementsMenuProvider`

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Providers/EntitlementsMenuProvider.cs`

**Step 1: Read the file** to identify where to add (find the last menu item in the list).

**Step 2: Add onboarding menu items**

In `GetMenuItems()`, add a new group entry (or add to the existing Entitlements group with `RequiresPlatformContext: true`):

```csharp
// ── Onboarding & Plans (platform owner only) ──
new(
    Slug: "admin-onboarding",
    NameEn: "Onboarding & Plans",
    NameAr: "الإعداد والخطط",
    Route: "/admin/onboarding/questions",
    Icon: "Wand2",
    SortOrder: 15,
    Resource: "onboarding-questions",
    FeatureFlag: "Entitlements.Onboarding.Enabled",
    RequiresPlatformContext: true,
    Children:
    [
        new(
            Slug: "admin-onboarding-questions",
            NameEn: "Questions & Options",
            NameAr: "الأسئلة والخيارات",
            Route: "/admin/onboarding/questions",
            Icon: "HelpCircle",
            SortOrder: 1,
            Resource: "onboarding-questions",
            FeatureFlag: "Entitlements.Onboarding.Enabled",
            RequiresPlatformContext: true
        ),
        new(
            Slug: "admin-onboarding-rules",
            NameEn: "Recommendation Rules",
            NameAr: "قواعد التوصية",
            Route: "/admin/onboarding/rules",
            Icon: "GitBranch",
            SortOrder: 2,
            Resource: "onboarding-rules",
            FeatureFlag: "Entitlements.Onboarding.Enabled",
            RequiresPlatformContext: true
        ),
    ]
),
```

**Step 3: Build + commit**
```bash
dotnet build --no-restore 2>&1 | tail -5
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Providers/EntitlementsMenuProvider.cs
git commit -m "feat(entitlements): add platform-only Onboarding & Plans menu items"
```

---

### Task 16: Admin CQRS — Questions CRUD

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Admin/Onboarding/CreateOnboardingQuestionCommand.cs` (+ Handler + Validator)
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Admin/Onboarding/UpdateOnboardingQuestionCommand.cs` (+ Handler + Validator)
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Admin/Onboarding/DeleteOnboardingQuestionCommand.cs` (+ Handler)
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Admin/Onboarding/GetOnboardingQuestionsQuery.cs` (+ Handler + DTO)

**Step 1: Read an existing admin CRUD command** (e.g., `CreateEditionCommand.cs`) to match the exact pattern (constructor injection, Result<T> return, platform-context assertion in handler).

**Step 2: Write `CreateOnboardingQuestionCommand`**

```csharp
public sealed record CreateOnboardingQuestionCommand(
    string Key, Guid? EditionCategoryId, string QuestionType,
    int MinSelections, int MaxSelections, bool IsRequired, int SortOrder,
    string LabelEn, string LabelAr, string? HintEn, string? HintAr,
    string? IconKey
) : ICommand<Result<Guid>>;

// Handler must assert: if (_currentUser.TenantId is not null) return Failure("Platform access only.");
```

Create, Update, Delete, and List queries following the same pattern. For Delete, reject if `question.IsSystem == true`.

**Step 3: Same pattern for `RecommendationRule` admin CRUD**

**Step 4: Build + commit**
```bash
dotnet build --no-restore 2>&1 | tail -5
git commit -m "feat(entitlements): add admin CRUD commands+queries for onboarding questions and rules"
```

---

### Task 17: Admin Controllers (platform-only, defense in depth)

**Files:**
- Create: `SCRIPE-Backend/src/Host/API/Controllers/Admin/OnboardingQuestionsController.cs`
- Create: `SCRIPE-Backend/src/Host/API/Controllers/Admin/OnboardingRulesController.cs`

**Step 1: Read an existing admin-only controller** (e.g., `EditionsController.cs` or `FeaturesController.cs`) to match the `[AdminOnly]` + `[PermissionRequired]` attribute pattern.

**Step 2: Write `OnboardingQuestionsController.cs`**

```csharp
[ApiController]
[Route("api/v1/admin/onboarding/questions")]
[Authorize]
[AdminOnly]
public sealed class OnboardingQuestionsController : ControllerBase
{
    [HttpGet]
    [PermissionRequired("onboarding-questions.view")]
    public async Task<IActionResult> GetAll([FromQuery] string lang = "en", CancellationToken ct = default)
        => Ok(await _mediator.Send(new GetOnboardingQuestionsQuery(lang), ct));

    [HttpPost]
    [PermissionRequired("onboarding-questions.create")]
    public async Task<IActionResult> Create([FromBody] CreateOnboardingQuestionCommand cmd, CancellationToken ct = default)
    {
        var result = await _mediator.Send(cmd, ct);
        return result.IsSuccess ? CreatedAtAction(nameof(GetAll), new { }, result.Value) : BadRequest(result.Error);
    }

    [HttpPut("{id:guid}")]
    [PermissionRequired("onboarding-questions.update")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateOnboardingQuestionCommand cmd, CancellationToken ct = default)
    {
        var result = await _mediator.Send(cmd with { Id = id }, ct);
        return result.IsSuccess ? NoContent() : BadRequest(result.Error);
    }

    [HttpDelete("{id:guid}")]
    [PermissionRequired("onboarding-questions.delete")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct = default)
    {
        var result = await _mediator.Send(new DeleteOnboardingQuestionCommand(id), ct);
        return result.IsSuccess ? NoContent() : BadRequest(result.Error);
    }
}
```

Write `OnboardingRulesController.cs` identically (same pattern, `onboarding-rules` permissions).

**Step 3: Build + scripe check + commit**
```bash
dotnet build --no-restore 2>&1 | tail -5
scripe check 2>&1 | tail -5
git add SCRIPE-Backend/src/Host/API/Controllers/Admin/
git commit -m "feat(api): add platform-only OnboardingQuestionsController and OnboardingRulesController"
```

---

### Task 18: Frontend Admin Module — Onboarding Questions

**Files:**
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding/index.ts`
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding/src/domain/entities/OnboardingQuestion.ts`
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding/src/domain/interfaces/IOnboardingRepository.ts`
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding/src/data/models/OnboardingModels.ts`
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding/src/data/mappers/OnboardingMapper.ts`
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding/src/data/repositories/OnboardingRepository.ts`
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding/src/presentation/viewmodels/useOnboardingQuestionsViewModel.ts`
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding/src/presentation/views/OnboardingQuestionsView.tsx`

**Step 1: Read an existing admin module** (e.g., `src/modules/identity/admin/`) for exact file structure and patterns. Check how `PermissionGate` is used in views.

**Step 2: Write domain entity (`OnboardingQuestion.ts`)**

```typescript
import { z } from 'zod';

export const OnboardingQuestionSchema = z.object({
  id: z.string().uuid(),
  key: z.string(),
  editionCategoryId: z.string().uuid().nullable(),
  questionType: z.enum(['single_select', 'multi_select']),
  minSelections: z.number(),
  maxSelections: z.number(),
  isRequired: z.boolean(),
  sortOrder: z.number(),
  dependsOnQuestionKey: z.string().nullable(),
  dependsOnAnswerValue: z.string().nullable(),
  labelEn: z.string(),
  labelAr: z.string(),
  hintEn: z.string().nullable(),
  hintAr: z.string().nullable(),
  iconKey: z.string().nullable(),
  isActive: z.boolean(),
  isSystem: z.boolean(),
  options: z.array(z.object({
    id: z.string().uuid(),
    value: z.string(),
    labelEn: z.string(),
    labelAr: z.string(),
    sublabelEn: z.string().nullable(),
    sublabelAr: z.string().nullable(),
    iconKey: z.string().nullable(),
    sortOrder: z.number(),
    signalWeight: z.number(),
    isActive: z.boolean(),
  })),
});

export type OnboardingQuestion = z.infer<typeof OnboardingQuestionSchema>;
```

**Step 3: Write viewmodel**

```typescript
'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usePermission } from '@/core/providers/auth';

export function useOnboardingQuestionsViewModel() {
  const queryClient = useQueryClient();
  const canCreate = usePermission('onboarding-questions.create');
  const canUpdate = usePermission('onboarding-questions.update');
  const canDelete = usePermission('onboarding-questions.delete');

  const { data: questions, isLoading } = useQuery({
    queryKey: ['admin', 'onboarding-questions'],
    queryFn: () => onboardingRepository.getQuestions('en'),
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateQuestionRequest) => onboardingRepository.createQuestion(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'onboarding-questions'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => onboardingRepository.deleteQuestion(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'onboarding-questions'] }),
  });

  return { questions, isLoading, canCreate, canUpdate, canDelete, createMutation, deleteMutation };
}
```

**Step 4: Write view (`OnboardingQuestionsView.tsx`)** — A clean CRUD table using the existing CRUD engine (`core/crud/`). Wrap in `<PermissionGate permission="onboarding-questions.view">`. Show expand-row for answer options. System questions show a lock icon and disable delete.

**Step 5: Build frontend**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -10
```
Expected: 0 errors.

**Step 6: Commit**
```bash
git add SCRIPE-Frontend/src/modules/entitlements/onboarding/
git commit -m "feat(frontend): add admin onboarding questions module (domain, repo, viewmodel, view)"
```

---

### Task 19: Frontend Admin Module — Recommendation Rules

Follow the exact same pattern as Task 18 but for `RecommendationRule`:
- Entity, repository, viewmodel, view
- The view shows the `ConditionJson` field as a structured form (key/value pairs built in UI, serialized to JSON)
- Rules can toggle `isActive`; system rules show lock icon and disable delete
- `ScoreBonus` field shown with a numeric input

**Commit:** `feat(frontend): add admin recommendation rules module`

---

### Task 20: Frontend Admin App Routes

**Files:**
- Create: `SCRIPE-Frontend/src/app/(modules)/admin/onboarding/questions/page.tsx`
- Create: `SCRIPE-Frontend/src/app/(modules)/admin/onboarding/rules/page.tsx`

**Step 1: Read an existing admin page** (e.g., `src/app/(modules)/admin/editions/page.tsx` or similar) for the exact route connector pattern (Server Component that lazy-imports the view).

**Step 2: Write route pages**

`questions/page.tsx`:
```typescript
import { OnboardingQuestionsView } from '@/modules/entitlements/onboarding';

export default function OnboardingQuestionsPage() {
  return <OnboardingQuestionsView />;
}
```

`rules/page.tsx`:
```typescript
import { OnboardingRulesView } from '@/modules/entitlements/onboarding';

export default function OnboardingRulesPage() {
  return <OnboardingRulesView />;
}
```

**Step 3: Add locale keys for admin section**

Read `signup.en.ts` and `signup.ar.ts` structures, then add to core locale files:
```typescript
// In en.ts:
onboarding: {
  admin: {
    title: 'Onboarding Questions',
    addQuestion: 'Add Question',
    editQuestion: 'Edit Question',
    deleteQuestion: 'Delete Question',
    questionKey: 'Key',
    sortOrder: 'Order',
    isSystem: 'System',
    isActive: 'Active',
    options: 'Answer Options',
    rulesTitle: 'Recommendation Rules',
    condition: 'Condition',
    scoreBonus: 'Score Bonus',
    reason: 'Reason shown to user',
    preview: 'Preview Flow',
  }
}
// Same structure in ar.ts (Arabic strings)
```

**Step 4: Frontend build + commit**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -10
git add SCRIPE-Frontend/src/app/(modules)/admin/onboarding/
git commit -m "feat(frontend): add admin onboarding app routes and locale keys"
```

---

## PHASE 3 — EXPERIENCE / FRONTEND

### Task 21: Theme Token Refactor — Dark + Light Semantic Tokens

**Files:**
- Modify: `SCRIPE-Frontend/src/core/ui/tokens/brand.ts`
- Create: `SCRIPE-Frontend/src/core/providers/ThemeProvider.tsx`
- Modify: `SCRIPE-Frontend/src/app/layout.tsx` (or root provider file)

**CRITICAL:** Keep all existing `BRAND_TOKENS` property names as aliases so nothing breaks during transition.

**Step 1: Extend `brand.ts` with semantic dark+light token sets**

```typescript
// Keep BRAND_TOKENS (the raw palette) exactly as-is for backward compat.
// Add new semantic layers below:

export const DARK_THEME = {
  surface: '#06060E',
  surfaceRaised: 'rgba(20,12,46,0.78)',
  surfaceCard: 'linear-gradient(180deg, rgba(20,12,46,.78), rgba(10,8,28,.85))',
  ink: 'rgba(245,242,255,0.95)',
  inkMuted: 'rgba(245,242,255,0.62)',
  inkFaint: 'rgba(245,242,255,0.4)',
  inkGhost: 'rgba(245,242,255,0.25)',
  border: 'rgba(255,255,255,0.04)',
  borderCard: 'rgba(168,85,247,0.22)',
  borderActive: 'rgba(168,85,247,0.5)',
  accent: '#A855F7',
  accentDark: '#7C3AED',
  accentContrast: '#fff',
  cyan: '#22D3EE',
  success: '#22c55e',
  error: '#ef4444',
  gradientPage: 'radial-gradient(140% 90% at 25% 25%, #1A1140 0%, #0A0820 40%, #06060E 80%, #04040A 100%)',
  gradientCta: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 50%, #6366F1 100%)',
  shadowCard: '0 25px 50px -12px rgba(0,0,0,.5), 0 0 80px -20px rgba(168,85,247,.15)',
} as const;

export const LIGHT_THEME = {
  surface: '#F8F7FF',          // Daylight: warm off-white, violet-tinted
  surfaceRaised: '#FFFFFF',
  surfaceCard: 'linear-gradient(180deg, #FFFFFF, #F5F3FF)',
  ink: '#1A1133',              // Deep violet-charcoal
  inkMuted: '#4B4566',
  inkFaint: '#8B82A8',
  inkGhost: '#C8C2DC',
  border: 'rgba(168,85,247,0.08)',
  borderCard: 'rgba(168,85,247,0.18)',
  borderActive: 'rgba(168,85,247,0.5)',
  accent: '#7C3AED',           // Slightly darker violet for contrast on light
  accentDark: '#6D28D9',
  accentContrast: '#fff',
  cyan: '#0891B2',             // Deeper cyan for light mode readability
  success: '#15803d',
  error: '#b91c1c',
  gradientPage: 'radial-gradient(140% 90% at 25% 25%, #EDE9FE 0%, #F5F3FF 40%, #F8F7FF 80%, #FAFAFE 100%)',
  gradientCta: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 50%, #4F46E5 100%)',
  shadowCard: '0 4px 24px -4px rgba(124,58,237,0.12), 0 1px 3px rgba(0,0,0,0.06)',
} as const;

export type ThemeTokens = typeof DARK_THEME;
```

**Step 2: Create `ThemeProvider.tsx`**

```typescript
'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { DARK_THEME, LIGHT_THEME, ThemeTokens } from '@/core/ui/tokens/brand';

type Theme = 'dark' | 'light';

interface ThemeContextValue {
  theme: Theme;
  tokens: ThemeTokens;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem('scripe-theme') as Theme | null;
    setTheme(saved ?? (prefersDark ? 'dark' : 'light'));
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('scripe-theme', theme);
  }, [theme]);

  const tokens = theme === 'dark' ? DARK_THEME : LIGHT_THEME;

  return (
    <ThemeContext.Provider value={{ theme, tokens, toggleTheme: () => setTheme(t => t === 'dark' ? 'light' : 'dark') }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
```

**Step 3: Register in root layout**
Read `src/app/layout.tsx` to find where providers are composed, then wrap with `<ThemeProvider>`.

**Step 4: Build + commit**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -10
git add SCRIPE-Frontend/src/core/ui/tokens/brand.ts
git add SCRIPE-Frontend/src/core/providers/ThemeProvider.tsx
git commit -m "feat(frontend): add dark/light semantic token system and ThemeProvider"
```

---

### Task 22: Frontend Onboarding Data Layer (Repository Extensions)

**Files:**
- Create: `SCRIPE-Frontend/src/modules/auth/signup/src/domain/entities/OnboardingEntities.ts`
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/domain/interfaces/ISignupRepository.ts`
- Create: `SCRIPE-Frontend/src/modules/auth/signup/src/data/models/OnboardingModels.ts`
- Create: `SCRIPE-Frontend/src/modules/auth/signup/src/data/mappers/OnboardingMapper.ts`
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/data/repositories/SignupRepository.ts`

**Step 1: Write domain types**

`OnboardingEntities.ts`:
```typescript
import { z } from 'zod';

export const OnboardingQuestionSchema = z.object({
  key: z.string(),
  questionType: z.enum(['single_select', 'multi_select']),
  minSelections: z.number(),
  maxSelections: z.number(),
  isRequired: z.boolean(),
  sortOrder: z.number(),
  dependsOnQuestionKey: z.string().nullable(),
  dependsOnAnswerValue: z.string().nullable(),
  label: z.string(),
  hint: z.string().nullable(),
  iconKey: z.string().nullable(),
  options: z.array(z.object({
    value: z.string(),
    label: z.string(),
    sublabel: z.string().nullable(),
    iconKey: z.string().nullable(),
    sortOrder: z.number(),
    signalWeight: z.number(),
  })),
});

export type OnboardingQuestion = z.infer<typeof OnboardingQuestionSchema>;

export const OnboardingFlowSchema = z.object({
  questions: z.array(OnboardingQuestionSchema),
});

export const OnboardingRecommendationSchema = z.object({
  recommendedEditionId: z.string().uuid(),
  recommendedEditionName: z.string(),
  score: z.number(),
  reasons: z.array(z.string()),
});

export type OnboardingFlow = z.infer<typeof OnboardingFlowSchema>;
export type OnboardingRecommendation = z.infer<typeof OnboardingRecommendationSchema>;
```

**Step 2: Add methods to `ISignupRepository.ts`**

```typescript
getOnboardingFlow(categoryKey?: string, lang?: string): Promise<OnboardingFlow>;
getOnboardingRecommendation(categoryKey: string, answersJson: string, lang: string): Promise<OnboardingRecommendation>;
submitOnboardingAnswer(sessionRef: string, questionKey: string, values: string[]): Promise<void>;
```

**Step 3: Implement in `SignupRepository.ts`**

```typescript
async getOnboardingFlow(categoryKey?: string, lang = 'en'): Promise<OnboardingFlow> {
  const params = new URLSearchParams({ lang });
  if (categoryKey) params.set('category', categoryKey);
  const data = await this.service.get(`/auth/signup/onboarding/flow?${params}`);
  return OnboardingFlowSchema.parse(data);
}

async getOnboardingRecommendation(categoryKey: string, answersJson: string, lang: string): Promise<OnboardingRecommendation> {
  const params = new URLSearchParams({ category: categoryKey, answers: answersJson, lang });
  const data = await this.service.get(`/auth/signup/onboarding/recommendation?${params}`);
  return OnboardingRecommendationSchema.parse(data);
}

async submitOnboardingAnswer(sessionRef: string, questionKey: string, values: string[]): Promise<void> {
  await this.service.post('/auth/signup/onboarding/answer', { sessionRef, questionKey, values });
}
```

**Step 4: Build + commit**
```bash
pnpm build 2>&1 | tail -10
git add SCRIPE-Frontend/src/modules/auth/signup/src/domain/entities/OnboardingEntities.ts
git add SCRIPE-Frontend/src/modules/auth/signup/src/data/
git commit -m "feat(frontend): add onboarding data layer — entities, models, mapper, repo methods"
```

---

### Task 23: Rebuild `DiscoveryStep` — Engine-Driven Adaptive Questions

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/DiscoveryStep.tsx`
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/discovery/discoveryConstants.ts` (remove migrated hardcoded content)
- Create: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/discovery/DiscoveryQuestion.tsx` (unified question renderer)
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/viewmodels/useSignupWizardViewModel.ts` (wire engine)

**Step 1: Read current `DiscoveryStep.tsx`** and `discoveryConstants.ts` in full.

**Step 2: Update `useSignupWizardViewModel.ts`** to fetch the flow from the engine

Add to the wizard view model:
```typescript
// Engine flow state
const [engineQuestions, setEngineQuestions] = useState<OnboardingQuestion[]>([]);
const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
const [collectedAnswers, setCollectedAnswers] = useState<Record<string, string[]>>({});

// On mount: fetch Q1 (category question)
const { data: initialFlow } = useQuery({
  queryKey: ['signup', 'onboarding-flow', language],
  queryFn: () => signupRepository.getOnboardingFlow(undefined, language),
  enabled: step === 'discovery',
});

// When category is chosen: fetch category-specific follow-ups
const { data: categoryFlow, refetch: fetchCategoryFlow } = useQuery({
  queryKey: ['signup', 'onboarding-flow', selectedCategory, language],
  queryFn: () => signupRepository.getOnboardingFlow(selectedCategory ?? undefined, language),
  enabled: !!selectedCategory,
});
```

Answer handler:
```typescript
async function answerQuestion(questionKey: string, values: string[]) {
  setCollectedAnswers(prev => ({ ...prev, [questionKey]: values }));
  // Fire-and-forget persist to backend (for resume/analytics)
  signupRepository.submitOnboardingAnswer(sessionRef, questionKey, values).catch(() => {});
  
  if (currentQuestionIdx < engineQuestions.length - 1) {
    setCurrentQuestionIdx(i => i + 1);
  } else {
    // All questions answered — fetch recommendation and navigate to plan step
    const answersJson = JSON.stringify(collectedAnswers);
    const rec = await signupRepository.getOnboardingRecommendation(selectedCategory!, answersJson, language);
    setRecommendation(rec);
    navigateTo('plan');
  }
}
```

**Step 3: Write `DiscoveryQuestion.tsx`** — single unified question renderer for any engine question

```typescript
'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/core/providers/ThemeProvider';
import type { OnboardingQuestion } from '../../domain/entities/OnboardingEntities';

interface Props {
  question: OnboardingQuestion;
  selected: string[];
  onSelect: (values: string[]) => void;
  questionNumber: number;
  totalQuestions: number;
}

export function DiscoveryQuestion({ question, selected, onSelect, questionNumber, totalQuestions }: Props) {
  const { tokens } = useTheme();
  const isMulti = question.questionType === 'multi_select';

  function handleOptionClick(value: string) {
    if (!isMulti) {
      onSelect([value]);
      return;
    }
    const next = selected.includes(value)
      ? selected.filter(v => v !== value)
      : [...selected, value];
    if (next.length <= question.maxSelections) onSelect(next);
  }

  return (
    <motion.div
      key={question.key}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      className="flex flex-col gap-6"
    >
      {/* Progress */}
      <div className="flex items-center gap-2">
        {Array.from({ length: totalQuestions }).map((_, i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-all duration-500"
            style={{
              background: i < questionNumber
                ? tokens.accent
                : i === questionNumber - 1
                ? `linear-gradient(90deg, ${tokens.accent}, ${tokens.cyan})`
                : tokens.border,
            }}
          />
        ))}
      </div>

      {/* Question label */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest mb-2" style={{ color: tokens.cyan }}>
          {questionNumber} / {totalQuestions}
        </p>
        <h2 className="text-2xl font-bold tracking-tight" style={{ color: tokens.ink }}>
          {question.label}
        </h2>
        {question.hint && (
          <p className="mt-2 text-sm" style={{ color: tokens.inkMuted }}>{question.hint}</p>
        )}
        {isMulti && (
          <p className="mt-1 text-xs" style={{ color: tokens.inkFaint }}>
            Pick up to {question.maxSelections}
          </p>
        )}
      </div>

      {/* Options grid */}
      <motion.div
        variants={{ show: { transition: { staggerChildren: 0.06 } } }}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3"
      >
        {question.options.map(option => {
          const isSelected = selected.includes(option.value);
          return (
            <motion.button
              key={option.value}
              variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
              onClick={() => handleOptionClick(option.value)}
              whileTap={{ scale: 0.97 }}
              className="flex flex-col items-start gap-2 rounded-2xl p-4 text-left transition-all"
              style={{
                background: isSelected ? `linear-gradient(180deg, rgba(168,85,247,0.14), rgba(124,58,237,0.05))` : tokens.surfaceCard,
                border: isSelected ? tokens.borderActive : tokens.borderCard,
                color: isSelected ? tokens.ink : tokens.inkMuted,
                boxShadow: isSelected ? `inset 0 1px 0 rgba(255,255,255,0.06)` : 'none',
              }}
            >
              {/* Icon */}
              {option.iconKey && <DynamicIcon name={option.iconKey} size={20} color={isSelected ? tokens.accent : tokens.inkFaint} />}
              <span className="text-sm font-semibold">{option.label}</span>
              {option.sublabel && <span className="text-xs" style={{ color: tokens.inkFaint }}>{option.sublabel}</span>}
            </motion.button>
          );
        })}
      </motion.div>

      {/* Skip */}
      <button className="self-start text-xs underline-offset-2 hover:underline" style={{ color: tokens.inkFaint }}>
        Skip — take me to plans
      </button>
    </motion.div>
  );
}
```

**Step 4: Rebuild `DiscoveryStep.tsx`** to use `DiscoveryQuestion` with `AnimatePresence`, pulling questions from the engine (not hardcoded constants). Remove `DiscoveryQ2Team.tsx` and `DiscoveryQ3Priority.tsx` — they are replaced by the unified `DiscoveryQuestion` renderer.

**Step 5: Clean up `discoveryConstants.ts`** — remove `TEAM_SIZES`, `PRIORITIES_*`, `getPrioritiesForBusinessType`. Keep only `slideVariants`, `dotVariants`, `LUCIDE_MAP`.

**Step 6: Build + commit**
```bash
pnpm build 2>&1 | tail -10
git add SCRIPE-Frontend/src/modules/auth/signup/src/presentation/
git commit -m "feat(frontend): rebuild DiscoveryStep against engine — adaptive questions, no hardcoded constants"
```

---

### Task 24: Fix Bug 1 — PlanCard Badge Collision

**File:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/PlanCard.tsx`

**Step 1: Read lines 190–240** of the file.

**Step 2: Understand the collision**

Currently both badges use `absolute` positioning with `-top-3` and `-top-3.5`, causing overlap. The fix: move "Recommended for you" to a dedicated badge rail **above** the card wrapper (outside the card's relative container), and keep the edition badge `inside` the card header at the top-right corner.

**Step 3: Apply fix**

Replace the badge rendering section:

```typescript
// BEFORE the card wrapper: render the "Recommended" pill ABOVE the card in its own row
// This eliminates all z-index / absolute collision risk

{isRecommended && (
  <div className="flex justify-center mb-[-1px] relative z-10">
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-[11px] font-bold uppercase tracking-wider"
      style={{
        background: `linear-gradient(135deg, rgba(34,211,238,0.12), rgba(168,85,247,0.12))`,
        border: `1px solid rgba(34,211,238,0.35)`,
        color: tokens.cyan,
        backdropFilter: 'blur(12px)',
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08)`,
      }}
    >
      <StarIcon className="h-3 w-3 fill-current" />
      {t('signup.plan.recommended')}
    </span>
  </div>
)}

{/* Card wrapper — no badge inside that competes at top edge */}
<div
  className="relative rounded-2xl overflow-hidden flex flex-col"
  style={{ border: isRecommended ? tokens.borderActive : tokens.borderCard, ... }}
>
  {/* Edition badge (e.g. "Best Value") — placed inside card HEADER, top-end corner */}
  {edition.badge && !isRecommended && (
    <div className="absolute top-3 end-3 z-10">
      <span
        className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider"
        style={{ background: tokens.gradientCta, color: '#fff' }}
      >
        {edition.badge}
      </span>
    </div>
  )}
  {/* When both exist: show edition badge below the recommended pill, inside header */}
  {edition.badge && isRecommended && (
    <div className="absolute top-3 end-3 z-10">
      <span
        className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider"
        style={{ background: 'rgba(168,85,247,0.2)', color: tokens.accent, border: `1px solid rgba(168,85,247,0.3)` }}
      >
        {edition.badge}
      </span>
    </div>
  )}
  ...card content...
</div>
```

**Step 4: Build + commit**
```bash
pnpm build 2>&1 | tail -10
git add SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/PlanCard.tsx
git commit -m "fix(frontend): resolve PlanCard badge collision — recommended pill above card, edition badge inside header"
```

---

### Task 25: Fix Bug 2 + Redesign `BillingCurrencyBadge`

**File:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/BillingCurrencyBadge.tsx`

**Step 1: Read lines 60–90** of the file.

**Step 2: The fix** — replace `{meta.symbol}{currency}` (which produces "$USD") with discrete, spaced elements:

```typescript
// Replace the currency display section at lines 70-74:

{/* BEFORE: <span>{meta.symbol}</span><span>{currency}</span> — produces "$USD" */}
{/* AFTER: three discrete elements with a separator */}

<span className="font-medium text-sm leading-none">{meta.symbol}</span>
<span className="opacity-30 text-xs leading-none">·</span>
<span className="font-semibold text-sm tracking-wide leading-none">{currency}</span>
```

While in this file, also apply theme tokens from `useTheme()` so the badge renders correctly in both dark and light mode.

**Step 3: Build + commit**
```bash
pnpm build 2>&1 | tail -10
git add SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/BillingCurrencyBadge.tsx
git commit -m "fix(frontend): fix currency badge displaying '$USD' — symbol and ISO code are now discrete elements"
```

---

### Task 26: Rebuild Plan Step — Recommendation Reasons + Aurora Refined PlanCard

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/PlanPickerStep.tsx`
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/PlanCard.tsx`

**Step 1: Pass recommendation reasons to PlanCard**

Update `PlanPickerStep.tsx` to accept `recommendation: OnboardingRecommendation | null` and pass `isRecommended` + `reasons` to the recommended card.

**Step 2: Render reasons on the recommended card** (inside `PlanCard.tsx`)

```typescript
{isRecommended && reasons && reasons.length > 0 && (
  <div className="mt-3 flex flex-wrap gap-1.5">
    {reasons.map((reason, i) => (
      <span
        key={i}
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
        style={{
          background: 'rgba(34,211,238,0.08)',
          border: '1px solid rgba(34,211,238,0.2)',
          color: tokens.cyan,
        }}
      >
        <CheckIcon className="h-2.5 w-2.5" />
        {reason}
      </span>
    ))}
  </div>
)}
```

**Step 3: Apply Aurora Refined visual treatment to `PlanCard`**

- Replace neon `box-shadow` outer glow with `box-shadow: inset 0 1px 0 rgba(255,255,255,0.06)` (refraction edge)
- Tinted depth shadow: `0 4px 24px -4px rgba(168,85,247,0.12)`
- Add `data-theme` awareness via `useTheme()` so card reads light theme correctly
- Typography: use weight 700 for tier name, weight 500 for price, weight 400 for feature list
- Monthly/Annual toggle: smooth layout-transition using Framer `layout` prop

**Step 4: Build + commit**
```bash
pnpm build 2>&1 | tail -10
git commit -m "feat(frontend): wire recommendation reasons to PlanCard, Aurora Refined card treatment"
```

---

### Task 27: Rebuild Account Step

**File:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/AccountStep.tsx`

Apply Aurora Refined treatment:
- Single-column layout, label-above-input (matches design skill Rule 6)
- Each field group: `flex flex-col gap-2`
- Inputs styled with `useTheme()` tokens: background `surfaceRaised`, border `border`, focused border `borderActive`
- Trust cues beneath the submit button: lock icon + "Encrypted · No charge yet" in `inkFaint` color
- Password strength meter: use the existing `PasswordStrengthMeter` component, ensure it reads theme tokens
- Inline validation error: red border + error text below input (not a toast)

**Commit:** `feat(frontend): rebuild AccountStep with Aurora Refined treatment`

---

### Task 28: Rebuild Verification Step

**File:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/VerificationStep.tsx`

Apply:
- 6 individual digit inputs, `auto-focus` chain on input, paste handling on first box
- Framer spring for "shake" animation on wrong code (translate-x oscillation)
- Resend button: disabled + countdown timer display
- Theme-aware styling

**Commit:** `feat(frontend): rebuild VerificationStep with polished 6-digit OTP input`

---

### Task 29: Rebuild Workspace Step

**File:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/WorkspaceStep.tsx`

Apply:
- Live subdomain preview: `{subdomain || 'yourname'}.admin.scripe.org` rendered in a mock browser address bar
- Availability indicator: green tick (available) / red X (taken) + loading spinner, styled with theme tokens
- The subdomain input strips invalid chars in real-time (only `[a-z0-9-]`)

**Commit:** `feat(frontend): rebuild WorkspaceStep with live subdomain preview`

---

### Task 30: Rebuild Review & Launch Step

**File:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/ReviewStep.tsx`

Apply Aurora Refined:
- Confident summary: plan name, billing cycle, price, workspace — laid out as a structured recap card
- "Change plan" button triggers `editPlan()` — preserve existing logic
- CTA: prominent gradient button "Launch my workspace" (free) or "Go to checkout" (paid)
- All numbers/prices formatted using existing currency utilities
- Theme-aware

**Commit:** `feat(frontend): rebuild ReviewStep with Aurora Refined summary layout`

---

### Task 31: Wizard Shell — Progress Bar, Stepper, Motion

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/views/SignupView.tsx`
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/SignupProgressBar.tsx`
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/components/SignupStepper.tsx`

**Step 1: Animate step transitions**

In `SignupView.tsx`, wrap the active step in:
```typescript
<AnimatePresence mode="wait" initial={false}>
  <motion.div
    key={step}
    initial={{ opacity: 0, x: navigationDirection * 40 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: navigationDirection * -40 }}
    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
  >
    {renderStep()}
  </motion.div>
</AnimatePresence>
```

**Step 2: Dynamic progress bar**

The progress bar must show the *actual* step count (including engine-determined question count). Wire `currentQuestionIdx` + `engineQuestions.length` into the progress calculation.

**Step 3: Theme-aware stepper**

Each step chip uses `useTheme()` tokens: completed = `accent` fill, active = `accent` border + `ink` text, pending = `border` + `inkFaint`.

**Step 4: Full-page layout**

Ensure `min-h-[100dvh]` (not `h-screen`) for mobile stability. Apply `gradientPage` background from theme tokens.

**Commit:** `feat(frontend): rebuild SignupView shell — spring transitions, dynamic progress, theme-aware stepper`

---

### Task 32: Localization — Extend `signup.en.ts` + `signup.ar.ts`

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/locales/signup.en.ts`
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/locales/signup.ar.ts`

Add keys for:
- `discovery.skip` — "Skip — take me to plans" / "تخطي — خذني إلى الخطط"
- `discovery.pickUpTo` — "Pick up to {{max}}" / "اختر حتى {{max}}"
- `plan.recommended` — "Recommended for you" / "موصى به لك"
- `plan.bestValue` — "Best Value" / "أفضل قيمة"
- `plan.changeTheme` — "Toggle theme" / "تبديل المظهر"
- `plan.currencyDetected` — "Detected" / "مكتشف"
- `plan.currencyLockedNote` — "Prices in {{currency}}, based on your location" / "الأسعار بالـ {{currency}} بناءً على موقعك"
- All new step labels matching rebuilt components

**Commit:** `feat(frontend): extend signup locale keys for engine-driven flow and rebuilt steps`

---

### Task 33: RTL Support Audit

**Files:**
- Review all rebuilt components for proper RTL handling

**Checklist (do for each rebuilt component):**
1. Replace `left-*` with `start-*` and `right-*` with `end-*` (Tailwind logical properties)
2. Replace `pl-*`/`pr-*` with `ps-*`/`pe-*`
3. Test that `dir="rtl"` (set on `<html>` when lang=ar) flips layouts correctly
4. Icons that convey direction (arrows, chevrons) — swap `left/right` arrows when RTL

**Commit:** `feat(frontend): RTL-safe logical properties across rebuilt signup components`

---

### Task 34: Dark/Light Toggle on Signup Page

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/views/SignupView.tsx`

Add a minimal theme toggle button in the top-right corner of the signup layout:

```typescript
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/core/providers/ThemeProvider';

// In SignupView:
const { theme, toggleTheme, tokens } = useTheme();

// In JSX (top-right corner, absolute positioned):
<button
  onClick={toggleTheme}
  aria-label="Toggle theme"
  className="absolute top-4 end-4 z-20 rounded-full p-2 transition-all"
  style={{ background: tokens.surfaceRaised, border: tokens.borderCard, color: tokens.inkMuted }}
>
  {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
</button>
```

**Commit:** `feat(frontend): add dark/light theme toggle to signup layout`

---

### Task 35: Accessibility Audit

For each rebuilt step, verify:
1. All interactive elements are reachable by keyboard (Tab/Shift+Tab)
2. Selected option tiles have `aria-pressed` or `role="option"` + `aria-selected`
3. OTP inputs have `aria-label="Digit N of 6"`
4. Subdomain input has `aria-describedby` pointing to availability result
5. Form fields have matching `id` / `htmlFor`
6. Motion respects `prefers-reduced-motion` — wrap Framer variants in a check:
   ```typescript
   const prefersReduced = useReducedMotion();
   const transition = prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 };
   ```

**Commit:** `feat(frontend): accessibility improvements across rebuilt signup steps`

---

### Task 36: Final Integration + Full Test Pass

**Step 1: Run backend tests**
```bash
cd SCRIPE-Backend && dotnet test --no-build 2>&1 | tail -20
```
Expected: all PASS.

**Step 2: Run frontend build**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -10
```
Expected: 0 errors.

**Step 3: Run scripe check**
```bash
scripe check 2>&1 | tail -10
```
Expected: exit 0.

**Step 4: Smoke test golden path** (start dev server, walk through all 6 signup steps manually):
1. `scripe dev all`
2. Navigate to `http://localhost:3000/signup`
3. Verify engine loads Q1 (categories from DB, not hardcoded)
4. Select a category → verify follow-up questions appear from DB
5. Complete discovery → verify recommendation shows on plan step with reasons
6. Verify both badges (Recommended + edition badge) coexist without overlap
7. Verify currency badge shows "$ · USD" not "$USD"
8. Complete remaining steps to Review screen
9. Toggle dark/light theme — verify all steps look correct in both modes
10. Switch language to Arabic — verify RTL layout and localized content

**Step 5: Final commit**
```bash
git commit --allow-empty -m "feat: Phase 3 complete — Aurora Refined signup experience with engine-driven discovery"
```

---

## Summary

| Phase | Tasks | Key Deliverable |
|---|---|---|
| 1 — Engine Backend | 1–13 | 4 new entities, 3-provider migrations, public onboarding endpoints, idempotent seeders, ConditionJson matcher |
| 2 — Platform Admin | 14–20 | Platform-only permissions + menu + admin controllers + frontend CRUD pages |
| 3 — Experience | 21–36 | Dark/light tokens, all 6 steps rebuilt, bugs fixed, engine-driven discovery, EN/AR+RTL |

**Start Phase 1 first** — Phase 2 and 3 both depend on the backend engine being in place.
