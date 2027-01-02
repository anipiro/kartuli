// People type Georgian in Latin letters in many ways: "wyali", "tsqali", "ts'q'ali".
// Both spellings are reduced to one simple form that can be compared.
import { assertText } from './validate.js';
const CASUAL = {
  sh: 'შ', ch: 'ჩ', gh: 'გ', kh: 'ხ', ts: 'ც', dz: 'ძ', zh: 'ჟ',
  a: 'ა', b: 'ბ', c: 'ც', d: 'დ', e: 'ე', f: 'ფ', g: 'გ', h: 'ჰ', i: 'ი', j: 'ჯ', k: 'ქ', l: 'ლ',
  m: 'მ', n: 'ნ', o: 'ო', p: 'ფ', q: 'ქ', r: 'რ', s: 'ს', t: 'თ', u: 'უ', v: 'ვ', w: 'ც', x: 'ხ',
  y: 'ქ', z: 'ზ',
};
// Letters that casual Latin typing cannot tell apart.
const MERGED = { ტ: 'თ', კ: 'ქ', პ: 'ფ', ყ: 'ქ', ჭ: 'ჩ', წ: 'ც', ღ: 'გ' };
const DIGRAPHS = new Set(['sh', 'ch', 'gh', 'kh', 'ts', 'dz', 'zh']);
const APOSTROPHES = new Set(["'", '’', 'ʼ', '`']);
const MIN_FUZZY_LENGTH = 4;

/** True when `a` and `b` are at Damerau-Levenshtein distance <= 1. */
const withinOneMistake = (a, b) => {
  if (a === b) return true;
  const diff = a.length - b.length;

  if (diff === 0) {
    let i = 0;
    while (i < a.length && a[i] === b[i]) i += 1;
    // One substitution.
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    // One adjacent transposition.
    return (
      i + 1 < a.length
      && a[i] === b[i + 1]
      && a[i + 1] === b[i]
      && a.slice(i + 2) === b.slice(i + 2)
    );
  }

  if (Math.abs(diff) === 1) {
    const shorter = diff < 0 ? a : b;
    const longer = diff < 0 ? b : a;
    let i = 0;
    while (i < shorter.length && shorter[i] === longer[i]) i += 1;
    return shorter.slice(i) === longer.slice(i + 1);
  }

  return false;
};

/** Match `needle` against word-aligned windows in `haystack` allowing one typing mistake. */
const matchesWithOneMistake = (haystack, needle) => {
  if (needle.length < MIN_FUZZY_LENGTH) return false;
  const isMultiWord = needle.includes(' ');

  for (let start = 0; start < haystack.length; start += 1) {
    if (start > 0 && haystack[start - 1] !== ' ') continue;

    let wordEnd = haystack.indexOf(' ', start);
    if (wordEnd === -1) wordEnd = haystack.length;
    const limit = isMultiWord ? haystack.length : wordEnd;

    for (const delta of [-1, 0, 1]) {
      const len = needle.length + delta;
      const end = start + len;
      if (len < 1 || end > limit) continue;

      const atWordEnd = end === haystack.length || haystack[end] === ' ';
      // Avoid truncating a word and substituting its final letter (e.g. სახლი vs სახე),
      // while still allowing inflected stems (e.g. ვარდების vs vradebi).
      if (!atWordEnd && haystack[end - 1] !== needle[needle.length - 1]) continue;

      const candidate = haystack.slice(start, end);
      if (!withinOneMistake(candidate, needle)) continue;

      // Avoid matching a truncated word by treating a character from its tail as an
      // extra insertion (e.g. თბილისი vs tbisli matching თბილი + inserted ს).
      if (!isMultiWord && delta === -1 && !atWordEnd) {
        let diffIdx = 0;
        while (diffIdx < candidate.length && candidate[diffIdx] === needle[diffIdx]) {
          diffIdx += 1;
        }
        const inserted = needle[diffIdx];
        const tail = haystack.slice(end, wordEnd);
        if (tail.includes(inserted)) continue;
      }

      return true;
    }
  }

  return false;
};

/** One comparable form for Georgian and casual Latin spelling. Not meant for display. */
export const normalize = (text) => {
  assertText('normalize', 'text', text);

  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’ʼ`]/g, '')
    .replace(/sh|ch|gh|kh|ts|dz|zh|[a-z]/g, (match) => CASUAL[match])
    .replace(/[ტკპყჭწღ]/g, (letter) => MERGED[letter])
    .replace(/[^ა-ჰ0-9]+/g, ' ')
    .trim();
};

/** True if `text` contains `query`, whichever alphabet either is typed in. */
export const matches = (text, query, options = {}) => {
  assertText('matches', 'text', text);
  assertText('matches', 'query', query);

  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('matches: options must be an object');
  }
  const { fuzzy = false } = options;
  if (typeof fuzzy !== 'boolean') {
    throw new TypeError('matches: fuzzy must be a boolean');
  }

  const needle = normalize(query);
  if (needle === '') return false;

  const haystack = normalize(text);
  if (haystack.includes(needle)) return true;

  return fuzzy && matchesWithOneMistake(haystack, needle);
};
/** Keep the original items whose selected text matches the query. */
export const filterBy = (list, query, getText, options) =>
  list.filter((item) => matches(getText(item), query, options));
/**
 * Normalize text while keeping the original UTF-16 range for every output character.
 * The mapping lets findMatch return offsets that can be passed to String.prototype.slice.
 */
const normalizeWithRanges = (text) => {
  const characters = [];
  let offset = 0;

  // Lowercase one original code point at a time so even case-folding expansions
  // keep a link to the correct position in the original string.
  for (const original of text) {
    const start = offset;
    offset += original.length;
    for (const character of original.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')) {
      if (!APOSTROPHES.has(character)) characters.push({ character, start, end: offset });
    }
  }

  const normalized = [];
  const ranges = [];
  let separator = null;

  for (let index = 0; index < characters.length;) {
    const current = characters[index];
    let replacement;
    let consumed = 1;

    if (current.character >= 'a' && current.character <= 'z') {
      const next = characters[index + 1];
      const pair = current.character + (next?.character ?? '');
      if (DIGRAPHS.has(pair)) {
        replacement = CASUAL[pair];
        consumed = 2;
      } else {
        replacement = CASUAL[current.character];
      }
    } else if (current.character >= 'ა' && current.character <= 'ჰ') {
      replacement = MERGED[current.character] ?? current.character;
    } else if (current.character >= '0' && current.character <= '9') {
      replacement = current.character;
    }

    if (replacement !== undefined) {
      if (separator && normalized.length > 0) {
        normalized.push(' ');
        ranges.push(separator);
      }
      separator = null;
      const last = characters[index + consumed - 1];
      normalized.push(replacement);
      ranges.push({ start: current.start, end: last.end });
      index += consumed;
    } else {
      if (separator) {
        separator.end = current.end;
      } else {
        separator = { start: current.start, end: current.end };
      }
      index += 1;
    }
  }

  return { value: normalized.join(''), ranges };
};

/**
 * Find the first normalized occurrence of `query` in `text`.
 * Returns original-string UTF-16 offsets with an inclusive start and exclusive end,
 * or null when the query is empty or cannot be found.
 */
export const findMatch = (text, query) => {
  assertText('findMatch', 'text', text);
  assertText('findMatch', 'query', query);

  const needle = normalize(query);
  if (needle === '') return null;

  const { value, ranges } = normalizeWithRanges(text);
  const index = value.indexOf(needle);
  if (index === -1) return null;

  return {
    start: ranges[index].start,
    end: ranges[index + needle.length - 1].end,
  };
};
