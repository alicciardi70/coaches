# CoachMatch CT

A marketplace MVP for matching Connecticut hockey players and guardians with verified coaches. The frontend deploys to Netlify, while an existing Cloudflare Tunnel exposes a local SQLite API. Payments are intentionally excluded.

## Included

- Player-facing coach discovery and coaching-request flow
- Coach-facing matched-request and offer workflow
- Local SQLite database for coaches, players, rinks, requests, offers, and messages
- Reference PostgreSQL schema retained under `db/postgres/` for a future hosted-database migration
- Seed data for 58 Connecticut skating locations plus four demo coaches and three demo requests
- Netlify Functions API
- Responsive React/Vite interface

## Local setup

1. Run `pnpm install`.
2. Run `pnpm run db:init` to create and seed `data/coaches.db`.
3. Run `pnpm run dev` to start the API on port 8004 and the frontend on port 5178.
4. Open `http://localhost:5178`.

## Netlify setup

Set the Netlify build environment variable `VITE_API_BASE_URL=https://coaches-api.groceryscout.net`. The Cloudflare Tunnel maps that hostname to `http://127.0.0.1:8004`. The build command and SPA redirect are defined in `netlify.toml`.

## API routes

- `GET /api/rinks`
- `GET /api/coaches`
- `GET /api/requests`
- `POST /api/requests`
- `POST /api/offers`

Authentication is the next production milestone. The demo seed uses fixed UUIDs only to make testing predictable.
