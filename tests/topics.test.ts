import test from "node:test";
import assert from "node:assert/strict";

import { buildFilter } from "../src/filter.ts";
import { parseTopicList } from "../src/topics.ts";

test("an empty topic list means match anything", () => {
  const filter = buildFilter({ from: 1, to: 2 }, { topics: parseTopicList([]) });
  assert.deepEqual(filter.topics, []);
});

test("wildcards survive into the filter payload", () => {
  const filter = buildFilter({ from: 1, to: 1 }, { topics: parseTopicList(["*", "0xdd"]) });
  assert.equal(filter.topics[0], null);
  assert.equal(filter.topics[1]?.length, 66);
});

test("a padded topic keeps the prefix it was given", () => {
  const filter = buildFilter({ from: 5, to: 5 }, { topics: parseTopicList(["0xDD"]) });
  assert.match(String(filter.topics[0]), /^0xdd0+$/);
});
