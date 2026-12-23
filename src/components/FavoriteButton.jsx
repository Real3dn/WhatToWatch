import { useAppStore } from '../store/useAppStore';

/** Detail-page button for the private favorites list. The item needs id and media_type. */
export default function FavoriteButton({ item }) {
  const { isFavorite, toggleFavorite } = useAppStore();
  const isFav = isFavorite(item);

  return (
    <button
      onClick={() => toggleFavorite(item)}
      aria-pressed={isFav}
      className={`col-span-2 w-full py-2.5 px-3 rounded-lg border transition cursor-pointer flex items-center justify-center gap-1.5 ${
        isFav ? 'bg-red-600 border-red-600 text-white' : 'bg-zinc-900/80 border-zinc-700 text-zinc-300 hover:text-white'
      }`}
    >
      <svg className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
      Favorite
    </button>
  );
}
