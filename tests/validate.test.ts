import { test } from 'node:test';
import assert from 'node:assert';
import { createGrid } from '../src/core/grid';
import { isWord, validateWord, validatePathWord } from '../src/core/validate';

test('isWord recognizes common words', () => {
  assert.ok(isWord('cat'));
  assert.ok(isWord('DRIFT'));
  assert.ok(!isWord('zzzzqqq'));
});

test('validateWord rejects short/non-alpha', () => {
  assert.equal(validateWord('hi').valid, false);
  assert.equal(validateWord('ab1').valid, false);
});

test('validateWord accepts real words case-insensitively', () => {
  const r = validateWord('  Drift ');
  assert.equal(r.valid, true);
  assert.equal(r.word, 'drift');
});

test('validatePathWord validates a path through the grid', () => {
  const grid = createGrid(1, 3, ['c', 'a', 't']);
  const r = validatePathWord(grid, [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }]);
  assert.equal(r.valid, true);
  assert.equal(r.word, 'cat');
});

test('validatePathWord rejects invalid path', () => {
  const grid = createGrid(1, 3, ['c', 'a', 't']);
  const r = validatePathWord(grid, [{ row: 0, col: 0 }, { row: 0, col: 2 }]);
  assert.equal(r.valid, false);
});

test('validatePathWord rejects non-dictionary word', () => {
  const grid = createGrid(1, 3, ['q', 'z', 'x']);
  const r = validatePathWord(grid, [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }]);
  assert.equal(r.valid, false);
  assert.equal(r.reason, 'Not in dictionary');
});
