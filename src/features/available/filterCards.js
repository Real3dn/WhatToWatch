import { nameOf, yearOf } from '../../utils/titles.js';

const dateOf = (card) => card.release_date || card.first_air_date || '';

const ORDER = {
  rating: (a, b) => b.vote_average - a.vote_average,
  newest: (a, b) => dateOf(b).localeCompare(dateOf(a)),
  name: (a, b) => nameOf(a).localeCompare(nameOf(b)),
};

/** The Available titles that match the filters in the page address, in the chosen order. */
export function filterCards(cards, { type, genre, decade, sort }) {
  return cards
    .filter((c) => (!type || c.media_type === type)
      && (!genre || c.genres.includes(genre))
      && (!decade || yearOf(c).slice(0, 3) === decade.slice(0, 3)))
    .sort(ORDER[sort] ?? ORDER.rating);
}
