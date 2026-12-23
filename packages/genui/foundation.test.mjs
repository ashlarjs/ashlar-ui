import { test } from "node:test";
import assert from "node:assert/strict";
import { readView, exact, localRows, compareRows } from "./src/foundation.ts";
const header = { model: "local", view: "rows" },
  item = { index: 0, row: { text: "練習" } },
  done = { done: 1 };
function read(frames, update = () => {}) {
  const bytes = new TextEncoder().encode(frames.map((f) => JSON.stringify(f) + "\n").join(""));
  return readView(
    new ReadableStream({
      start(c) {
        for (const b of bytes) c.enqueue(Uint8Array.of(b));
        c.close();
      },
    }),
    ["rows"],
    (r) => {
      exact(r, ["text"]);
      return r;
    },
    update,
    1,
  );
}
test("UTF-8 fragmentation and ordered progress", async () => {
  const seen = [];
  const out = await read([header, item, done], (_, rows) => seen.push(rows.length));
  assert.deepEqual(seen, [0, 1]);
  assert.equal(out.rows[0].text, "練習");
});
test("malformed or unfinished streams never commit", async () => {
  for (const frames of [
    [header, item],
    [header, item, item, done],
    [header, { ...item, index: 2 }, done],
    [header, item, { done: 2 }],
    [header, item, done, item],
    [{ ...header, view: "script" }, item, done],
    [header, { index: 0, row: { text: "test", onClick: "run" } }, done],
  ])
    await assert.rejects(read(frames));
});
test("local edits survive refresh and stay response-scoped", () => {
  const a = localRows((r) => r.id),
    b = localRows((r) => r.id),
    row = { id: "one", value: 1 };
  a.edit(row, { value: 2 });
  assert.equal(a.read({ ...row, value: 3 }).value, 2);
  assert.equal(b.read(row).value, 1);
  a.reset();
  assert.equal(a.read(row).value, 1);
});
test("comparison excludes missing observations from scale", () => {
  assert.deepEqual(
    compareRows(
      [NaN, 4, 1, 5],
      (x) => x,
      (x) => x !== 5,
    ),
    { ordered: [1, 4, NaN], peak: 4 },
  );
});
