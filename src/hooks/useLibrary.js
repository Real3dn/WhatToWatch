import { useQuery } from '@tanstack/react-query';

// Written by the private what-to-watch-admin app: {"titles": {"movie:27205": 1, "tv:1396": 62}}
async function getLibrary() {
  const res = await fetch('/library.json');
  if (!res.ok) throw new Error(`Library list answered ${res.status}`);
  return (await res.json()).titles;
}

/** Returns a function: (mediaType, id) => episodes we have, 1 for a film (0 = not available). */
export function useLibrary() {
  const { data } = useQuery({ queryKey: ['library'], queryFn: getLibrary });
  return (mediaType, id) => data?.[`${mediaType}:${id}`] ?? 0;
}
