# Deploying NoCapSkills on Railway

Three services in one Railway project: **PostgreSQL**, **backend**, **frontend**, all from one GitHub repository.

> These steps are written against Railway's dashboard and have **not yet been run on a real Railway account**.
> Labels in Railway's UI may differ slightly. Railway's older `railway.json` config file is deprecated
> (legacy support ends 2027-01-01), so this guide uses dashboard settings instead.

## 0. Before you start

- Push this folder (`NoCapSkills/`) to a GitHub repository. Make sure `.env` files are **not** committed (`.gitignore` already excludes them).
- Generate a production JWT secret and keep it private:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## 1. PostgreSQL

1. Railway → **New Project** → **Deploy PostgreSQL**.
2. Nothing else to configure. Railway's PostgreSQL uses UTF-8.

## 2. Backend service

1. **New** → **GitHub Repo** → pick the repository.
2. **Settings**:
   - **Root Directory:** `/backend`
   - **Build command:** leave empty (Railway runs `npm install`; `postinstall` runs `prisma generate`)
   - **Pre-deploy command:** `npm run db:deploy && npm run db:seed`
     (applies migrations, then refreshes reference data; the seed is safe to re-run)
   - **Start command:** `npm start` (never `npm run dev`)
   - **Healthcheck path:** `/api/health`
3. **Variables:**

| Variable | Value |
|---|---|
| `DATABASE_URL` | Reference the PostgreSQL service's `DATABASE_URL` variable |
| `JWT_SECRET` | The secret you generated |
| `NODE_ENV` | `production` |
| `FRONTEND_URL` | The frontend's public URL, e.g. `https://nocapskills-web.up.railway.app` (set after step 3) |
| `TRUST_PROXY_HOPS` | `1` |
| `GOOGLE_CLIENT_ID` | Optional. From your Google OAuth "Web application" client. Without it and the secret, the Google button explains it is not set up. |
| `GOOGLE_CLIENT_SECRET` | Optional. Same client. Keep it in Railway variables only, never in the repo. |

   Railway sets `PORT` itself. Don't set it.

   **Google sign-in:** in Google Cloud Console, add `https://<frontend-domain>/api/auth/google/callback`
   to the client's **Authorized redirect URIs** (the frontend domain, because the browser reaches the API
   through the Next.js `/api` proxy). The API derives this URI from the first `FRONTEND_URL`; set
   `GOOGLE_REDIRECT_URI` only if you need a different one.
4. **Networking** → **Generate Domain**. Open `https://<backend-domain>/api/health` and check for
   `"database":"connected"` and `"databaseEncoding":"UTF8"`.

## 3. Frontend service

1. **New** → **GitHub Repo** → the same repository.
2. **Settings:**
   - **Root Directory:** `/frontend`
   - **Build command:** `npm run build`
   - **Start command:** `npm start`
3. **Variables:**

| Variable | Value |
|---|---|
| `BACKEND_URL` | The backend's public URL, e.g. `https://nocapskills-api.up.railway.app` (no trailing slash) |

   `BACKEND_URL` is read **at build time** (Next.js compiles rewrites into the build). If you change it, redeploy the frontend.
   Do **not** use a `NEXT_PUBLIC_` name: the browser never needs the backend URL.
4. **Networking** → **Generate Domain**. Then go back to the backend, set `FRONTEND_URL` to this domain and redeploy the backend.

## 4. Verify production

- [ ] Frontend URL loads the landing page.
- [ ] `https://<frontend-domain>/api/health` works. This proves the proxy works.
- [ ] Register, log out and log in again (cookie auth).
- [ ] Profile saves. Upload `samples/rahul-data-science.pdf`. Confirm skills.
- [ ] Run an analysis. Generate a roadmap. Mark a task complete, refresh, and check it persists.
- [ ] No secrets in the browser: View Source and DevTools → Sources contain no `JWT_SECRET` or database URL.
- [ ] Automated check (creates and then deletes three test accounts on production):

```powershell
cd backend; $env:API_URL="https://<backend-domain>"; npm run test:e2e
```

  Expect 73/73. In production the rate limits are stricter (10 auth attempts per email per 15 minutes), which the suite stays within.

## 5. Operations

- **Backups:** turn on Railway's PostgreSQL backups if your plan includes them, or export before demos.
- **Updating role requirements or skills:** edit `backend/prisma/data/*.js`, run `npm run check:links` and `npm test`, push. The pre-deploy seed applies the changes. Old analyses are snapshots and stay unchanged.
- **Schema changes:** run `npm run db:migrate -- --name <change>` locally, commit the new folder in `prisma/migrations/`, push. The pre-deploy step applies it.
