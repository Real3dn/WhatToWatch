import { getImageUrl } from '../config/tmdb';

/** A poster that fills its box, or the title when TMDB has no picture. */
export default function PosterImage({ item, size = 'w342', className = '' }) {
  const title = item.title || item.name;
  return item.poster_path ? (
    <img src={getImageUrl(item.poster_path, size)} alt="" className={`aspect-[2/3] object-cover bg-zinc-800 ${className}`} />
  ) : (
    <div aria-hidden="true" className={`aspect-[2/3] overflow-hidden flex items-center justify-center p-2 text-center text-xs text-zinc-400 bg-zinc-800 ${className}`}>{title}</div>
  );
}
