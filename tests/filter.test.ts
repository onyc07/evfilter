import test from "node:test";
import assert from "node:assert/strict";

import { buildBatches, chunkRange, parseRange, toQuantity } from "../src/filter.ts";
import { matchesTopics, padTopic, parseTopicList } from "../src/topics.ts";
import { parseArgs, run } from "../src/cli.ts";

test("parseRange reads a window", () => {
  assert.deepEqual(parseRange("18000000-18001000"), { from: 18000000, to: 18001000 });
});

test("parseRange accepts a single block", () => {
  assert.deepEqual(parseRange(" 42 "), { from: 42, to: 42 });
});

test("parseRange rejects backwards windows", () => {
  assert.throws(() => parseRange("20-10"), /ends before it starts/);
});

test("toQuantity drops leading zeros", () => {
  assert.equal(toQuantity(0), "0x0");
  assert.equal(toQuantity(255), "0xff");
});

test("chunkRange splits on the chunk size", () => {
  const windows = chunkRange({ from: 10, to: 14 }, 2);
  assert.deepEqual(windows, [
    { from: 10, to: 11 },
    { from: 12, to: 13 },
    { from: 14, to: 14 },
  ]);
});

test("chunkRange guards against a zero chunk", () => {
  assert.throws(() => chunkRange({ from: 1, to: 2 }, 0), /positive integer/);
});

test("padTopic fills a short prefix", () => {
  assert.equal(padTopic("0xdd"), "0xdd" + "0".repeat(62));
});

test("padTopic rejects non hex", () => {
  assert.throws(() => padTopic("0xzz"), /not hex/);
});

test("parseTopicList keeps wildcards as null", () => {
  assert.deepEqual(parseTopicList(["*", "0xdd"]), [null, "0xdd" + "0".repeat(62)]);
});

test("matchesTopics walks positions", () => {
  const filter = [null, padTopic("0xbeef")];
  assert.equal(matchesTopics(filter, ["0xabc", padTopic("0xbeef")]), true);
  assert.equal(matchesTopics(filter, ["0xabc", padTopic("0xcafe")]), false);
});

test("buildBatches keeps the address on every filter", () => {
  const address = "0x" + "ab".repeat(20);
  const filters = buildBatches({ from: 100, to: 103 }, { chunkSize: 2, address });
  assert.equal(filters.length, 2);
  assert.equal(filters[0].address, address);
  assert.equal(filters[1].toBlock, "0x67");
});

test("parseArgs collects repeated topics", () => {
  const args = parseArgs(["100-110", "--topic", "0xdd", "--topic", "0xbeef", "--chunk", "5"]);
  assert.deepEqual(args.topics, ["0xdd", "0xbeef"]);
  assert.equal(args.chunkSize, 5);
});

test("run prints one line per filter", () => {
  const lines: string[] = [];
  const code = run(["100-101", "--chunk", "1", "--lines"], (line) => lines.push(line));
  assert.equal(code, 0);
  assert.equal(lines.length, 2);
  assert.match(lines[0], /"fromBlock":"0x64"/);
});
