import { useQuery } from '@tanstack/react-query';
import { getRtScore } from '../services/wikidataService';

const DAY = 24 * 60 * 60 * 1000;

/** The real Rotten Tomatoes score, like "83%". Nothing while loading or if no score is known. */
export function useRtScore(mediaType, id) {
  const { data } = useQuery({
    queryKey: ['rtScore', mediaType, id],
    queryFn: () => getRtScore(mediaType, id),
    enabled: !!id,
    staleTime: DAY,
    gcTime: DAY,
  });
  return data;
}
