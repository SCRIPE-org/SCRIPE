import tempfile
import unittest
from pathlib import Path

from secret_scanner import SECRET_PATTERNS, scan_directory, scan_file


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


if __name__ == "__main__":
    unittest.main()
