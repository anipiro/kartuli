"""Small tools for Georgian text."""

from .alphabet import has_georgian
from .normalize import normalize
from .transliterate import to_georgian, to_latin

_TO_TWENTY = (
    "ნული", "ერთი", "ორი", "სამი", "ოთხი", "ხუთი", "ექვსი", "შვიდი", "რვა", "ცხრა", "ათი",
    "თერთმეტი", "თორმეტი", "ცამეტი", "თოთხმეტი", "თხუთმეტი", "თექვსმეტი", "ჩვიდმეტი", "თვრამეტი", "ცხრამეტი", "ოცი",
)
_TWENTIES = ("", "ოც", "ორმოც", "სამოც", "ოთხმოც")
_HUNDREDS = ("", "ას", "ორას", "სამას", "ოთხას", "ხუთას", "ექვსას", "შვიდას", "რვაას", "ცხრაას")
_SCALES = ((1_000_000_000, "მილიარდ"), (1_000_000, "მილიონ"), (1_000, "ათას"))


def number_to_words(n: int) -> str:
    """Whole number in Georgian words: 1995 becomes "ათას ცხრაას ოთხმოცდათხუთმეტი"."""
    if isinstance(n, bool) or not isinstance(n, int) or abs(n) >= 1_000_000_000_000:
        raise ValueError("number_to_words needs a whole number between -999999999999 and 999999999999")

    def below_100(num: int) -> str:
        if num <= 20:
            return _TO_TWENTY[num]
        rest = num % 20
        stem = _TWENTIES[num // 20]
        return f"{stem}და{_TO_TWENTY[rest]}" if rest else f"{stem}ი"

    def below_1000(num: int) -> str:
        if num < 100:
            return below_100(num)
        stem = _HUNDREDS[num // 100]
        return f"{stem} {below_100(num % 100)}" if num % 100 else f"{stem}ი"

    if n < 0:
        return f"მინუს {number_to_words(-n)}"

    for size, stem in _SCALES:
        if n < size:
            continue
        count = n // size
        rest = n % size
        head = "" if count == 1 and size == 1_000 else f"{below_1000(count)} "
        return f"{head}{stem} {number_to_words(rest)}" if rest else f"{head}{stem}ი"

    return below_1000(n)


__all__ = ["has_georgian", "normalize", "number_to_words", "to_georgian", "to_latin"]
