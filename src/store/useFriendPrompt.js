import { create } from 'zustand';

/**
 * Lets code outside React ask for the friends' passcode and a nickname, shown by FriendDialog.
 * window.prompt can't do this: some chat apps block it in the browser they open links with.
 */
export const useFriendPrompt = create((set) => ({
  request: null, // { needName, error, name, passcode, answer }
  notice: '',

  // Resolves to { passcode, name }, or null if the person cancelled
  ask: (options) =>
    new Promise((resolve) => {
      const answer = (value) => {
        set({ request: null });
        resolve(value);
      };
      set((state) => {
        state.request?.answer(null);
        return { request: { ...options, answer } };
      });
    }),
  setNotice: (notice) => set({ notice }),
}));
