import { Link } from 'react-router-dom';

const LOOK = 'inline-flex items-center min-h-8 text-xs font-semibold px-3 rounded-full border transition-colors cursor-pointer';
const OFF = 'bg-zinc-800 text-zinc-200 border-zinc-700 hover:bg-red-600 hover:text-white hover:border-red-600';

/** A genre: a link when given `to`, otherwise a button that can be `selected`. */
export default function GenreBadge({ name, to, onClick, selected = false }) {
  if (to) return <Link to={to} className={`${LOOK} ${OFF}`}>{name}</Link>;
  return (
    <button onClick={onClick} aria-pressed={selected} className={`${LOOK} ${selected ? 'bg-red-600 border-red-600 text-white' : OFF}`}>
      {name}
    </button>
  );
}
