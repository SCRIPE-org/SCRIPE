# Meisterklasse: Visuelle relationale Modellierung auf dem Studio-Canvas

Beherrschung komplexen Schema-Designs: Visualisierung von 1:1-, 1:N- und N:N-Beziehungen, Krähenfuß-Notation und Soft-Delete-Indizes.

Die Visualisierung von Entitätsbeziehungen eliminiert kognitive Überlastung und verhindert zyklische Abhängigkeitsfehler. In diesem Tutorial entwerfen Sie ein Turniersystem auf dem Studio-Canvas.

**Meisterklasse: Visuelle relationale Modellierung auf dem Studio-Canvas**

#### Execute Primary Step

```bash
$ scripe new-feature Tournament Tournament
Beherrschung komplexen Schema-Designs: Visualisierung von 1:1-, 1:N- und N:N-Beziehungen, Krähenfuß-Notation und Soft-Delete-Indizes.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Beherrschung komplexen Schema-Designs: Visualisierung von 1:1-, 1:N- und N:N-Beziehungen, Krähenfuß-Notation und Soft-Delete-Indizes.
```

## Meisterklasse: Visuelle relationale Modellierung auf dem Studio-Canvas

### Step 1: Meisterklasse: Visuelle relationale Modellierung auf dem Studio-Canvas

Beherrschung komplexen Schema-Designs: Visualisierung von 1:1-, 1:N- und N:N-Beziehungen, Krähenfuß-Notation und Soft-Delete-Indizes.

<!-- Step 1: Canvas Entity Creation -->
```bash
scripe new-feature Tournament Tournament -p "Title:string:required:max(100),StartDate:datetime"
```

### Step 2: Meisterklasse: Visuelle relationale Modellierung auf dem Studio-Canvas

Beherrschung komplexen Schema-Designs: Visualisierung von 1:1-, 1:N- und N:N-Beziehungen, Krähenfuß-Notation und Soft-Delete-Indizes.

<!-- Step 2: Relational Port Connection -->
```bash
scripe new-feature Tournament Match -p "TournamentId:guid:required,Score:string,ScheduledAt:datetime"
```

### Step 3: Meisterklasse: Visuelle relationale Modellierung auf dem Studio-Canvas

Beherrschung komplexen Schema-Designs: Visualisierung von 1:1-, 1:N- und N:N-Beziehungen, Krähenfuß-Notation und Soft-Delete-Indizes.

<!-- Step 3: Composite Index Generation -->
```bash
builder.HasIndex(x => new { x.TournamentId, x.ScheduledAt })
       .HasFilter("[IsDeleted] = 0");
```

> [!NOTE]
> **Meisterklasse: Visuelle relationale Modellierung auf dem Studio-Canvas**
> 
> Beherrschung komplexen Schema-Designs: Visualisierung von 1:1-, 1:N- und N:N-Beziehungen, Krähenfuß-Notation und Soft-Delete-Indizes.

---

## See Also

- [Meisterklasse: End-to-End Modul-Generierung](../../technical-docs/27-tutorials/tut-masterclass)
- [Meisterklasse: Multi-DB-Migrationen & Umschlagverschlüsselung](../../technical-docs/27-tutorials/tut-masterclass)
- [Meisterklasse: Visuelle relationale Modellierung auf dem Studio-Canvas](../../technical-docs/27-tutorials/tut-masterclass)

