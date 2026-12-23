import { useEffect, useRef } from 'react';
import { useFriendPrompt } from '../store/useFriendPrompt';

const FIELD = 'mt-1 w-full bg-zinc-900 border border-zinc-600 rounded-md px-3 py-2.5 text-base text-white focus:outline-none focus:border-red-500';

function FriendForm({ request }) {
  const dialogRef = useRef(null);
  const { needName, error, name, passcode, answer } = request;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    answer({ passcode: form.get('passcode'), name: (form.get('name') ?? name ?? '').trim().normalize() });
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={() => answer(null)}
      aria-labelledby="friend-title"
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-xl bg-zinc-950 border border-zinc-700 p-6 text-white backdrop:bg-black/75"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <h2 id="friend-title" className="text-xl font-bold">{needName ? 'Vote with your friends' : 'Change the shared lists'}</h2>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        {needName && (
          <label className="text-sm text-zinc-300">
            Your nickname
            <input name="name" defaultValue={name} required maxLength={20} pattern="[^\|]*[^\|\s][^\|]*" title="Up to 20 characters, without |" autoFocus autoComplete="nickname" className={FIELD} />
            <span className="block mt-1 text-xs text-zinc-400">
              Anyone who opens this site can see it next to your votes, so don&apos;t use your full name.
            </span>
          </label>
        )}
        <label className="text-sm text-zinc-300">
          Friends passcode
          <input name="passcode" defaultValue={passcode} required autoFocus={!needName} autoComplete="off" autoCapitalize="none" spellCheck={false} className={FIELD} />
        </label>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => answer(null)} className="px-4 py-2.5 rounded-md text-zinc-300 hover:text-white cursor-pointer">
            Cancel
          </button>
          <button className="px-5 py-2.5 rounded-md bg-red-600 hover:bg-red-700 font-bold cursor-pointer">Continue</button>
        </div>
      </form>
    </dialog>
  );
}

/** Asks for the passcode and nickname when useFriendPrompt requests them, and shows its notices. */
export default function FriendDialog() {
  const { request, notice, setNotice } = useFriendPrompt();

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 6000);
    return () => clearTimeout(timer);
  }, [notice, setNotice]);

  return (
    <>
      {request && <FriendForm request={request} />}
      <p role="status" className={notice ? 'fixed bottom-4 inset-x-4 z-50 mx-auto max-w-md rounded-md bg-red-700 px-4 py-3 text-center text-sm font-semibold' : 'sr-only'}>
        {notice}
      </p>
    </>
  );
}
