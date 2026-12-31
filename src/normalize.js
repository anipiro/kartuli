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

/** One comparable form for Georgian and casual Latin spelling. Not meant for display. */
export const normalize = (text) => {
  assertText('normalize', 'text', text);

  return text
    .toLowerCase()
    .replace(/['’ʼ`]/g, '')
    .replace(/sh|ch|gh|kh|ts|dz|zh|[a-z]/g, (match) => CASUAL[match])
    .replace(/[ტკპყჭწღ]/g, (letter) => MERGED[letter])
    .replace(/[^ა-ჰ0-9]+/g, ' ')
    .trim();
};

/** True if `text` contains `query`, whichever alphabet either is typed in. */
export const matches = (text, query) => {
  assertText('matches', 'text', text);
  assertText('matches', 'query', query);

  const needle = normalize(query);
  return needle !== '' && normalize(text).includes(needle);
};
/** Keep the original items whose selected text matches the query. */
export const filterBy = (list, query, getText) =>
  list.filter((item) => matches(getText(item), query));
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
    for (const character of original.toLowerCase()) {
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
