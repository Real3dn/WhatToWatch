import { tmdbService } from '../../../services/tmdbService';
import InfiniteGrid from '../../../components/InfiniteGrid';
import PageHeader from '../../../components/PageHeader';
import { usePageTitle } from '../../../hooks/usePageTitle';

/** One of TMDB's film lists, for example feed="/movie/popular". */
export default function FeedPage({ feed, title, subtitle }) {
  usePageTitle(title);
  return (
    <div className="container mx-auto px-4 md:px-12 py-8 flex flex-col gap-6">
      <PageHeader title={title}>{subtitle}</PageHeader>
      <InfiniteGrid queryKey={['feed', feed]} getPage={(page) => tmdbService.getFeed(feed, page)} mediaType="movie" />
    </div>
  );
}
