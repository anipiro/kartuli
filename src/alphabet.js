// National system of romanization (Georgia, 2002).
import { assertText } from './validate.js';
export const NATIONAL = {
  ა: 'a', ბ: 'b', გ: 'g', დ: 'd', ე: 'e', ვ: 'v', ზ: 'z', თ: 't', ი: 'i', კ: "k'", ლ: 'l',
  მ: 'm', ნ: 'n', ო: 'o', პ: "p'", ჟ: 'zh', რ: 'r', ს: 's', ტ: "t'", უ: 'u', ფ: 'p', ქ: 'k',
  ღ: 'gh', ყ: "q'", შ: 'sh', ჩ: 'ch', ც: 'ts', ძ: 'dz', წ: "ts'", ჭ: "ch'", ხ: 'kh', ჯ: 'j', ჰ: 'h',
};

const GEORGIAN = /[ა-ჰᲐ-Ჰ]/;

/** True if the text has at least one modern Georgian letter. */
export const hasGeorgian = (text) => {
  assertText('hasGeorgian', 'text', text);
  return GEORGIAN.test(text);
};
