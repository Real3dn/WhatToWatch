// Shared "watch later" and "watched" lists. Runs on the server (Vercel Function), never in the browser.
// Each list is a Redis hash: field "movie:603" -> JSON card data. Changing one title never rewrites
// the others, so two people clicking at the same time can't erase each other's change.
// Votes are one more hash: field "movie:603|Sara" -> "yes" or "no". MovieFlow reads these keys too.
import { createHash, timingSafeEqual } from 'node:crypto';

const KEYS = { watchLater: 'marks:watchLater', watched: 'marks:watched' };
const VOTES = 'marks:votes';
const READ_ALL = [['HGETALL', KEYS.watchLater], ['HGETALL', KEYS.watched], ['HGETALL', VOTES]];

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

const refOf = (item) => `${item.media_type}:${item.id}`;

// { "movie:603": { Sara: "yes" } }, only for titles still on the watch later list
function toVotes(flat, watchLater) {
  const byRef = new Map(watchLater.map((item) => [refOf(item), []]));
  for (let i = 0; i < (flat || []).length; i += 2) {
    const [ref, name] = flat[i].split('|');
    byRef.get(ref)?.push([name, flat[i + 1]]);
  }
  return Object.fromEntries(
    [...byRef].filter(([, votes]) => votes.length).map(([ref, votes]) => [ref, Object.fromEntries(votes)]),
  );
}

const toLists = (results) => {
  const [later, watched, votes] = results.slice(-3);
  const watchLater = toItems(later);
  return { watchLater, watched: toItems(watched), votes: toVotes(votes, watchLater) };
};

function passcodeOk(given) {
  const hash = (s) => createHash('sha256').update(s).digest();
  return typeof given === 'string' && timingSafeEqual(hash(given), hash(process.env.MARKS_PASSCODE));
}

const refOk = (item) =>
  ['movie', 'tv'].includes(item?.media_type) && Number.isSafeInteger(item.id) && item.id > 0;

// Keep only the fields a card needs, and only if they look right. Returns null if invalid.
function cleanItem(item) {
  const title = item?.title || item?.name;
  if (!refOk(item)) return null;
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
    return reply(toLists(await redis(READ_ALL)));
  } catch (err) {
    console.error(err);
    return reply({ error: 'Shared lists are unavailable' }, 500);
  }
}

// Returns the commands that make the requested change, or a reply that refuses it.
async function commandsFor(body) {
  if ('vote' in body) {
    const name = typeof body.name === 'string' ? body.name.trim().normalize() : '';
    if (!refOk(body.item) || !/^[^|\p{Cc}]{1,20}$/u.test(name) || !['yes', 'no', null].includes(body.vote)) {
      return reply({ error: 'Invalid request' }, 400);
    }
    const ref = refOf(body.item);
    const [listed] = await redis([['HKEYS', KEYS.watchLater]]);
    if (!listed.includes(ref)) return reply({ error: 'This title is no longer on the Watch Later list' }, 409);
    const field = `${ref}|${name}`;
    return [body.vote ? ['HSET', VOTES, field, body.vote] : ['HDEL', VOTES, field]];
  }

  const item = cleanItem(body.item);
  if (!item || !Object.hasOwn(KEYS, body.list) || typeof body.marked !== 'boolean') {
    return reply({ error: 'Invalid request' }, 400);
  }
  const ref = refOf(item);
  if (!body.marked) return [['HDEL', KEYS[body.list], ref]];

  const commands = [['HSET', KEYS[body.list], ref, JSON.stringify(item)]];
  if (body.list === 'watched') {
    // Once watched, it no longer belongs in "watch later"
    commands.push(['HDEL', KEYS.watchLater, ref]);
  } else {
    // A title that comes back to the list starts without its old votes
    const [listed, votes] = await redis([['HKEYS', KEYS.watchLater], ['HKEYS', VOTES]]);
    const old = listed.includes(ref) ? [] : votes.filter((field) => field.startsWith(`${ref}|`));
    if (old.length) commands.push(['HDEL', VOTES, ...old]);
  }
  return commands;
}

// Body: { passcode, item } plus either { list: "watchLater" | "watched", marked: true | false }
// or { name: "Sara", vote: "yes" | "no" | null }, where null takes the vote back
export async function POST(request) {
  if (!process.env.MARKS_PASSCODE) {
    console.error('MARKS_PASSCODE is not set');
    return reply({ error: 'Shared lists are unavailable' }, 500);
  }

  const body = await request.json().catch(() => null);
  if (!passcodeOk(body?.passcode)) return reply({ error: 'Wrong passcode' }, 401);

  try {
    const commands = await commandsFor(body);
    return commands instanceof Response ? commands : reply(toLists(await redis([...commands, ...READ_ALL])));
  } catch (err) {
    console.error(err);
    return reply({ error: 'Could not save' }, 500);
  }
}
