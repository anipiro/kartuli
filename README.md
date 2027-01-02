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

### CommonJS

`require('kartuli')` works with Node's native `require(esm)` support because the package entry point and its imports have no top-level `await`. It returns an object with the named exports:

```cjs
const { toLatin } = require('kartuli');

console.log(toLatin('წყალი')); // "ts'q'ali"
```

Support was added in Node 20.17.0 and 22.0.0, but not every Node 20 release supports it by default: Node 20.17–20.18 requires `--experimental-require-module`, while Node 20.19+ works without the flag. Node 20.0–20.16 and Node 21 do not support it. On Node 22, the flag is required through 22.11; Node 22.12+ and Node 23+ work without it. It is no longer experimental starting in Node 24.15.0 and Node 25.4.0, on their respective release lines; the experimental warning stops appearing by default in Node 20.19.0, 22.13.0, and 23.5.0. See [Node's `require(esm)` documentation](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require) for details.

If your Node version does not support `require(esm)` or requires its experimental flag, use dynamic `import()` from CommonJS instead:

```cjs
import('kartuli').then(({ toLatin }) => {
  console.log(toLatin('წყალი')); // "ts'q'ali"
});
```

| Function | What it does |
| --- | --- |
| `hasGeorgian(text)` | Is there any Georgian letter? |
| `looksLikeGeorgian(text)` | Is Latin text probably Georgian? A guess from common words |
| `toLatin(text)` | Georgian to Latin, national system of 2002 |
| `toGeorgian(text)` | Latin with apostrophes back to Georgian |
| `normalize(text)` | One comparable form for either alphabet |
| `matches(text, query, options?)` | Does the text contain the query, in either alphabet? Pass `{ fuzzy: true }` to allow one typing mistake (off by default, requires at least 4 normalized characters). |
| `filterBy(list, query, getText, options?)` | Keep items whose selected text matches in either alphabet. An empty query returns `[]`. |
| `findMatch(text, query)` | Where the first match starts and ends in the text, or `null` |
| `numberToWords(n)` | A whole number in Georgian words |
| `moneyToWords(amount)` | An amount in lari and tetri in Georgian words, rounded to the nearest tetri |
| `slugify(text)` | Text for a web address |
| `decline(noun, case)` | One case of a regular noun ending in ი: `decline('სახლი', 'ergative')` is `სახლმა` |

A [Python version](python/README.md) has just started, and most of its functions are open tasks.

## Known limits

- `looksLikeGeorgian` checks a short list of common words, so it can miss Georgian sentences that use none of them, and very short text can fool it.
- `normalize` merges similar letters such as თ and ტ, so a few different words look the same. Use it to search, not to show text.
- `decline` knows regular nouns ending in ი, singular or plural (`სახლები`). It throws a `RangeError` for the exceptions listed in [decline.js](src/decline.js), such as წყალი (წყლის) and მინდორი (მინდვრის). The list is not complete, and a noun missing from it gets the regular form.
- `toGeorgian` reads `ts` as ც, so თ followed by ს does not survive a round trip.

## Run it on your computer

```sh
git clone https://github.com/anipiro/kartuli
cd kartuli
npm test                  # JavaScript; there is nothing to install
node examples/cities.js   # a small search example
```

The library is plain ES modules with no dependencies, so it also works on Bun and Deno: `bun checks/runtimes.js` or `deno run --allow-read checks/runtimes.js` checks a few functions on either runtime. The tests and the type checks run on Node, and CI checks Bun and Deno on pushes to main and on pull requests.

## Contribute

New to open source? Pick an issue marked [good first issue](https://github.com/anipiro/kartuli/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+label%3A%22good+first+issue%22). The [guide](CONTRIBUTING.md) is in Georgian and English.

Do not know Georgian? Many tasks are plain JavaScript: see [no Georgian needed](https://github.com/anipiro/kartuli/issues?q=is%3Aissue+is%3Aopen+label%3A%22no+Georgian+needed%22) and the [letter table](docs/alphabet.md).

## Thank you

- [@cigdemsehitoglu](https://github.com/cigdemsehitoglu): city search example ([#39](https://github.com/anipiro/kartuli/pull/39)) and `findMatch` ([#41](https://github.com/anipiro/kartuli/pull/41))
- [@ayush57-cmd](https://github.com/ayush57-cmd): `number_to_words` in Python ([#40](https://github.com/anipiro/kartuli/pull/40))

Built with AI help. MIT licence.
