/** Turns the filters in the page address into the parameters TMDB's /discover expects. */
export function discoverParams(mediaType, { genre, year, rating, sort, lang }, page, today = new Date().toISOString().slice(0, 10)) {
  const isFilm = mediaType === 'movie';
  const date = isFilm ? 'primary_release_date' : 'first_air_date';
  const order = { rating: 'vote_average', newest: date, revenue: isFilm ? 'revenue' : 'popularity' }[sort] ?? 'popularity';
  return {
    page,
    sort_by: `${order}.desc`,
    with_genres: genre,
    [isFilm ? 'primary_release_year' : 'first_air_date_year']: year,
    with_original_language: lang,
    'vote_average.gte': rating,
    // Without a minimum, a film with one vote of 10 beats everything
    'vote_count.gte': rating || sort === 'rating' ? 100 : undefined,
    // TMDB lists films announced for years ahead
    [`${date}.lte`]: sort === 'newest' ? today : undefined,
  };
}
