# Audit- & Compliance-Engine

Eine Audit-Pipeline auf forensischem Niveau, die HTTP-Anfragen, Entitäts-Snapshots und Sicherheitsoperationen ohne Datenverlust erfasst.

Data Governance ist nicht verhandelbar. SCRIPE verfügt über ein im Hintergrund laufendes, militärisch sicheres Audit-Log-System, das jede Mutation, jeden Authentifizierungsversuch und jeden kritischen Lesezugriff im gesamten Monolithen erfasst, ohne die API-Leistung zu beeinträchtigen.

## Asynchrone Erfassungs-Pipeline

Basierend auf dem Interceptor-Constraint-Modell von Entity Framework Core erstellt die Audit-Pipeline einen zeitlichen Snapshot Ihrer Entitäten vor und nach der Mutation. Änderungen werden in JSON serialisiert und unveränderlich gespeichert.

**4-Source Audit Pipeline**

```mermaid
graph TD
    s1(["Source 1: API Request Logging"])
    s2(["Source 2: Entity Change Tracking"])
    s3{{"Source 3: Security Event Capture"}}
    s4(["Source 4: Business Operation Audit"])
    agg["Audit Aggregation Service"]
    store["Persistent Storage"]
    rt(["Real-Time SignalR Stream"])
    s1 --> agg
    s2 --> agg
    s3 --> agg
    s4 --> agg
    agg --> store
    agg --> rt
```

## Vier Säulen der Erfassung

| Source | What's Captured | Example |
| --- | --- | --- |
| API Requests | Method, URL, status code, IP, user agent, duration | POST /api/users → 201 (45ms) |
| Entity Changes | Before/after values for every field change | Employee.Salary: 5000 → 6000 |
| Security Events | Login, logout, failed auth, password changes, 2FA | Login success from 192.168.1.1 |
| Business Ops | Custom audit entries from domain operations | Invoice #1234 approved by Manager |

## Gebaut für Compliance

SCRIPE bietet einen schlüsselfertigen Weg zur Einhaltung von ISO 27001, SOC 2, HIPAA und DSGVO. Mit unveränderlicher Ereigniserfassung, garantierter Zuordnung und strikter Isolierung können Prüfer die Integrität der Daten Ihres Mandanten (Tenant) sofort verifizieren.

| Framework | Requirement | SCRIPE Coverage |
| --- | --- | --- |
| SOX | Financial audit trail | Complete entity change tracking with before/after values |
| GDPR | Data access logging | All data access logged with user context |
| SOC 2 | Security monitoring | Security events captured and streamed in real-time |
| ISO 27001 | Access control audit | Full RBAC audit with permission changes tracked |
| HIPAA | PHI access tracking | Field-level audit with role-based restrictions |
| PCI-DSS | Transaction logging | All financial operations logged with timestamps |

## Echtzeit-Observability

Beobachten Sie Ihr System mit transparenter Observability. Webhook-Integration und SignalR-Streams liefern sofortige forensische Einblicke, sodass Ihre DevSecOps-Teams proaktiv statt reaktiv handeln können.

### zap Live-SignalR-Stream

Beobachten Sie administrative und sicherheitsrelevante Ereignisse in Echtzeit über geschützte WebSockets auf der gesamten Plattform.

### bar-chart Visuelles Dashboard

Analysieren Sie Gigabytes an Audit-Daten in Echtzeit mit unseren hochleistungsfähigen Vue/Next.js-Reporting-Dashboards.

### shield Echtzeit-Warnungen

Automatisieren Sie Sicherheitswarnungen über Webhooks oder Slack, wenn bestimmte hochprivilegierte Audit-Grenzwerte überschritten werden.

### database Adaptive Aufbewahrung (Retention)

Konfigurieren Sie Cold-Storage-Richtlinien, die Audit-Protokolle basierend auf Ihren spezifischen zeitlichen Compliance-Grenzen automatisch archivieren oder löschen.

## Forensischer Export & SIEM

Exportieren Sie massive Audit-Datensätze direkt in verschlüsselte CSV- oder Excel-Formate, oder streamen Sie diese sicher in Ihre bestehenden SIEM-Lösungen wie Splunk oder Datadog.

---

## See Also

- [Zero-Trust-Sicherheitshaltung](../../commercial-docs/13-security)
- [Enterprise Mandantenfähigkeit (Multi-Tenancy)](../../commercial-docs/12-enterprise)

