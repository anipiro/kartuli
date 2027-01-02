import test from 'node:test';
import assert from 'node:assert/strict';
import { decline, filterBy, findMatch, fixLayout, fromMtavruli, hasGeorgian, looksLikeGeorgian, matches, moneyToWords, normalize, numberToWords, slugify, syllables, toGeorgian, toLatin, toMtavruli } from '../src/index.js';

test('transliterates with the national system', () => {
  assert.equal(toLatin('წყალი'), "ts'q'ali");
  assert.equal(toLatin('საქართველო'), 'sakartvelo');
  assert.equal(toGeorgian("ch'ich'iko"), 'ჭიჭიქო');
});

test('every letter survives a round trip', () => {
  const alphabet = 'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ';
  assert.equal(toGeorgian(toLatin(alphabet)), alphabet);
});

test('matches casual Latin spelling', () => {
  for (const typed of ['წყალი', 'wyali', 'tsqali', "ts'q'ali"]) assert.equal(normalize(typed), normalize('წყალი'), typed);
  assert.ok(matches('ვარდების თაიგული', 'vardebi'));
  assert.ok(matches('ra girs mitana?', 'მიტან'));
  assert.ok(!matches('ტიტები', 'vardi'));
  assert.ok(!matches('ტიტები', '?!'));
});

test('normalize handles mixed Georgian, English, numbers, emoji, and line breaks', () => {
  assert.equal(normalize('გამარჯობა, hello! 123 😀'), 'გამარჯობა ჰელლო 123');
  assert.equal(normalize('თბილისი\nBatumi\t42'), 'თბილისი ბათუმი 42');
  assert.equal(normalize('hello😀world'), 'ჰელლო ცორლდ');
  assert.equal(normalize('😀🚀🌹'), '');
  assert.equal(normalize(''), '');
});

test('matches handles mixed text, numbers, emoji, and line breaks', () => {
  assert.equal(matches('გამარჯობა, hello! 123 😀', 'hello'), true);
  assert.equal(matches('თბილისი\nBatumi\t42', 'ბათუმი'), true);
  assert.equal(matches('Order 🚀 123', '123'), true);
  assert.equal(matches('🚀😀🌹', 'ბათუმი'), false);
  assert.equal(matches('', 'hello'), false);
  assert.equal(matches('hello', ''), false);
});

test('filterBy keeps matching items in order across both alphabets', () => {
  const shops = [{ name: 'ვარდების თაიგული' }, { name: 'ტიტები' }, { name: 'Vardebi' }];
  const byName = (shop) => shop.name;
  const results = filterBy(shops, 'vardebi', byName);
  assert.deepEqual(results, [shops[0], shops[2]]);
  assert.equal(results[0], shops[0]);
  assert.deepEqual(filterBy(shops, 'ვარდები', byName), results);
});

test('filterBy returns no items for an empty list or query', () => {
  const byName = (shop) => shop.name;
  assert.deepEqual(filterBy([], 'vardebi', byName), []);
  assert.deepEqual(filterBy([{ name: 'ვარდები' }], '', byName), []);
  assert.deepEqual(filterBy([{ name: 'ვარდები' }], '?!', byName), []);
});

test('findMatch returns original text offsets across both alphabets', () => {
  assert.deepEqual(findMatch('თბილისი და ბათუმი', 'batumi'), { start: 11, end: 17 });
  assert.deepEqual(findMatch('Visit qutaisi today', 'ქუთაისი'), { start: 6, end: 13 });
  assert.deepEqual(findMatch("The ts'q'ali is cold", 'წყალი'), { start: 4, end: 12 });
});

test('findMatch handles digraphs, separators, and UTF-16 offsets', () => {
  assert.deepEqual(findMatch('Visit shavi now', 'შავი'), { start: 6, end: 11 });
  assert.deepEqual(findMatch('one — two', 'two'), { start: 6, end: 9 });
  assert.deepEqual(findMatch('one---two', 'one two'), { start: 0, end: 9 });
  assert.deepEqual(findMatch('🚀 batumi', 'ბათუმი'), { start: 3, end: 9 });
});

test('findMatch returns the first match or null when there is no match', () => {
  assert.deepEqual(findMatch('batumi, then batumi', 'batumi'), { start: 0, end: 6 });
  assert.equal(findMatch('თბილისი', 'kutaisi'), null);
  assert.equal(findMatch('თბილისი', '?!'), null);
  assert.equal(findMatch('თბილისი', '   '), null);
});

test('writes numbers in words', () => {
  const words = {
    0: 'ნული', 20: 'ოცი', 21: 'ოცდაერთი', 40: 'ორმოცი', 75: 'სამოცდათხუთმეტი', 99: 'ოთხმოცდაცხრამეტი',
    100: 'ასი', 101: 'ას ერთი', 225: 'ორას ოცდახუთი', 1000: 'ათასი', 1995: 'ათას ცხრაას ოთხმოცდათხუთმეტი',
    2026: 'ორი ათას ოცდაექვსი', 1000000: 'ერთი მილიონი',
  };
  for (const [n, text] of Object.entries(words)) assert.equal(numberToWords(Number(n)), text);
  assert.equal(numberToWords(-5), 'მინუს ხუთი');
  assert.throws(() => numberToWords(1.5), RangeError);
});

test('moneyToWords writes lari and tetri, leaving out an empty part', () => {
  assert.equal(moneyToWords(25.5), 'ოცდახუთი ლარი და ორმოცდაათი თეთრი');
  assert.equal(moneyToWords(350.5), 'სამას ორმოცდაათი ლარი და ორმოცდაათი თეთრი');
  assert.equal(moneyToWords(175.25), 'ას სამოცდათხუთმეტი ლარი და ოცდახუთი თეთრი');
  assert.equal(moneyToWords(1800), 'ათას რვაასი ლარი');
  assert.equal(moneyToWords(1), 'ერთი ლარი');
  assert.equal(moneyToWords(0.5), 'ორმოცდაათი თეთრი');
  assert.equal(moneyToWords(0.01), 'ერთი თეთრი');
});

test('moneyToWords rounds to the nearest tetri before splitting', () => {
  assert.equal(moneyToWords(1.999), 'ორი ლარი');
  assert.equal(moneyToWords(1.004), 'ერთი ლარი');
  assert.equal(moneyToWords(1.005), 'ერთი ლარი და ერთი თეთრი');
  assert.equal(moneyToWords(-1.005), 'მინუს ერთი ლარი და ერთი თეთრი');
  assert.equal(moneyToWords(2.675), 'ორი ლარი და სამოცდარვა თეთრი');
});

test('moneyToWords puts one minus in front, but never on zero', () => {
  assert.equal(moneyToWords(-0.5), 'მინუს ორმოცდაათი თეთრი');
  assert.equal(moneyToWords(-25.5), 'მინუს ოცდახუთი ლარი და ორმოცდაათი თეთრი');
  for (const zero of [0, -0, 0.004, -0.004]) assert.equal(moneyToWords(zero), 'ნული ლარი');
});

test('moneyToWords rejects non-numbers and amounts that are too large', () => {
  const largest = `${numberToWords(999999999999)} ლარი და ოთხმოცდაცხრამეტი თეთრი`;
  assert.equal(moneyToWords(999999999999.99), largest);
  assert.equal(moneyToWords(-999999999999.99), `მინუს ${largest}`);
  for (const bad of [NaN, Infinity, -Infinity, '25', null, undefined, 999999999999.995, 1e12, -1e12]) {
    assert.throws(() => moneyToWords(bad), { name: 'RangeError', message: /^moneyToWords / }, String(bad));
  }
});

test('makes slugs and detects Georgian', () => {
  assert.equal(slugify('ვარდების თაიგული, 2026!'), 'vardebis-taiguli-2026');
  assert.ok(hasGeorgian('hello გამარჯობა'));
  assert.ok(!hasGeorgian('hello'));
});
test('slugify accepts an optional maximum length', () => {
  assert.equal(slugify('one two three', { maxLength: 8 }), 'one-two');
  assert.equal(slugify('one two three', { maxLength: 7 }), 'one-two');
  assert.equal(slugify('superlongword', { maxLength: 5 }), 'super');
  assert.equal(slugify('one two', { maxLength: 7 }), 'one-two');
  assert.equal(slugify('one two', { maxLength: 0 }), '');
  assert.equal(slugify('one two three'), 'one-two-three');
  assert.equal(slugify('ვარდების თაიგული', { maxLength: 10 }), 'vardebis');
  assert.throws(() => slugify('one two', { maxLength: -1 }), RangeError);
  assert.throws(() => slugify('one two', { maxLength: 2.5 }), RangeError);
});

test('text functions reject non-string inputs with clear TypeErrors', () => {
  const functions = [
    ['hasGeorgian', hasGeorgian, ['text']],
    ['toLatin', toLatin, ['text']],
    ['toGeorgian', toGeorgian, ['text']],
    ['toMtavruli', toMtavruli, ['text']],
    ['fromMtavruli', fromMtavruli, ['text']],
    ['normalize', normalize, ['text']],
    ['matches', matches, ['text', 'query']],
    ['findMatch', findMatch, ['text', 'query']],
    ['slugify', slugify, ['text']],
  ];

  for (const [name, fn, parameters] of functions) {
    for (const value of [null, undefined, 123]) {
      for (const parameter of parameters) {
        const args = parameters.map((item) =>
          item === parameter ? value : 'valid text'
        );

        assert.throws(
          () => fn(...args),
          {
            name: 'TypeError',
            message: `${name}: ${parameter} must be a string`,
          }
        );
      }
    }
  }
});


test('syllables counts Georgian syllables and handles non-Georgian input', () => {
  assert.equal(syllables('მზე'), 1);
  assert.equal(syllables('წყალი'), 2);
  assert.equal(syllables('თბილისი'), 3);
  assert.equal(syllables('საქართველო'), 4);
  assert.equal(syllables('გამარჯობა'), 4);
  assert.equal(syllables('ბიბლიოთეკა'), 5);
  assert.equal(syllables('მრავალფეროვანი'), 6);
  assert.equal(syllables('hello'), 0);
  assert.equal(syllables('123'), 0);
  assert.equal(syllables(''), 0);
  assert.throws(() => syllables(null), TypeError);
});

test('decline gives all seven cases of a regular noun', () => {
  const cases = ['nominative', 'ergative', 'dative', 'genitive', 'instrumental', 'adverbial', 'vocative'];
  const forms = (noun) => cases.map((name) => decline(noun, name)).join(' ');

  assert.equal(forms('სახლი'), 'სახლი სახლმა სახლს სახლის სახლით სახლად სახლო');
  assert.equal(forms('კაცი'), 'კაცი კაცმა კაცს კაცის კაცით კაცად კაცო');
  assert.equal(forms('ტელეფონი'), 'ტელეფონი ტელეფონმა ტელეფონს ტელეფონის ტელეფონით ტელეფონად ტელეფონო');
  assert.equal(decline('თბილისი', 'dative'), 'თბილისს');
  assert.equal(decline('სახლები', 'genitive'), 'სახლების');
  // These look like nouns that lose a vowel, but keep it.
  assert.equal(decline('მაუზერი', 'genitive'), 'მაუზერის');
  assert.equal(decline('ტალავერი', 'genitive'), 'ტალავერის');
  assert.equal(decline('კომბალი', 'genitive'), 'კომბალის');
});

test('decline refuses nouns that are not regular instead of guessing', () => {
  const refused = [
    ['loses a vowel', ['წყალი', 'მეგობარი', 'ფოთოლი', 'კალამი', 'მასწავლებელი', 'მშობელი', 'ცხენოსანი']],
    ['changes ო to ვ', ['მინდორი', 'ნიგოზი', 'მაწონი']],
    ['two meanings', ['თვალი', 'წელი']],
    ['keeps its ი', ['ჩაი', 'ჰობოი', 'გიორგი', 'ტაქსი']],
    ['irregular genitive', ['ღმერთი']],
    ['not one Georgian word', ['დედა', 'წყარო', 'ი', '', 'sakhli', 'ახალი სახლი', 'სახლი ']],
  ];
  for (const [reason, nouns] of refused) {
    for (const noun of nouns) {
      assert.throws(
        () => decline(noun, 'genitive'),
        (error) => error instanceof RangeError && error.message.includes(reason),
        noun
      );
    }
  }
});

test('decline checks its arguments', () => {
  assert.throws(() => decline('სახლი', 'plural'), { name: 'RangeError', message: /^decline: case must be one of nominative, / });
  assert.throws(() => decline('სახლი', 'constructor'), RangeError);
  assert.throws(() => decline(null, 'dative'), { name: 'TypeError', message: 'decline: noun must be a string' });
  assert.throws(() => decline('სახლი'), { name: 'TypeError', message: 'decline: case must be a string' });
});

test('matches allows one typing mistake only when fuzzy is enabled', () => {
  // Off by default.
  assert.equal(matches('ვარდები', 'vradebi'), false);
  assert.equal(matches('ვარდები', 'vradebi', { fuzzy: false }), false);

  // Adjacent transposition, substitution, deletion, and insertion.
  assert.equal(matches('ვარდები', 'vradebi', { fuzzy: true }), true);
  assert.equal(matches('ვარდების თაიგული', 'vradebi', { fuzzy: true }), true);
  assert.equal(matches('ვარდები', 'vardabi', { fuzzy: true }), true);
  assert.equal(matches('ბათუმი', 'batuma', { fuzzy: true }), true);
  assert.equal(matches('ვარდები', 'vardbi', { fuzzy: true }), true);
  assert.equal(matches('თბილისი', 'თბილსი', { fuzzy: true }), true);
  assert.equal(matches('ვარდების თაიგული', 'vardbi', { fuzzy: true }), true);
  assert.equal(matches('ვარდები', 'vardeebi', { fuzzy: true }), true);
  assert.equal(matches('ვარდები', 'vardebii', { fuzzy: true }), true);
  assert.equal(matches('ვარდების თაიგული', 'vardeebi', { fuzzy: true }), true);
  assert.equal(matches('რა ღირს მიტანა?', 'ra gris mitana', { fuzzy: true }), true);

  // filterBy forwards the fuzzy option.
  const shops = [{ name: 'ვარდების თაიგული' }, { name: 'ტიტები' }];
  assert.deepEqual(filterBy(shops, 'vradebi', (shop) => shop.name), []);
  assert.deepEqual(filterBy(shops, 'vradebi', (shop) => shop.name, { fuzzy: true }), [shops[0]]);
});

test('matches with fuzzy rejects two mistakes, unrelated words, and short noisy queries', () => {
  // Two or more mistakes.
  assert.equal(matches('ვარდები', 'vrdbi', { fuzzy: true }), false);
  assert.equal(matches('ვარდები', 'vradabi', { fuzzy: true }), false);
  assert.equal(matches('თბილისი', 'tbisli', { fuzzy: true }), false);

  // Unrelated words and mid-word / prefix-substitution traps.
  assert.equal(matches('ტიტები', 'vardi', { fuzzy: true }), false);
  assert.equal(matches('ბათუმი', 'ქუთაისი', { fuzzy: true }), false);
  assert.equal(matches('ვარდები', 'ვარდნა', { fuzzy: true }), false);
  assert.equal(matches('სახლი', 'ხალი', { fuzzy: true }), false);
  assert.equal(matches('სახლი', 'სახე', { fuzzy: true }), false);

  // Short queries (< 4 normalized chars) stay exact-only.
  assert.equal(matches('სახლი', 'საგ', { fuzzy: true }), false);
  assert.equal(matches('ვარდები', 'ვრდ', { fuzzy: true }), false);
  assert.equal(matches('მზე', 'მზა', { fuzzy: true }), false);
  assert.equal(matches('სახლი', 'ზ', { fuzzy: true }), false);
  assert.equal(matches('მზე', 'mze', { fuzzy: true }), true);

  // Empty and punctuation-only queries never match.
  assert.equal(matches('ვარდები', '', { fuzzy: true }), false);
  assert.equal(matches('ვარდები', '?!', { fuzzy: true }), false);
});

test('matches validates options', () => {
  for (const badOptions of [null, 'yes', []]) {
    assert.throws(
      () => matches('ვარდები', 'vradebi', badOptions),
      { name: 'TypeError', message: 'matches: options must be an object' }
    );
  }
  for (const badFuzzy of ['yes', 1, null]) {
    assert.throws(
      () => matches('ვარდები', 'vradebi', { fuzzy: badFuzzy }),
      { name: 'TypeError', message: 'matches: fuzzy must be a boolean' }
    );
  }
});

test('toMtavruli and fromMtavruli convert Georgian capitals and preserve mixed text', () => {
  assert.equal(toMtavruli('საქართველო'), 'ᲡᲐᲥᲐᲠᲗᲕᲔᲚᲝ');
  assert.equal(fromMtavruli('ᲡᲐᲥᲐᲠᲗᲕᲔᲚᲝ'), 'საქართველო');

  // Mixed Georgian, English (both cases), numbers, emoji, punctuation, and line breaks.
  assert.equal(toMtavruli('გამარჯობა, Hello World! 123 😀\nთბილისი'), 'ᲒᲐᲛᲐᲠᲯᲝᲑᲐ, Hello World! 123 😀\nᲗᲑᲘᲚᲘᲡᲘ');
  assert.equal(fromMtavruli('ᲒᲐᲛᲐᲠᲯᲝᲑᲐ, Hello World! 123 😀\nᲗᲑᲘᲚᲘᲡᲘ'), 'გამარჯობა, Hello World! 123 😀\nთბილისი');
  assert.equal(toMtavruli('Hello 123!'), 'Hello 123!');
  assert.equal(fromMtavruli('Hello 123!'), 'Hello 123!');
  assert.equal(toMtavruli(''), '');
  assert.equal(fromMtavruli(''), '');

  // Already-converted characters stay unchanged.
  assert.equal(toMtavruli('ᲗᲑᲘᲚᲘᲡᲘ'), 'ᲗᲑᲘᲚᲘᲡᲘ');
  assert.equal(fromMtavruli('თბილისი'), 'თბილისი');

  // Every valid Unicode 11 Mkhedruli <-> Mtavruli pair survives a round trip,
  // while U+10FB (჻) and U+10FC (ჼ) and unassigned U+1CBB/U+1CBC stay unchanged.
  const mkhedruli = 'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰჱჲჳჴჵჶჷჸჹჺჽჾჿ';
  const mtavruli = 'ᲐᲑᲒᲓᲔᲕᲖᲗᲘᲙᲚᲛᲜᲝᲞᲟᲠᲡᲢᲣᲤᲥᲦᲧᲨᲩᲪᲫᲬᲭᲮᲯᲰᲱᲲᲳᲴᲵᲶᲷᲸᲹᲺᲽᲾᲿ';
  assert.equal(toMtavruli(mkhedruli), mtavruli);
  assert.equal(fromMtavruli(mtavruli), mkhedruli);
  assert.equal(toMtavruli('\u10fb\u10fc'), '\u10fb\u10fc');
  assert.equal(fromMtavruli('\u1cbb\u1cbc'), '\u1cbb\u1cbc');
});

test('looksLikeGeorgian detects Georgian typed in Latin letters', () => {
  assert.equal(looksLikeGeorgian('ra girs vardebi'), true);
  assert.equal(looksLikeGeorgian('Gamarjoba, rogor xar?'), true);
  assert.equal(looksLikeGeorgian('es ra aris'), true);
  assert.equal(looksLikeGeorgian('wyali minda'), true);
});

test('looksLikeGeorgian rejects English, Georgian script and text without words', () => {
  assert.equal(looksLikeGeorgian('how much are roses'), false);
  assert.equal(looksLikeGeorgian('is this an example for me'), false);
  assert.equal(looksLikeGeorgian('I am sad and so are you'), false);
  assert.equal(looksLikeGeorgian('რა ღირს ვარდები'), false);
  assert.equal(looksLikeGeorgian(''), false);
  assert.equal(looksLikeGeorgian('123 ?!'), false);
  assert.throws(() => looksLikeGeorgian(null), TypeError);
});

// Small seeded random generator (mulberry32): the same seed always gives the same numbers from 0 to 1.
const seededRandom = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};

test('random strings never throw, and normalizing twice changes nothing', () => {
  const pieces = [
    ...'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ',
    ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
    ...'0123456789',
    ...'🚀😀🌹❤',
    ...' \'-',
  ];
  // The same strings on every run. Try others with an environment variable: SEED=2 npm test
  const seed = Number(process.env.SEED ?? 1);
  assert.ok(Number.isInteger(seed), 'SEED must be a whole number');
  const next = seededRandom(seed);
  const random = (limit) => Math.floor(next() * limit);
  const randomText = () => Array.from({ length: random(30) }, () => pieces[random(pieces.length)]).join('');
  const functions = { hasGeorgian, looksLikeGeorgian, toLatin, toGeorgian, normalize, slugify, syllables };

  for (let i = 0; i < 3000; i += 1) {
    const text = randomText();
    const query = randomText();
    const input = `seed ${seed}, text ${JSON.stringify(text)}, query ${JSON.stringify(query)}`;

    for (const [name, fn] of Object.entries(functions)) {
      assert.doesNotThrow(() => fn(text), `${name} threw on ${input}`);
    }
    assert.doesNotThrow(() => matches(text, query), `matches threw on ${input}`);
    assert.doesNotThrow(() => matches(text, query, { fuzzy: true }), `fuzzy matches threw on ${input}`);
    assert.doesNotThrow(() => filterBy([text], query, (item) => item), `filterBy threw on ${input}`);
    assert.doesNotThrow(() => findMatch(text, query), `findMatch threw on ${input}`);

    const once = normalize(text);
    assert.equal(normalize(once), once, `normalize twice differs for ${input}`);
  }
});

test('fixLayout converts Latin QWERTY keys to Georgian', () => {
  assert.equal(fixLayout('qwertyuiop'), 'ქწერტყუიოპ');
  assert.equal(fixLayout('asdfghjkl'), 'ასდფგჰჯკლ');
  assert.equal(fixLayout('zxcvbnm'), 'ზხცვბნმ');
});

test('fixLayout handles uppercase shifted keys', () => {
  assert.equal(fixLayout('WRTSJZC'), 'ჭღთშჟძჩ');
  assert.equal(fixLayout('Tt'), 'თტ');
});

test('fixLayout preserves spaces, numbers and punctuation', () => {
  assert.equal(fixLayout('Hello World! 123'), 'ჰელლო ჭორლდ! 123');
});

test('fixLayout handles Georgian text unchanged', () => {
  assert.equal(fixLayout('გამარჯობა'), 'გამარჯობა');
});

test('fixLayout validates input', () => {
  assert.throws(() => fixLayout(null), TypeError);
});

test('fixLayout converts common Georgian words', () => {
  assert.equal(fixLayout('wyali'), 'წყალი');
  assert.equal(fixLayout('vardi'), 'ვარდი');
  assert.equal(fixLayout('saxli'), 'სახლი');
  assert.equal(fixLayout('tbilisi'), 'ტბილისი');
  assert.equal(fixLayout('gamarjoba'), 'გამარჯობა');
});
