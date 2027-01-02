import { toLatin } from './transliterate.js';
import { assertText } from './validate.js';

/** Web address part: "ვარდების თაიგული" becomes "vardebis-taiguli". */
export const slugify = (text, { maxLength } = {}) => {
  assertText('slugify', 'text', text);

  if (maxLength !== undefined && (!Number.isInteger(maxLength) || maxLength < 0)) {
    throw new RangeError('slugify: maxLength must be a non-negative integer');
  }

  const slug = toLatin(text)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’ʼ`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  if (maxLength === undefined || slug.length <= maxLength) return slug;

  const boundary = slug.lastIndexOf('-', maxLength);
  return slug.slice(0, boundary > 0 ? boundary : maxLength);
};
