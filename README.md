# url shortener

Paste a long url, get a short one, watch the clicks add up.

NestJS + Prisma + PostgreSQL on the back, Next.js + Tailwind on the front.

## run it

```
make up
```

Then open http://localhost:3000 (api lives on http://localhost:8000).

No make around? `cp .env.example .env && docker compose up --build` starts the same stack
in the foreground. `make clean` removes everything docker created for the project.

## develop

Postgres in docker, both apps from source with hot reload:

```
make install
make db
make back    # terminal 1
make front   # terminal 2
```

Plain `make` lists the rest.

## tests

```
make test
```

No database needed: domain rules and the create/resolve scenario are unit-tested,
one e2e drives the real HTTP stack against an in-memory repository, and the
frontend form reducer has its own units.

Deliberate gap: the Prisma adapter (a thin translation layer, including the
P2002 → "slug taken" mapping) was verified by hand, not by an integration
suite — keeping the test run free of infrastructure felt worth more here.

## decisions worth a line

- insert-and-retry on the unique index instead of check-then-insert: no race window
- slugs are case-insensitive (lowercased on the way in); a few root paths are reserved
- domain error codes (`invalid_url`, `slug_taken`, ...) map to statuses in one exception filter
- api types are hand-copied on the frontend: a shared package is not worth it for three endpoints
- design tokens in `globals.css` (light and dark); no component library — one screen does not earn primitives
- env vars have no fallbacks: compose, the backend and the frontend all fail fast when one is missing
