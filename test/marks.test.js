import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { GET, POST } from '../api/marks.js';
import { fakeRedis } from './fakeRedis.js';

const movie = { id: 603, media_type: 'movie', title: 'The Matrix', poster_path: '/abc.jpg', vote_average: 8.2, release_date: '1999-03-31' };
const show = { id: 603, media_type: 'tv', name: 'Same ID show' };

const post = (body) =>
  POST(new Request('http://x/api/marks', { method: 'POST', body: JSON.stringify({ passcode: 'سر-123', list: 'watchLater', marked: true, item: movie, ...body }) }));
const lists = async () => (await GET()).json();

beforeEach(() => {
  process.env.KV_REST_API_URL = 'http://redis';
  process.env.KV_REST_API_TOKEN = 't';
  process.env.MARKS_PASSCODE = 'سر-123';
  globalThis.fetch = fakeRedis();
});

test('a mark is visible to everyone, and can be removed', async () => {
  assert.equal((await post()).status, 200);
  assert.equal((await lists()).watchLater[0].title, 'The Matrix');
  await post({ marked: false });
  assert.deepEqual((await lists()).watchLater, []);
});

test('watched moves a title out of watch later', async () => {
  await post();
  await post({ list: 'watched' });
  const { watchLater, watched } = await lists();
  assert.deepEqual([watchLater.length, watched.length], [0, 1]);
});

test('a film and a series with the same ID stay separate', async () => {
  await post();
  await post({ item: show });
  await post({ marked: false });
  assert.deepEqual((await lists()).watchLater.map((i) => i.media_type), ['tv']);
});

test('clicks at the same moment are all kept', async () => {
  await Promise.all([1, 2, 3, 4, 5].map((id) => post({ item: { ...movie, id } })));
  assert.equal((await lists()).watchLater.length, 5);
});

test('wrong or missing passcode changes nothing', async () => {
  for (const passcode of ['nope', '', undefined, 5]) assert.equal((await post({ passcode })).status, 401);
  assert.deepEqual((await lists()).watchLater, []);
});

test('no passcode configured means nobody can write', async () => {
  delete process.env.MARKS_PASSCODE;
  assert.equal((await post({ passcode: undefined })).status, 500);
});

test('bad input is refused', async () => {
  for (const bad of [{ list: 'toString' }, { marked: 'yes' }, { item: null }, { item: { ...movie, id: '1' } }, { item: { ...movie, media_type: 'x' } }, { item: { ...movie, title: 'a'.repeat(301) } }]) {
    assert.equal((await post(bad)).status, 400, JSON.stringify(bad).slice(0, 60));
  }
});

test('a Redis failure is an error, not an empty list', async () => {
  globalThis.fetch = async () => Response.json({ error: 'quota' }, { status: 400 });
  assert.equal((await GET()).status, 500);
});
