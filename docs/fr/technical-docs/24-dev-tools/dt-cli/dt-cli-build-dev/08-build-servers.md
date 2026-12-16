# Documentation Build Servers

Référence architecturale et manuel opérationnel complet pour buildServers au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour buildServers, détaillant les flux de travail, les paramètres et les portes de vérification.

**Documentation Build Servers**

**Simulation Interactive de CLI & Terminal**

#### Dev All Concurrent

```bash
$ scripe dev all
Moteur SCRIPE : Exécution réussie pour [DevAll]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Backend Roslyn Build

```bash
$ scripe build backend --release
Moteur SCRIPE : Exécution réussie pour [BuildBe]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Frontend Turbopack

```bash
$ scripe build frontend
Moteur SCRIPE : Exécution réussie pour [BuildFe]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Production Boot

```bash
$ scripe start all --published
Moteur SCRIPE : Exécution réussie pour [Start]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Build Servers

### Commande Build

Compile les cibles du monorepo (backend .NET 10, frontend Next.js 16 ou portail de documentation) avec TreatWarningsAsErrors activé.

<!-- Syntax & Example -->
```bash
$ scripe build <backend | frontend | docs | all | cli> [options]

# Real-world usage:
$ scripe build all --release
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | backend | frontend | docs | all | cli | - | Monorepo subsystem to compile |
| --release | boolean | false | Compile backend in Release configuration with optimizations |
| --no-restore | boolean | false | Skip implicit NuGet restoration during build |

### Commande Dev

Lance les serveurs de développement simultanés avec rechargement à chaud (dotnet watch sur :5001, Next.js Turbopack sur :3000, docs sur :3002).

<!-- Syntax & Example -->
```bash
$ scripe dev <backend | frontend | docs | all> [options]

# Real-world usage:
$ scripe dev all --no-browser
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | backend | frontend | docs | all | - | Development server target |
| --no-browser | boolean | false | Prevent automatic browser launch on startup |
| -e, --env <env> | string | development | Target environment variables configuration |

### Commande Start

Démarre les versions de production des services backend et des applications frontend en mode autonome optimisé pour les conteneurs.

<!-- Syntax & Example -->
```bash
$ scripe start <frontend | backend | docs | all> [options]

# Real-world usage:
$ scripe start all --published
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | frontend | backend | docs | all | - | Production runtime target |
| --published | boolean | false | Start backend directly from pre-compiled published DLLs |
| -p, --port <port> | integer | 3000 | Custom HTTP listening port for frontend |
| -e, --env <env> | string | production | Production environment profile |

> [!NOTE]
> **Documentation Build Servers**
> 
> Référence architecturale et manuel opérationnel complet pour buildServers au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

