import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../../../store/useAppStore';
import { useMarks } from '../../../hooks/useMarks';
import { usePageTitle } from '../../../hooks/usePageTitle';
import { refOf } from '../../../utils/titles';
import MovieCard from '../../../components/MovieCard';

function Section({ title, items, empty }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold text-white">
        {title} <span className="text-zinc-400 text-base">({items.length})</span>
      </h2>
      {items.length > 0 ? (
        <div className="flex flex-wrap gap-4 md:gap-6">
          {items.map((item) => (
            <MovieCard key={refOf(item)} item={item} typeOverride={item.media_type} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-zinc-400 py-6">{empty}</p>
      )}
    </section>
  );
}

/**
 * WatchlistPage renders the "watch later" and "watched" lists shared by everyone.
 */
export default function WatchlistPage() {
  usePageTitle('Our Lists');
  const { watchLater, watched, isLoading, isError, isMarked, setMark } = useMarks();
  const [isImporting, setIsImporting] = useState(false);

  // Titles saved in this browser before the list became shared
  const oldItems = useAppStore((state) => state.watchlist).filter(
    (item) => !isMarked('watchLater', item) && !isMarked('watched', item)
  );

  const shareOldItems = async () => {
    setIsImporting(true);
    for (const item of oldItems) {
      if (!(await setMark('watchLater', item, true))) break;
    }
    setIsImporting(false);
  };

  return (
    <div className="container mx-auto px-4 md:px-12 py-8 min-h-[70vh] flex flex-col gap-8">
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="text-3xl font-black tracking-tight text-white uppercase border-l-4 border-red-600 pl-2">
          Our Lists
        </h1>
        <p className="text-sm text-zinc-400 mt-1">Shared with everyone who uses this site.</p>
      </div>

      {isLoading && <p className="text-zinc-400">Loading shared lists...</p>}
      {isError && <p className="text-red-400">The shared lists could not be loaded. Please try again later.</p>}

      {!isLoading && !isError && (
        <>
          {oldItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-4 bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-sm text-zinc-300">
              <span>
                {oldItems.length} title{oldItems.length === 1 ? '' : 's'} from your old private watchlist can be added to the shared list.
              </span>
              <button
                onClick={shareOldItems}
                disabled={isImporting}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-md transition cursor-pointer"
              >
                {isImporting ? 'Adding...' : 'Share with everyone'}
              </button>
            </div>
          )}
          {watchLater.length > 0 && (
            <Link to="/decide" className="self-start min-h-11 inline-flex items-center bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-6 rounded-md transition-colors">
              Vote on this list
            </Link>
          )}
          <Section title="Watch Later" items={watchLater} empty="Nothing here yet. Open a title and choose Watch Later." />
          <Section title="Watched" items={watched} empty="Nothing marked as watched yet." />
          {watchLater.length + watched.length === 0 && (
            <Link to="/" className="self-start bg-red-600 hover:bg-red-700 text-white text-sm font-bold py-2 px-6 rounded-md transition duration-200">
              Find Something To Watch
            </Link>
          )}
        </>
      )}
    </div>
  );
}
