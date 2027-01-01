import re

from .alphabet import NATIONAL

_TABLE = str.maketrans(NATIONAL)
_TO_GEORGIAN = {latin: letter for letter, latin in NATIONAL.items()}

# Longest first, so that "ch'" wins over "ch".
_LATIN = re.compile("|".join(re.escape(latin) for latin in sorted(_TO_GEORGIAN, key=len, reverse=True)))


def to_latin(text: str) -> str:
    """Georgian to Latin, national system: "წყალი" becomes "ts'q'ali"."""
    return text.lower().translate(_TABLE)


def to_georgian(text: str) -> str:
    """Latin (national system, with apostrophes) back to Georgian: "ts'q'ali" becomes "წყალი"."""
    return _LATIN.sub(lambda match: _TO_GEORGIAN[match.group(0)], text.lower().replace("’", "'").replace("ʼ", "'").replace("`", "'"))
