import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const execFileAsync = promisify(execFile);
const CLI_PATH = resolve(dirname(fileURLToPath(import.meta.url)), '../src/cli.js');

async function runCliProcess(...args) {
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [CLI_PATH, ...args]);
    return { code: 0, stdout, stderr };
  } catch (error) {
    return { code: error.code ?? 1, stdout: error.stdout ?? '', stderr: error.stderr ?? '' };
  }
}

test('kartuli CLI prints help with --help or no arguments', async () => {
  const helpFlag = await runCliProcess('--help');
  assert.equal(helpFlag.code, 0);
  assert.match(helpFlag.stdout, /Usage:/);
  assert.match(helpFlag.stdout, /latin <text>/);

  const noArgs = await runCliProcess();
  assert.equal(noArgs.code, 0);
  assert.match(noArgs.stdout, /Usage:/);
});

test('kartuli CLI runs transliteration, search, number, slug, syllable, and decline subcommands', async () => {
  const latinRes = await runCliProcess('latin', 'წყალი');
  assert.equal(latinRes.code, 0);
  assert.equal(latinRes.stdout.trim(), "ts'q'ali");

  const geoRes = await runCliProcess('georgian', "ts'q'ali");
  assert.equal(geoRes.code, 0);
  assert.equal(geoRes.stdout.trim(), 'წყალი');

  const hasRes = await runCliProcess('has-georgian', 'წყალი');
  assert.equal(hasRes.code, 0);
  assert.equal(hasRes.stdout.trim(), 'true');

  const looksRes = await runCliProcess('looks-like-georgian', 'wyali minda');
  assert.equal(looksRes.code, 0);
  assert.equal(looksRes.stdout.trim(), 'true');

  const normRes = await runCliProcess('normalize', 'წყალი!');
  assert.equal(normRes.code, 0);
  assert.equal(normRes.stdout.trim(), 'ცქალი');

  const matchRes = await runCliProcess('matches', 'ვარდების თაიგული', 'vradebi', '--fuzzy');
  assert.equal(matchRes.code, 0);
  assert.equal(matchRes.stdout.trim(), 'true');

  const filterRes = await runCliProcess('filter-by', 'vardebi', 'ვარდები', 'ტიტები');
  assert.equal(filterRes.code, 0);
  assert.equal(filterRes.stdout.trim(), 'ვარდები');

  const findRes = await runCliProcess('find-match', 'ვარდები', 'vardebi');
  assert.equal(findRes.code, 0);
  assert.deepEqual(JSON.parse(findRes.stdout.trim()), { start: 0, end: 7 });

  const numRes = await runCliProcess('number', '1995');
  assert.equal(numRes.code, 0);
  assert.equal(numRes.stdout.trim(), 'ათას ცხრაას ოთხმოცდათხუთმეტი');

  const moneyRes = await runCliProcess('money', '12.50');
  assert.equal(moneyRes.code, 0);
  assert.equal(moneyRes.stdout.trim(), 'თორმეტი ლარი და ორმოცდაათი თეთრი');

  const slugRes = await runCliProcess('slugify', 'ვარდების თაიგული', '--max-length', '8');
  assert.equal(slugRes.code, 0);
  assert.equal(slugRes.stdout.trim(), 'vardebis');

  const sylRes = await runCliProcess('syllables', 'ვარდები');
  assert.equal(sylRes.code, 0);
  assert.equal(sylRes.stdout.trim(), '3');

  const decRes = await runCliProcess('decline', 'სახლი', 'ergative');
  assert.equal(decRes.code, 0);
  assert.equal(decRes.stdout.trim(), 'სახლმა');
});

test('kartuli CLI rejects unknown commands and invalid inputs with exit code 1', async () => {
  const unknown = await runCliProcess('nope', 'abc');
  assert.equal(unknown.code, 1);
  assert.match(unknown.stderr, /Unknown command/);

  const badNum = await runCliProcess('number', 'abc');
  assert.equal(badNum.code, 1);
  assert.match(badNum.stderr, /Invalid number/);

  const missingArg = await runCliProcess('decline', 'სახლი');
  assert.equal(missingArg.code, 1);
  assert.match(missingArg.stderr, /Missing arguments/);
});
