import tempfile
import unittest
from pathlib import Path

from secret_scanner import (
    SECRET_PATTERNS,
    format_json_report,
    format_text_report,
    scan_directory,
    scan_file,
)


class SecretScannerSafetyTests(unittest.TestCase):
    def test_finding_redacts_the_entire_matched_secret(self):
        dummy_token = "ghp_" + "A" * 36
        with tempfile.TemporaryDirectory() as temp_dir:
            source = Path(temp_dir) / "fixture.py"
            source.write_text(f'token = "{dummy_token}"\n', encoding="utf-8")

            findings = scan_file(source, SECRET_PATTERNS)

        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0].matched_text, "[REDACTED]")
        self.assertNotIn(dummy_token, findings[0].matched_text)
        self.assertNotIn(dummy_token[:10], findings[0].matched_text)
        self.assertNotIn(dummy_token[-5:], findings[0].matched_text)
        self.assertNotIn(dummy_token, format_text_report(findings, str(source)))
        self.assertNotIn(dummy_token, str(format_json_report(findings, str(source))))

    def test_direct_file_scan_skips_symlinked_files(self):
        dummy_token = "ghp_" + "C" * 36
        with tempfile.TemporaryDirectory() as temp_dir:
            outside = Path(temp_dir) / "outside.py"
            outside.write_text(f'token = "{dummy_token}"\n', encoding="utf-8")
            link = Path(temp_dir) / "linked.py"
            try:
                link.symlink_to(outside)
            except (OSError, NotImplementedError) as error:
                self.skipTest(f"symlink creation is unavailable: {error}")

            findings = scan_file(link, SECRET_PATTERNS)

        self.assertEqual(findings, [])

    def test_directory_scan_skips_symlinked_files(self):
        dummy_token = "ghp_" + "B" * 36
        with tempfile.TemporaryDirectory() as temp_dir:
            root = Path(temp_dir) / "project"
            root.mkdir()
            outside = Path(temp_dir) / "outside.py"
            outside.write_text(f'token = "{dummy_token}"\n', encoding="utf-8")
            link = root / "linked.py"
            try:
                link.symlink_to(outside)
            except (OSError, NotImplementedError) as error:
                self.skipTest(f"symlink creation is unavailable: {error}")

            findings = scan_directory(root, SECRET_PATTERNS)

        self.assertEqual(findings, [])

    def test_directory_scan_skips_symlinked_root(self):
        dummy_token = "ghp_" + "D" * 36
        with tempfile.TemporaryDirectory() as temp_dir:
            target = Path(temp_dir) / "target"
            target.mkdir()
            (target / "fixture.py").write_text(
                f'token = "{dummy_token}"\n', encoding="utf-8"
            )
            root_link = Path(temp_dir) / "project-link"
            try:
                root_link.symlink_to(target, target_is_directory=True)
            except (OSError, NotImplementedError) as error:
                self.skipTest(f"directory symlink creation is unavailable: {error}")

            findings = scan_directory(root_link, SECRET_PATTERNS)

        self.assertEqual(findings, [])


if __name__ == "__main__":
    unittest.main()
