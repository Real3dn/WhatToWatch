import { useLibrary } from '../hooks/useLibrary';

/**
 * Shows "Available" when the title is in the downloaded library, otherwise nothing.
 * @param {'movie'|'tv'} type
 * @param {boolean} large - Detail-page size, which also shows the episode count
 */
export default function AvailableBadge({ type, id, large = false }) {
  const count = useLibrary()(type, id);
  if (!count) return null;

  return (
    <span className={`bg-sky-700 text-white font-bold rounded ${large ? 'text-sm px-2.5 py-1' : 'text-[10px] px-1.5 py-0.5'}`}>
      Available{large && type === 'tv' && ` · ${count} ${count === 1 ? 'episode' : 'episodes'}`}
    </span>
  );
}
