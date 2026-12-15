#!/usr/bin/env python3
"""
Safety gate for Jira / Linear / GitHub issue status transitions.
Prevents agents from prematurely marking issues Done while a PR is open
or promoting a Parent issue to Code Review while sibling subtasks remain incomplete.
"""

from __future__ import annotations

import argparse
import json
import sys

TERMINAL_DONE_STATUSES = {
    "done",
    "closed",
    "completed",
    "resolved",
    "released",
    "merged",
}

REVIEW_STATUSES = {
    "code review",
    "in review",
    "review",
    "peer review",
    "ready for qa",
    "qa",
}


def parse_bool(val: str) -> bool:
    normalized = val.strip().lower()
    if normalized in {"true", "1", "yes", "y"}:
        return True
    if normalized in {"false", "0", "no", "n"}:
        return False
    raise argparse.ArgumentTypeError(f"Invalid boolean value: '{val}' (use true|false)")


def evaluate_transition(
    target_status: str,
    pr_state: str,
    human_approved_done: bool,
    is_parent: bool,
    all_siblings_in_review: bool,
) -> tuple[bool, list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    norm = target_status.strip().lower()

    if norm in TERMINAL_DONE_STATUSES:
        if pr_state != "merged":
            errors.append(
                f"BLOCKED: Cannot transition to '{target_status}' while PR state is '{pr_state}'. Stop at 'Code Review' / 'In Review' until merged."
            )
        if not human_approved_done:
            errors.append(
                f"BLOCKED: Cannot transition to '{target_status}' without explicit human/founder Done authorization (--human-approved-done true)."
            )

    if is_parent and norm in REVIEW_STATUSES and not all_siblings_in_review:
        errors.append(
            f"BLOCKED: Cannot promote Parent issue to '{target_status}' while sibling subtasks are not all in review/done (--all-siblings-in-review false). Keep Parent 'In Progress'."
        )

    if pr_state == "open" and norm in {"backlog", "to do", "todo"}:
        warnings.append(
            f"WARN: Moving issue to '{target_status}' while PR is still 'open'. Verify whether 'In Progress' or 'Code Review' is intended."
        )

    return len(errors) == 0, errors, warnings


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Validate whether an automated issue-tracker status transition obeys SCRIPE safety rules."
    )
    parser.add_argument("--target-status", required=True, help="Target status name (e.g. 'Code Review', 'In Progress', 'Done').")
    parser.add_argument("--pr-state", choices=["none", "open", "merged", "closed"], default="open", help="Associated PR state (default: open).")
    parser.add_argument("--human-approved-done", type=parse_bool, default=False, help="Explicit human authorization for Done (default: false).")
    parser.add_argument("--is-parent", type=parse_bool, default=False, help="Whether target issue is a parent with subtasks (default: false).")
    parser.add_argument("--all-siblings-in-review", type=parse_bool, default=True, help="Whether 100%% of child subtasks reached review/done (default: true).")
    parser.add_argument("--json", action="store_true", help="Emit JSON output.")
    args = parser.parse_args()

    ok, errors, warnings = evaluate_transition(
        target_status=args.target_status,
        pr_state=args.pr_state,
        human_approved_done=args.human_approved_done,
        is_parent=args.is_parent,
        all_siblings_in_review=args.all_siblings_in_review,
    )

    payload = {
        "ok": ok,
        "targetStatus": args.target_status,
        "prState": args.pr_state,
        "isParent": args.is_parent,
        "allSiblingsInReview": args.all_siblings_in_review,
        "humanApprovedDone": args.human_approved_done,
        "errors": errors,
        "warnings": warnings,
    }

    if args.json:
        print(json.dumps(payload, indent=2))
    else:
        print(f"[{'ALLOW' if ok else 'BLOCK'}] Transition -> '{args.target_status}' (PR={args.pr_state}, parent={args.is_parent})")
        for w in warnings:
            print(f"  {w}")
        for e in errors:
            print(f"  {e}")

    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
