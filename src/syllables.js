const GEORGIAN_VOWELS = new Set(['ა', 'ე', 'ი', 'ო', 'უ']);

/**
 * Count syllables in a Georgian word using vowels (ა, ე, ი, ო, უ).
 * Throws TypeError for non-string input, returns 0 if no Georgian letters are present.
 * @param {string} word
 * @returns {number}
 */
export function syllables(word) {
  if (typeof word !== 'string') {
    throw new TypeError('syllables: word must be a string');
  }

  let count = 0;
  for (const ch of word) {
    if (GEORGIAN_VOWELS.has(ch)) {
      count += 1;
    }
  }
  return count;
}
