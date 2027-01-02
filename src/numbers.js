const TO_TWENTY = [
  'ნული', 'ერთი', 'ორი', 'სამი', 'ოთხი', 'ხუთი', 'ექვსი', 'შვიდი', 'რვა', 'ცხრა', 'ათი',
  'თერთმეტი', 'თორმეტი', 'ცამეტი', 'თოთხმეტი', 'თხუთმეტი', 'თექვსმეტი', 'ჩვიდმეტი', 'თვრამეტი', 'ცხრამეტი', 'ოცი',
];
const TWENTIES = ['', 'ოც', 'ორმოც', 'სამოც', 'ოთხმოც'];
const HUNDREDS = ['', 'ას', 'ორას', 'სამას', 'ოთხას', 'ხუთას', 'ექვსას', 'შვიდას', 'რვაას', 'ცხრაას'];
const SCALES = [[1e9, 'მილიარდ'], [1e6, 'მილიონ'], [1e3, 'ათას']];
const ORDINALS = [
  '',
  'პირველი', 'მეორე', 'მესამე', 'მეოთხე', 'მეხუთე',
  'მეექვსე', 'მეშვიდე', 'მერვე', 'მეცხრე', 'მეათე',
  'მეთერთმეტე', 'მეთორმეტე', 'მეცამეტე', 'მეთოთხმეტე',
  'მეთხუთმეტე', 'მეთექვსმეტე', 'მეჩვიდმეტე',
  'მეთვრამეტე', 'მეცხრამეტე', 'მეოცე',
];

const ORDINAL_PARTS = [...ORDINALS];
ORDINAL_PARTS[1] = 'მეერთე';

const EXACT_ORDINALS = {
  40: 'მეორმოცე',
  60: 'მესამოცე',
  80: 'მეოთხმოცე',
  100: 'მეასე',
};
// Georgian counts in twenties: 75 is "three twenties and fifteen".
const below100 = (n) => {
  if (n <= 20) return TO_TWENTY[n];
  const rest = n % 20;
  const stem = TWENTIES[Math.floor(n / 20)];
  return rest ? `${stem}და${TO_TWENTY[rest]}` : `${stem}ი`;
};

const below1000 = (n) => {
  if (n < 100) return below100(n);
  const stem = HUNDREDS[Math.floor(n / 100)];
  return n % 100 ? `${stem} ${below100(n % 100)}` : `${stem}ი`;
};

/** Whole number in Georgian words: 1995 becomes "ათას ცხრაას ოთხმოცდათხუთმეტი". */
export const numberToWords = (n) => {
  if (!Number.isSafeInteger(n) || Math.abs(n) >= 1e12) {
    throw new RangeError('numberToWords needs a whole number between -999999999999 and 999999999999');
  }
  if (n < 0) return `მინუს ${numberToWords(-n)}`;
  for (const [size, stem] of SCALES) {
    if (n < size) continue;
    const count = Math.floor(n / size);
    const rest = n % size;
    const head = count === 1 && size === 1e3 ? '' : `${below1000(count)} `;
    return rest ? `${head}${stem} ${numberToWords(rest)}` : `${head}${stem}ი`;
  }
  return below1000(n);
};
/** Ordinal number in Georgian words, from 1 to 100. */
export const ordinal = (n) => {
  if (!Number.isSafeInteger(n) || n < 1 || n > 100) {
    throw new RangeError('ordinal needs a whole number between 1 and 100');
  }

  if (n <= 20) return ORDINALS[n];

  if (EXACT_ORDINALS[n]) return EXACT_ORDINALS[n];

  const multiple = Math.floor(n / 20) * 20;
  const remainder = n % 20;
  const base = numberToWords(multiple).slice(0, -1);

  return `${base}და${ORDINAL_PARTS[remainder]}`;

/** Amount in lari and tetri in Georgian words: 25.5 becomes "ოცდახუთი ლარი და ორმოცდაათი თეთრი". */
export const moneyToWords = (amount) => {
  // 1.005 * 100 is just under 100.5 in floating point; 15 digits drop that error before rounding.
  const total = typeof amount === 'number' ? Math.round(Number((Math.abs(amount) * 100).toPrecision(15))) : NaN;
  if (!(total < 1e14)) {
    throw new RangeError('moneyToWords needs a number that rounds to between -999999999999.99 and 999999999999.99');
  }
  const lari = Math.floor(total / 100);
  const tetri = total % 100;
  const parts = [];
  if (lari || !tetri) parts.push(`${numberToWords(lari)} ლარი`);
  if (tetri) parts.push(`${numberToWords(tetri)} თეთრი`);
  const words = parts.join(' და ');
  return amount < 0 && total ? `მინუს ${words}` : words;
};
