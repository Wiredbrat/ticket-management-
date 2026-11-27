# Deployment guide

The project can be deployed in two ways:

1. **Single Vercel project (recommended here):** Vercel Services builds the React app and Express API from this one repository and serves both from one domain. See [Deploying on Vercel](#deploying-on-vercel-single-project).
2. **Separate hosts:** React on Vercel/Netlify, Express on Render, MongoDB Atlas as the database. See [Deploying the backend on Render](#2-backend-on-render).

```text
Vercel deployment
├── /                -> React frontend service
└── /api/v1/*        -> Express API service
                          |
                          v
                     MongoDB Atlas
```

> **Live frontend:** _pending deployment_  
> **Live API health check:** _pending deployment_  
> **API base URL:** _pending deployment_

No credentials or secrets are stored in the repository. Set them in the hosting platform's environment-variable dashboard.

---

## Deploying on Vercel (single project)

[`vercel.json`](../vercel.json) uses **Vercel Services (beta)** to define two services from the same repo:

| Service | Root | Purpose |
| --- | --- | --- |
| `app` | `.` | React/Vite frontend |
| `helpdesk-api` | `backend` | Express API |

Top-level rewrites send `/api/(.*)` to the API service and everything else to the frontend. The API receives the original path, so its existing `/api/v1/...` routes work unchanged.

### Steps

1. In Vercel, import `https://github.com/Wiredbrat/ticket-management-`.
2. In **Project Settings → Framework**, select **Services**. This is required; Vercel will not build `services` unless the framework is set to Services.
3. Keep the default production branch `main`.
4. Add project environment variables:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Your MongoDB Atlas SRV URI |
| `JWT_SECRET` | Long random string, 32+ characters |
| `COOKIE_SECRET` | Another long random string |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | Your Vercel deployment URL, e.g. `https://ticket-management-abc.vercel.app` |
| `VITE_API_URL` | `/api/v1` |
| `VITE_USE_MOCKS` | `false` |
| `RESEND_API_KEY` | Optional; leave empty to disable email |
| `EMAIL_FROM` | Optional verified sender |
| `ADMIN_NAME` | First admin name |
| `ADMIN_EMAIL` | First admin email |
| `ADMIN_PASSWORD` | First admin password, 8+ characters |

Because Vite embeds `VITE_*` variables at build time, redeploy after changing them.

5. Deploy. You should receive one URL, for example `https://ticket-management-abc.vercel.app`.
6. Verify the API at `https://<your-project>.vercel.app/api/v1/health`.
7. Create the first administrator. Vercel has no Render-style shell, so run the seed script locally against the same Atlas database:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # put the production MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env
   npm run seed:admin
   ```
   Delete the temporary `.env` or keep it out of Git; `.gitignore` already excludes it. You can also use `vercel env pull .env.production.local` to pull the values instead of typing them.
8. Open the Vercel URL and test registration, ticket creation and the admin flow.

### Vercel notes

- `VITE_API_URL=/api/v1` is intentional: the frontend calls the API on the same origin, and Vercel's rewrite forwards the request to the Express service.
- Both the frontend and API share one domain, so cookies are first-party and no cross-site CORS configuration is needed. `CLIENT_URL` should still match the deployment origin.
- The frontend service includes an SPA fallback rewrite to `/index.html`. This is what makes refreshes on React Router paths such as `/dashboard` work; Vercel checks the filesystem first, so real assets in `dist/assets` are still served normally.
- The Express service is a Vercel Function using Fluid compute. In-memory rate-limit counters reset between instances; that is acceptable for this demo.
- MongoDB must be hosted externally, normally MongoDB Atlas. Vercel does not provide a persistent MongoDB database.
- Email remains optional. If Resend is not configured, notifications are skipped without failing requests.

The rest of this guide describes the alternative setup with the API on Render and the frontend on a static host.

---

## 1. MongoDB Atlas

1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access to the target database.
3. Allow access from Render's egress IPs, or use `0.0.0.0/0` for a demo deployment.
4. Copy the SRV connection string and append the database name, for example:
   ```text
   mongodb+srv://<user>:<password>@cluster0.example.mongodb.net/helpdesk
   ```
5. Use this value as `MONGODB_URI` in the API service. Never commit it.

---

## 2. Backend on Render

### Option A — Blueprint

After the repository is on GitHub, choose **New + Blueprint** in Render and select `render.yaml`. Fill in the prompted values: `MONGODB_URI`, `CLIENT_URL`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `RESEND_API_KEY` / `EMAIL_FROM`.

### Option B — Manual web service

| Setting | Value |
| --- | --- |
| Runtime | Node |
| Repository | `<github-repository-url>` |
| Root directory | `backend` |
| Build command | `npm install` |
| Start command | `npm start` |
| Plan | Free (suitable for a demo; cold starts apply) |

Environment variables:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Atlas SRV URI from step 1 |
| `JWT_SECRET` | Long random string (32+ characters) |
| `COOKIE_SECRET` | Another long random string |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | Exact deployed frontend origin, e.g. `https://helpdesk.vercel.app` |
| `RESEND_API_KEY` | Optional; leave empty to disable email |
| `EMAIL_FROM` | Optional verified sender, e.g. `HelpDesk <no-reply@your-domain.com>` |
| `ADMIN_NAME` | First administrator's name |
| `ADMIN_EMAIL` | First administrator's email |
| `ADMIN_PASSWORD` | First administrator's password (8+ chars) |

`PORT` is supplied automatically by Render. In production the API sets `SameSite=None; Secure` on the JWT cookie so cross-site frontend requests work over HTTPS.

After the first deploy, create the first administrator from Render Shell in the `backend` directory:

```bash
npm run seed:admin
```

Verify the API:

```text
GET https://<render-service-name>.onrender.com/api/v1/health
```

Expected response:

```json
{ "success": true, "data": { "status": "ok" } }
```

If the response shape differs slightly, check `GET /api/v1/health` in the browser; the important signal is HTTP `200` with `success: true`.

---

## 3. Frontend on Vercel or Netlify

| Setting | Value |
| --- | --- |
| Import | The same GitHub repository |
| Root directory | `.` (project root) |
| Build command | `npm run build` |
| Output / publish directory | `dist` |
| `VITE_API_URL` | `https://<render-service-name>.onrender.com/api/v1` |
| `VITE_USE_MOCKS` | `false` |

Vite embeds these variables at build time, so redeploy the frontend whenever `VITE_API_URL` changes.

If you choose Netlify instead of Vercel, add a `netlify.toml` with a `dist` publish directory and the same build command, or configure the equivalent values in the Netlify UI.

> GitHub Pages can host a demo using the built-in mock adapter (`VITE_USE_MOCKS=true`), but it cannot host the Node API. For a fully working submission, use a host that supports the backend as described above.

---

## 4. Final configuration and verification

1. Copy the deployed frontend URL into the API's `CLIENT_URL`. CORS uses an exact-origin allowlist, so include the protocol and no trailing slash.
2. Redeploy the API after changing `CLIENT_URL`.
3. Open the frontend, register a user, create a ticket and confirm it appears in the user dashboard.
4. Sign in as the seeded admin, change the ticket status/priority, assign it, and confirm the user view updates.
5. Check the ticket activity timeline for the corresponding events.
6. Import `docs/postman_collection.json` into Postman, set `baseUrl` to the live API base URL, run `Login`, then run `Create ticket` and `Admin tickets`.

---

## 5. Optional: Resend email notifications

1. Verify a sending domain in [Resend](https://resend.com).
2. Set `RESEND_API_KEY` and `EMAIL_FROM` on Render.
3. Redeploy the API.
4. Trigger a status change and confirm the recipient receives the notification.

If Resend is not configured, the app remains fully functional; notification failures are logged and never block a ticket request.

---

## 6. Live links to paste into the README

After deployment, replace the placeholders in `README.md` and at the top of this file:

```text
Live app:       https://<frontend-url>
API base URL:   https://<render-service-name>.onrender.com/api/v1
Health check:   https://<render-service-name>.onrender.com/api/v1/health
GitHub repo:    https://github.com/<username>/<repository>
```
