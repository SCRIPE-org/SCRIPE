# Recommended next actions

1. Owner reviews source precedence, all six RC2 choices, intended platform-versus-tenant scope, Party relationships and the legacy provisioning boundary. Record signed decisions; do not infer approval from the prototype.
2. Connect `scripe.atlassian.net` and reconcile current issue descriptions, dependencies, release, boards and any newer signoffs. Current connector is a different workspace.
3. Party owner supplies an approved CRM-facing field/relationship and visibility contract, then executes isolated provider-backed acceptance with real evidence. Agree any missing capability as a separately authorized task.
4. Platform owner resolves outbox migration ownership and Entitlements conversion atomicity/recovery; inventory real consumers and data in an approved environment. Agree a safe single-writer migration plan before implementation.
5. Freeze a narrow versioned API/security/error contract and choose the first tenant Lead create/list slice. Codex can own backend/security/domain and Antigravity frontend/accessibility under the same contract; shared QA owns cross-tenant and end-to-end integration. Work is contingent on explicit implementation authorization.
6. Validate Figma interaction paths, keyboard operation, RTL and light theme against product signoff and existing Nexus components. Then sequence opportunity stages, Party-backed contacts, activities, migration and permission-scoped reporting based on verified dependencies, not a blanket feature task.

Architecture review and explicit authorization are required before changing production code. See the individual discovery files for evidence and open questions.
