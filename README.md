# What To Watch

A site for friends who can't agree on a film. Browse films and series, put the good ones on a shared Watch Later list, vote on them, and let the site pick from what everyone wants.

## Features

- **Decide**: everyone votes on the shared Watch Later list from their own phone. Results update within seconds. Tick who is watching tonight, then draw one of the titles everyone wants.
- **Available**: only the titles we already have, by type, genre and decade.
- **Our Lists**: Watch Later and Watched, shared by everyone who uses the site.
- **Discover**: filter by genre, year, rating and original language. The filters are in the address, so you can send someone a link to them.
- **Search**: films, series and people.
- **Details**: trailer, cast, reviews, and real ratings from IMDb, Rotten Tomatoes and Metacritic.
- **Favorites**: private, saved in your browser only.

## Tech Stack

- **Framework**: React 19 + Vite
- **Routing**: React Router v7
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand
- **Data Fetching**: Axios + TanStack Query (React Query)
- **Quality Tools**: ESLint, Node's test runner

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env.local` file with your TMDB API Key:
   ```env
   VITE_TMDB_API_KEY=your_api_key_here
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Check your changes:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

## Ratings

- **Cards**: Rotten Tomatoes scores come from [Wikidata](https://www.wikidata.org) (free, no key).
- **Detail pages**: Rotten Tomatoes, Metacritic and IMDb come from [OMDb](https://www.omdbapi.com) (free key, 1,000 requests a day), with Wikidata as backup for Rotten Tomatoes.

If no source has a score, none is shown. Most series have no Rotten Tomatoes score in either source.

## "Available" badge

Titles listed in `public/library.json` get an "Available" badge. The private what-to-watch-admin app
writes that file. It holds only TMDB IDs and episode counts, and everyone who opens the site can read it.

The **Available** page needs names and posters too, so `availableCards.js` asks TMDB for them each time the site is
built. If TMDB can't be reached, the build stops and the old site stays online. After changing `library.json`,
commit and push it to update the page.

## Shared lists and votes

Everyone sees the same two lists. Reading is public; changing them or voting needs a passcode.
`api/marks.js` runs as a Vercel Function and stores the lists in Upstash Redis.

**Votes** belong to a nickname that each person chooses. There are no accounts, so anyone with the passcode could
use someone else's nickname. Nicknames and votes are visible to everyone who opens the site: don't use full names.
A title's votes are gone when it leaves the Watch Later list. MovieFlow, the local film browser, reads the list and the votes too.

1. In the Vercel project, open **Storage** and add **Upstash Redis** (free plan). This sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. Under **Settings > Environment Variables**, add `MARKS_PASSCODE` with a long passphrase to give your friends.
3. Redeploy.

To use the lists with `npm run dev`, put the same three variables in `.env.local`.
Never start their names with `VITE_`: that would publish them in the browser code.

**Careful:** with the live values in `.env.local`, clicking around in `npm run dev` changes the real lists.

## Where things are

```
api/marks.js                 Shared lists and votes (runs on the server)
availableCards.js            Collects the Available page's titles during the build
src/features/decide/         Voting page; ranking.js decides the order
src/features/discover/       Filters; discoverParams.js turns them into a TMDB request
src/features/movies|tv|...   One folder for each kind of page
src/hooks/useMarks.js        Reads and changes the shared lists
src/store/useAppStore.js     What this browser remembers (favorites, history, nickname)
test/                        Tests, with an in-memory stand-in for Redis
docs/                        Plans, with what was found and why
```
