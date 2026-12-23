import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawOne, finalists, rank, votersIn } from '../src/features/decide/ranking.js';

const film = (id) => ({ id, media_type: 'movie' });
const votes = {
  'movie:1': { Sara: 'yes', Ali: 'no' },
  'movie:2': { Sara: 'yes', Ali: 'yes' },
  'movie:3': { Sara: 'no', Omar: 'yes' },
};
const ids = (rows) => rows.map((r) => r.item.id);
const list = [film(1), film(2), film(3), film(4)];

test('what everyone wants comes first, and titles without votes are left out', () => {
  const ranked = rank(list, votes, ['Ali', 'Sara']);
  assert.deepEqual(ids(ranked), [2, 1, 3]);
  assert.deepEqual(ranked.map((r) => r.everyone), [true, false, false]);
  assert.deepEqual(ids(finalists(ranked)), [2]);
});

test('people who are not here do not count', () => {
  assert.deepEqual(votersIn(votes), ['Ali', 'Omar', 'Sara']);
  assert.equal(rank(list, votes, votersIn(votes)).some((r) => r.everyone), false);
  assert.deepEqual(ids(finalists(rank(list, votes, ['Sara']))), [1, 2]);
});

test('one voter is not everyone, and nobody wanting anything gives no finalists', () => {
  assert.equal(rank(list, votes, ['Omar'])[0].everyone, false);
  assert.deepEqual(finalists(rank([film(3)], votes, ['Sara'])), []);
  assert.deepEqual(finalists([]), []);
});

test('picking again gives a different title when there is one', () => {
  const best = finalists(rank(list, votes, ['Sara']));
  assert.equal(drawOne(best, 'movie:1'), 'movie:2');
  assert.equal(drawOne(best.slice(0, 1), 'movie:1'), 'movie:1');
});
