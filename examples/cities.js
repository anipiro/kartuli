import { matches } from '../src/index.js';

const cities = ['თბილისი', 'ქუთაისი', 'ბათუმი'];
const exampleQueries = ['tbilisi', 'qutaisi', 'batumi'];

// Pass your own search terms as command-line arguments, or run the examples.
const queries = process.argv.slice(2);
const searches = queries.length > 0 ? queries : exampleQueries;

for (const query of searches) {
  const results = cities.filter((city) => matches(city, query));
  console.log(`${query}: ${results.length > 0 ? results.join(', ') : 'No city found'}`);
}
