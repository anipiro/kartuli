"""Every function must give the same results as the JavaScript version.

The cases are in shared/cases.json. To add a function, export it from
kartuli/__init__.py and it is tested here by itself.
"""

import json
import subprocess
import sys
import unittest
from pathlib import Path

import kartuli

CASES = json.loads((Path(__file__).parents[2] / "shared" / "cases.json").read_text(encoding="utf-8"))


class SharedCases(unittest.TestCase):
    def test_same_results_as_javascript(self):
        for name in kartuli.__all__:
            for given, expected in CASES[name]:
                args = given if isinstance(given, list) else [given]
                with self.subTest(function=name, given=given):
                    self.assertEqual(getattr(kartuli, name)(*args), expected)


if __name__ == "__main__":
    unittest.main()


class CommandLine(unittest.TestCase):
    def test_to_latin_from_the_terminal(self):
        result = subprocess.run(
            [sys.executable, "-m", "kartuli", "to_latin", "წყალი"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=True,
        )
        self.assertEqual(result.stdout.strip(), "ts'q'ali")


if __name__ == "__main__":
    unittest.main()
