## Proud Colab Dashboard Next

Generic Next.js dashboard scaffold for Proud Colab. The project mirrors the
reference app's frontend stack and overall structure while staying
backend-agnostic so it can later integrate with a Django API.

## Stack
- Next.js 16 with the App Router
- React 19 and TypeScript
- Tailwind CSS 4
- React Query and next-themes
- Local UI primitives and a single-page scaffold

## Project Shape
- `app/` for routes and layouts
- `components/` for UI and shell pieces
- `lib/` for shared frontend utilities
- `hooks/` for future reusable client hooks
- `types/` for shared frontend types

## Development
Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment
Copy `.env.example` to `.env.local` when you are ready to define environment
values.

Current variables are placeholders for a future Django integration:
- `NEXT_PUBLIC_API_BASE_URL`
- `NEXT_PUBLIC_APP_URL`

They are not required for the current scaffold to run.

## Available Scripts
- `npm run dev` starts the development server
- `npm run lint` runs ESLint
- `npm run build` creates a production build
- `npm run start` serves the production build

## Notes
- The scaffold intentionally avoids shipping API proxy routes or backend-specific
  auth logic until the Django architecture is decided.
- The app currently exposes a single base route at `/`.

## Deployment
Any standard Next.js hosting target will work once runtime environment variables
and backend integration details are defined.

## Docs
Long-form documentation lives in [`docs/`](docs/):
- [`docs/clerk-integration.md`](docs/clerk-integration.md) — Clerk headless auth wiring, env vars, backend prerequisites, and the per-screen integration map.
