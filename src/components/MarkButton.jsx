import { useMarks } from '../hooks/useMarks';

const LOOKS = {
  watchLater: {
    label: 'Watch Later',
    icon: 'M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z',
    on: 'bg-yellow-500/10 border-yellow-500 text-yellow-500',
    fill: true,
  },
  watched: {
    label: 'Watched',
    icon: 'M5 13l4 4L19 7',
    on: 'bg-green-500/10 border-green-500 text-green-500',
  },
};

/**
 * Detail-page button that adds/removes a title from a shared list.
 * @param {'watchLater'|'watched'} list
 * @param {object} item - Movie/TV item, including media_type
 */
export default function MarkButton({ list, item }) {
  const { isMarked, toggleMark } = useMarks();
  const marked = isMarked(list, item);
  const look = LOOKS[list];

  return (
    <button
      onClick={() => toggleMark(list, item)}
      aria-pressed={marked}
      className={`w-full py-2.5 px-3 rounded-lg border transition cursor-pointer flex items-center justify-center gap-1.5 ${
        marked ? look.on : 'bg-zinc-900/80 border-zinc-700 text-zinc-300 hover:text-white'
      }`}
    >
      <svg className="w-4 h-4" fill={marked && look.fill ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={look.icon} />
      </svg>
      {look.label}
    </button>
  );
}
