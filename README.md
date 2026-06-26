# Sport Insight — Frontend (React + Shadcn UI)

Public article platform + protected `/admin` CMS dashboard for Sport Insight.

## Stack

React + TypeScript (Vite) · Tailwind CSS v4 + Shadcn UI · React Router · TanStack Query · Axios (JWT + auto-refresh) · Zustand · TipTap (markdown editor) · react-markdown + highlight.js (rendering).

## Run

```bash
npm install
npm run dev      # http://localhost:5173
```

The dev server proxies `/api` and `/uploads` to the backend at `http://localhost:5080`
(see `vite.config.ts`). Start the backend first.

To point at a different API, set `VITE_API_BASE_URL` in `.env`.

## Build

```bash
npm run build    # tsc + vite build → dist/
```

## Test

Unit/component tests run with **Vitest** + Testing Library (jsdom).

```bash
npm test          # vitest run (CI)
npm run test:watch
```

## Deploy to Cloudflare Pages

The app builds to static files, so it deploys straight to Cloudflare Pages — no Docker needed.

**Pages project settings**

- Build command: `npm run build`
- Build output directory: `dist`
- Environment variable (Production): `VITE_API_BASE_URL = https://<your-backend>/api`
  — an **absolute** URL, because Pages has no proxy and the SPA calls the backend directly.

`public/_redirects` (`/* /index.html 200`) gives the SPA history-API routing so deep links /
refreshes don't 404. `wrangler.toml` is included for CLI / CI deploys:

```bash
npm run build
npx wrangler pages deploy dist
```

Since the SPA calls the backend cross-origin, the backend must:

- allow your Pages origin via CORS (`Cors__AllowCloudflarePages=true`, or list it in `Cors__Origins`);
- return **absolute** image URLs (`Storage__PublicBaseUrl=https://<your-backend>/uploads`).

## Docker

As an alternative to Pages, the frontend deploys **independently** of the backend (which lives in its own repo).

```bash
# Point BACKEND_URL at your running API, then:
docker compose up -d --build
# open http://localhost:8080

# …or build/run the image directly:
docker build -t sport-insight-web .
docker run -p 8080:80 -e BACKEND_URL=http://host.docker.internal:8080 sport-insight-web
```

Multi-stage build → **nginx** serving the SPA with history-API fallback. The proxy target
for `/api` + `/uploads` is rendered at container start from `BACKEND_URL`
(`default.conf.template`), so the same image works against any backend host.

## CI

`.github/workflows/ci.yml` runs on push / PR to `main`: install → **format check** →
**lint** → **test** → **build**.

## Lint & format

Linting uses **oxlint**; formatting uses **Prettier** (with `prettier-plugin-tailwindcss`
to sort Tailwind classes). Config: `.prettierrc.json`, `.prettierignore`, `.oxlintrc.json`.

```bash
npm run lint          # oxlint
npm run lint:fix      # oxlint --fix
npm run format        # prettier --write .
npm run format:check  # prettier --check . (use in CI)
```

VS Code formats on save via the Prettier extension and applies oxlint fixes
(`.vscode/settings.json`; recommended extensions in `.vscode/extensions.json`).
Generated `src/components/ui` files are excluded from Prettier.

### Git hooks (Husky)

A **pre-commit** hook (`.husky/pre-commit`) runs **lint-staged**, which applies
`prettier --write` + `oxlint` to staged files only and re-stages the result. Hooks install
automatically via the `prepare` script on `npm install`; run `npm run prepare` to set them up
manually.

## Structure

```
src/
  components/      shared UI (Navbar, ArticleCard, Markdown, CommentSection, admin/MarkdownEditor)
  components/ui/   Shadcn primitives
  layouts/         PublicLayout, AdminLayout
  pages/           public pages
  pages/admin/     CMS pages (Dashboard, ArticleEditor, Categories, Tags, Comments, Media)
  lib/             api client, query hooks, types
  store/           Zustand auth store
  theme/           light/dark provider
```

## Admin access

Sign in with the seeded backend admin (`admin@sportinsight.local` / `Admin#12345`),
then open `/admin`. Routes are guarded by `ProtectedRoute requireStaff`.
