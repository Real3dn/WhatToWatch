// Shared "watch later" and "watched" lists. Runs on the server (Vercel Function), never in the browser.
// Each list is a Redis hash: field "movie:603" -> JSON card data. Changing one title never rewrites
// the others, so two people clicking at the same time can't erase each other's change.
import { createHash, timingSafeEqual } from 'node:crypto';

const KEYS = { watchLater: 'marks:watchLater', watched: 'marks:watched' };
const READ_BOTH = [['HGETALL', KEYS.watchLater], ['HGETALL', KEYS.watched]];

const reply = (body, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

// Runs all commands as one transaction and returns their results in order.
async function redis(commands) {
  // Vercel's Upstash integration sets the KV_* names; Upstash's own console uses UPSTASH_*.
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Redis is not configured');

  const res = await fetch(`${url}/multi-exec`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(commands),
  });
  const data = await res.json();
  if (!res.ok || !Array.isArray(data)) throw new Error(`Redis error ${res.status}: ${data?.error}`);
  const failed = data.find((d) => d.error);
  if (failed) throw new Error(`Redis error: ${failed.error}`);
  return data.map((d) => d.result);
}

// HGETALL comes back as [field, value, field, value, ...]
const toItems = (flat) =>
  (flat || [])
    .filter((_, i) => i % 2 === 1)
    .map((json) => JSON.parse(json))
    .sort((a, b) => b.added_at - a.added_at);

const toLists = (results) => {
  const [watchLater, watched] = results.slice(-2).map(toItems);
  return { watchLater, watched };
};

function passcodeOk(given) {
  const hash = (s) => createHash('sha256').update(s).digest();
  return typeof given === 'string' && timingSafeEqual(hash(given), hash(process.env.MARKS_PASSCODE));
}

// Keep only the fields a card needs, and only if they look right. Returns null if invalid.
function cleanItem(item) {
  const title = item?.title || item?.name;
  if (!['movie', 'tv'].includes(item?.media_type)) return null;
  if (!Number.isSafeInteger(item.id) || item.id <= 0) return null;
  if (typeof title !== 'string' || title.length > 300) return null;

  const isMovie = item.media_type === 'movie';
  const rawDate = isMovie ? item.release_date : item.first_air_date;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : '';
  return {
    id: item.id,
    media_type: item.media_type,
    ...(isMovie ? { title, release_date: date } : { name: title, first_air_date: date }),
    poster_path: /^\/[\w-]+\.\w+$/.test(item.poster_path) ? item.poster_path : null,
    vote_average: item.vote_average >= 0 && item.vote_average <= 10 ? Number(item.vote_average) : 0,
    added_at: Date.now(),
  };
}

export async function GET() {
  try {
    return reply(toLists(await redis(READ_BOTH)));
  } catch (err) {
    console.error(err);
    return reply({ error: 'Shared lists are unavailable' }, 500);
  }
}

// Body: { passcode, list: "watchLater" | "watched", marked: true | false, item }
export async function POST(request) {
  if (!process.env.MARKS_PASSCODE) {
    console.error('MARKS_PASSCODE is not set');
    return reply({ error: 'Shared lists are unavailable' }, 500);
  }

  const body = await request.json().catch(() => null);
  if (!passcodeOk(body?.passcode)) return reply({ error: 'Wrong passcode' }, 401);

  const item = cleanItem(body.item);
  if (!item || !Object.hasOwn(KEYS, body.list) || typeof body.marked !== 'boolean') {
    return reply({ error: 'Invalid request' }, 400);
  }

  const field = `${item.media_type}:${item.id}`;
  const commands = body.marked
    ? [['HSET', KEYS[body.list], field, JSON.stringify(item)]]
    : [['HDEL', KEYS[body.list], field]];
  // Once watched, it no longer belongs in "watch later"
  if (body.marked && body.list === 'watched') commands.push(['HDEL', KEYS.watchLater, field]);

  try {
    return reply(toLists(await redis([...commands, ...READ_BOTH])));
  } catch (err) {
    console.error(err);
    return reply({ error: 'Could not save' }, 500);
  }
}
