# What To Watch

A premium Netflix-inspired Movie Discovery web application built with React, Vite, Tailwind CSS, and TanStack Query. Designed for portfolio demonstration.

## Features

- **Dynamic Homepage**: High-impact hero banner, trailer video modal overlay, and scrolling category carousels.
- **Advanced Search**: Live search with category breakdown (Movies, TV Shows, People) and persistent search history.
- **Discovery Engine**: Custom genre toggles with infinite scroll pagination, language filters, release year, and ratings thresholds.
- **Zustand State Store**: Synchronized and persisted Watchlist and Favorites items in LocalStorage.
- **Deep Integrations**: Actor biographies, complete TV/Movie details, interactive carousels, and real ratings from IMDb, Rotten Tomatoes and Metacritic.

## Tech Stack

- **Framework**: React 19 + Vite
- **Routing**: React Router v7
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand
- **Data Fetching**: Axios + TanStack Query (React Query)
- **Quality Tools**: ESLint + Prettier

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

4. Build for production:
   ```bash
   npm run build
   ```

## Ratings

- **Cards**: Rotten Tomatoes scores come from [Wikidata](https://www.wikidata.org) (free, no key).
- **Detail pages**: Rotten Tomatoes, Metacritic and IMDb come from [OMDb](https://www.omdbapi.com) (free key, 1,000 requests a day), with Wikidata as backup for Rotten Tomatoes.

If no source has a score, none is shown. Most series have no Rotten Tomatoes score in either source.

## "Available" badge

Titles listed in `public/library.json` get an "Available" badge. The private what-to-watch-admin app
writes that file. It holds only TMDB IDs and episode counts, and everyone who opens the site can read it.

## Shared lists (Watch Later / Watched)

Everyone sees the same two lists. Reading is public; changing them needs a passcode.
`api/marks.js` runs as a Vercel Function and stores the lists in Upstash Redis.

1. In the Vercel project, open **Storage** and add **Upstash Redis** (free plan). This sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. Under **Settings > Environment Variables**, add `MARKS_PASSCODE` with a long passphrase to give your friends.
3. Redeploy.

To use the lists with `npm run dev`, put the same three variables in `.env.local`.
Never start their names with `VITE_`: that would publish them in the browser code.
