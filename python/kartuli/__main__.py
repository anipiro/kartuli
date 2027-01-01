"""Command-line interface for kartuli."""

import argparse
import sys

from . import has_georgian, normalize, number_to_words, to_georgian, to_latin


def main() -> int:
    parser = argparse.ArgumentParser(
        prog="python -m kartuli",
        description="Small tools for Georgian text.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True, help="Available commands")

    # to_latin subcommand
    to_latin_parser = subparsers.add_parser(
        "to_latin", help="Transliterate Georgian text to Latin letters"
    )
    to_latin_parser.add_argument("text", help="Georgian text to transliterate")

    # to_georgian subcommand
    to_georgian_parser = subparsers.add_parser(
        "to_georgian", help="Transliterate Latin text to Georgian letters"
    )
    to_georgian_parser.add_argument("text", help="Latin text to transliterate")

    # normalize subcommand
    normalize_parser = subparsers.add_parser(
        "normalize", help="Normalize Georgian text"
    )
    normalize_parser.add_argument("text", help="Georgian text to normalize")

    # number_to_words subcommand
    number_parser = subparsers.add_parser(
        "number_to_words", help="Convert a number to Georgian words"
    )
    number_parser.add_argument("number", type=int, help="Number to convert")

    # has_georgian subcommand
    has_georgian_parser = subparsers.add_parser(
        "has_georgian", help="Check if text contains Georgian characters"
    )
    has_georgian_parser.add_argument("text", help="Text to check")

    args = parser.parse_args()

    try:
        if args.command == "to_latin":
            print(to_latin(args.text))
        elif args.command == "to_georgian":
            print(to_georgian(args.text))
        elif args.command == "normalize":
            print(normalize(args.text))
        elif args.command == "number_to_words":
            print(number_to_words(args.number))
        elif args.command == "has_georgian":
            result = has_georgian(args.text)
            print("true" if result else "false")
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    sys.exit(main())
