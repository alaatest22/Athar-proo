# Athar client

React 19 + Vite + React Router. See the root `README.md` for full setup.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm test
```

Routes: `/` (public) · `/projects/:slug` (project page) · `/admin/login` · `/admin` (protected).
API base URL: `VITE_API_URL` (default `/api`, proxied to the backend in development).
