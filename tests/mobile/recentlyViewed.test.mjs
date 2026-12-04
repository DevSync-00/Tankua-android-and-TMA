import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addRecent } from '../../src/utils/recentList.js';

test('newest first, no duplicates, capped', () => {
  assert.deepEqual(addRecent(['a', 'b', 'c'], 'b', 3), ['b', 'a', 'c']);
  assert.deepEqual(addRecent(['a', 'b', 'c'], 'd', 3), ['d', 'a', 'b']);
  assert.deepEqual(addRecent(null, 'a'), ['a']);
});

test('ignores empty ids', () => {
  assert.deepEqual(addRecent(['a'], null), ['a']);
  assert.deepEqual(addRecent(['a'], ''), ['a']);
});
