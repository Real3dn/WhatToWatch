import { useQueries } from '@tanstack/react-query';
import { tmdbService } from '../../../services/tmdbService';
import HeroBanner from '../components/HeroBanner';
import SectionCarousel from '../../../components/SectionCarousel';
import { useMarks } from '../../../hooks/useMarks';
import { usePageTitle } from '../../../hooks/usePageTitle';

const SHELVES = [
  { title: 'Trending Movies', feed: '/trending/movie/week', type: 'movie' },
  { title: 'Trending TV Shows', feed: '/trending/tv/week', type: 'tv' },
  { title: 'Popular Movies', feed: '/movie/popular', type: 'movie' },
  { title: 'Top Rated Movies', feed: '/movie/top_rated', type: 'movie' },
  { title: 'Upcoming Movies', feed: '/movie/upcoming', type: 'movie' },
  { title: 'Now Playing Movies', feed: '/movie/now_playing', type: 'movie' },
];

export default function HomePage() {
  usePageTitle('');
  const { watchLater } = useMarks();
  const feeds = useQueries({
    queries: SHELVES.map(({ feed }) => ({
      queryKey: ['shelf', feed],
      queryFn: async () => (await tmdbService.getFeed(feed)).results,
    })),
  });

  // One failed shelf is left out; only when all fail is there nothing to show
  if (feeds.every((f) => f.isError)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4 gap-4">
        <h1 className="text-xl font-bold">The movie database can&apos;t be reached</h1>
        <p className="text-sm text-zinc-300 max-w-md">Check your internet connection, then try again.</p>
        <button
          onClick={() => feeds.forEach((f) => f.refetch())}
          className="min-h-11 bg-red-600 hover:bg-red-700 text-white font-semibold px-6 rounded-md transition-colors cursor-pointer"
        >
          Try again
        </button>
      </div>
    );
  }

  const [trending, , popular] = feeds;
  const featured = trending.data?.[0] ?? (trending.isError ? popular.data?.[0] : undefined);

  return (
    <div className="relative overflow-hidden bg-neutral-900 pb-12 -mt-20">
      <HeroBanner movie={featured} isLoading={!featured} />

      <div className="relative z-20 md:-mt-16 flex flex-col gap-2">
        {watchLater.length > 0 && <SectionCarousel title="Our Watch Later list" items={watchLater} />}
        {SHELVES.map(({ title, type }, i) => !feeds[i].isError && (
          <SectionCarousel key={title} title={title} items={feeds[i].data} isLoading={feeds[i].isLoading} typeOverride={type} />
        ))}
      </div>
    </div>
  );
}
