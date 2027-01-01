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
    def test_same_results_as_javascript(self):
        for name in kartuli.__all__:
            for given, expected in CASES[name]:
                args = given if isinstance(given, list) else [given]
                with self.subTest(function=name, given=given):
                    self.assertEqual(getattr(kartuli, name)(*args), expected)

    def test_middle_dot_keeps_the_rare_pairs_across_a_round_trip(self):
        self.assertEqual(kartuli.to_latin("ალცჰაიმერი"), "alts·haimeri")
        self.assertEqual(kartuli.to_georgian("alts·haimeri"), "ალცჰაიმერი")
        self.assertEqual(kartuli.to_georgian(kartuli.to_latin("ალცჰაიმერი")), "ალცჰაიმერი")
        self.assertEqual(kartuli.to_georgian(kartuli.to_latin("ბრეძჰა")), "ბრეძჰა")
        self.assertEqual(kartuli.to_georgian(kartuli.to_latin("ბრედჟა")), "ბრედჟა")
        self.assertEqual(kartuli.to_latin("ბრეთსი"), "bret·si")
        self.assertEqual(kartuli.to_georgian(kartuli.to_latin("ბრეთსი")), "ბრეთსი")
        self.assertEqual(kartuli.to_georgian(kartuli.to_latin("ბრედზა")), "ბრედზა")

    def test_search_and_slugs_ignore_the_middle_dot(self):
        # The dot is a marker, not a sound: text produced by to_latin must match.
        self.assertEqual(kartuli.normalize("bret·si"), kartuli.normalize("ბრეთსი"))
        self.assertEqual(kartuli.normalize("bretsi"), "ბრეცი")
        self.assertEqual(kartuli.normalize("tsqali"), kartuli.normalize("წყალი"))
        self.assertEqual(kartuli.normalize("alts·haimeri"), kartuli.normalize("ალცჰაიმერი"))

    def test_without_a_dot_tsh_reads_as_the_everyday_pair(self):
        self.assertEqual(kartuli.to_latin("საათში"), "saatshi")
        self.assertEqual(kartuli.to_georgian("saatshi"), "საათში")
        self.assertEqual(kartuli.to_georgian("saprangetshi"), "საფრანგეთში")
        self.assertEqual(kartuli.to_georgian("khutshabati"), "ხუთშაბათი")


if __name__ == "__main__":
    unittest.main()
