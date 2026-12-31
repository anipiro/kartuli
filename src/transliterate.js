import { NATIONAL } from './alphabet.js';
import { assertText } from './validate.js';

const TO_GEORGIAN = Object.fromEntries(
  Object.entries(NATIONAL).map(([ka, latin]) => [latin, ka])
);

// Longest first, so that "ch'" wins over "ch".
const LATIN = new RegExp(
  Object.keys(TO_GEORGIAN).sort((a, b) => b.length - a.length).join('|'),
  'g'
);

/** Georgian to Latin, national system: "წყალი" becomes "ts'q'ali". */
export const toLatin = (text) => {
  assertText('toLatin', 'text', text);

  return text.toLowerCase().replace(
    /[ა-ჰ]/g,
    (letter) => NATIONAL[letter] ?? letter
  );
};

/** Latin (national system, with apostrophes) back to Georgian. For casual typing use `normalize`. */
export const toGeorgian = (text) => {
  assertText('toGeorgian', 'text', text);

  return text
    .toLowerCase()
    .replace(/[’ʼ`]/g, "'")
    .replace(LATIN, (match) => TO_GEORGIAN[match]);
};