import { test } from 'node:test';
import assert from 'node:assert/strict';
import { availableCards } from '../availableCards.js';
import { filterCards } from '../src/features/available/filterCards.js';

const tmdb = {
  '/movie/603': { title: 'The Matrix', release_date: '1999-03-31', vote_average: 8.2, genres: [{ id: 28, name: 'Action' }], overview: 'long text' },
  '/tv/603': { name: 'A show', first_air_date: '2015-01-01', vote_average: 9, genres: [{ id: 35, name: 'Comedy' }] },
};
const get = async (path) => (tmdb[path] ? Response.json(tmdb[path]) : new Response('', { status: 404 }));

test('cards hold only what the page needs, and titles TMDB removed are skipped', async () => {
  const cards = await availableCards({ 'movie:603': 1, 'movie:1': 1, 'tv:603': 9 }, get);
  assert.deepEqual(cards.map((c) => c.title ?? c.name), ['The Matrix', 'A show']);
  assert.deepEqual(cards[0].genres, ['Action']);
  assert.equal('overview' in cards[0], false);
});

test('any other TMDB failure stops the build', async () => {
  await assert.rejects(availableCards({ 'movie:603': 1 }, async () => new Response('', { status: 401 })), /401/);
});

test('filters combine, and the best rated come first', async () => {
  const cards = await availableCards({ 'movie:603': 1, 'tv:603': 9 }, get);
  const names = (filters) => filterCards(cards, filters).map((c) => c.title ?? c.name);
  assert.deepEqual(names({}), ['A show', 'The Matrix']);
  assert.deepEqual(names({ type: 'movie', genre: 'Action', decade: '1990' }), ['The Matrix']);
  assert.deepEqual(names({ type: 'movie', genre: 'Comedy' }), []);
  assert.deepEqual(names({ sort: 'name' }), ['A show', 'The Matrix']);
});
