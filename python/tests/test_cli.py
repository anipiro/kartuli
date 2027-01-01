import subprocess
import sys
import unittest
from pathlib import Path

PYTHON_DIR = Path(__file__).resolve().parent.parent


def run(*args):
    return subprocess.run(
        [sys.executable, "-m", "kartuli", *args],
        cwd=PYTHON_DIR, capture_output=True, encoding="utf-8",
    )


class CliTests(unittest.TestCase):
    def test_each_command(self):
        cases = [
            (["latin", "წყალი"], "ts'q'ali"),
            (["georgian", "ts'q'ali"], "წყალი"),
            (["normalize", "TS'Q'ALI"], "ცქალი"),
            (["number", "21"], "ოცდაერთი"),
            (["has-georgian", "hello"], "false"),
        ]
        for args, expected in cases:
            with self.subTest(args=args):
                result = run(*args)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertEqual(result.stdout.strip(), expected)

    def test_bad_number(self):
        result = run("number", "abc")
        self.assertEqual(result.returncode, 2)
        self.assertIn("invalid literal", result.stderr)

    def test_no_command(self):
        self.assertEqual(run().returncode, 2)


if __name__ == "__main__":
    unittest.main()
