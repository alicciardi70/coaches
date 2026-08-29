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

1. Run `pnpm install`.
2. Link the project with `pnpm exec netlify link`.
3. Run `pnpm exec netlify database init --yes` if the linked site does not have a database.
4. Run `pnpm run db:migrate` to apply schema and seed migrations locally.
5. Run `pnpm run dev` for the full Netlify environment, or `pnpm run dev:web` for the UI demo.

## Netlify setup

The project uses Netlify Database via `@netlify/database`; Netlify supplies the correct branch-specific connection string. SQL migrations live under `netlify/database/migrations/` and are automatically applied during deploy. The build command and redirects are defined in `netlify.toml`.

## API routes

- `GET /api/rinks`
- `GET /api/coaches`
- `GET /api/requests`
- `POST /api/requests`
- `POST /api/offers`

Authentication is the next production milestone. The demo seed uses fixed UUIDs only to make testing predictable.
