/** The YouTube key of the first trailer (or teaser) in a TMDB record, or ''. */
export const findTrailer = (details) =>
  details?.videos?.results?.find((v) => v.site === 'YouTube' && ['Trailer', 'Teaser'].includes(v.type))?.key ?? '';

/** 132 -> "2h 12m" */
export const formatRuntime = (mins) => {
  if (!mins) return 'N/A';
  const hours = Math.floor(mins / 60);
  return hours ? `${hours}h ${mins % 60}m` : `${mins}m`;
};
