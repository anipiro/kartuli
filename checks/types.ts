import { filterBy, findMatch, hasGeorgian, matches, normalize, numberToWords, slugify, toGeorgian, toLatin } from 'kartuli';

const name = 'საქართველო';
const latin: string = toLatin(name);
const georgian: string = toGeorgian(latin);
const normalized: string = normalize(georgian);
const hasLetters: boolean = hasGeorgian(normalized);
const slug: string = slugify(name);
const shortSlug: string = slugify(name, { maxLength: 40 });
const words: string = numberToWords(42);
const found: boolean = matches(name, latin);
const match: { start: number; end: number } | null = findMatch(name, latin);

const countries: readonly { name: string; id: number }[] = [{ name, id: 1 }];
const filtered = filterBy(countries, latin, country => country.name);
const ids: number[] = filtered.map(country => country.id);
