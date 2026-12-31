import { toLatin } from './transliterate.js';
import { assertText } from './validate.js';

/** Web address part: "ვარდების თაიგული" becomes "vardebis-taiguli". */
export const slugify = (text) => {
  assertText('slugify', 'text', text);

  return toLatin(text)
    .replace(/['’ʼ`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
};