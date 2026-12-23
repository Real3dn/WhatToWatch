// TMDB reuses IDs between films and series, so a title is only identified by its type and ID together.
export const refOf = (item) => `${item.media_type}:${item.id}`;

// The fields a card needs. Detail pages have the full TMDB record (reviews, images...), too big to store.
export const toCard = ({ id, media_type, title, name, poster_path, vote_average, release_date, first_air_date }) => ({
  id, media_type, title, name, poster_path, vote_average, release_date, first_air_date,
});

export const nameOf = (item) => item.title || item.name;

export const yearOf = (item) => (item.release_date || item.first_air_date || '').slice(0, 4);
