import tmdbClient from '../config/tmdb';

const get = async (path, params) => (await tmdbClient.get(path, { params })).data;
const EXTRAS = 'videos,credits,reviews,recommendations,similar';

export const tmdbService = {
  // One page of a list such as "/movie/popular": { results, page, total_pages }
  getFeed: (feed, page = 1) => get(feed, { page }),

  getMovieDetails: (id) => get(`/movie/${id}`, { append_to_response: EXTRAS }),
  getTvDetails: (id) => get(`/tv/${id}`, { append_to_response: `${EXTRAS},external_ids` }),
  getActorDetails: (id) => get(`/person/${id}`, { append_to_response: 'combined_credits,images' }),

  searchMulti: (query) => get('/search/multi', { query }),

  getMovieGenres: async () => (await get('/genre/movie/list')).genres,
  getTvGenres: async () => (await get('/genre/tv/list')).genres,
  discoverContent: (type, params) => get(`/discover/${type}`, params),
};
