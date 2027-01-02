export function hasGeorgian(text: string): boolean;
export function toLatin(text: string): string;
export function toGeorgian(text: string): string;
export function normalize(text: string): string;
export function matches(text: string, query: string, options?: { fuzzy?: boolean }): boolean;
export function filterBy<T>(list: readonly T[], query: string, getText: (item: T) => string, options?: { fuzzy?: boolean }): T[];
export function findMatch(text: string, query: string): { start: number; end: number } | null;
export function numberToWords(n: number): string;
export function moneyToWords(amount: number): string;
export function slugify(text: string, options?: { maxLength?: number }): string;
export function syllables(word: string): number;
export type GrammaticalCase =
  | 'nominative' | 'ergative' | 'dative' | 'genitive' | 'instrumental' | 'adverbial' | 'vocative';
export function decline(noun: string, grammaticalCase: GrammaticalCase): string;
export function looksLikeGeorgian(text: string): boolean;
<<<<<<< HEAD
export function fixLayout(text: string): string;
=======
export function toMtavruli(text: string): string;
export function fromMtavruli(text: string): string;
>>>>>>> upstream/main
