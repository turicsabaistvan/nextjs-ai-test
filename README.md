# Next.js Full-Stack Starter
[![01 - AI Feature Implementation & Pages Deploy](https://github.com/turicsabaistvan/nextjs-ai-test/actions/workflows/01-ai-feature.yml/badge.svg)](https://github.com/turicsabaistvan/nextjs-ai-test/actions/workflows/01-ai-feature.yml)

[![02 - CI Test & Self-Healing Loop](https://github.com/turicsabaistvan/nextjs-ai-test/actions/workflows/02-ci-test-and-heal.yml/badge.svg)](https://github.com/turicsabaistvan/nextjs-ai-test/actions/workflows/02-ci-test-and-heal.yml)

[![03 - Build and Push Docker Image](https://github.com/turicsabaistvan/nextjs-ai-test/actions/workflows/03-build-push-image.yml/badge.svg)](https://github.com/turicsabaistvan/nextjs-ai-test/actions/workflows/03-build-push-image.yml)

[![04 - Hetzner Server Provision](https://github.com/turicsabaistvan/nextjs-ai-test/actions/workflows/04-hetzner-infra.yml/badge.svg)](https://github.com/turicsabaistvan/nextjs-ai-test/actions/workflows/04-hetzner-infra.yml)

A production-ready starter built with:

- **Next.js 16** (App Router) and **TypeScript** in strict mode
- **SQLite** via the built-in `node:sqlite` module, with parameterized queries
- **Vitest** for unit and integration tests
- **Playwright** for end-to-end tests
- **ESLint** (flat config) for code quality
- A multi-stage **Docker** image using Next.js `output: "standalone"`

## Requirements

- Node.js **22.13+** (18+ has no stable `node:sqlite`)
- npm 10+

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The homepage shows the
application status and the number of rows in the SQLite `items` table.

The SQLite database is created on first use at `data/app.db`. Override the
location with the `DATABASE_PATH` environment variable (use `:memory:` for an
ephemeral database).

## API

`GET /api/health` returns:

```json
{ "status": "ok", "timestamp": "2026-01-01T00:00:00.000Z" }
```

## Quality gates

```bash
npm run lint        # ESLint, zero warnings allowed
npm run typecheck   # tsc --noEmit (also: npx tsc --noEmit)
npm test            # Vitest unit/integration tests
npm run test:e2e    # Playwright E2E tests
```

Playwright needs a browser once per machine:

```bash
npx playwright install chromium
```

## Database helper

`src/lib/db/index.ts` exposes `createDatabase`, `getDatabase`, `insertItem`,
`listItems`, `countItems`, and `initializeDatabase`. Every query that accepts
user input uses bound parameters.

## Docker

```bash
docker build -t nextjs-ai-test .
docker run --rm -p 3000:3000 nextjs-ai-test
```

The image runs the standalone Next.js server as a non-root user with a
writable `/app/data` directory for SQLite.
