/**
 * React search example for kartuli.
 *
 * This example demonstrates searching Georgian text using the `matches` function,
 * supporting both Georgian script and casual Latin transliteration.
 *
 * Usage: Import the GeorgianSearch component into a React application with a
 * JSX-capable bundler (esbuild, Vite, Next.js, etc.). No dependencies are
 * added to the root package.json.
 *
 * The matches() function is imported from '../src/index.js' and supports searching
 * Georgian text using either Georgian script or casual Latin transliteration.
 */

import { matches } from '../src/index.js';
import React from 'react';

// Sample Georgian text items (names of Georgian cities/villages).
// These are real Georgian locations that support searching in both scripts.
const georgianItems = [
  'თბილისი',   // Tbilisi
  'ქუთაისი',   // Kutaisi
  'ბათუმი',   // Batumi
  'რუსთავი',   // Rustavi
  'გორი',     // Gori
  'ზუგდიდი', // Zugdidi
];

// A single React component that renders a searchable list of Georgian text items.
export function GeorgianSearch() {
  const [query, setQuery] = React.useState('');

  // Show all items when query is empty/whitespace; otherwise filter using matches().
  const filteredItems = query.trim() === ''
    ? georgianItems
    : georgianItems.filter((item) => matches(item, query));

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: '600px', padding: '20px' }}>
      <h2>Kartuli Search Example</h2>
      <label htmlFor="georgian-search" style={{ display: 'block', marginBottom: '8px' }}>
        Search:
      </label>
      <input
        id="georgian-search"
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        autoComplete="off"
        style={{ padding: '8px', width: '100%', boxSizing: 'border-box' }}
        aria-label="Search Georgian text"
      />
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {filteredItems.map((item, index) => (
          <li
            key={index}
            style={{ margin: '4px 0', padding: '4px', borderRadius: '4px' }}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}