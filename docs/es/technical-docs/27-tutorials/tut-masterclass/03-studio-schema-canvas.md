# Clase Maestra: Modelado Relacional Visual en el Lienzo de Studio

Dominio del diseño de esquemas complejos: Visualización de relaciones 1:1, 1:N y N:N, notación pata de gallo e índices de borrado suave.

Visualizar las relaciones entre entidades elimina la sobrecarga cognitiva y previene errores de dependencia cíclica. En este tutorial, diseñará un sistema de torneos en el Lienzo de Studio.

**Clase Maestra: Modelado Relacional Visual en el Lienzo de Studio**

#### Execute Primary Step

```bash
$ scripe new-feature Tournament Tournament
Dominio del diseño de esquemas complejos: Visualización de relaciones 1:1, 1:N y N:N, notación pata de gallo e índices de borrado suave.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Dominio del diseño de esquemas complejos: Visualización de relaciones 1:1, 1:N y N:N, notación pata de gallo e índices de borrado suave.
```

## Clase Maestra: Modelado Relacional Visual en el Lienzo de Studio

### Step 1: Clase Maestra: Modelado Relacional Visual en el Lienzo de Studio

Dominio del diseño de esquemas complejos: Visualización de relaciones 1:1, 1:N y N:N, notación pata de gallo e índices de borrado suave.

<!-- Step 1: Canvas Entity Creation -->
```bash
scripe new-feature Tournament Tournament -p "Title:string:required:max(100),StartDate:datetime"
```

### Step 2: Clase Maestra: Modelado Relacional Visual en el Lienzo de Studio

Dominio del diseño de esquemas complejos: Visualización de relaciones 1:1, 1:N y N:N, notación pata de gallo e índices de borrado suave.

<!-- Step 2: Relational Port Connection -->
```bash
scripe new-feature Tournament Match -p "TournamentId:guid:required,Score:string,ScheduledAt:datetime"
```

### Step 3: Clase Maestra: Modelado Relacional Visual en el Lienzo de Studio

Dominio del diseño de esquemas complejos: Visualización de relaciones 1:1, 1:N y N:N, notación pata de gallo e índices de borrado suave.

<!-- Step 3: Composite Index Generation -->
```bash
builder.HasIndex(x => new { x.TournamentId, x.ScheduledAt })
       .HasFilter("[IsDeleted] = 0");
```

> [!NOTE]
> **Clase Maestra: Modelado Relacional Visual en el Lienzo de Studio**
> 
> Dominio del diseño de esquemas complejos: Visualización de relaciones 1:1, 1:N y N:N, notación pata de gallo e índices de borrado suave.

---

## See Also

- [Clase Maestra: Generación de Módulos de Extremo a Extremo](../../technical-docs/27-tutorials/tut-masterclass)
- [Clase Maestra: Migraciones Multi-BD y Cifrado de Sobre](../../technical-docs/27-tutorials/tut-masterclass)
- [Clase Maestra: Modelado Relacional Visual en el Lienzo de Studio](../../technical-docs/27-tutorials/tut-masterclass)

