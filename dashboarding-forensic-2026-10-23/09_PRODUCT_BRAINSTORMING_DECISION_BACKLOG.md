# Product Brainstorming Decision Backlog

“Required now” means before architecture or migration work.

## Foundation decisions

| Question | Why / dependencies | Alternatives and trade-off | Simplest viable path | Timing |
|---|---|---|---|---|
| Who owns Tenant Overview layout? | Current save uses tenant settings but cache has tenant/global keys. Determines permission, multi-user and migration. | Tenant default; personal; role preset; tenant default + personal override. More scopes add precedence/conflicts. | Choose one owner for MVP. | Required now |
| Which surfaces are in scope? | Overview, venue, analytics, monitoring, compliance and billing have separate owners. | One common system; only tenant overview; selected product family. | Scope one initial persona/workspace; keep domain data owned. | Required now |
| What does customizable mean? | Grid edits differ from visual theme settings. | Arrangement only; arrangement + widget config; also theme. | Separate layout from branding/theme. | Required now |
| What is first persona? | Platform and tenant views have different authorization. | Platform admin; tenant admin; branch manager; end user. | Pick one persona and scope. | Required now |

## MVP decisions

| Question | Why / dependencies | Alternatives and trade-off | Simplest viable path | Timing |
|---|---|---|---|---|
| What widget catalog? | Current 11-widget catalog is hard-coded. | Fixed catalog; module-owned registry; remote catalog. Dynamic adds contract/validation costs. | Code-owned catalog until independent contributions are required. | Before implementation |
| What does widget visibility mean? | Visibility, configuration permission and data access differ. | Hide; locked state; remove from catalog. | Catalog filters improve UX; backend endpoints always authorize data. | Before implementation |
| Tenant-wide or personal layout? | Current server write targets tenant settings. | Shared; personal; default + override. Shared scope adds edit conflict policy. | Declare one owner; do not imply both. | Required now |
| Persistence guarantees? | Local and server copies have no visible conflict policy. | Server only; optimistic local cache; local draft + server; eventual sync. | Server authoritative, cache bounded, failed-save behavior explicit. | Before implementation |
| Role/persona presets? | Existing presets snapshot visual/settings JSON, not clearly role layouts. | None; templates; admin role presets. | Defer unless onboarding needs it. | Can wait |
| Organization scope? | Identity summary is tenant scoped; venue data can be branch/site scoped. | Tenant only; selected branch; multi-branch aggregate. | One explicit scope; branch selection after data/permission contracts exist. | Required by domain |

## Advanced capabilities

| Question | Why / dependencies | Alternatives and trade-off | Simplest viable path | Timing |
|---|---|---|---|---|
| Shared dashboards/publishing? | Needs owner, audience, audit, lifecycle and edit conflict rules. | Private layouts; admin defaults; shared links. | Defer until collaboration case exists. | Advanced |
| Widget configuration schemas? | Current `settings` is arbitrary JSON. | Per-widget schema; fixed fields; generic editor. | Type only settings users actually configure. | Advanced |
| Layout version and removed widgets? | `version` exists without demonstrated migration policy. | Ignore; hide; migrate; keep recoverable orphan. | Define before changing widget IDs. | Before schema evolution |
| Reporting integration? | Analytics/report ownership is separate. | Link reports; embed charts; shared query engine. | Link to domain reports first. | Can wait |
| Real-time refresh? | Platform overview uses SignalR/health polling; others differ. | Manual; polling; push. Push adds operational complexity. | Retain per-domain behavior; measure freshness needs. | Defer |
| Mobile layout? | Responsive grid exists; edit accessibility unverified. | Read-only; responsive saved layout; separate mobile. | Test current layout against mobile tasks first. | Advanced |

## Migration and rollout

| Question | Why / dependencies | Alternatives / trade-off | Simplest viable path | Timing |
|---|---|---|---|---|
| What happens to JSON? | One field stores theme plus layout; presets may copy it. | In-place evolution; dual read/write; migration. | Preserve unrelated settings and add compatibility. | Before migration |
| Rollout control? | Tenants can hold user-authored data and versions. | Flag; staged tenant rollout; compatibility window. | Reversible flag and old reads until migration is measured. | Before release |
| Rollback? | Layouts/settings can be user-authored. | Snapshot restore; dual-write; disable new reader. | Backup and observable migration counts. | Before release |
| Performance requirement? | No request count or latency data collected. | Per-widget; aggregate endpoint; cache/batch. | Instrument and measure before redesign. | After MVP scope |
