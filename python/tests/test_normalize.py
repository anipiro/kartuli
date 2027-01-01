import unittest

from kartuli import normalize


class NormalizeTests(unittest.TestCase) :
    def test_digraphs_and_uppercase_latin(self)-> None:
        self.assertEqual(normalize("sh ch gh kh ts dz zh"), "შ ჩ გ ხ ც ძ ჟ")
        self.assertEqual(normalize("TS'Q'ALI"), "ცქალი")

    def test_apostrophe_variants(self)-> None:
        for mark in ("'", "’", "ʼ", "`"):
            with self.subTest(mark=mark):
                self.assertEqual(normalize(f"ts{mark}q{mark}ali"), "ცქალი")

    def test_merged_georgian_letters(self)-> None:
        self.assertEqual(normalize("ტკპყჭწღ"), "თქფქჩცგ")

    def test_punctuation_and_digits(self)-> None:
        self.assertEqual(normalize("?! ..."), "")
        self.assertEqual(normalize("  Tbilisi-2026!  "), "თბილისი 2026")


if __name__ == "__main__":
    unittest.main()
