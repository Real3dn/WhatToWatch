import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { tmdbService } from '../../../services/tmdbService';
import InfiniteGrid from '../../../components/InfiniteGrid';
import GenreBadge from '../../../components/GenreBadge';
import PageHeader from '../../../components/PageHeader';
import { usePageTitle } from '../../../hooks/usePageTitle';
import { discoverParams } from '../discoverParams';

const YEARS = Array.from({ length: new Date().getFullYear() - 1949 }, (_, i) => String(new Date().getFullYear() - i));

const LANGUAGES = {
  ar: 'Arabic', zh: 'Chinese', en: 'English', fr: 'French', de: 'German', hi: 'Hindi', it: 'Italian',
  ja: 'Japanese', ko: 'Korean', ku: 'Kurdish', fa: 'Persian', es: 'Spanish', tr: 'Turkish',
};

function Filter({ label, value, onChange, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-semibold text-zinc-300">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 bg-zinc-900 border border-zinc-600 text-white text-sm font-normal px-3 rounded focus:outline-none focus:border-red-500"
      >
        {children}
      </select>
    </label>
  );
}

/** Browse by genre, year, rating and language. The filters are in the address, so they can be shared and linked to. */
export default function GenresPage() {
  usePageTitle('Discover');
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = Object.fromEntries(searchParams);
  const mediaType = filters.type === 'tv' ? 'tv' : 'movie';

  const { data: genres = [] } = useQuery({
    queryKey: ['genres', mediaType],
    queryFn: () => (mediaType === 'movie' ? tmdbService.getMovieGenres() : tmdbService.getTvGenres()),
  });

  const setFilter = (name, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value);
    else next.delete(name);
    setSearchParams(next, { replace: true });
  };
  // Films and series have different genres
  const setType = (type) => {
    const next = new URLSearchParams(searchParams);
    next.set('type', type);
    next.delete('genre');
    if (type === 'tv' && next.get('sort') === 'revenue') next.delete('sort');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="container mx-auto px-4 md:px-12 py-8 flex flex-col gap-6">
      <PageHeader title="Discover">Films and series by genre, year, rating and language.</PageHeader>

      <div className="flex gap-2">
        {[['movie', 'Movies'], ['tv', 'TV Shows']].map(([type, label]) => (
          <button
            key={type}
            onClick={() => setType(type)}
            aria-pressed={mediaType === type}
            className={`min-h-11 px-5 rounded-md text-sm font-bold cursor-pointer transition-colors ${
              mediaType === type ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 items-end">
        <Filter label="Sort by" value={filters.sort ?? ''} onChange={(v) => setFilter('sort', v)}>
          <option value="">Most popular</option>
          <option value="rating">Highest rated</option>
          <option value="newest">Newest</option>
          {mediaType === 'movie' && <option value="revenue">Highest revenue</option>}
        </Filter>
        <Filter label="Year" value={filters.year ?? ''} onChange={(v) => setFilter('year', v)}>
          <option value="">Any year</option>
          {YEARS.map((y) => <option key={y}>{y}</option>)}
        </Filter>
        <Filter label="Rating" value={filters.rating ?? ''} onChange={(v) => setFilter('rating', v)}>
          <option value="">Any rating</option>
          {['5', '6', '7', '8'].map((r) => <option key={r} value={r}>★ {r} or higher</option>)}
        </Filter>
        <Filter label="Original language" value={filters.lang ?? ''} onChange={(v) => setFilter('lang', v)}>
          <option value="">Any language</option>
          {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </Filter>
        <button
          onClick={() => setSearchParams({ type: mediaType }, { replace: true })}
          className="col-span-2 lg:col-span-1 min-h-11 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-bold px-4 rounded cursor-pointer transition-colors"
        >
          Reset filters
        </button>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Genre">
        <GenreBadge name="All genres" onClick={() => setFilter('genre', '')} selected={!filters.genre} />
        {genres.map((g) => (
          <GenreBadge key={g.id} name={g.name} onClick={() => setFilter('genre', String(g.id))} selected={filters.genre === String(g.id)} />
        ))}
      </div>

      <InfiniteGrid
        queryKey={['discover', mediaType, filters]}
        getPage={(page) => tmdbService.discoverContent(mediaType, discoverParams(mediaType, filters, page))}
        mediaType={mediaType}
      />
    </div>
  );
}
