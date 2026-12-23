import { test } from 'node:test';
import assert from 'node:assert/strict';
import { discoverParams } from '../src/features/discover/discoverParams.js';

test('films and series use the names TMDB knows', () => {
  const film = discoverParams('movie', { sort: 'newest', year: '2020' }, 1, '2026-12-24');
  assert.equal(film.sort_by, 'primary_release_date.desc');
  assert.equal(film['primary_release_date.lte'], '2026-12-24');
  assert.equal(film.primary_release_year, '2020');
  const show = discoverParams('tv', { sort: 'newest', year: '2020' }, 1);
  assert.equal(show.sort_by, 'first_air_date.desc');
  assert.equal(show.first_air_date_year, '2020');
});

test('ratings need enough votes, and series have no revenue', () => {
  assert.equal(discoverParams('movie', { sort: 'rating' }, 1)['vote_count.gte'], 100);
  assert.equal(discoverParams('movie', {}, 1)['vote_count.gte'], undefined);
  assert.equal(discoverParams('tv', { sort: 'revenue' }, 1).sort_by, 'popularity.desc');
});
