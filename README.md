# eFootball Protocol

eFootball Protocol is a React + Vite tournament dashboard for running a small eFootball league. It combines a live standings table, round-by-round fixtures, tournament rules, and playoff projections in a single cyber-themed interface.

## Features

- Live standings table backed by Supabase
- Round-based fixture browser with completion status
- Password-gated admin mode for editing standings and toggling fixture status
- Top-4 playoff projection based on current league table
- Tailwind CSS v4 styling with a terminal / neon broadcast look
- Realtime sync for `teams` and `fixtures` updates

## Tech Stack

- React 19
- Vite 7
- Tailwind CSS 4
- Supabase JavaScript client
- ESLint 9

## Project Structure

```text
.
|-- public/
|   |-- bg-video.mp4
|-- src/
|   |-- assets/
|   |-- components/
|   |   |-- FixturesNode.jsx
|   |   |-- PlayoffsProtocol.jsx
|   |   |-- RulesDatabase.jsx
|   |   |-- RulesPanel.jsx
|   |   |-- StandingsProtocol.jsx
|   |   `-- StatusScanner.jsx
|   |-- data/
|   |   |-- fullFixtures.json
|   |   `-- teams.json
|   |-- lib/
|   |   `-- supabaseClient.js
|   |-- App.jsx
|   |-- index.css
|   `-- main.jsx
|-- .vercel/
|-- supabase-setup.sql
|-- test-supabase.mjs
|-- package.json
`-- vite.config.js
```

## Main App Sections

- `StatusScanner`: top status banner
- `StandingsProtocol`: league table, admin editing, and points calculation
- `FixturesNode`: 10-round fixture list and fixture status syncing
- `RulesPanel` and `RulesDatabase`: visible rules panel plus modal rules view
- `PlayoffsProtocol`: semi-final projections for the current top four teams

## Data Model

The frontend expects two Supabase tables:

### `teams`

Used by the standings table.

```sql
create table public.teams (
  id integer primary key,
  name text not null,
  played integer default 0,
  wins integer default 0,
  draws integer default 0,
  losses integer default 0,
  gd integer default 0,
  points integer default 0
);
```

### `fixtures`

Used by the fixtures panel to persist match completion status.

```sql
create table public.fixtures (
  id integer primary key,
  status text not null default 'UPCOMING'
);
```

The app also expects realtime enabled for both tables if you want live sync between clients.

## Environment Variables

Create a `.env.local` file with:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_ADMIN_PASSWORD=choose_a_passcode_for_admin_mode
```

The Supabase variables are read in `src/lib/supabaseClient.js`. `VITE_ADMIN_PASSWORD` is used by the standings UI to unlock admin mode.

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Add the environment variables shown above.

3. Create the `teams` and `fixtures` tables in Supabase.

4. Start the dev server:

```bash
npm run dev
```

## Available Scripts

- `npm run dev` starts the Vite development server
- `npm run build` creates a production build
- `npm run preview` previews the production build locally
- `npm run lint` runs ESLint

## Notes

- Admin mode now uses a frontend password prompt via `VITE_ADMIN_PASSWORD`. This is a light client-side gate, not full authentication.
- `src/data/fullFixtures.json` contains the full 30-match schedule used to seed and display fixtures.
- `src/data/teams.json` contains starter team data, though the standings component currently seeds its own initial team list in code.
- `supabase-setup.sql` only includes the checked-in `teams` setup, so the `fixtures` table still needs to be created separately unless you extend that SQL yourself.
- `.vercel/project.json` indicates the project is linked to Vercel for deployment.
