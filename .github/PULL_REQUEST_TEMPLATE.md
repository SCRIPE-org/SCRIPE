## 📋 Summary of Changes

<!-- Provide a brief, high-level summary of what this PR introduces and why. -->

Closes #<!-- Issue Number -->

---

## 🏷️ Change Type

- [ ] 🚀 **Feature** (non-breaking change introducing new capability)
- [ ] 🐛 **Bug Fix** (non-breaking change fixing an issue)
- [ ] 💥 **Breaking Change** (fix or feature causing existing functionality to break)
- [ ] 🔨 **Refactoring** (code structure improvement without behavior change)
- [ ] 📝 **Documentation** (updates to docs, blueprints, or guides)
- [ ] ⚙️ **Chore / CI** (workflow, tooling, or dependency updates)

---

## 🧩 Affected Submodules

- [ ] Meta-Repo / Root orchestration (`AGENTS.md`, `scripe.config.json`, Compose)
- [ ] `SCRIPE-Backend` (.NET 10 Web API)
- [ ] `SCRIPE-Frontend` (Vite + TanStack Router Web Portal)
- [ ] `SCRIPE-Coach-App` (Flutter Mobile App)
- [ ] `SCRIPE-Dev-Tools` (CLI & Studio)
- [ ] `SCRIPE-Website` (Public Portal)

---

## 🛡️ Enterprise Architectural Governance Checklist

- [ ] **AGENTS.md Compliance:** Adheres to all cross-module boundary rules (no cross-context EF navigations or shared tables).
- [ ] **Submodule Integrity:** Submodule commits have been pushed to their respective remotes *before* updating root pointers.
- [ ] **Zero Warning Policy:** Code compiles cleanly with 0 warnings/errors.
- [ ] **Security & Privacy:** No credentials, tokens, or PII exposed.
- [ ] **Dependencies:** For changed packages or tools, verified the latest compatible stable release, reviewed pins and lockfiles, and ruled out automatic downgrades. For AstraFlow, compared the backend family and root CLI pins per [Dependency upgrades](https://github.com/SCRIPE-org/SCRIPE/blob/development/AGENTS.md#dependency-upgrades).
- [ ] **Testing:** Verified locally using corresponding CLI / test commands.

---

## 📸 Test Evidence / Screenshots

<!-- Paste test output, coverage summaries, or UI screenshots here -->
```shell
# Command executed:
```
