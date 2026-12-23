import { useQuery } from '@tanstack/react-query';
import { getRtScore } from '../services/wikidataService';

const DAY = 24 * 60 * 60 * 1000;

/** The real Rotten Tomatoes score, like "83%". Nothing while loading or if no score is known. */
export function useRtScore(mediaType, id) {
  const { data } = useQuery({
    queryKey: ['rtScore', mediaType, id],
    queryFn: () => getRtScore(mediaType, id),
    enabled: !!id,
    // When busy, Wikidata refuses requests for about 10 seconds. Cards that fail together retry in one request.
    retry: 3,
    retryDelay: (attempt) => 11_000 * (attempt + 1),
    staleTime: DAY,
    gcTime: DAY,
  });
  return data;
}
