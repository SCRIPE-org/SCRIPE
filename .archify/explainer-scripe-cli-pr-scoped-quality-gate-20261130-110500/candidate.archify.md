# How does PR-scoped quality gating isolate branch diffs safely? {#scripe-cli-pr-scoped-quality-gate}

`SCRIPE-Dev-Tools` (`5afadbc64`) scopes `scripe check` and `scripe format` to branch diffs with `--changed` and `--base`, clears `PR #186` across `447` files in `8` batches, and passes `67/67` Vitest suites.[](source:git_changed)

- Global `dotnet csharpier check .` scanned `8,328` files and failed on `399` untouched `origin/development` files outside `PR #186`, while passing `447` paths at once risked Windows `8,191` (`cmd.exe`) and `32,767`-char (`CreateProcess`) limits.[](source:quality_plan)
- `git-changed-files.ts` validates refs (`assertSafeGitRef`), resolves diffed plus untracked files (`resolveChangedFiles`), and chunks args at `60` files or `6,000` chars (`chunkFileArgs`).[](source:git_changed)
- `check.ts` and `interceptor.ts` pair `tryRunFile` (`shell: false`) with quoted Windows `.cmd` launches, while `live-agent-runner.ts` bounds `discoverBrainTranscripts` to pinned IDs or `25` transcripts under `8` MiB.[](source:check_cmd)
- Live `scripe check --quick --changed --base origin/development` passed `7/7` stages (`exit 0`) on `447` `PR #186` files (`1a37ad548`), and `scripe-cli` passed `664/664` Vitest tests.[](source:runner_util)

@answer scope="SCRIPE-Dev-Tools 5afadbc64 (PR #186 & PR #115 Gates)"
@meta locale=en style=editorial quality_profile=showcase
@source git_changed title="Git Changed-Files Resolver & Chunking" path=SCRIPE-Dev-Tools/scripe-cli/src/utils/git-changed-files.ts
@source quality_plan title="Quality Toolchain Plan (lintPlan, formatPlan, gatePlan)" path=SCRIPE-Dev-Tools/scripe-cli/src/utils/quality-plan.ts
@source code_quality title="Format & Lint Command Scoped Handler" path=SCRIPE-Dev-Tools/scripe-cli/src/commands/code-quality.ts
@source check_cmd title="Universal Check Gate & runToolStep" path=SCRIPE-Dev-Tools/scripe-cli/src/commands/check.ts
@source runner_util title="tryRunFile shell:false Runner" path=SCRIPE-Dev-Tools/scripe-cli/src/utils/runner.ts
@source interceptor_ui title="UTSI Windows Shell Quoting" path=SCRIPE-Dev-Tools/scripe-cli/src/ui/engine/interceptor.ts
@source eval_runner title="Bounded Brain Transcript Discovery" path=SCRIPE-Dev-Tools/scripe-cli/src/evals/live-agent-runner.ts

## How do the CLI modules resolve, batch, and execute scoped checks? {#cli-gate-topology}

@architecture id=cli-gate-arch title="PR-Scoped CLI Gate & Safe Execution Architecture"
| cli_entry | check.ts & code-quality.ts | frontend | source:check_cmd |
| git_res | git-changed-files.ts | security | source:git_changed |
| plan_gen | quality-plan.ts | backend | source:quality_plan |
| runner_mod | runner.ts & interceptor.ts | security | source:runner_util |
| tool_exec | CSharpier, oxlint, Roslynator | external | source:code_quality |
| eval_scan | live-agent-runner.ts | backend | source:eval_runner |
| cli_entry > git_res | --changed --base |
| git_res > plan_gen | sorted files + chunks | emphasis |
| plan_gen > runner_mod | batched ToolSteps |
| runner_mod > tool_exec | shell:false / quoted | security |
| cli_entry > eval_scan | Vitest eval suite | dashed |

@steps id=cli-arch-steps
| st_entry | check.ts & code-quality.ts | `checkCommand` and `formatCommand` inspect `--changed` or `--base` and short-circuit with an info step when zero source files changed. | cli-gate-arch | cli_entry |
| st_git | git-changed-files.ts | `assertSafeGitRef` blocks `-` prefixes, `..`, whitespace, and shell characters before `resolveBaseRef` and `resolveChangedFiles` gather `ACMR` plus untracked files. | cli-gate-arch | git_res |
| st_plan | quality-plan.ts | `gatePlan`, `lintPlan`, and `formatPlan` call `chunkFileArgs` (`60` files, `6,000` chars max) so `oxlint` and `csharpier` never overflow Windows command buffers. | cli-gate-arch | plan_gen |
| st_run | runner.ts & interceptor.ts | `runToolStep` runs native `dotnet` binaries via `tryRunFile` (`shell: false`), while `executeWithTelemetry` quotes space-containing args only for Windows `.cmd` shims. | cli-gate-arch | runner_mod |
| st_eval | live-agent-runner.ts | `discoverBrainTranscripts` loads pinned `blindConversationId` transcripts first, or else skips files over `8` MiB and keeps only the `25` newest transcripts by `mtimeMs`. | cli-gate-arch | eval_scan |

## How does a PR-scoped check run from ref validation to CSharpier batches? {#cli-gate-sequence}

@sequence id=cli-gate-seq title="PR-Scoped Quality Gate Execution Sequence"
| actor dev | Developer / CI | external | source:check_cmd |
| actor git_mod | git-changed-files | security | source:git_changed |
| actor planner | quality-plan | backend | source:quality_plan |
| actor exec | Runner & CSharpier | backend | source:runner_util |
| dev | git_mod | scripe check --quick --changed --base origin/development | emphasis |
| git_mod | planner | Validated ref + 447 sorted .cs files | security |
| planner | exec | Split into 8 batches (max 60 files / 6,000 chars) |
| exec | dev | 7/7 stages pass (exit 0) | return |

@callout level=note title="Why cap each batch at 60 files and 6,000 characters?"
Windows `cmd.exe` caps commands at `8,191` characters and `CreateProcess` caps arguments at `32,767` characters. Keeping each `chunkFileArgs` batch within `60` files and `6,000` characters leaves wide headroom for repository-relative paths and quotes across all `447` `PR #186` files.[](source:git_changed)

## How did global checking fail vs PR-scoped batching? {#cli-before-after}

| Gate Dimension | Unscoped Global Check | Scoped `--changed --base` (`5afadbc64`) |
| --- | --- | --- |
| Backend CSharpier scope | `8,328` repo files (`399` baseline drift) {bad:Failed upstream} | `447` `PR #186` files (`8` batches) {good:7/7 passed} |
| Git ref & argument safety | Raw shell interpolation risks | `assertSafeGitRef` + `tryRunFile` `shell: false` {good:Hardened} |
| Empty diff handling | Ran full linter/formatter anyway | Zero-file no-op info step {good:0ms skip} |
| Eval transcript scanning | Unbounded multi-MB brain scan | Pinned IDs or `<= 25` files `<= 8` MiB {good:67/67 Vitest} |

```mermaid title="PR #186 CSharpier scope and SCRIPE-Dev-Tools Vitest verification counts"
xychart-beta
  x-axis ["Repo Files", "PR #186 Files", "Vitest Tests", "Untouched Drift", "Vitest Suites"]
  y-axis "Count" 0 --> 8500
  bar "Measured" [8328, 447, 664, 399, 67]
```

Numbers reflect `SCRIPE-Dev-Tools` (`5afadbc64`) Vitest output (`67` test files, `664` tests) and live `scripe check --quick --changed --base origin/development` on `PR #186` (`1a37ad548`).[](source:eval_runner)

@facts id=cli-gate-facts
| DevTools Commit SHA | `5afadbc64` (`development` branch, `12` scoped files) |
| Vitest Suite Result | `67/67` files passed, `664/664` tests passed (`75.98s`, `0` errors) |
| Build & Lint Result | `tsc` `exit 0` (`0` errors) + `oxlint` `238` files `exit 0` (`0` errors) |
| Live Backend Gate | `7/7` (`100% HEALTHY • READY TO PUSH`, `exit 0`, `8` CSharpier batches) |

- [ ] Use `scripe check --quick --changed --base origin/development` when upstream `origin/development` carries pre-existing CSharpier drift.
- [ ] Pass explicit `--base <valid-ref>` checked by `assertSafeGitRef` — never bypass with raw shell execution.
- [ ] Run `pnpm --dir SCRIPE-Dev-Tools/scripe-cli test` after modifying `git-changed-files.ts`, `quality-plan.ts`, or `live-agent-runner.ts`.
