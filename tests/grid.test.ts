import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGrid, tileAt, isAdjacent, pathLetters, validatePath, pathCells } from '../src/core/index';

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

test('createGrid builds rows x cols tiles', () => {
  const g = createGrid(2, 3, letters);
  assert.equal(g.rows, 2);
  assert.equal(g.cols, 3);
  assert.equal(g.tiles.length, 6);
  assert.equal(g.tiles[0].letter, 'A');
  assert.equal(g.tiles[5].letter, 'F');
});

test('createGrid rejects bad sizes', () => {
  assert.throws(() => createGrid(0, 3, letters));
  assert.throws(() => createGrid(2, 3, ['A']));
});

test('tileAt bounds-checks', () => {
  const g = createGrid(2, 2, letters);
  assert.equal(tileAt(g, { row: 1, col: 1 })?.letter, 'D');
  assert.equal(tileAt(g, { row: 2, col: 0 }), undefined);
  assert.equal(tileAt(g, { row: -1, col: 0 }), undefined);
});

test('isAdjacent covers 8 directions', () => {
  const a = { row: 1, col: 1 };
  assert.ok(isAdjacent(a, { row: 0, col: 0 }));
  assert.ok(isAdjacent(a, { row: 2, col: 2 }));
  assert.ok(isAdjacent(a, { row: 1, col: 2 }));
  assert.ok(!isAdjacent(a, { row: 1, col: 1 }));
  assert.ok(!isAdjacent(a, { row: 0, col: 3 }));
});

test('pathLetters and pathCells read letters', () => {
  const g = createGrid(2, 3, letters);
  const path = [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 1, col: 1 }];
  assert.equal(pathLetters(g, path), 'ABE');
  assert.equal(pathCells(g, path).map(t => t.letter).join(''), 'ABE');
});

test('validatePath accepts valid path', () => {
  const g = createGrid(3, 3, letters);
  const path = [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 1, col: 1 }, { row: 1, col: 2 }];
  assert.equal(validatePath(g, path).valid, true);
});

test('validatePath rejects too short, reuse, non-adjacent, out of bounds', () => {
  const g = createGrid(3, 3, letters);
  assert.equal(validatePath(g, [{ row: 0, col: 0 }]).valid, false);
  assert.equal(validatePath(g, [{ row: 0, col: 0 }, { row: 0, col: 0 }]).reason, 'Tile reused');
  assert.equal(validatePath(g, [{ row: 0, col: 0 }, { row: 2, col: 2 }]).reason, 'Non-adjacent tiles');
  assert.equal(validatePath(g, [{ row: 0, col: 0 }, { row: 9, col: 9 }]).reason, 'Cell out of bounds');
});
