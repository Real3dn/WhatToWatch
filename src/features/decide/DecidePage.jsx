import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { tmdbService } from '../../services/tmdbService';
import { useAppStore } from '../../store/useAppStore';
import { useLibrary } from '../../hooks/useLibrary';
import { changeNickname, useMarks } from '../../hooks/useMarks';
import { usePageTitle } from '../../hooks/usePageTitle';
import { findTrailer, formatRuntime } from '../../utils/details';
import { nameOf, refOf, yearOf } from '../../utils/titles';
import AvailableBadge from '../../components/AvailableBadge';
import PosterImage from '../../components/PosterImage';
import RatingBadge from '../../components/RatingBadge';
import Spinner from '../../components/Spinner';
import TrailerModal from '../../components/TrailerModal';
import { drawOne, finalists, rank, votersIn } from './ranking';

const BUTTON = 'min-h-11 px-4 rounded-md font-bold text-sm cursor-pointer transition-colors disabled:opacity-50';
const PRIMARY = `${BUTTON} bg-red-600 hover:bg-red-700 text-white`;
const PLAIN = `${BUTTON} bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600`;

/** One title to vote on, with enough about it to decide. */
function VoteCard({ item, position, onVote, onSkip, saving }) {
  const [trailerOpen, setTrailerOpen] = useState(false);
  const isFilm = item.media_type === 'movie';
  // Same keys as the detail pages, so opening one afterwards is instant
  const { data } = useQuery({
    queryKey: [isFilm ? 'movieDetails' : 'tvDetails', String(item.id)],
    queryFn: () => (isFilm ? tmdbService.getMovieDetails(item.id) : tmdbService.getTvDetails(item.id)),
  });
  const trailer = findTrailer(data);
  const seasons = data?.number_of_seasons;
  const facts = [
    yearOf(item),
    isFilm ? data?.runtime > 0 && formatRuntime(data.runtime) : seasons && `${seasons} ${seasons === 1 ? 'season' : 'seasons'}`,
    data?.genres?.map((g) => g.name).join(', '),
  ].filter(Boolean);

  return (
    <article className="grid grid-cols-[6rem_1fr] sm:grid-cols-[13rem_1fr] sm:grid-rows-[auto_1fr] gap-x-5 gap-y-4 bg-zinc-950 border border-zinc-800 rounded-xl p-4 sm:p-6">
      <PosterImage item={item} className="w-full sm:row-span-2 rounded-lg" />
      <div className="flex flex-col gap-2 min-w-0">
        <p className="text-sm text-zinc-400">{position}</p>
        <h2 className="text-xl sm:text-3xl font-black leading-tight break-words">
          <Link to={`/${item.media_type}/${item.id}`} className="hover:underline">{nameOf(item)}</Link>
        </h2>
        <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-300">
          <AvailableBadge type={item.media_type} id={item.id} large />
          <RatingBadge rating={item.vote_average} />
          <span>{facts.join(' · ')}</span>
        </div>
      </div>
      <div className="col-span-2 sm:col-span-1 sm:col-start-2 flex flex-col gap-4">
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed line-clamp-5 min-h-24">{data?.overview}</p>
        <div className="grid grid-cols-2 gap-3 mt-auto sm:flex sm:flex-wrap">
          <button disabled={saving} onClick={() => onVote('yes')} className={PRIMARY}>I&apos;d watch it</button>
          <button disabled={saving} onClick={() => onVote('no')} className={PLAIN}>Not for me</button>
          <button disabled={saving} onClick={onSkip} className={PLAIN}>Skip</button>
          {trailer && <button onClick={() => setTrailerOpen(true)} className={PLAIN}>Trailer</button>}
        </div>
      </div>
      <TrailerModal isOpen={trailerOpen} onClose={() => setTrailerOpen(false)} videoKey={trailer} />
    </article>
  );
}

function VoteNames({ yes, no }) {
  return (
    <p className="text-sm text-zinc-300 break-words">
      {yes.length > 0 && <>Yes: {yes.join(', ')}</>}
      {yes.length > 0 && no.length > 0 && ' · '}
      {no.length > 0 && <>No: {no.join(', ')}</>}
    </p>
  );
}

/**
 * Friends vote on the shared Watch Later list, each on their own device,
 * then see what everyone wants and let chance settle a tie.
 */
export default function DecidePage() {
  usePageTitle('Decide');
  const { watchLater, votes, isLoading, isError, setVote, setMark } = useMarks({ live: true });
  const nickname = useAppStore((state) => state.nickname);
  const episodesOf = useLibrary();
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [skipped, setSkipped] = useState([]);
  const [absent, setAbsent] = useState([]);
  const [pickRef, setPickRef] = useState(null);
  const [saving, setSaving] = useState(false);

  if (isLoading) return <Spinner />;
  if (isError) {
    return <p className="px-4 py-24 text-center text-red-400">The shared lists could not be loaded. Check your connection and reload the page.</p>;
  }
  if (watchLater.length === 0) {
    return (
      <div className="px-4 py-24 max-w-md mx-auto text-center flex flex-col items-center gap-4">
        <h1 className="text-2xl font-black">Nothing to vote on yet</h1>
        <p className="text-zinc-300">Add a few titles to Watch Later first. Everyone who uses this site votes on that list.</p>
        <Link to="/trending" className={`${PRIMARY} inline-flex items-center`}>See what&apos;s trending</Link>
      </div>
    );
  }

  const isAvailable = (item) => episodesOf(item.media_type, item.id) > 0;
  const titles = onlyAvailable ? watchLater.filter(isAvailable) : watchLater;
  const myVote = (item) => (nickname && Object.hasOwn(votes[refOf(item)] ?? {}, nickname) ? votes[refOf(item)][nickname] : null);
  const queue = titles.filter((item) => !myVote(item) && !skipped.includes(refOf(item)));
  const voters = votersIn(votes);
  const people = voters.filter((name) => !absent.includes(name));
  const ranked = rank(titles, votes, people);
  const best = finalists(ranked);
  const pick = ranked.find(({ item }) => refOf(item) === pickRef);

  const vote = async (item, value) => {
    setSaving(true);
    await setVote(item, value);
    setSaving(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-12 py-8 flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-black">Decide together</h1>
        <p className="text-zinc-300">
          Everyone votes on the Watch Later list from their own phone or computer. Votes show up here within seconds.
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-zinc-300">
          {nickname && (
            <span>
              Voting as <strong className="text-white">{nickname}</strong>{' '}
              <button onClick={changeNickname} className="underline min-h-11 px-1 cursor-pointer hover:text-white">Change</button>
            </span>
          )}
          {watchLater.some(isAvailable) && (
            <label className="flex items-center gap-2 min-h-11 cursor-pointer">
              <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} className="w-5 h-5 accent-red-600" />
              Only titles marked Available
            </label>
          )}
        </div>
      </header>

      {queue.length > 0 ? (
        <VoteCard
          key={refOf(queue[0])}
          item={queue[0]}
          position={`${queue.length} ${queue.length === 1 ? 'title' : 'titles'} left to vote on`}
          saving={saving}
          onVote={(value) => vote(queue[0], value)}
          onSkip={() => setSkipped([...skipped, refOf(queue[0])])}
        />
      ) : (
        <p className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 text-zinc-300">
          You have been through every title{onlyAvailable && ' marked Available'}.{' '}
          {skipped.length > 0 && (
            <button onClick={() => setSkipped([])} className="underline cursor-pointer hover:text-white">Show the ones I skipped</button>
          )}
        </p>
      )}

      {voters.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-black">Results</h2>
          <fieldset className="flex flex-wrap items-center gap-2 text-sm">
            <legend className="mb-2 text-zinc-300">Who is watching? Only their votes count.</legend>
            {voters.map((name) => (
              <label key={name} className="flex items-center gap-2 min-h-11 px-3 rounded-md border border-zinc-700 bg-zinc-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!absent.includes(name)}
                  onChange={(e) => setAbsent(e.target.checked ? absent.filter((n) => n !== name) : [...absent, name])}
                  className="w-4 h-4 accent-red-600"
                />
                {name}
              </label>
            ))}
          </fieldset>

          {best.length > 0 && (
            <div className="flex flex-wrap items-center gap-4">
              <button onClick={() => setPickRef(drawOne(best, pickRef))} className={PRIMARY}>{pick ? 'Pick again' : 'Pick for us'}</button>
              <p className="text-sm text-zinc-300">
                {best[0].everyone
                  ? `Everyone wants ${best.length === 1 ? 'this one' : `${best.length} titles`}.`
                  : `Chooses from the ${best.length === 1 ? 'title' : `${best.length} titles`} with the best result.`}
              </p>
            </div>
          )}

          <div aria-live="polite">
            {pick && (
              <div className="flex gap-5 items-center bg-zinc-950 border-2 border-red-600 rounded-xl p-4 sm:p-6">
                <PosterImage item={pick.item} className="w-24 sm:w-32 shrink-0 rounded-lg" />
                <div className="flex flex-col gap-3 min-w-0">
                  <p className="text-sm text-zinc-300">Tonight you&apos;re watching</p>
                  <p className="text-2xl sm:text-3xl font-black leading-tight">{nameOf(pick.item)}</p>
                  <div className="flex flex-wrap gap-3">
                    <Link to={`/${pick.item.media_type}/${pick.item.id}`} className={`${PLAIN} inline-flex items-center`}>See details</Link>
                    <button onClick={() => setMark('watched', pick.item, true)} className={PLAIN}>We watched it</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {ranked.length > 0 ? (
            <ol className="flex flex-col divide-y divide-zinc-800 border-y border-zinc-800">
              {ranked.map(({ item, yes, no, everyone }) => (
                <li key={refOf(item)} className="flex gap-4 py-3">
                  <PosterImage item={item} size="w185" className="w-14 self-start shrink-0 rounded" />
                  <div className="flex-1 min-w-0">
                    <Link to={`/${item.media_type}/${item.id}`} className="font-bold hover:underline">{nameOf(item)}</Link>
                    {everyone && <span className="ml-2 text-xs font-bold bg-green-700 text-white rounded px-1.5 py-0.5">Everyone</span>}
                    <VoteNames yes={yes} no={no} />
                    {myVote(item) && (
                      <button disabled={saving} onClick={() => vote(item, null)} className="min-h-11 text-sm underline text-zinc-300 hover:text-white cursor-pointer disabled:opacity-50">
                        Undo my vote
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-zinc-300">No votes to count for the people and titles you chose.</p>
          )}
        </section>
      )}
    </div>
  );
}
