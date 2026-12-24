import { useSearchParams } from 'react-router-dom';
import cards from 'virtual:available';
import Choice from '../../components/Choice';
import Filter from '../../components/Filter';
import InfiniteGrid from '../../components/InfiniteGrid';
import PageHeader from '../../components/PageHeader';
import { usePageTitle } from '../../hooks/usePageTitle';
import { yearOf } from '../../utils/titles';
import { filterCards } from './filterCards';

const PAGE_SIZE = 24;

/** Only the titles we have downloaded, with filters. The filters are in the address, so they can be shared. */
export default function AvailablePage() {
  usePageTitle('Available');
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = Object.fromEntries(searchParams);
  const found = filterCards(cards, filters);

  // Only genres and decades that exist for the chosen type
  const ofType = filterCards(cards, { type: filters.type });
  const genres = [...new Set(ofType.flatMap((c) => c.genres))].sort();
  const decades = [...new Set(ofType.map((c) => yearOf(c).slice(0, 3)).filter(Boolean))].sort().reverse();

  const setFilters = (changes) => {
    const next = Object.entries({ ...filters, ...changes }).filter(([, value]) => value);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="container mx-auto px-4 md:px-12 py-8 flex flex-col gap-6">
      <PageHeader title="Available">Films and series we already have, ready to watch.</PageHeader>

      <Choice
        options={{ '': 'All', movie: 'Movies', tv: 'TV Shows' }}
        value={filters.type ?? ''}
        onChange={(type) => setFilters({ type, genre: '', decade: '' })}
      />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Filter label="Genre" value={filters.genre ?? ''} onChange={(genre) => setFilters({ genre })}>
          <option value="">Any genre</option>
          {genres.map((g) => <option key={g}>{g}</option>)}
        </Filter>
        <Filter label="Decade" value={filters.decade ?? ''} onChange={(decade) => setFilters({ decade })}>
          <option value="">Any decade</option>
          {decades.map((d) => <option key={d} value={`${d}0`}>{d}0s</option>)}
        </Filter>
        <Filter label="Sort by" value={filters.sort ?? ''} onChange={(sort) => setFilters({ sort })}>
          <option value="">Highest rated</option>
          <option value="newest">Newest</option>
          <option value="name">Name</option>
        </Filter>
      </div>
      <p role="status" className="text-sm text-zinc-300">{found.length} {found.length === 1 ? 'title' : 'titles'}</p>

      <InfiniteGrid
        queryKey={['available', filters]}
        getPage={(page) => ({
          results: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
          page,
          total_pages: Math.ceil(found.length / PAGE_SIZE),
        })}
      />
    </div>
  );
}
