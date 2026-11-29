import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreWord, multiplierFor, ScoreTracker } from '../src/core/scoring';

test('scoreWord rejects invalid words', () => {
  const r = scoreWord('zzzz');
  assert.equal(r.valid, false);
  assert.equal(r.points, 0);
});

test('scoreWord awards base points for valid word', () => {
  const r = scoreWord('cat', 1);
  assert.equal(r.valid, true);
  assert.equal(r.points, 30); // 3 letters * 10, streak 1 => mult 1
});

test('longer words get length bonus', () => {
  const short = scoreWord('cat', 1);
  const long = scoreWord('strawberry', 1);
  assert.ok(long.points > short.points);
});

test('multiplier grows with streak and caps', () => {
  assert.equal(multiplierFor(1), 1);
  assert.equal(multiplierFor(2), 1.25);
  assert.ok(multiplierFor(100) <= 4);
});

test('ScoreTracker accumulates score and streak', () => {
  const t = new ScoreTracker();
  const r1 = t.submit('cat');
  assert.equal(r1.valid, true);
  const r2 = t.submit('dog');
  assert.equal(r2.streak, 2);
  assert.equal(t.streak, 2);
  assert.ok(t.score > r1.points);
  assert.equal(t.totalWords, 2);
});

test('duplicate word resets streak and scores 0', () => {
  const t = new ScoreTracker();
  t.submit('cat');
  const r = t.submit('cat');
  assert.equal(r.valid, false);
  assert.equal(r.reason, 'Already found');
  assert.equal(t.streak, 0);
});

test('invalid word resets streak', () => {
  const t = new ScoreTracker();
  t.submit('cat');
  t.submit('zzzz');
  assert.equal(t.streak, 0);
  assert.equal(t.misses, 1);
});

test('best word tracking', () => {
  const t = new ScoreTracker();
  t.submit('cat');
  t.submit('strawberry');
  assert.equal(t.bestWord, 'strawberry');
  assert.ok(t.bestWordPoints > 0);
});

test('reset clears state', () => {
  const t = new ScoreTracker();
  t.submit('cat');
  t.reset();
  assert.equal(t.score, 0);
  assert.equal(t.totalWords, 0);
  assert.equal(t.wordsFound.size, 0);
});
