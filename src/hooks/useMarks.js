import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useFriendPrompt } from '../store/useFriendPrompt';
import { useAppStore } from '../store/useAppStore';
import { refOf, toCard } from '../utils/titles';

const PASSCODE_KEY = 'marks-passcode';

async function getMarks() {
  const res = await fetch('/api/marks');
  if (!res.ok) throw new Error('Shared lists are unavailable');
  return res.json();
}

// Saves one change. Asks for the friends' passcode (and a nickname, for votes) the first time,
// or again if the passcode was wrong. Returns the updated lists, or null if the person cancelled.
async function save(change) {
  const needName = 'vote' in change;
  let error = '';
  for (;;) {
    let friend = { passcode: localStorage.getItem(PASSCODE_KEY), name: useAppStore.getState().nickname };
    if (error || !friend.passcode || (needName && !friend.name)) {
      friend = await useFriendPrompt.getState().ask({ ...friend, needName, error });
      if (!friend) return null;
    }
    const { passcode, name } = friend;
    const res = await fetch('/api/marks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...change, passcode, ...(needName && { name }) }),
    });
    if (res.status === 401) {
      localStorage.removeItem(PASSCODE_KEY);
      if (needName) useAppStore.setState({ nickname: name });
      error = 'That passcode is not right. Ask the friend who shared this site.';
      continue;
    }
    if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || 'Could not save');
    localStorage.setItem(PASSCODE_KEY, passcode);
    if (needName) useAppStore.setState({ nickname: name });
    return res.json();
  }
}

// The same window asks for the nickname. Votes already cast stay under the old one.
export async function changeNickname() {
  const { nickname } = useAppStore.getState();
  const friend = await useFriendPrompt.getState().ask({ needName: true, name: nickname, passcode: localStorage.getItem(PASSCODE_KEY) });
  if (!friend) return;
  localStorage.setItem(PASSCODE_KEY, friend.passcode);
  useAppStore.setState({ nickname: friend.name });
}

/**
 * The "watch later" and "watched" lists shared by everyone who uses the site, and the votes on them.
 * `list` is "watchLater" or "watched". Items need id and media_type.
 * With `live`, friends' changes appear within seconds while the page is open.
 */
export function useMarks({ live = false } = {}) {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['marks'],
    queryFn: getMarks,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true, // pick up friends' changes when returning to the tab
    refetchInterval: live && 8000,
  });

  const isMarked = (list, item) => Boolean(data?.[list].some((m) => refOf(m) === refOf(item)));

  // Resolves to true if saved, false if cancelled or failed
  const saveAndShow = async (change) => {
    try {
      const lists = await save(change);
      if (!lists) return false;
      await queryClient.cancelQueries({ queryKey: ['marks'] }); // an older read must not overwrite this
      queryClient.setQueryData(['marks'], lists);
      return true;
    } catch (err) {
      const offline = err instanceof TypeError; // fetch could not reach the server
      useFriendPrompt.getState().setNotice(`${offline ? 'No connection' : err.message}. Nothing was changed, please try again.`);
      return false;
    }
  };

  const setMark = (list, item, marked) => saveAndShow({ list, item: toCard(item), marked });
  const toggleMark = (list, item) => setMark(list, item, !isMarked(list, item));
  // value: "yes", "no", or null to take the vote back
  const setVote = (item, value) => saveAndShow({ item: { id: item.id, media_type: item.media_type }, vote: value });

  return {
    watchLater: data?.watchLater ?? [],
    watched: data?.watched ?? [],
    votes: data?.votes ?? {},
    isLoading, isError, isMarked, setMark, toggleMark, setVote,
  };
}
