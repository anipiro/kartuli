"""Use kartuli from the terminal: python -m kartuli latin "წყალი"."""

import argparse
import sys

from . import has_georgian, normalize, number_to_words, to_georgian, to_latin

COMMANDS = {
    "latin": (to_latin, "Georgian to Latin"),
    "georgian": (to_georgian, "Latin back to Georgian"),
    "normalize": (normalize, "Normalize text for search"),
    "number": (lambda text: number_to_words(int(text)), "Whole number in Georgian words"),
    "has-georgian": (lambda text: str(has_georgian(text)).lower(), "true if the text has a Georgian letter"),
}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m kartuli", description="Small tools for Georgian text.")
    commands = parser.add_subparsers(dest="command", required=True)
    for name, (_, help_text) in COMMANDS.items():
        commands.add_parser(name, help=help_text).add_argument("text")
    args = parser.parse_args(argv)

    function = COMMANDS[args.command][0]
    try:
        result = function(args.text)
    except ValueError as error:
        parser.error(str(error))

    # Georgian letters need UTF-8, also when the terminal uses another encoding.
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    print(result)
    return 0


if __name__ == "__main__":
    sys.exit(main())
