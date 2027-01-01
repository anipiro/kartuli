import test from 'node:test';
import assert from 'node:assert/strict';
import { decline, filterBy, findMatch, hasGeorgian, looksLikeGeorgian, matches, normalize, numberToWords, slugify, syllables, toGeorgian, toLatin } from '../src/index.js';

test('transliterates with the national system', () => {
  assert.equal(toLatin('წყალი'), "ts'q'ali");
  assert.equal(toLatin('საქართველო'), 'sakartvelo');
  assert.equal(toGeorgian("ch'ich'iko"), 'ჭიჭიქო');
});

test('a middle dot keeps ცჰ and ძჰ apart across a round trip', () => {
  assert.equal(toLatin('ალცჰაიმერი'), 'alts·haimeri');
  assert.equal(toGeorgian('alts·haimeri'), 'ალცჰაიმერი');
  assert.equal(toGeorgian(toLatin('ალცჰაიმერი')), 'ალცჰაიმერი');
  assert.equal(toGeorgian(toLatin('ბრეძჰა')), 'ბრეძჰა');
  assert.equal(toGeorgian(toLatin('ბრედჟა')), 'ბრედჟა');
  assert.equal(toGeorgian(toLatin('ბრეთსი')), 'ბრეთსი');
  assert.equal(toGeorgian(toLatin('ბრედზა')), 'ბრედზა');
  assert.equal(toLatin('ბრეთსი'), 'bret·si');
  // Punctuation and case around the dot do not matter.
  assert.equal(toGeorgian('Alts·Haimeri'), 'ალცჰაიმერი');
});

test('without a dot, tsh reads as the everyday Georgian pair თშ', () => {
  assert.equal(toLatin('საათში'), 'saatshi');
  assert.equal(toGeorgian('saatshi'), 'საათში');
  assert.equal(toGeorgian('saprangetshi'), 'საფრანგეთში');
  assert.equal(toGeorgian('khutshabati'), 'ხუთშაბათი');
});

test('search and slugs ignore the middle dot that toLatin writes', () => {
  // The dot is a marker, not a sound: text produced by toLatin must match.
  assert.ok(matches('ბრეთსი', toLatin('ბრეთსი')));
  assert.ok(matches('ალცჰაიმერი', toLatin('ალცჰაიმერი')));
  assert.ok(matches('bret·si', 'ბრეთსი'));
  assert.deepEqual(findMatch('bret·si and more', 'ბრეთსი'), { start: 0, end: 8 });
  assert.deepEqual(findMatch('ბრეთსი და სხვა', 'bret·si'), { start: 0, end: 6 });
  assert.equal(slugify('ბრეთსი'), 'bretsi');
  assert.equal(slugify('alts·haimeri'), 'altshaimeri');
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
