"""Reduce Georgian and casual Latin spelling to one comparable form."""

import re

# People type Georgian in Latin letters in many ways: "wyali", "tsqali", "ts'q'ali".
_CASUAL = {
    "sh": "შ", "ch": "ჩ", "gh": "გ", "kh": "ხ", "ts": "ც", "dz": "ძ", "zh": "ჟ",
    "a": "ა", "b": "ბ", "c": "ც", "d": "დ", "e": "ე", "f": "ფ", "g": "გ", "h": "ჰ",
    "i": "ი", "j": "ჯ", "k": "ქ", "l": "ლ", "m": "მ", "n": "ნ", "o": "ო", "p": "ფ",
    "q": "ქ", "r": "რ", "s": "ს", "t": "თ", "u": "უ", "v": "ვ", "w": "ც", "x": "ხ",
    "y": "ქ", "z": "ზ",
}

# Letters that casual Latin typing cannot tell apart.
_MERGED = str.maketrans({
    "ტ": "თ", "კ": "ქ", "პ": "ფ", "ყ": "ქ", "ჭ": "ჩ", "წ": "ც", "ღ": "გ",
})

_APOSTROPHES = re.compile("['’ʼ`]")
_LATIN = re.compile(r"t·s|d·z|ts·h|dz·h|tsh|dzh|sh|ch|gh|kh|ts|dz|zh|[a-z]")
_NON_ALNUM = re.compile("[^ა-ჰ0-9]+")

# A dotted spelling names the pairs casual typing cannot write: t·s is თს, not
# ც, and ts·h is ცჰ. The dot is dropped after the letters are chosen.
_DOTTED = {
    "t·s": "თს", "d·z": "დზ", "ts·h": "ცჰ", "dz·h": "ძჰ",
    "tsh": "თშ", "dzh": "დჟ",
}


def normalize(text: str) -> str:
    """One comparable form for Georgian and casual Latin spelling. Not meant for display."""
    text = _APOSTROPHES.sub("", text.lower())
    text = _LATIN.sub(lambda match: _DOTTED.get(match.group(0)) or _CASUAL[match.group(0)], text)
    text = text.translate(_MERGED)
    return _NON_ALNUM.sub(" ", text).strip()
