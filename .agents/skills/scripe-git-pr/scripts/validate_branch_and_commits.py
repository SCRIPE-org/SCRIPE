#!/usr/bin/env python3
"""
Validate SCRIPE Git branch naming, PR title (pr-lint.yml parity),
and commit-as-you-go micro-slicing discipline.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

FORBIDDEN_BRANCHES = {"main", "master", "development", "develop"}
BRANCH_PATTERN = re.compile(
    r"^(feat|fix|security|refactor|perf|docs|chore)/([A-Z][A-Z0-9]+-\d+-)?[a-z0-9]+(?:-[a-z0-9]+)*$"
)
PR_TITLE_PATTERN = re.compile(
    r"^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9._/-]+\))?!?: .+"
)
COMMIT_SUBJECT_PATTERN = re.compile(
    r"^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9._/-]+\))?!?: .{5,}"
)
EPHEMERAL_TOKEN_PATTERN = re.compile(
    r"(^|[-_/])(wave\d+|phase[a-d0-9]+|sprint\d+|task\d+|milestone\d+)([-_/]|$)",
    re.IGNORECASE,
)


def run_git(args: list[str], cwd: str | None) -> str:
    proc = subprocess.run(
        ["git", *args],
        cwd=cwd,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.strip() or f"git {' '.join(args)} failed")
    return proc.stdout.strip()


def validate_branch(branch: str) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    if not branch:
        errors.append("Branch name is empty (detached HEAD or unavailable).")
        return errors, warnings
    if branch in FORBIDDEN_BRANCHES:
        errors.append(
            f"Branch '{branch}' is a protected branch. Create a domain branch from origin/development."
        )
        return errors, warnings
    if not BRANCH_PATTERN.match(branch):
        errors.append(
            f"Branch '{branch}' violates '<type>/<ISSUE-KEY>-<domain-slug>' or '<type>/<domain-slug>'."
        )
    if EPHEMERAL_TOKEN_PATTERN.search(branch):
        errors.append(
            f"Branch '{branch}' contains prohibited ephemeral process naming (wave/phase/sprint/task/milestone)."
        )
    return errors, warnings


def validate_pr_title(pr_title: str) -> list[str]:
    errors: list[str] = []
    title = pr_title.strip()
    if not title:
        errors.append("PR title cannot be empty.")
        return errors
    if title.lower().startswith("security(") or title.lower().startswith("security:"):
        errors.append(
            "PR title cannot start with 'security(...)' (pr-lint.yml rejects it). Use 'feat(security):' or 'fix(authz):'."
        )
    elif not PR_TITLE_PATTERN.match(title):
        errors.append(
            f"PR title '{title}' does not match Conventional Commits required by pr-lint.yml."
        )
    if EPHEMERAL_TOKEN_PATTERN.search(title):
        errors.append(f"PR title '{title}' contains prohibited ephemeral wave/phase/sprint/task token.")
    return errors


def inspect_commits_from_git(base: str, cwd: str | None, max_files: int, allow_large: bool) -> tuple[list[str], list[str], int]:
    errors: list[str] = []
    warnings: list[str] = []
    log_raw = run_git(["log", "--format=%H\t%s", f"{base}..HEAD"], cwd)
    if not log_raw:
        warnings.append(f"No commits found between '{base}' and HEAD.")
        return errors, warnings, 0

    lines = [line for line in log_raw.splitlines() if line.strip()]
    for line in lines:
        sha, subject = line.split("\t", 1)
        if not COMMIT_SUBJECT_PATTERN.match(subject):
            errors.append(
                f"Commit {sha[:9]} subject '{subject}' violates Conventional Commits format."
            )
        if EPHEMERAL_TOKEN_PATTERN.search(subject):
            warnings.append(
                f"Commit {sha[:9]} subject '{subject}' mentions ephemeral process tokens."
            )
        numstat = run_git(["diff-tree", "--no-commit-id", "--name-only", "-r", sha], cwd)
        changed = [f for f in numstat.splitlines() if f.strip()]
        if len(changed) > max_files and not allow_large:
            errors.append(
                f"Commit {sha[:9]} touches {len(changed)} files (>{max_files}); violates micro-slicing law. Pass --allow-large only for generated migrations/scaffolding."
            )
    return errors, warnings, len(lines)


def inspect_commits_from_file(path: Path) -> tuple[list[str], list[str], int]:
    errors: list[str] = []
    warnings: list[str] = []
    lines = [ln.strip() for ln in path.read_text(encoding="utf-8").splitlines() if ln.strip()]
    for idx, subject in enumerate(lines, start=1):
        if not COMMIT_SUBJECT_PATTERN.match(subject):
            errors.append(f"Commit line {idx} ('{subject}') violates Conventional Commits.")
    return errors, warnings, len(lines)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Validate SCRIPE Git branch name, PR title, and commit micro-slicing."
    )
    parser.add_argument("--repo", default=None, help="Git repository path (defaults to cwd).")
    parser.add_argument("--branch", default=None, help="Explicit branch name to validate.")
    parser.add_argument("--pr-title", default=None, help="PR title to validate against pr-lint.yml.")
    parser.add_argument("--base", default=None, help="Base ref (e.g. origin/development) for commit log checks.")
    parser.add_argument("--commits-file", default=None, help="File with one commit subject per line (offline test mode).")
    parser.add_argument("--max-files-per-commit", type=int, default=25, help="Max changed files per commit slice (default: 25).")
    parser.add_argument("--allow-large", action="store_true", help="Allow >max-files-per-commit (e.g. EF migration batches).")
    parser.add_argument("--json", action="store_true", help="Emit JSON result.")
    args = parser.parse_args()

    errors: list[str] = []
    warnings: list[str] = []
    commit_count = 0

    branch = args.branch
    if branch is None and (args.repo is not None or args.base is not None):
        try:
            branch = run_git(["branch", "--show-current"], args.repo)
        except RuntimeError as exc:
            errors.append(str(exc))

    if branch is not None:
        b_errs, b_warns = validate_branch(branch)
        errors.extend(b_errs)
        warnings.extend(b_warns)

    if args.pr_title is not None:
        errors.extend(validate_pr_title(args.pr_title))

    if args.commits_file is not None:
        c_errs, c_warns, commit_count = inspect_commits_from_file(Path(args.commits_file))
        errors.extend(c_errs)
        warnings.extend(c_warns)
    elif args.base is not None:
        try:
            c_errs, c_warns, commit_count = inspect_commits_from_git(
                args.base, args.repo, args.max_files_per_commit, args.allow_large
            )
            errors.extend(c_errs)
            warnings.extend(c_warns)
        except RuntimeError as exc:
            errors.append(str(exc))

    if branch is None and args.pr_title is None and args.base is None and args.commits_file is None:
        parser.error("Provide at least one of --branch, --pr-title, --base, or --commits-file.")

    ok = len(errors) == 0
    payload = {
        "ok": ok,
        "branch": branch,
        "prTitle": args.pr_title,
        "commitCount": commit_count,
        "errors": errors,
        "warnings": warnings,
    }

    if args.json:
        print(json.dumps(payload, indent=2))
    else:
        status = "PASS" if ok else "FAIL"
        print(f"[{status}] scripe-git-pr branch/commit validator")
        if branch:
            print(f"  Branch: {branch}")
        if args.pr_title:
            print(f"  PR Title: {args.pr_title}")
        if commit_count:
            print(f"  Commits Checked: {commit_count}")
        for w in warnings:
            print(f"  WARN: {w}")
        for e in errors:
            print(f"  ERROR: {e}")

    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
