# LinkForge

LinkForge is a small URL shortener with a React interface and an Express API. The API stores links in memory, so links are cleared whenever the server restarts. It is a local development starter, not a durable production service.

## Requirements

- Node.js 20 or newer (LTS recommended)
- npm

## Run locally

```sh
npm install
npm run dev
```

Open the local address printed by the frontend development server. Vite proxies API requests and short-link visits to Express on port `3001`.

Run `npm test` to execute the API suite. For a production-style local run, use `npm run build` followed by `npm start`; Express then serves the built client and API on port `3001`.

## API

The API is served under `/api`:

| Method and path | Behavior |
| --- | --- |
| `GET /api/urls` | Returns `{ "urls": [...] }` with links created during this server run. |
| `POST /api/urls` | Accepts `{ "url": "https://example.com/path" }`; returns `201` and the created link. Invalid or non-HTTP(S) URLs return `400`. |
| `GET /:id` | Redirects to the saved destination and increments its click count. Unknown IDs return `404`. |

Example:

```sh
curl -X POST http://localhost:3001/api/urls \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://example.com"}'
```

## Configuration and development

The server uses port `3001` by default; set `PORT` to use another port. Set `PUBLIC_BASE_URL` when generated links should use a specific public origin. Keep credentials and local settings out of Git, and never commit `.env` files.

Keep React UI code in `client/`, Express routes and application setup in `server/`, and automated checks in `tests/`. Use focused modules, two-space JavaScript indentation, `camelCase` for functions and variables, and `PascalCase` for React components. Add tests for URL validation, redirects, and UI behavior when changing those features.
