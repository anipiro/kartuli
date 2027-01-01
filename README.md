# kartuli

Small JavaScript tools for Georgian text. No dependencies.

ქართული ტექსტის პატარა JavaScript ხელსაწყოები. [როგორ ჩავერთო](CONTRIBUTING.md)

**Looking for a first open-source task?** You do not need to know Georgian. Choose one and comment `/take`; it is yours at once.
[JavaScript](https://github.com/anipiro/kartuli/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+label%3A%22no+Georgian+needed%22+-label%3Apython) · [Python](https://github.com/anipiro/kartuli/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+label%3Apython) · [Tests](https://github.com/anipiro/kartuli/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+label%3Atests) · [All free tasks](https://github.com/anipiro/kartuli/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee) · [How to start](CONTRIBUTING.md) · [Open in the browser](https://codespaces.new/anipiro/kartuli)

**Made with:** JavaScript (Node 20 or newer) and Python (3.10 or newer).

**Why it matters:** people often type Georgian in Latin letters, each in their own way. `kartuli` understands `wyali`, `tsqali` and `წყალი` as the same word, so search boxes and chatbots can too.

## Use

Not on npm yet. Install from GitHub:

```sh
npm install github:anipiro/kartuli
```

```js
import { filterBy, matches, numberToWords, slugify, toGeorgian, toLatin } from 'kartuli';

matches('ვარდების თაიგული', 'vardebi'); // true
toLatin('წყალი');                        // "ts'q'ali"
toGeorgian("ts'q'ali");                  // "წყალი"
numberToWords(1995);                     // "ათას ცხრაას ოთხმოცდათხუთმეტი"
slugify('ვარდების თაიგული');             // "vardebis-taiguli"

const shops = [{ name: 'ვარდები' }, { name: 'ტიტები' }];
filterBy(shops, 'vardebi', (shop) => shop.name); // [{ name: 'ვარდები' }]
```

| Function | What it does |
| --- | --- |
| `hasGeorgian(text)` | Is there any Georgian letter? |
| `looksLikeGeorgian(text)` | Is Latin text probably Georgian? A guess from common words |
| `toLatin(text)` | Georgian to Latin, national system of 2002 |
| `toGeorgian(text)` | Latin with apostrophes back to Georgian |
| `normalize(text)` | One comparable form for either alphabet |
| `matches(text, query)` | Does the text contain the query, in either alphabet? |
| `filterBy(list, query, getText)` | Keep items whose selected text matches in either alphabet. An empty query returns `[]`. |
| `findMatch(text, query)` | Where the first match starts and ends in the text, or `null` |
| `numberToWords(n)` | A whole number in Georgian words |
| `slugify(text)` | Text for a web address |
| `decline(noun, case)` | One case of a regular noun ending in ი: `decline('სახლი', 'ergative')` is `სახლმა` |

A [Python version](python/README.md) has just started, and most of its functions are open tasks.

## Known limits

- `looksLikeGeorgian` checks a short list of common words, so it can miss Georgian sentences that use none of them, and very short text can fool it.
- `normalize` merges similar letters such as თ and ტ, so a few different words look the same. Use it to search, not to show text.
- `decline` knows regular nouns ending in ი, singular or plural (`სახლები`). It throws a `RangeError` for the exceptions listed in [decline.js](src/decline.js), such as წყალი (წყლის) and მინდორი (მინდვრის). The list is not complete, and a noun missing from it gets the regular form.
- `toGeorgian` reads `ts` as ც, so თ followed by ს does not survive a round trip. The two Latin spellings that have this problem are marked with a middle dot (·, U+00B7): `toLatin` writes თს as `t·s`, დზ as `d·z`, ცჰ as `ts·h` and ძჰ as `dz·h`, and `toGeorgian` reads the dot back. Without a dot, `tsh` and `dzh` are read as the everyday pairs თშ and დჟ, so `saatshi` comes back as საათში; the rare pair in borrowed names such as ალცჰაიმერი (Alzheimer) needs the dot: `alts·haimeri`.

## Run it on your computer

```sh
git clone https://github.com/anipiro/kartuli
cd kartuli
npm test                  # JavaScript; there is nothing to install
node examples/cities.js   # a small search example
```

The library itself is plain ES modules with no dependencies, so it also works on Bun and Deno: `bun checks/runtimes.js` or `deno run --allow-read checks/runtimes.js` checks a few functions on either runtime. The tests and the type checks still run on Node, and CI checks Bun and Deno on pushes to `main` and on pull requests.

## Contribute

New to open source? Pick an issue marked [good first issue](https://github.com/anipiro/kartuli/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+label%3A%22good+first+issue%22). The [guide](CONTRIBUTING.md) is in Georgian and English.

Do not know Georgian? Many tasks are plain JavaScript: see [no Georgian needed](https://github.com/anipiro/kartuli/issues?q=is%3Aissue+is%3Aopen+label%3A%22no+Georgian+needed%22) and the [letter table](docs/alphabet.md).

## Thank you

- [@cigdemsehitoglu](https://github.com/cigdemsehitoglu): city search example ([#39](https://github.com/anipiro/kartuli/pull/39)) and `findMatch` ([#41](https://github.com/anipiro/kartuli/pull/41))
- [@ayush57-cmd](https://github.com/ayush57-cmd): `number_to_words` in Python ([#40](https://github.com/anipiro/kartuli/pull/40))

Built with AI help. MIT licence.
