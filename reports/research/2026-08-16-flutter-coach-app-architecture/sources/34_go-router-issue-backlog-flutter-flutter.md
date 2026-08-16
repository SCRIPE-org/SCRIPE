# go_router open-issue backlog — flutter/flutter, label `p: go_router` (the credible criticism)
- URL: https://api.github.com/search/issues?q=repo:flutter/flutter+is:issue+is:open+label:"p: go_router"
  (human view: https://github.com/flutter/flutter/issues?q=is%3Aissue+is%3Aopen+label%3A%22p%3A+go_router%22)
- Retrieved: 2026-08-16
- Type: github (issue tracker, queried via official API)
- Credibility (1-5): 5 for the counts and titles (machine-generated from the canonical tracker); 3 for interpretation, since open-issue volume also tracks popularity
- Recency: live query on 2026-08-16
- Bias: issue trackers are structurally negative — they collect complaints, not satisfied users. A large backlog on a package with 3.72M downloads/30d is not per se damning. Weigh titles, priorities and ages, not raw count.

## Verbatim quotes

**Counts, live from the GitHub search API:**

```
go_router total open: 292
go_router open P0: 0
go_router open P1: 3
go_router open P2: 193
go_router open P3: 94
go_router open with label "c: crash": 17
```

Sub-queries within the same label:

```
open issues matching "restoration": 17
open issues matching "ShellRoute": 92
open issues matching "redirect": 88
```

**Ten most recently created open issues, verbatim titles:**

```
191133 | [go_router] iOS edge swipe-back never completes with cupertino_ui page transitions | created 2026-08-14T17:23:43Z
191132 | [go_router] material_ui MaterialApp routes lose platform transitions | created 2026-08-14T17:11:55Z
189976 | iOS release build: Router stops rebuilding on RouterDelegate notifications after Cupertino back-gesture pop (state advances, UI permanently frozen) | created 2026-07-24T09:47:55Z
189582 | [go_router] Assertion failure in setNewRoutePath when onException fires on the initial navigation | created 2026-07-16T12:54:35Z
189578 | [go_router] onExit fires spuriously for a pushed route when refreshListenable fires | created 2026-07-16T12:47:54Z
188993 | [go_router] popRoute() throws "Null check operator used on a null value" in _findCurrentNavigators when a shell route's navigator is not mounted (Android system back) | created 2026-07-06T04:53:35Z
188782 | GoRouter: Allow redirects to choose navigation behavior (push vs go) | created 2026-06-30T10:31:11Z
188307 | [go_router] context.push() after pop() from route with parentNavigatorKey updates router state but does not render new route (release mode only) | created 2026-06-22T12:58:59Z
188295 | [go_router]when navigator have routes pushed before statefullshellroute,  switch to diffrent branch of statefullshellroute, the behavior is very strange | created 2026-06-22T07:25:13Z
188018 | [go_router] Android predictive back pops one screen from each StatefulShellBranch and popped screens dispose called in the wrong order | created 2026-06-15T13:53:46Z
```

**State-restoration issues, verbatim titles and ages:**

```
129165 | [go_router] Allow route restoration | 2023-06-20T11:19:15Z
185948 | [go_router] RangeError in `_matchByNavigatorKeyForGoRoute` substring during state restoration after process kill | 2026-05-03T19:53:24Z
127518 | GoRouter 7.1.0 causes state restoration test to break | 2023-05-24T19:59:53Z
189578 | [go_router] onExit fires spuriously for a pushed route when refreshListenable fires | 2026-07-16T12:47:54Z
117683 | [go_router] Fail to restore widget states after "restart and restore" when using go_router | 2022-12-27T15:46:00Z
128122 | [go_router] RouteMatchlist codec encode and decode will break route future. | 2023-06-02T16:10:09Z
```

**ShellRoute issues, verbatim titles:**

```
137489 | [go_router] Responsive ShellRoute | 2023-10-29T00:02:35Z
184055 | [GO_ROUTER]URL not updated when using context.push() inside ShellRoute | 2026-03-24T09:54:09Z
185011 | [go_router] error when pushing Route with ShellRoute twice | 2026-04-14T06:47:18Z
188307 | [go_router] context.push() after pop() from route with parentNavigatorKey updates router state but does not render new route (release mode only) | 2026-06-22T12:58:59Z
137590 | [go_router] ShellRoute should have it's own path | 2023-10-31T03:51:12Z
```

**Redirect/guard issues, verbatim titles:**

```
188014 | [go_router] onEnter only triggers once (no recursive redirection) | 2026-06-15T11:57:38Z
188782 | GoRouter: Allow redirects to choose navigation behavior (push vs go) | 2026-06-30T10:31:11Z
102408 | [go_router] Replace redirect with onEnter and onExit | 2022-04-22T21:23:36Z
110149 |  [go_router] pop ignores redirect | 2022-08-24T06:04:07Z
112798 | [go_router] RangeError with async redirect | 2022-10-03T12:42:32Z
```

## What this supports / refutes

This is the source that makes the go_router recommendation honest rather than promotional.

- SUPPORTS: **the criticism of go_router is real, specific, and concentrated in exactly the three areas the brief flagged.**
  - *Nested navigation / ShellRoute*: 92 open issues mentioning ShellRoute. Titles include URL not updating on `context.push()` inside a ShellRoute (#184055), errors pushing a route with ShellRoute twice (#185011), a **release-mode-only** rendering failure with `parentNavigatorKey` (#188307), and Android predictive-back popping one screen from *each* `StatefulShellBranch` with dispose ordering wrong (#188018). For a coach app with a persistent bottom-nav shell, this is the highest-risk surface.
  - *State restoration*: 17 open issues, including a still-open 2022 report that widget state fails to restore after "restart and restore" (#117683), a 2023 feature request "[go_router] Allow route restoration" (#129165) still open after ~3 years, and a 2026 `RangeError` during restoration after process kill (#185948). **State restoration is a genuine weak spot with multi-year-old unresolved reports.**
  - *Redirect/guard ergonomics*: 88 open issues. Notably "[go_router] pop ignores redirect" (#110149, open since 2022), "onEnter only triggers once (no recursive redirection)" (#188014), and an open 2022 architectural request to "Replace redirect with onEnter and onExit" (#102408) — i.e. the guard model itself has been contested since 2022.
  - *Auth-refresh interaction specifically*: #189578 "[go_router] onExit fires spuriously for a pushed route when refreshListenable fires" (2026-07-16). This directly touches the pattern you would use to drive routing off auth state.
- SUPPORTS: **severity is mostly low.** 0 open P0, only 3 open P1, 193 P2 and 94 P3. Nothing in the tracker says go_router is broken for mainstream use; it says the edges are rough and slow to be filed down.
- SUPPORTS: **17 open issues carry "c: crash"** — non-trivial but small against 292.
- SUPPORTS the "feature-complete" reading from file 32: multi-year-old feature requests (#129165, #102408, #137590) remain open, which is consistent with a team that has explicitly stopped planning feature work.
- REFUTES: any claim that go_router is smooth for complex nested navigation. It is not. If the coach app needs deep nested stacks per tab with predictive back and state restoration, this backlog is a direct warning.
- CAVEAT ON METHOD: `total_count` from GitHub's search API is authoritative for the query but is not a quality metric. auto_route's 262 open issues (file 35) are on ~11x fewer downloads, which is the more damning ratio — though issue-reporting culture differs between a Google-triaged repo and a personal repo, so do not push that ratio too hard.
