import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Spinner from '../components/Spinner';

// Lazy load pages for performance optimization & code-splitting
const HomePage = lazy(() => import('../features/home/pages/HomePage'));
const MovieDetailPage = lazy(() => import('../features/movies/pages/MovieDetailPage'));
const TvDetailPage = lazy(() => import('../features/tv/pages/TvDetailPage'));
const ActorDetailPage = lazy(() => import('../features/actors/pages/ActorDetailPage'));
const SearchPage = lazy(() => import('../features/search/pages/SearchPage'));
const GenresPage = lazy(() => import('../features/discover/pages/GenresPage'));
const FeedPage = lazy(() => import('../features/movies/pages/FeedPage'));
const AvailablePage = lazy(() => import('../features/available/AvailablePage'));
const DecidePage = lazy(() => import('../features/decide/DecidePage'));
const FavoritesPage = lazy(() => import('../features/list-manager/pages/FavoritesPage'));
const WatchlistPage = lazy(() => import('../features/list-manager/pages/WatchlistPage'));
const NotFoundPage = lazy(() => import('../components/NotFoundPage'));

const FEEDS = [
  { path: 'trending', feed: '/trending/movie/week', title: 'Trending', subtitle: "This week's most viewed films." },
  { path: 'popular', feed: '/movie/popular', title: 'Popular Movies', subtitle: 'What people are looking at right now.' },
  { path: 'top-rated', feed: '/movie/top_rated', title: 'Top Rated Movies', subtitle: 'The highest rated films on TMDB.' },
  { path: 'upcoming', feed: '/movie/upcoming', title: 'Upcoming Movies', subtitle: 'New and coming soon in cinemas.' },
];

export default function AppRoutes() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="movie/:id" element={<MovieDetailPage />} />
          <Route path="tv/:id" element={<TvDetailPage />} />
          <Route path="person/:id" element={<ActorDetailPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="genres" element={<GenresPage />} />
          <Route path="available" element={<AvailablePage />} />
          <Route path="decide" element={<DecidePage />} />
          {FEEDS.map(({ path, ...feed }) => <Route key={path} path={path} element={<FeedPage {...feed} />} />)}
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="watchlist" element={<WatchlistPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
