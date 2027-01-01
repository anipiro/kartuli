import re

from .alphabet import NATIONAL

_TABLE = str.maketrans(NATIONAL)
_TO_GEORGIAN = {latin: letter for letter, latin in NATIONAL.items()}

# Longest first, so that "ch'" wins over "ch".
_LATIN = re.compile("|".join(re.escape(latin) for latin in sorted(_TO_GEORGIAN, key=len, reverse=True)))

# "tsh" and "dzh" can be cut in two places: "t" + "sh" (თშ) or "ts" + "h" (ცჰ),
# and "d" + "zh" (დჟ) or "dz" + "h" (ძჰ). Without a mark they are read as the
# pairs everyday Georgian words have, თშ and დჟ; ცჰ and ძჰ appear almost only
# in borrowed names, so those take a middle dot in Latin, as in "alts·haimeri".
# The plain pairs თს and დზ also share their Latin spelling with ც and ძ, and
# take a dot for the same reason, as in "bret·si" for ბრეთსი.
_MARKED = {"ცჰ": "ts·h", "ძჰ": "dz·h", "თს": "t·s", "დზ": "d·z"}
_DOTTED = {"ts·h": "ცჰ", "dz·h": "ძჰ", "t·s": "თს", "d·z": "დზ"}
_UNMARKED = {"tsh": "თშ", "dzh": "დჟ"}
_MARKED_PAIRS = re.compile("ცჰ|ძჰ|თს|დზ")
_DOTTED_PAIRS = re.compile(r"ts·h|dz·h|t·s|d·z")
_UNMARKED_PAIRS = re.compile("tsh|dzh")


def to_latin(text: str) -> str:
    """Georgian to Latin, national system: "წყალი" becomes "ts'q'ali".

    "tsh" and "dzh" would be ambiguous, so a middle dot (·, U+00B7) marks the
    rare pairs: "ალცჰაიმერი" becomes "alts·haimeri", while "საათში" stays
    "saatshi", which reads back as საათში.
    """
    lowered = text.lower()
    lowered = _MARKED_PAIRS.sub(lambda match: _MARKED[match.group(0)], lowered)
    return lowered.translate(_TABLE)


def to_georgian(text: str) -> str:
    """Latin (national system, with apostrophes) back to Georgian: "ts'q'ali" becomes "წყალი".

    "tsh" and "dzh" are read as the everyday pairs თშ and დჟ, so "saatshi" is
    საათში. A middle dot (·, U+00B7) picks the rare pair instead:
    "alts·haimeri" is ალცჰაიმერი.
    """
    lowered = text.lower().replace("’", "'").replace("ʼ", "'").replace("`", "'")
    lowered = _DOTTED_PAIRS.sub(lambda match: _DOTTED[match.group(0)], lowered)
    lowered = _UNMARKED_PAIRS.sub(lambda match: _UNMARKED[match.group(0)], lowered)
    return _LATIN.sub(lambda match: _TO_GEORGIAN[match.group(0)], lowered)
