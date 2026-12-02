# Master Class: Visual Relational Modeling on Studio Canvas

Mastering complex schema design: Visualizing 1:1, 1:N, and N:N relations, 4-sided port routing, Crow's foot notation, and soft-delete indexes.

Visualizing entity relationships eliminates cognitive overhead and prevents cyclic dependency bugs. In this hands-on tutorial, you will design a multi-tiered Tournament Management System featuring Tournaments, Teams, Matches, and ScoreSheets on the SCRIPE Studio Relations Canvas.

**Master Class: Visual Relational Modeling on Studio Canvas**

#### Execute Primary Step

```bash
$ scripe new-feature Tournament Tournament
Mastering complex schema design: Visualizing 1:1, 1:N, and N:N relations, 4-sided port routing, Crow's foot notation, and soft-delete indexes.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Mastering complex schema design: Visualizing 1:1, 1:N, and N:N relations, 4-sided port routing, Crow's foot notation, and soft-delete indexes.
```

## Master Class: Visual Relational Modeling on Studio Canvas

### Step 1: Master Class: Visual Relational Modeling on Studio Canvas

Mastering complex schema design: Visualizing 1:1, 1:N, and N:N relations, 4-sided port routing, Crow's foot notation, and soft-delete indexes.

<!-- Step 1: Canvas Entity Creation -->
```bash
scripe new-feature Tournament Tournament -p "Title:string:required:max(100),StartDate:datetime"
```

### Step 2: Master Class: Visual Relational Modeling on Studio Canvas

Mastering complex schema design: Visualizing 1:1, 1:N, and N:N relations, 4-sided port routing, Crow's foot notation, and soft-delete indexes.

<!-- Step 2: Relational Port Connection -->
```bash
scripe new-feature Tournament Match -p "TournamentId:guid:required,Score:string,ScheduledAt:datetime"
```

### Step 3: Master Class: Visual Relational Modeling on Studio Canvas

Mastering complex schema design: Visualizing 1:1, 1:N, and N:N relations, 4-sided port routing, Crow's foot notation, and soft-delete indexes.

<!-- Step 3: Composite Index Generation -->
```bash
builder.HasIndex(x => new { x.TournamentId, x.ScheduledAt })
       .HasFilter("[IsDeleted] = 0");
```

> [!NOTE]
> **Master Class: Visual Relational Modeling on Studio Canvas**
> 
> Mastering complex schema design: Visualizing 1:1, 1:N, and N:N relations, 4-sided port routing, Crow's foot notation, and soft-delete indexes.

---

## See Also

- [Master Class: End-to-End Module Generation](../../technical-docs/27-tutorials/tut-masterclass)
- [Master Class: Multi-DB Migrations & Envelope Encryption](../../technical-docs/27-tutorials/tut-masterclass)
- [Master Class: Visual Relational Modeling on Studio Canvas](../../technical-docs/27-tutorials/tut-masterclass)

