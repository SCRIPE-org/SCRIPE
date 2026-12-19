#!/usr/bin/env python3
"""
Read-only auditor for GitHub PR review threads (CodeRabbit/human) and CI checks.
Supports live `gh` queries or offline `--input-json` fixture inspection.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

GRAPHQL_QUERY = """
query($owner: String!, $name: String!, $pr: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $pr) {
      number
      title
      headRefOid
      reviewThreads(first: 100) {
        nodes {
          id
          isResolved
          isOutdated
          path
          line
          comments(first: 10) {
            nodes {
              author { login }
              body
              createdAt
            }
          }
        }
      }
      commits(last: 1) {
        nodes {
          commit {
            statusCheckRollup {
              contexts(first: 50) {
                nodes {
                  __typename
                  ... on CheckRun {
                    name
                    status
                    conclusion
                  }
                  ... on StatusContext {
                    context
                    state
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}
"""


def fetch_pr_payload(repo: str, pr: int) -> dict[str, object]:
    if "/" not in repo:
        raise ValueError(f"--repo must be 'owner/name', got '{repo}'")
    owner, name = repo.split("/", 1)
    proc = subprocess.run(
        [
            "gh",
            "api",
            "graphql",
            "-f",
            f"query={GRAPHQL_QUERY}",
            "-f",
            f"owner={owner}",
            "-f",
            f"name={name}",
            "-F",
            f"pr={pr}",
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.strip() or "gh api graphql failed")
    return json.loads(proc.stdout)


def summarize(raw: dict[str, object]) -> dict[str, object]:
    data = raw.get("data", raw)
    if isinstance(data, dict) and "repository" in data:
        pr_node = data["repository"]["pullRequest"]  # type: ignore[index]
    else:
        pr_node = data

    threads = pr_node.get("reviewThreads", {}).get("nodes", [])  # type: ignore[union-attr]
    unresolved = []
    coderabbit_total = 0
    coderabbit_unresolved = 0

    for idx, t in enumerate(threads, start=1):
        comments = t.get("comments", {}).get("nodes", [])
        first_author = (comments[0].get("author") or {}).get("login", "unknown") if comments else "unknown"
        is_cr = "coderabbit" in first_author.lower()
        if is_cr:
            coderabbit_total += 1
        if not t.get("isResolved", False):
            if is_cr:
                coderabbit_unresolved += 1
            first_body = (comments[0].get("body", "") if comments else "").splitlines()[0:2]
            unresolved.append({
                "index": idx,
                "id": t.get("id"),
                "author": first_author,
                "path": t.get("path"),
                "line": t.get("line"),
                "isOutdated": t.get("isOutdated", False),
                "replyCount": max(0, len(comments) - 1),
                "preview": " ".join(first_body)[:180],
            })

    rollup_nodes = (
        pr_node.get("commits", {})  # type: ignore[union-attr]
        .get("nodes", [{}])[0]
        .get("commit", {})
        .get("statusCheckRollup", {})
        .get("contexts", {})
        .get("nodes", [])
    )
    checks = []
    failing_checks = []
    for ctx in rollup_nodes:
        if "name" in ctx:
            entry = {"name": ctx["name"], "status": ctx.get("status"), "conclusion": ctx.get("conclusion")}
            if ctx.get("conclusion") not in {None, "SUCCESS", "NEUTRAL", "SKIPPED"}:
                failing_checks.append(entry)
        else:
            entry = {"name": ctx.get("context"), "status": ctx.get("state"), "conclusion": ctx.get("state")}
            if ctx.get("state") not in {"SUCCESS"}:
                failing_checks.append(entry)
        checks.append(entry)

    return {
        "prNumber": pr_node.get("number"),  # type: ignore[union-attr]
        "title": pr_node.get("title"),  # type: ignore[union-attr]
        "headSha": pr_node.get("headRefOid"),  # type: ignore[union-attr]
        "totalThreads": len(threads),
        "unresolvedThreadsCount": len(unresolved),
        "coderabbitTotalThreads": coderabbit_total,
        "coderabbitUnresolvedThreads": coderabbit_unresolved,
        "unresolvedThreads": unresolved,
        "totalChecks": len(checks),
        "failingChecks": failing_checks,
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Read-only audit of GitHub PR review threads and CI check statuses."
    )
    parser.add_argument("--repo", help="GitHub repository as owner/name (e.g. SCRIPE-org/SCRIPE-Frontend).")
    parser.add_argument("--pr", type=int, help="Pull Request number.")
    parser.add_argument("--input-json", help="Offline GraphQL JSON fixture path for testing.")
    parser.add_argument("--json", action="store_true", help="Emit JSON summary.")
    args = parser.parse_args()

    if args.input_json:
        raw = json.loads(Path(args.input_json).read_text(encoding="utf-8-sig"))
    elif args.repo and args.pr:
        try:
            raw = fetch_pr_payload(args.repo, args.pr)
        except Exception as exc:
            print(f"ERROR: {exc}", file=sys.stderr)
            return 2
    else:
        parser.error("Provide either --input-json OR both --repo and --pr.")

    report = summarize(raw)

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(f"PR #{report['prNumber']} @ {str(report['headSha'])[:9]} — {report['title']}")
        print(f"  Review Threads: {report['totalThreads']} total | {report['unresolvedThreadsCount']} unresolved (CodeRabbit: {report['coderabbitUnresolvedThreads']}/{report['coderabbitTotalThreads']} unresolved)")
        print(f"  CI Checks: {report['totalChecks']} total | {len(report['failingChecks'])} non-green")
        for t in report["unresolvedThreads"]:  # type: ignore[index]
            print(f"    - [{t['author']}] {t['path']}:{t['line']} (replies={t['replyCount']}) :: {t['preview']}")
        for c in report["failingChecks"]:  # type: ignore[index]
            print(f"    ! Check '{c['name']}': status={c['status']} conclusion={c['conclusion']}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
