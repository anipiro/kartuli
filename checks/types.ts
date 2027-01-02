import { decline, filterBy, findMatch, fromMtavruli, hasGeorgian, looksLikeGeorgian, matches, moneyToWords, normalize, numberToWords, slugify, toGeorgian, toLatin, toMtavruli } from 'kartuli';

const name = 'საქართველო';
const latin: string = toLatin(name);
const georgian: string = toGeorgian(latin);
const normalized: string = normalize(georgian);
const hasLetters: boolean = hasGeorgian(normalized);
const looksGeorgian: boolean = looksLikeGeorgian(latin);
const mtavruli: string = toMtavruli(name);
const mkhedruli: string = fromMtavruli(mtavruli);
const slug: string = slugify(name);
const shortSlug: string = slugify(name, { maxLength: 40 });
const words: string = numberToWords(42);
const price: string = moneyToWords(25.5);
const ergative: string = decline('სახლი', 'ergative');
const found: boolean = matches(name, latin);
const fuzzyFound: boolean = matches('ვარდები', 'vradebi', { fuzzy: true });
const match: { start: number; end: number } | null = findMatch(name, latin);

const countries: readonly { name: string; id: number }[] = [{ name, id: 1 }];
const filtered = filterBy(countries, latin, country => country.name);
const fuzzyFiltered = filterBy(countries, latin, country => country.name, { fuzzy: true });
const ids: number[] = filtered.map(country => country.id);
