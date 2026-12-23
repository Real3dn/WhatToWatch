# What To Watch improvement plan (24 December 2026)

**Goal:** two or more friends open the site and leave with one title they all want to watch.

## What the review found

| # | Problem | Cause |
|---|---|---|
| 1 | Friends can share a list but can't choose from it | Nothing records who wants to watch what |
| 2 | On phones, tapping a poster can change the shared list by accident | The hover buttons are invisible on touch screens but still react |
| 3 | A favourite film also marks the series with the same number | TMDB reuses IDs between films and series; favourites compared the ID only |
| 4 | The passcode question can silently fail | `window.prompt` is blocked inside some chat apps, where shared links open |
| 5 | Typing a search fills the Back button with every letter | Each key press added a history entry |
| 6 | Sorting Discover by newest, revenue or rating misbehaves | Names TMDB doesn't know (`release_date`), revenue on series, ratings from a handful of votes |
| 7 | One failed feed replaces the whole home page with an error | Any error counted as a total failure |
| 8 | Detail pages download full-size images | `original` size was used everywhere |
| 9 | Genres on detail pages can't be clicked (TODO 5) | Never linked. Discover filters were not in the address, so they couldn't be |
| 10 | Some grey text has no colour of its own | Colours such as `zinc-550` don't exist in Tailwind |
| 11 | Four list pages are copies of one another | Copy and paste |

## Plan

- [x] **1. Votes in the shared lists API**: yes/no per person for each Watch Later title, safe when two people click together.
- [x] **2. Decide page**: vote one title at a time, then see what everyone wants and pick one.
- [x] **3. A proper passcode window** (4), which also asks for a nickname.
- [x] **4. Fixes** (2, 3, 5, 6, 7, 8, 9, 10).
- [x] **5. Clean-up** (11): one feed page, unused files and packages removed.
- [x] **6. Test with a fake database, update the README, commit.**

## Decisions

- Voting covers the **Watch Later** list only. It is already the group's shortlist, so there is no second list to manage.
- No accounts. The passcode proves you are a friend; the nickname only labels your votes. Anyone with the passcode could vote under another nickname, which is fine between friends.
- Reading stays public, so nicknames and votes are visible to anyone who opens the site. The window says so.

## Added while working

- Each person ticks who is watching, so the votes of a friend who isn't there don't count.
- The home page starts with the shared Watch Later list.
- The carousel arrows had the same fault as the poster buttons (2): invisible on touch screens but still clickable.
- Actor ages ignored whether the birthday had passed, and kept counting after a death.
- The page text can be selected and copied (TODO 2), and the actor page has no scroll bar under the films (TODO 1).
