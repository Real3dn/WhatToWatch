import { refOf } from '../../utils/titles.js';

/** Everyone who has voted on something that is still on the list, in alphabetical order. */
export const votersIn = (votes) =>
  [...new Set(Object.values(votes).flatMap((byName) => Object.keys(byName)))].sort((a, b) => a.localeCompare(b));

/**
 * Titles with votes, best first, counting only the people who are watching now.
 * `everyone` is true when all of them (at least two) said yes.
 */
export function rank(watchLater, votes, people) {
  return watchLater
    .map((item) => {
      const byName = votes[refOf(item)] ?? {};
      const who = (value) => people.filter((name) => Object.hasOwn(byName, name) && byName[name] === value);
      const yes = who('yes');
      return { item, yes, no: who('no'), everyone: people.length > 1 && yes.length === people.length };
    })
    .filter(({ yes, no }) => yes.length + no.length > 0)
    .sort((a, b) => b.yes.length - a.yes.length || a.no.length - b.no.length);
}

/** Titles to pick from: what everyone wants, or else the titles with the best result, if anyone wants them. */
export function finalists(ranked) {
  const [best] = ranked;
  if (!best?.yes.length) return [];
  return ranked.filter((r) => r.yes.length === best.yes.length && r.no.length === best.no.length);
}

/** Draws one of the finalists by chance, a different one than last time if there is a choice. Returns its ref. */
export function drawOne(best, lastRef) {
  const refs = best.map((r) => refOf(r.item));
  const others = refs.filter((ref) => ref !== lastRef);
  const from = others.length ? others : refs;
  return from[Math.floor(Math.random() * from.length)];
}
