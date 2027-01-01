import subprocess
import sys
import unittest
from pathlib import Path

PYTHON_DIR = Path(__file__).resolve().parent.parent


def run(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, "-m", "kartuli", *args],
        cwd=PYTHON_DIR,
        capture_output=True,
        encoding="utf-8",
        check=False,
    )


class CliTests(unittest.TestCase):
    def test_each_command(self) -> None:
        cases = [
            (["latin", "წყალი"], "ts'q'ali"),
            (["georgian", "ts'q'ali"], "წყალი"),
            (["normalize", "TS'Q'ALI"], '\u10ea\u10e5\u10d0\u10da\u10d8'),
            (["number", "21"], "ოცდაერთი"),
            (["has-georgian", "hello"], "false"),
        ]
        for args, expected in cases:
            with self.subTest(args=args):
                result = run(*args)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertEqual(result.stdout.strip(), expected)

    def test_bad_number(self) -> None:
        result = run("number", "abc")
        self.assertEqual(result.returncode, 2)
        self.assertIn("invalid literal", result.stderr)

    def test_no_command(self) -> None:
        self.assertEqual(run().returncode, 2)


if __name__ == "__main__":
    unittest.main()