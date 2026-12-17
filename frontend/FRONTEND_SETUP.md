# LearnHub frontend

Use Node.js 22.19 or newer in the Node 22 line and npm. Run these commands in `frontend` on a fresh checkout with npm registry access.

```powershell
npm ci
npm run dev
```

Open [LearnHub](http://localhost:5173). The gateway accepts the development origins on port 5173. The public pages load independently. Authentication and course operations require the Spring services.

The default API gateway is `http://localhost:8080`. To override it, set `VITE_API_BASE_URL` in `.env.local` before starting Vite or building. Vite exposes this value in browser code. Keep secrets outside frontend configuration.

Run the checks in the same directory.

```powershell
npm run lint
npm test
npm run build
```

Stop the dev server before running `npm run preview`, which also uses port 5173. Serve `dist` with a history fallback to `index.html` for direct links. Route browser API requests to the gateway via the configured base URL.

[Implementation report, backend startup, screenshots and limitations](../UI_REDESIGN_REPORT.md)
