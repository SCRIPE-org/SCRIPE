#!/usr/bin/env python3
"""
Validate a SCRIPE UAT Execution Report directory before creating Evidence Pack ZIPs:
- Checks Super Delivery Report presence and 11-point DoD completeness
- Checks non-empty PNG screenshots (unless --no-ui)
- Scans reports for accidental raw secrets, JWTs, connection strings, or passwords
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

SECRET_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("JWT token literal", re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b")),
    ("Private key block", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")),
    ("DB connection string password", re.compile(r"(?:Password|Pwd)\s*=\s*[^\s;'\"]{4,}", re.IGNORECASE)),
    ("Hardcoded secret assignment", re.compile(r"(?:client_secret|api_key|jwt_secret|signing_key)\s*[:=]\s*['\"][A-Za-z0-9+/=_-]{12,}['\"]", re.IGNORECASE)),
]


def verify_directory(target_dir: Path, no_ui: bool) -> dict[str, object]:
    errors: list[str] = []
    warnings: list[str] = []

    if not target_dir.is_dir():
        return {"ok": False, "errors": [f"Target directory does not exist: {target_dir}"], "warnings": []}

    reports = list(target_dir.glob("SCRIPE-UAT_*_SUPER_DELIVERY_REPORT.md"))
    if not reports:
        errors.append("Missing 'SCRIPE-UAT_<TICKET>_SUPER_DELIVERY_REPORT.md' inside report directory.")
    else:
        for report in reports:
            content = report.read_text(encoding="utf-8-sig")
            if "Definition of Done" not in content:
                errors.append(f"Report {report.name} is missing the 11-Point Definition of Done Ledger.")
            if re.search(r"<TICKET>|<PARENT-KEY>|<SHA>|<YYYY-MM-DD>", content):
                errors.append(f"Report {report.name} still contains unfilled template placeholders.")
            for label, pat in SECRET_PATTERNS:
                if pat.search(content):
                    errors.append(f"SECURITY BLOCK: Report {report.name} matched potential secret pattern ({label}).")

    screenshots_dir = target_dir / "screenshots"
    pngs = list(screenshots_dir.glob("*.png")) if screenshots_dir.is_dir() else []
    non_empty_pngs = [p for p in pngs if p.stat().st_size > 0]

    if not no_ui:
        if not screenshots_dir.is_dir():
            errors.append("Missing 'screenshots/' directory for UI UAT evidence (pass --no-ui for backend/CLI-only slices).")
        elif not non_empty_pngs:
            errors.append("No non-empty .png files found in 'screenshots/'.")
    elif not non_empty_pngs:
        warnings.append("UI screenshots waived via --no-ui flag.")

    return {
        "ok": len(errors) == 0,
        "reportFiles": [r.name for r in reports],
        "screenshotCount": len(non_empty_pngs),
        "errors": errors,
        "warnings": warnings,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify SCRIPE UAT Execution Report & Evidence Pack directory.")
    parser.add_argument("--dir", required=True, help="Path to SCRIPE_UAT/EXECUTION_REPORTS/<TICKET>.")
    parser.add_argument("--no-ui", action="store_true", help="Waive screenshot requirement for non-UI tasks.")
    parser.add_argument("--json", action="store_true", help="Emit JSON output.")
    args = parser.parse_args()

    result = verify_directory(Path(args.dir), args.no_ui)

    if args.json:
        print(json.dumps(result, indent=2))
    else:
        status = "PASS" if result["ok"] else "FAIL"
        print(f"[{status}] scripe-uat-evidence verifier ({args.dir})")
        print(f"  Reports: {len(result.get('reportFiles', []))} | PNG Screenshots: {result.get('screenshotCount', 0)}")
        for w in result["warnings"]:  # type: ignore[index]
            print(f"  WARN: {w}")
        for e in result["errors"]:  # type: ignore[index]
            print(f"  ERROR: {e}")

    return 0 if result["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
