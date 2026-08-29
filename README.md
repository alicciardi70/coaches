# CoachMatch CT

A Netlify-ready marketplace MVP for matching Connecticut hockey players and guardians with verified coaches. Payments are intentionally excluded.

## Included

- Player-facing coach discovery and coaching-request flow
- Coach-facing matched-request and offer workflow
- PostgreSQL schema for users, coaches, players, rinks, requests, offers, availability, messaging, and reviews
- Seed data for 58 Connecticut skating locations plus four demo coaches and three demo requests
- Netlify Functions API
- Responsive React/Vite interface

## Local setup

1. Create a PostgreSQL database named `coaches` (a Netlify DB/Neon database works well).
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. Run `npm install`.
4. Run `npm run db:migrate` and `npm run db:seed`.
5. Run `npm run dev` for the full Netlify environment, or `npm run dev:web` for the UI demo.

## Netlify setup

Add `DATABASE_URL` as a Netlify environment variable. The build command and redirects are defined in `netlify.toml`. Apply the migration and seed once against the production database before using live API routes.

## API routes

- `GET /api/rinks`
- `GET /api/coaches`
- `GET /api/requests`
- `POST /api/requests`
- `POST /api/offers`

Authentication is the next production milestone. The demo seed uses fixed UUIDs only to make local testing predictable.
