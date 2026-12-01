import assert from "node:assert/strict";
import { test } from "node:test";
import { STORAGE_KEY, loadSelection, saveSelection } from "./selection.mjs";

test("filters obselete or duplicate entries from persisted state", () => {
  const storage = new Map([[STORAGE_KEY, '["a", "a", "obsolete", "b"]']]);
  const read = { getItem: (key) => storage.get(key) };
  assert.deepEqual([...loadSelection(read, new Set(["a", "b"]))], ["a", "b"]);
});

test("falls back when storage is invalid or inaccessible", () => {
  assert.equal(loadSelection({ getItem: () => '{' }, new Set(["a"])).size, 0);
  assert.equal(loadSelection(null, new Set(["a"])).size, 0);
  assert.equal(saveSelection(null, new Set(["a"])), false);
  const stored = new Map();
  assert.equal(
    saveSelection(
      { setItem: (key, value) => stored.set(key, value) },
      new Set(["a"]),
    ),
    true,
  );
  assert.equal(stored.get(STORAGE_KEY), '["a"]');
});
