"""Every function must give the same results as the JavaScript version.

The cases are in shared/cases.json. To add a function, export it from
kartuli/__init__.py and it is tested here by itself.
"""

import json
import unittest
from pathlib import Path

import kartuli

CASES = json.loads((Path(__file__).parents[2] / "shared" / "cases.json").read_text(encoding="utf-8"))


class SharedCases(unittest.TestCase):
    def test_same_results_as_javascript(self) -> None:
        for name in kartuli.__all__:
            for given, expected in CASES[name]:
                args = given if isinstance(given, list) else [given]
                with self.subTest(function=name, given=given):
                    self.assertEqual(getattr(kartuli, name)(*args), expected)


if __name__ == "__main__":
    unittest.main()
