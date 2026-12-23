import { useQuery, useQueryClient } from '@tanstack/react-query';

const PASSCODE_KEY = 'marks-passcode';

async function getMarks() {
  const res = await fetch('/api/marks');
  if (!res.ok) throw new Error('Shared lists are unavailable');
  return res.json();
}

// Saves one change. Asks for the friends' passcode the first time, or again if it was wrong.
// Returns the updated lists, or null if the person cancelled.
async function saveMark(change) {
  let question = 'Enter the friends passcode to change the shared lists:';
  for (;;) {
    const passcode = localStorage.getItem(PASSCODE_KEY) || window.prompt(question);
    if (!passcode) return null;

    const res = await fetch('/api/marks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...change, passcode }),
    });
    if (res.status === 401) {
      localStorage.removeItem(PASSCODE_KEY);
      question = 'Wrong passcode. Try again:';
      continue;
    }
    if (!res.ok) throw new Error('Could not save');
    localStorage.setItem(PASSCODE_KEY, passcode);
    return res.json();
  }
}

/**
 * The "watch later" and "watched" lists shared by everyone who uses the site.
 * `list` is "watchLater" or "watched". Items need id and media_type.
 */
export function useMarks() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['marks'],
    queryFn: getMarks,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true, // pick up friends' changes when returning to the tab
  });

  // TMDB reuses IDs between films and series, so always compare the type too
  const isMarked = (list, item) =>
    Boolean(data?.[list].some((m) => m.id === item.id && m.media_type === item.media_type));

  // Resolves to true if saved, false if cancelled or failed
  const setMark = async (list, item, marked) => {
    // Detail pages pass the full TMDB record (reviews, images...); send only what a card needs
    const { id, media_type, title, name, poster_path, vote_average, release_date, first_air_date } = item;
    const card = { id, media_type, title, name, poster_path, vote_average, release_date, first_air_date };
    try {
      const lists = await saveMark({ list, item: card, marked });
      if (!lists) return false;
      await queryClient.cancelQueries({ queryKey: ['marks'] }); // an older read must not overwrite this
      queryClient.setQueryData(['marks'], lists);
      return true;
    } catch {
      window.alert('Could not save to the shared list. Please try again.');
      return false;
    }
  };

  const toggleMark = (list, item) => setMark(list, item, !isMarked(list, item));

  return { watchLater: data?.watchLater ?? [], watched: data?.watched ?? [], isLoading, isError, isMarked, setMark, toggleMark };
}
