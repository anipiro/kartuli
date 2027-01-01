#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import {
  decline,
  filterBy,
  findMatch,
  hasGeorgian,
  looksLikeGeorgian,
  matches,
  moneyToWords,
  normalize,
  numberToWords,
  slugify,
  syllables,
  toGeorgian,
  toLatin,
} from './index.js';

const HELP_TEXT = `kartuli - tools for Georgian text

Usage:
  kartuli <command> [arguments] [options]

Commands:
  latin <text>                      Convert Georgian script to Latin (toLatin)
  georgian <text>                   Convert Latin with apostrophes to Georgian (toGeorgian)
  has-georgian <text>               Check if text contains Georgian letters (hasGeorgian)
  looks-like-georgian <text>        Check if Latin text looks like Georgian (looksLikeGeorgian)
  normalize <text>                  Normalize Georgian or Latin text for search (normalize)
  matches <text> <query>            Check whether text matches query (matches)
  filter-by <query> <item...>       Print matching items in order (filterBy)
  find-match <text> <query>         Print JSON {start,end} or null for first match (findMatch)
  number <n>                        Write a whole number in Georgian words (numberToWords)
  money <amount>                    Write an amount in lari and tetri (moneyToWords)
  slugify <text>                    Create a URL slug (slugify)
  syllables <word>                  Count Georgian syllables (syllables)
  decline <noun> <case>             Decline a regular Georgian noun (decline)

Options:
  -h, --help                        Show help text
  --fuzzy                           Allow one typing mistake (matches, filter-by)
  --max-length <n>                  Maximum slug length (slugify)

Examples:
  kartuli latin "წყალი"
  kartuli matches "ვარდების თაიგული" "vradebi" --fuzzy
  kartuli decline "სახლი" ergative
`;

const COMMAND_ALIASES = new Map([
  ['latin', 'latin'],
  ['toLatin', 'latin'],
  ['to-latin', 'latin'],
  ['georgian', 'georgian'],
  ['toGeorgian', 'georgian'],
  ['to-georgian', 'georgian'],
  ['has-georgian', 'has-georgian'],
  ['hasGeorgian', 'has-georgian'],
  ['looks-like-georgian', 'looks-like-georgian'],
  ['looksLikeGeorgian', 'looks-like-georgian'],
  ['normalize', 'normalize'],
  ['matches', 'matches'],
  ['filter-by', 'filter-by'],
  ['filterBy', 'filter-by'],
  ['find-match', 'find-match'],
  ['findMatch', 'find-match'],
  ['number', 'number'],
  ['number-to-words', 'number'],
  ['numberToWords', 'number'],
  ['money', 'money'],
  ['money-to-words', 'money'],
  ['moneyToWords', 'money'],
  ['slugify', 'slugify'],
  ['slug', 'slugify'],
  ['syllables', 'syllables'],
  ['decline', 'decline'],
]);

function requireNumber(raw, usage) {
  if (raw === undefined) {
    throw new Error(`Missing argument. Usage: ${usage}`);
  }
  if (raw.trim() === '' || Number.isNaN(Number(raw))) {
    throw new TypeError(`Invalid number: ${raw}`);
  }
  return Number(raw);
}

function requireArgs(positionals, count, usage) {
  if (positionals.length < count) {
    throw new Error(`Missing arguments. Usage: ${usage}`);
  }
}

export function runCli(argv, io = { stdout: (line) => console.log(line), stderr: (line) => console.error(line) }) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        help: { type: 'boolean', short: 'h', default: false },
        fuzzy: { type: 'boolean', default: false },
        'max-length': { type: 'string' },
      },
    });
  } catch (error) {
    io.stderr(error instanceof Error ? error.message : String(error));
    io.stderr('Run "kartuli --help" for usage.');
    return 1;
  }

  const { values, positionals } = parsed;
  if (values.help || positionals.length === 0) {
    io.stdout(HELP_TEXT.trimEnd());
    return 0;
  }

  const [rawCommand, ...args] = positionals;
  const command = COMMAND_ALIASES.get(rawCommand);
  if (!command) {
    io.stderr(`Unknown command: ${rawCommand}`);
    io.stderr('Run "kartuli --help" for usage.');
    return 1;
  }

  try {
    switch (command) {
      case 'latin':
        requireArgs(args, 1, 'kartuli latin <text>');
        io.stdout(toLatin(args[0]));
        return 0;
      case 'georgian':
        requireArgs(args, 1, 'kartuli georgian <text>');
        io.stdout(toGeorgian(args[0]));
        return 0;
      case 'has-georgian':
        requireArgs(args, 1, 'kartuli has-georgian <text>');
        io.stdout(String(hasGeorgian(args[0])));
        return 0;
      case 'looks-like-georgian':
        requireArgs(args, 1, 'kartuli looks-like-georgian <text>');
        io.stdout(String(looksLikeGeorgian(args[0])));
        return 0;
      case 'normalize':
        requireArgs(args, 1, 'kartuli normalize <text>');
        io.stdout(normalize(args[0]));
        return 0;
      case 'matches':
        requireArgs(args, 2, 'kartuli matches <text> <query> [--fuzzy]');
        io.stdout(String(matches(args[0], args[1], { fuzzy: values.fuzzy })));
        return 0;
      case 'filter-by': {
        requireArgs(args, 2, 'kartuli filter-by <query> <item...> [--fuzzy]');
        const [query, ...items] = args;
        for (const item of filterBy(items, query, (x) => x, { fuzzy: values.fuzzy })) {
          io.stdout(item);
        }
        return 0;
      }
      case 'find-match':
        requireArgs(args, 2, 'kartuli find-match <text> <query>');
        io.stdout(JSON.stringify(findMatch(args[0], args[1])));
        return 0;
      case 'number':
        io.stdout(numberToWords(requireNumber(args[0], 'kartuli number <n>')));
        return 0;
      case 'money':
        io.stdout(moneyToWords(requireNumber(args[0], 'kartuli money <amount>')));
        return 0;
      case 'slugify': {
        requireArgs(args, 1, 'kartuli slugify <text> [--max-length <n>]');
        const options =
          values['max-length'] !== undefined
            ? { maxLength: requireNumber(values['max-length'], 'kartuli slugify <text> --max-length <n>') }
            : undefined;
        io.stdout(slugify(args[0], options));
        return 0;
      }
      case 'syllables':
        requireArgs(args, 1, 'kartuli syllables <word>');
        io.stdout(String(syllables(args[0])));
        return 0;
      case 'decline':
        requireArgs(args, 2, 'kartuli decline <noun> <case>');
        io.stdout(decline(args[0], args[1]));
        return 0;
    }
  } catch (error) {
    io.stderr(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = runCli(process.argv.slice(2));
}
