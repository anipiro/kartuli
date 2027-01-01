#!/usr/bin/env node
// The command line for kartuli: npx kartuli latin "წყალი". One subcommand per
// function, built only from what Node includes (util.parseArgs).
import { parseArgs } from "node:util";
import { hasGeorgian, normalize, numberToWords, slugify, syllables, toGeorgian, toLatin } from "./index.js";

// name: [function, takes a number, extra text before the usage line]
const COMMANDS = {
  latin: [toLatin, false, "Georgian to Latin, national system"],
  georgian: [toGeorgian, false, "Latin with apostrophes back to Georgian"],
  normalize: [normalize, false, "One comparable form for either alphabet"],
  words: [numberToWords, true, "A whole number in Georgian words"],
  georgiancheck: [hasGeorgian, false, "Is there any Georgian letter?"],
  syllables: [syllables, false, "How many syllables a Georgian word has"],
  slug: [slugify, false, "Text for a web address"],
};

const HELP = `kartuli — small tools for Georgian text

Usage:
  npx kartuli <command> <argument>

Commands:
  latin      <text>    Georgian to Latin: latin "წყალი" is ts'q'ali
  georgian   <text>    Latin back to Georgian: georgian "ts'q'ali" is წყალი
  normalize  <text>    One comparable form for either alphabet
  words      <number>  A whole number in Georgian words: words 1995
  georgiancheck <text> Is there any Georgian letter? Prints true or false
  syllables  <text>    How many syllables a Georgian word has
  slug       <text>    Text for a web address

Options:
  -h, --help  Show this text
`;

export const run = (argv) => {
  const { values, positionals } = parseArgs({
    args: argv,
    options: { help: { type: "boolean", short: "h" } },
    allowPositionals: true,
  });

  if (values.help || positionals.length === 0) return HELP;

  const [name, ...rest] = positionals;
  const command = COMMANDS[name];
  if (!command) {
    return `${HELP}\nUnknown command: ${name}\n`;
  }

  const [fn, takesNumber] = command;
  const given = takesNumber ? Number(rest[0]) : rest.join(" ");
  if (rest.length === 0 || (takesNumber && !Number.isFinite(given))) {
    return `${HELP}\n${name} needs ${takesNumber ? "a number" : "text"}\n`;
  }

  return `${fn(given)}\n`;
};

export const main = () => {
  const output = run(process.argv.slice(2));
  process.stdout.write(output);
  return output.includes("needs") || output.includes("Unknown command") ? 1 : 0;
};

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  process.exitCode = main();
}
