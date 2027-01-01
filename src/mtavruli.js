import { assertText } from './validate.js';

const MTAVRULI_OFFSET = 0x1c90 - 0x10d0; // 0x0bc0

// Skip U+10FB (paragraph separator) and U+10FC (modifier letter nar),
// whose Mtavruli slots (U+1CBB, U+1CBC) are unassigned in Unicode 11.
const MKHEDRULI = /[\u10d0-\u10fa\u10fd-\u10ff]/g;
const MTAVRULI = /[\u1c90-\u1cba\u1cbd-\u1cbf]/g;

/** Convert Georgian Mkhedruli letters to Unicode 11 Mtavruli capitals. */
export const toMtavruli = (text) => {
  assertText('toMtavruli', 'text', text);

  return text.replace(MKHEDRULI, (letter) =>
    String.fromCharCode(letter.charCodeAt(0) + MTAVRULI_OFFSET)
  );
};

/** Convert Unicode 11 Mtavruli capitals back to Georgian Mkhedruli letters. */
export const fromMtavruli = (text) => {
  assertText('fromMtavruli', 'text', text);

  return text.replace(MTAVRULI, (letter) =>
    String.fromCharCode(letter.charCodeAt(0) - MTAVRULI_OFFSET)
  );
};
