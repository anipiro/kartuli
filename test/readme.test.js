import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const readmePath = path.join(root, '..', 'README.md');
const entry = new URL(import.meta.resolve('kartuli')).href;
const jsBlock = /```[ \t]*(?:js|javascript)[^\n]*\r?\n([\s\S]*?)^[ \t]*```/gm;

const splitResult = (line) => {
  let quote = null;
  let escaped = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];

    if (quote) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === quote) quote = null;
      continue;
    }

    if (character === '"' || character === "'" || character === '`') quote = character;
    else if (character === '/' && line[index + 1] === '/') {
      return { code: line.slice(0, index), expected: line.slice(index + 2).trim() };
    }
  }

  return { code: line, expected: undefined };
};

const buildExampleModule = (source, entry, firstLine) => {
  const output = ["import assert from 'node:assert/strict';"];
  let checked = 0;

  source.split('\n').forEach((line, index) => {
    const { code, expected } = splitResult(line);

    if (expected !== undefined) {
      if (code.trim() === '') return;

      checked += 1;
      const context = `README line ${firstLine + index}: ${line.trim()}`;
      const expression = code.trim().replace(/;\s*$/, '');

      output.push(
        'try {',
        `  assert.deepEqual(${expression}, ${expected}, ${JSON.stringify(context)});`,
        '} catch (error) {',
        `  error.message = ${JSON.stringify(`${context}\n`)} + error.message;`,
        '  throw error;',
        '}'
      );
      return;
    }

    output.push(line.replace(/from\s+['"]kartuli['"]/, `from ${JSON.stringify(entry)}`));
  });

  return { moduleSource: output.join('\n'), checked };
};

test('README js examples match their documented results', async (t) => {
  const readme = await readFile(readmePath, 'utf8');
  const blocks = [...readme.matchAll(jsBlock)].map((match) => {
    const beforeLines = readme.slice(0, match.index).split('\n');
    const fenceLine = beforeLines.at(-1) === '' ? beforeLines.length : beforeLines.length + 1;

    return { source: match[1], firstLine: fenceLine + 1 };
  });

  assert.ok(blocks.length > 0, 'README.md has no js code block');

  const directory = await mkdtemp(path.join(tmpdir(), 'kartuli-readme-'));
  t.after(() => rm(directory, { recursive: true, force: true }));

  for (const [index, block] of blocks.entries()) {
    await t.test(`js block ${index + 1}`, async () => {
      const { moduleSource, checked } = buildExampleModule(block.source, entry, block.firstLine);

      assert.ok(checked > 0, `js block ${index + 1} has no // result lines`);

      const file = path.join(directory, `block-${index + 1}.mjs`);
      await writeFile(file, moduleSource, 'utf8');
      await import(pathToFileURL(file).href);
    });
  }
});