#!/usr/bin/env python3
"""
Validate a SCRIPE Pull Request Markdown body against the 12-part gold-standard blueprint.
Enforces required structural sections, Mermaid diagram(s), Markdown tables,
exact HEAD SHA citation, verification evidence block, CodeRabbit/CI status disclosure,
and explicit rollback plan.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

REQUIRED_SECTION_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Summary / Header", re.compile(r"^##\s+.*Summary", re.MULTILINE | re.IGNORECASE)),
    ("Executive Takeaway", re.compile(r"Executive Takeaway", re.IGNORECASE)),
    ("Zero Scope Creep / Compatibility Guarantee", re.compile(r"Zero (?:Unintended )?Scope(?: Creep)?", re.IGNORECASE)),
    ("What Changed at a Glance (Before vs. After)", re.compile(r"What Changed at a Glance", re.IGNORECASE)),
    ("Commit Walkthrough", re.compile(r"Commit Walkthrough", re.IGNORECASE)),
    ("Cross-Repository PR Stack", re.compile(r"Cross-Repository PR Stack", re.IGNORECASE)),
    ("Change Type", re.compile(r"^##\s+.*Change Type", re.MULTILINE | re.IGNORECASE)),
    ("Architectural Checklist", re.compile(r"Architectural (?:Governance )?Checklist", re.IGNORECASE)),
    ("Verification Evidence", re.compile(r"Verification Evidence", re.IGNORECASE)),
    ("Rollback Plan", re.compile(r"Rollback Plan", re.IGNORECASE)),
    ("Human / Founder Review Checklist", re.compile(r"Human\s*/\s*Founder Review Checklist", re.IGNORECASE)),
]

PLACEHOLDER_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("HTML template comment", re.compile(r"<!--.*?-->", re.DOTALL)),
    (
        "Unfilled angle-bracket placeholder",
        re.compile(r"<(?:ISSUE-KEY|HEAD_SHA|BASE_SHA|BRANCH_NAME|FIRST_SHA|PR link|N|ADD|DEL|SHA9)>"),
    ),
    ("Unfilled Closes # placeholder", re.compile(r"Closes\s+#\s*(?:$|\n)", re.MULTILINE)),
    ("TBD / TODO marker", re.compile(r"\b(?:TBD|TODO)\b")),
]

MERMAID_BLOCK_PATTERN = re.compile(r"```mermaid\s*\n.*?\n```", re.DOTALL | re.IGNORECASE)
TABLE_SEPARATOR_PATTERN = re.compile(r"^\|(?:\s*:?-{3,}:?\s*\|)+\s*$", re.MULTILINE)
NON_MERMAID_FENCE_PATTERN = re.compile(r"^```(?!mermaid\b)[a-z0-9_-]*\s*\n.*?\n```", re.DOTALL | re.MULTILINE | re.IGNORECASE)


def validate_pr_body(text: str, allow_no_mermaid: bool = False) -> dict[str, object]:
    errors: list[str] = []
    warnings: list[str] = []

    if len(text.strip()) < 250:
        errors.append("PR body is too short (<250 chars) to satisfy the 12-part blueprint.")

    for label, pattern in REQUIRED_SECTION_PATTERNS:
        if not pattern.search(text):
            errors.append(f"Missing required section: {label}")

    for label, pattern in PLACEHOLDER_PATTERNS:
        if pattern.search(text):
            errors.append(f"Found unfilled template placeholder: {label}")

    # Verify Markdown fence balance first
    fence_count = len(re.findall(r"^```", text, re.MULTILINE))
    if fence_count % 2 != 0:
        errors.append("Unbalanced code/Mermaid triple-backtick fence detected.")

    # Enforce Mermaid chart(s) by default
    mermaid_matches = MERMAID_BLOCK_PATTERN.findall(text)
    mermaid_count = len(mermaid_matches)
    if mermaid_count == 0 and not allow_no_mermaid:
        errors.append(
            "Missing ```mermaid diagram/chart block (mandatory by default; pass --allow-no-mermaid only for trivial 1-word typo edits)."
        )

    # Enforce structured Markdown tables (>= 2 tables, incl. Before vs After & Cross-Repo Stack)
    table_count = len(TABLE_SEPARATOR_PATTERN.findall(text))
    if table_count < 2:
        errors.append(
            f"Found only {table_count} Markdown table(s); at least 2 structured tables are required (Before vs. After + Cross-Repository PR Stack / File Inventory)."
        )

    if not re.search(r"\|\s*Before\b.*\|\s*After\b", text, re.IGNORECASE):
        errors.append("Missing Before vs. After Markdown comparison table header ('| ... | Before ... | After ... |').")

    if not re.search(r"\|\s*Order\s*\|\s*Repository\s*\|", text, re.IGNORECASE):
        errors.append("Missing Cross-Repository PR Stack Markdown table header ('| Order | Repository | ... |').")

    # Enforce exact git commit SHA citation
    if not re.search(r"\b[0-9a-f]{7,40}\b", text):
        errors.append("Missing exact git commit SHA (7-40 hex chars); cite HEAD SHA in Executive Takeaway & Verification.")

    # Enforce Verification command/result fenced block
    if not NON_MERMAID_FENCE_PATTERN.search(text):
        errors.append("Missing fenced code block inside Verification Evidence showing exact commands and observed results.")

    # Enforce Remote CI / CodeRabbit honest disclosure
    if not re.search(r"CodeRabbit|Remote CI|GitHub Actions", text, re.IGNORECASE):
        errors.append("Missing Remote CI / GitHub Actions / CodeRabbit status disclosure.")

    # Enforce git revert command exists in Rollback Plan
    if "git revert" not in text:
        errors.append("Rollback Plan must include an explicit `git revert` command (or `N/A` rationale).")

    # Advisory warning if File Inventory or Peer Review table is omitted on larger PRs
    if table_count < 3:
        warnings.append("Consider adding a File Inventory or Independent Peer Review Verdicts table (3-4 tables match FE #200 / BE #221 density).")

    return {
        "ok": len(errors) == 0,
        "mermaidCount": mermaid_count,
        "tableCount": table_count,
        "errors": errors,
        "warnings": warnings,
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Validate a SCRIPE Pull Request body against the 12-part gold-standard blueprint."
    )
    parser.add_argument("--file", required=True, help="Path to Markdown file containing PR body.")
    parser.add_argument(
        "--allow-no-mermaid",
        action="store_true",
        help="Allow PR bodies without a Mermaid diagram (only for pure 1-word typo/whitespace fixes).",
    )
    parser.add_argument("--json", action="store_true", help="Emit JSON result.")
    args = parser.parse_args()

    body_path = Path(args.file)
    if not body_path.is_file():
        print(f"ERROR: File not found: {body_path}", file=sys.stderr)
        return 2

    text = body_path.read_text(encoding="utf-8-sig")
    result = validate_pr_body(text, allow_no_mermaid=args.allow_no_mermaid)

    if args.json:
        print(json.dumps(result, indent=2))
    else:
        status = "PASS" if result["ok"] else "FAIL"
        print(
            f"[{status}] scripe-git-pr PR body validator ({body_path}) "
            f"[mermaid={result['mermaidCount']}, tables={result['tableCount']}]"
        )
        for w in result["warnings"]:  # type: ignore[index]
            print(f"  WARN: {w}")
        for e in result["errors"]:  # type: ignore[index]
            print(f"  ERROR: {e}")

    return 0 if result["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
