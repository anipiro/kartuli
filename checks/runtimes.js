// Checks a few functions on any modern runtime: node checks/runtimes.js,
// bun checks/runtimes.js, deno run checks/runtimes.js.
import assert from "node:assert/strict";
import {
  hasGeorgian,
  matches,
  numberToWords,
  toGeorgian,
  toLatin,
} from "../src/index.js";

assert.equal(toLatin("წყალი"), "ts'q'ali");
assert.equal(toGeorgian("ts'q'ali"), "წყალი");
assert.equal(hasGeorgian("hello გამარჯობა"), true);
assert.equal(numberToWords(1995), "ათას ცხრაას ოთხმოცდათხუთმეტი");
assert.ok(matches("ვარდების თაიგული", "vardebi"));

console.log("kartuli works on this runtime");
