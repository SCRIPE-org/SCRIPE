# Where to put the R3 pack and how to start safely

## Recommended shared monorepo layout (adapt to existing conventions)

After reading current root `AGENTS.md` and checking that no existing CRM canonical folder conflicts, extract **only the R3 READ FIRST content** into a stable versioned directory under the SCRIPE superproject, for example:

```text
SCRIPE/
  docs/
    crm/
      execution/
        2026-10-26-r3/
          README.md
          00_START_HERE/
          01_GOVERNANCE/
          02_PRODUCT/
          03_ARCHITECTURE/
          04_JIRA/
          05_DESIGN/
          06_DELIVERY/
          07_AGENTS/
          08_REBUILD_NOTES/
          09_PRIMARY_SOURCE_SNAPSHOTS/
```

Extract the historic source ZIP and broad docs ZIP in a **reference-only** path, e.g. `docs/crm/reference/archive-2026-10-08/`, **only if actually needed**; do not check 26MB of duplicate images and hundreds of non-CRM docs into Git by default. Prefer a locally accessible shared archive and link its location in the project index. Never unzip archives directly over actual source files or overwrite `AGENTS.md` or existing module docs.

If the SCRIPE superproject uses submodules, don't assume a shared `docs/` path is mirrored into Backend and Frontend checkouts; give both agent prompts the absolute path to the extracted shared docs and ensure each can read it (or copy **R3 only** to their own context directory). Record actual paths and Git SHAs in kickoff outputs.

## Launch order

0. Correct Atlassian connector must point at **SCRIPE** project cloud (not MMC); read live issues/boards/sprints before modifying Jira. The October 9 Jira CSV is planning history only.
1. Owner reviews six choice rows in `02_PRODUCT/RC2_SIX_DECISIONS_SIGNOFF.md`; explicit selection on `SCRIPE-730` required; can happen in parallel with read-only discovery.
2. Codex: paste `07_AGENTS/PROMPT_CODEX_GATE0.md` with path to R3 and read-only permissions.
3. Antigravity: paste `07_AGENTS/PROMPT_ANTIGRAVITY_GATE0.md` in a separate session; Figma MCP permission must resolve to real file.
4. Reconcile both outputs and Party owner evidence, freeze C1 using `07_AGENTS/PROMPT_SHARED_CONTRACT_FREEZE.md` only after gates.
5. Authorize `SCRIPE-733` first vertical slice; use `07_AGENTS/PROMPT_IMPLEMENT_FIRST_SLICE_AFTER_SIGNOFF.md`. Repeat one issue/small coherent slice at a time with evidence, not “implement all Jira tasks” in a single job.

## Mandatory restart handshake (each agent)

Report: current HEAD/base/worktree, loaded AGENTS rules, opened design/doc links, correct Jira site id, owned files and forbidden files, approved vs proposed scope, dependencies, missing permission, test plan. Agent must STOP with explicit `BLOCKED` if any required contract/identity access is missing; **do not** infer permission from an old chat or source pack.

## User feedback & promotion

Agent may execute **bounded read-only inventory/architecture extraction** immediately. Move from discovery to code work only on approved C1 and authorized branch; any destructive work (legacy deletion/migration/production changes) needs separate explicit authorization. Review/PR is not merge. A signed release gate is not a deploy button.
