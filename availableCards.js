// Runs while the site is built, not in the browser. public/library.json holds only IDs, so this
// asks TMDB once for what the Available page needs: names, posters, genres and ratings.
import { readFile } from 'node:fs/promises';

const AT_ONCE = 20;

/** titles: {"movie:603": 1}. get: (path) => fetch Response. Returns cards in the same order. */
export async function availableCards(titles, get) {
  const refs = Object.keys(titles);
  const cards = [];
  for (let i = 0; i < refs.length; i += AT_ONCE) {
    cards.push(...await Promise.all(refs.slice(i, i + AT_ONCE).map(async (ref) => {
      const [media_type, id] = ref.split(':');
      const res = await get(`/${media_type}/${id}`);
      if (res.status === 404) return null; // TMDB removed it
      if (!res.ok) throw new Error(`TMDB answered ${res.status} for ${ref}`);
      const { title, name, poster_path, vote_average, release_date, first_air_date, genres } = await res.json();
      return {
        id: Number(id), media_type, title, name, poster_path, vote_average, release_date, first_air_date,
        genres: genres.map((g) => g.name),
      };
    })));
  }
  return cards.filter(Boolean);
}

/** Vite plugin: `import cards from 'virtual:available'`. If TMDB is down the build stops, and the old site stays online. */
export function availablePlugin(env) {
  const token = env.VITE_TMDB_READ_ACCESS_TOKEN;
  const useToken = token && !token.startsWith('your_');
  const get = async (path, triesLeft = 3) => {
    const url = `https://api.themoviedb.org/3${path}${useToken ? '' : `?api_key=${env.VITE_TMDB_API_KEY}`}`;
    const res = await fetch(url, { headers: useToken ? { Authorization: `Bearer ${token}` } : {} });
    if ((res.status !== 429 && res.status < 500) || !triesLeft) return res;
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return get(path, triesLeft - 1);
  };
  return {
    name: 'available',
    resolveId: (id) => (id === 'virtual:available' ? '\0available' : null),
    async load(id) {
      if (id !== '\0available') return null;
      this.addWatchFile(`${process.cwd()}/public/library.json`);
      const { titles } = JSON.parse(await readFile('public/library.json', 'utf8'));
      return `export default ${JSON.stringify(await availableCards(titles, get))}`;
    },
  };
}
