# Athar API

Express + MongoDB REST API. See the root `README.md` for full setup.

```bash
npm install
cp .env.example .env     # then set ADMIN_KEY, MONGODB_URI, CORS_ORIGIN
npm run seed             # optional demo data
npm run dev
```

## Admin key
Read only from `.env` (`ADMIN_KEY`, or the older `ADMIN_API_KEY`). Admin routes expect `Authorization: Bearer <key>`.
`npm run setup` only creates `.env` from `.env.example` if it is missing; it never generates or changes a key.

## Endpoints
| Method | Path | Auth |
|---|---|---|
| GET | `/api/health` | – |
| GET | `/api/projects` (`page, limit, name, city, type, status, minPrice, maxPrice`) | – |
| GET | `/api/projects/:slug` · `/api/projects/:id/units` | – |
| POST | `/api/inquiries` | – |
| GET | `/api/admin/verify` | admin |
| POST | `/api/uploads` (multipart `images`) | admin |
| POST | `/api/projects` | admin |
| PUT | `/api/projects/:id` (partial update; send `tourUrl: null` to clear it) | admin |
| DELETE | `/api/projects/:id` (`?withUnits=true` also deletes its units; blocked if inquiries exist) | admin |
| GET | `/api/inquiries` | admin |
