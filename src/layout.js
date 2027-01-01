// Source: Microsoft Georgian (QWERTY) layout, documented at https://everykeyboard.com/georgian-keyboard
import { assertText } from './validate.js';

// Georgian QWERTY layout: base keys and their Shift alternatives.
const LAYOUT = {
  q: 'ქ', w: 'წ', e: 'ე', r: 'რ', t: 'ტ',
  y: 'ყ', u: 'უ', i: 'ი', o: 'ო', p: 'პ',
  a: 'ა', s: 'ს', d: 'დ', f: 'ფ', g: 'გ',
  h: 'ჰ', j: 'ჯ', k: 'კ', l: 'ლ',
  z: 'ზ', x: 'ხ', c: 'ც', v: 'ვ', b: 'ბ',
  n: 'ნ', m: 'მ'
};

const SHIFT = {
  w: 'ჭ',
  r: 'ღ',
  t: 'თ',
  s: 'შ',
  j: 'ჟ',
  z: 'ძ',
  c: 'ჩ'
};

/** Convert Latin QWERTY typing into Georgian keyboard characters. */
export const fixLayout = (text) => {
  assertText('fixLayout', 'text', text);

  return Array.from(text, (char) => {
    const lower = char.toLowerCase();

    if (!(lower in LAYOUT)) return char;

    if (char !== lower && SHIFT[lower]) {
      return SHIFT[lower];
    }

    return LAYOUT[lower];
  }).join('');
};
