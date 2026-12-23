import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getRtScore } from '../src/services/wikidataService.js';

const row = (prop, id, score, date) => ({
  prop: { value: `http://www.wikidata.org/prop/direct/${prop}` },
  id: { value: String(id) },
  score: { value: score },
  ...(date && { date: { value: date } }),
});

const fakeWikidata = (rows) => {
  const urls = [];
  globalThis.fetch = async (url) => {
    urls.push(decodeURIComponent(url));
    return Response.json({ results: { bindings: rows } });
  };
  return urls;
};

test('cards shown together share one request, and films and series stay separate', async () => {
  const urls = fakeWikidata([row('P4947', 603, '83%'), row('P4983', 603, '95%')]);
  const scores = await Promise.all([getRtScore('movie', 603), getRtScore('tv', 603), getRtScore('movie', 603)]);
  assert.deepEqual(scores, ['83%', '95%', '83%']);
  assert.equal(urls.length, 1);
});

test('no real score gives null, never a made-up number', async () => {
  fakeWikidata([row('P4947', 1, '7.8/10')]);
  assert.deepEqual(await Promise.all([getRtScore('movie', 1), getRtScore('movie', 2)]), [null, null]);
});

test('the newest score wins', async () => {
  fakeWikidata([
    row('P4947', 603, '83%', '2026-01-16T00:00:00Z'),
    row('P4947', 603, '88%', '2021-09-11T00:00:00Z'),
    row('P4947', 603, '87%'),
  ]);
  assert.equal(await getRtScore('movie', 603), '83%');
});

test('a Wikidata failure is an error, so it can be retried', async () => {
  globalThis.fetch = async () => new Response('busy', { status: 429 });
  await assert.rejects(getRtScore('movie', 603));
});
