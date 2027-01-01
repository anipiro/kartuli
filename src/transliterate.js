import { NATIONAL } from "./alphabet.js";
import { assertText } from "./validate.js";

const TO_GEORGIAN = Object.fromEntries(
  Object.entries(NATIONAL).map(([ka, latin]) => [latin, ka]),
);

// Longest first, so that "ch'" wins over "ch".
const LATIN = new RegExp(
  Object.keys(TO_GEORGIAN)
    .sort((a, b) => b.length - a.length)
    .join("|"),
  "g",
);

// "tsh" and "dzh" can be cut in two places: "t" + "sh" (თშ) or "ts" + "h" (ცჰ),
// and "d" + "zh" (დჟ) or "dz" + "h" (ძჰ). Without a mark they are read as the
// pairs everyday Georgian words have, თშ and დჟ; ცჰ and ძჰ appear almost only
// in borrowed names, so those take a middle dot in Latin, as in "alts·haimeri".
// The plain pairs თს and დზ also share their Latin spelling with ც and ძ, and
// take a dot for the same reason, as in "er·tsi" for ერთსი.
const MARKED = { "ცჰ": "ts·h", "ძჰ": "dz·h", "თს": "t·s", "დზ": "d·z" };
const DOTTED = { "ts·h": "ცჰ", "dz·h": "ძჰ", "t·s": "თს", "d·z": "დზ" };
const UNMARKED = { tsh: "თშ", dzh: "დჟ" };

/** Georgian to Latin, national system: "წყალი" becomes "ts'q'ali".
 *
 * "tsh" and "dzh" would be ambiguous, so a middle dot (·, U+00B7) marks the
 * rare pairs: "ალცჰაიმერი" becomes "alts·haimeri", while "საათში" stays
 * "saatshi", which reads back as საათში. */
export const toLatin = (text) => {
  assertText("toLatin", "text", text);

  return text.toLowerCase().replace(
    /(ცჰ|ძჰ|თს|დზ)|[ა-ჰ]/g,
    (match, marked) =>
      marked ? MARKED[match] : (NATIONAL[match] ?? match),
  );
};

/** Latin (national system, with apostrophes) back to Georgian. For casual typing use `normalize`.
 *
 * "tsh" and "dzh" are read as the everyday pairs თშ and დჟ, so "saatshi" is
 * საათში. A middle dot (·, U+00B7) picks the rare pair instead: "alts·haimeri"
 * is ალცჰაიმერი. */
export const toGeorgian = (text) => {
  assertText("toGeorgian", "text", text);

  return text
    .toLowerCase()
    .replace(/[’ʼ`]/g, "'")
    .replace(/ts·h|dz·h|t·s|d·z/g, (match) => DOTTED[match])
    .replace(/tsh|dzh/g, (match) => UNMARKED[match])
    .replace(LATIN, (match) => TO_GEORGIAN[match]);
};
