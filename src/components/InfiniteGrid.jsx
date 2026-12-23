import { useEffect, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import MovieCard from './MovieCard';
import SkeletonCard from './SkeletonCard';
import Spinner from './Spinner';

const GRID = 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6 justify-items-center';

/**
 * A grid of posters that loads more while scrolling.
 * @param {function} getPage - (page number) => TMDB answer with results, page and total_pages
 */
export default function InfiniteGrid({ queryKey, getPage, mediaType }) {
  const endRef = useRef(null);
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, refetch } = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => getPage(pageParam),
    initialPageParam: 1,
    // TMDB refuses pages after 500
    getNextPageParam: ({ page, total_pages }) => (page < Math.min(total_pages, 500) ? page + 1 : undefined),
  });

  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && fetchNextPage(), { rootMargin: '400px' });
    observer.observe(endRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return <div className={GRID}>{Array.from({ length: 12 }, (_, i) => <SkeletonCard key={i} />)}</div>;
  }
  if (isError && !data) {
    return (
      <div className="text-center py-16 text-zinc-300">
        <p className="mb-4">The titles could not be loaded. Check your connection.</p>
        <button onClick={() => refetch()} className="min-h-11 px-6 rounded-md bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer">Try again</button>
      </div>
    );
  }

  // A title can move to the next page while you scroll, so TMDB sometimes sends it twice
  const items = [...new Map(data.pages.flatMap((page) => page.results).map((item) => [item.id, item])).values()];
  if (items.length === 0) {
    return <p className="text-center py-16 text-zinc-300">No titles match these filters. Try another year, rating or language.</p>;
  }
  return (
    <>
      <div className={GRID}>{items.map((item) => <MovieCard key={item.id} item={item} typeOverride={mediaType} />)}</div>
      <div ref={endRef}>{isFetchingNextPage && <Spinner className="py-8" />}</div>
    </>
  );
}
