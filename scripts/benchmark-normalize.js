
import { normalize } from '../src/index.js';

const TARGET_SIZE = 1024 * 1024;
const ITERATIONS = 100;
const WARMUP_ITERATIONS = 10;
const ROUNDS = 7;

const sample = "წყალი ts'q'ali wyali ვარდები vardebi 123 Hello! ";

const sampleBytes = Buffer.byteLength(sample, 'utf8');
const repetitions = Math.floor(TARGET_SIZE / sampleBytes);
const remainingBytes = TARGET_SIZE - repetitions * sampleBytes;

const input = sample.repeat(repetitions) + 'a'.repeat(remainingBytes);

for (let i = 0; i < WARMUP_ITERATIONS; i += 1) {
  normalize(input);
}

const timings = [];

for (let round = 0; round < ROUNDS; round += 1) {
  const start = performance.now();

  for (let i = 0; i < ITERATIONS; i += 1) {
    normalize(input);
  }

  timings.push((performance.now() - start) / ITERATIONS);
}

timings.sort((a, b) => a - b);

const median = timings[Math.floor(ROUNDS / 2)];
const throughput = TARGET_SIZE / (median / 1000) / (1024 * 1024);

console.log('normalize() benchmark');
console.log('----------------------');
console.log(`Input size: ${Buffer.byteLength(input, 'utf8')} bytes`);
console.log(`Iterations per round: ${ITERATIONS}`);
console.log(`Rounds: ${ROUNDS}`);
console.log(`Median time: ${median.toFixed(2)} ms`);
console.log(`Throughput: ${throughput.toFixed(2)} MiB/s`);
console.log('All round timings (ms):', timings.map(t => t.toFixed(2)).join(', '));
