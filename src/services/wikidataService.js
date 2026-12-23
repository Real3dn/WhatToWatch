// Real Rotten Tomatoes (Tomatometer) scores from Wikidata: free, no API key, found by TMDB ID.
const TMDB_ID_PROPERTY = { movie: 'P4947', tv: 'P4983' };
const MAX_PER_REQUEST = 150; // keeps the URL short enough

let waiting = null; // { keys, scores } for the cards that will share the next request

async function fetchScores(keys) {
  const values = keys.map((key) => {
    const [type, id] = key.split(':');
    return `(wdt:${TMDB_ID_PROPERTY[type]} "${Number(id)}")`;
  });
  // Q108403393 = "Tomatometer score", so audience scores and averages are left out
  const query = `SELECT ?prop ?id ?score ?date WHERE {
    VALUES (?prop ?id) { ${values.join(' ')} }
    ?item ?prop ?id; p:P444 ?s.
    ?s ps:P444 ?score; pq:P459 wd:Q108403393; wikibase:rank ?rank.
    FILTER(?rank != wikibase:DeprecatedRank)
    OPTIONAL { ?s pq:P585 ?date }
  }`;
  const res = await fetch(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`Wikidata answered ${res.status}`);

  const newest = {};
  for (const { prop, id, score, date } of (await res.json()).results.bindings) {
    if (!/^\d{1,3}%$/.test(score.value)) continue;
    const key = `${prop.value.endsWith(TMDB_ID_PROPERTY.tv) ? 'tv' : 'movie'}:${id.value}`;
    const day = date?.value ?? '';
    if (!newest[key] || day > newest[key].day) newest[key] = { day, score: score.value };
  }
  return newest;
}

/** Resolves to a score like "83%", or null if Wikidata has none. Calls made close together share one request. */
export async function getRtScore(mediaType, id) {
  if (!waiting || waiting.keys.size >= MAX_PER_REQUEST) {
    const batch = { keys: new Set() };
    batch.scores = new Promise((resolve) => setTimeout(resolve, 50)).then(() => {
      if (waiting === batch) waiting = null;
      return fetchScores([...batch.keys]);
    });
    waiting = batch;
  }
  const key = `${mediaType}:${id}`;
  const { keys, scores } = waiting;
  keys.add(key);
  return (await scores)[key]?.score ?? null;
}
