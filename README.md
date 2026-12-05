# NoCapSkills

**AI-assisted student skill-gap analysis and career guidance.**
Identify the gap → prioritise the gap → build the skill.

NoCapSkills reads a student's resume and profile, maps the skills it finds to a curated
catalogue, compares them with the requirements of technology and data career roles,
explains every match and gap, and turns the priority gaps into an ordered learning
roadmap with practical projects and progress tracking.

It gives explainable recommendations based on a student's *current* profile. It does
not predict careers or salaries, and it does not recruit or select candidates.

| | |
|---|---|
| Frontend | Next.js 16 (App Router, JavaScript), Tailwind CSS 4, Recharts |
| Backend | Node.js + Express 5 (JavaScript), Zod validation, Multer, pdf-parse |
| Database | PostgreSQL via Prisma 6 (Railway in production) |
| Auth | bcrypt password hashes or Google sign-in (OAuth 2.0 + PKCE), JWT in an HTTP-only cookie |
| Tests | Node built-in test runner (unit), scripted end-to-end API suite |

---

## 1. Run it locally

**Prerequisites:** Node.js 20.19+ (built and tested on Node 24.14) and npm.
You do **not** need to install PostgreSQL or Docker: a real PostgreSQL server runs from npm.

### Terminal 1: database

```powershell
cd backend
npm install
npm run db:local
```

Leave it running. It stores data in `backend/.local-pg/` (git-ignored).

### Terminal 2: API

```powershell
cd backend
copy .env.example .env
```

Open `backend/.env` and set `JWT_SECRET` to a long random value:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then create the tables, load the reference data and start the API:

```powershell
npm run db:deploy
```

```powershell
npm run db:seed
```

```powershell
npm run dev
```

Check it: <http://localhost:5000/api/health> should report `"databaseEncoding":"UTF8"`.

#### Optional: Google sign-in

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an
   **OAuth client ID** of type **Web application**.
2. Under **Authorized redirect URIs**, add `http://localhost:3000/api/auth/google/callback`
   (port 3000, not 5000: the browser reaches the API through the Next.js proxy).
3. Download the client's JSON and save it as `backend/google-oauth-client.json` (git-ignored),
   **or** set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `backend/.env`.
4. Restart the API. The log says `[google] Sign-in enabled` and prints the redirect URI it uses.

Without these, everything else works and the Google button explains that it is not set up.

### Terminal 3: web app

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:3000>. Register, then follow the "Next steps" on the dashboard.

Sample resumes for demos are in [`samples/`](samples/) (regenerate with `npm run samples` in `backend/`).
All sample people are illustrative.

---

## 2. How it works

```text
 Browser ──► Next.js (frontend, :3000) ──/api/* rewrite──► Express API (:5000) ──► Prisma ──► PostgreSQL
             pages, forms, charts            (same-origin)    auth, validation,
                                                               resume parsing,
                                                               analysis services
```

The browser only talks to the Next.js app. Next.js forwards `/api/*` to Express
(`frontend/next.config.mjs`). That keeps the auth cookie **first-party**: no cross-site cookies,
no browser CORS, and Safari's third-party cookie blocking does not affect login.

### Student workflow

1. **Profile**: academic details, interests, projects, certifications, preferred roles.
2. **Resume upload** (PDF): text is extracted. The original file is not stored.
3. **Skill extraction**: skill-aware phrase matching against a curated catalogue of 96 skills and 413 aliases/terms, with the matched text kept as evidence.
4. **Normalisation**: variants (JS, Java Script, ReactJS, ML...) map to one canonical skill.
5. **Confirmation**: detected skills stay *pending* until the student confirms each one and sets their own level (None, Basic, Intermediate, Strong).
6. **Analysis**: every role is scored with a documented formula. The target role gets a skill-by-skill gap breakdown with reasons.
7. **Roadmap**: gaps become ordered tasks (importance × gap, with prerequisites first), each with a curated resource and a project.
8. **Progress**: task status and every analysis are saved. Old snapshots are never overwritten.

See [`docs/ALGORITHMS.md`](docs/ALGORITHMS.md) for the exact formulas and a worked example,
and [`docs/API.md`](docs/API.md) for every endpoint.

---

## 3. Project structure

```text
NoCapSkills/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          database schema (17 tables)
│   │   ├── migrations/            versioned SQL migrations
│   │   ├── data/                  curated reference data: skills, roles, projects, resources
│   │   └── seed.js                validating, repeatable seed
│   ├── src/
│   │   ├── config/                env validation, Prisma client
│   │   ├── routes/ controllers/   thin HTTP layer
│   │   ├── services/              all business logic (extraction, scoring, roadmap...)
│   │   ├── middleware/            auth, validation, upload, rate limits, errors
│   │   ├── validators/            Zod schemas
│   │   └── utils/
│   ├── scripts/                   local DB, e2e test, link checker, evaluation, samples
│   └── test/                      unit tests + labelled evaluation fixtures
├── frontend/
│   └── src/
│       ├── app/                   pages (landing, auth, 11 dashboard pages)
│       ├── components/            UI kit, analysis, roadmap, skills, layout
│       ├── hooks/ lib/            data hook, API client, formatting
├── samples/                       illustrative resume PDFs for demos
└── docs/                          algorithms, API, deployment
```

---

## 4. Scripts (in `backend/`)

| Command | What it does |
|---|---|
| `npm run dev` / `npm start` | API with auto-reload / production start |
| `npm run db:local` | Start the local PostgreSQL (UTF-8) |
| `npm run db:migrate` | Create a new migration after editing `schema.prisma` (development) |
| `npm run db:deploy` | Apply migrations (use this in production) |
| `npm run db:seed` | Load or refresh reference data. Safe to re-run. Rejects alias collisions and prerequisite cycles. |
| `npm test` | Unit tests (33): extraction, normalisation, scoring, roadmap, projects |
| `npm run test:e2e` | 73-check end-to-end API test against a running API (`API_URL=...` to target another server). Creates and deletes its own test accounts. |
| `npm run eval:extraction` | Precision / recall / F1 of skill extraction on the labelled set |
| `npm run check:links` | Confirms every curated resource and project URL still resolves |
| `npm run db:fix-encoding` | Repairs a local DB created with a non-UTF-8 encoding (non-destructive) |
| `npm run samples` | Regenerates the sample resume PDFs |

---

## 5. Testing and evaluation (current results)

| Check | Result |
|---|---|
| Unit tests | 33/33 pass |
| End-to-end API suite | 73/73 pass. Covers flows A, B and C from the plan, cross-student isolation (every attempt returns 404, no data leaks) and every edge case in the plan's table. |
| Resource links | 103/103 resolve (checked 4 Dec 2026) |
| Skill extraction | Precision 100%, recall 94.4%, F1 97.1% on 12 labelled samples. **Read the caveat below.** |

**Caveat on the extraction numbers:** the labelled samples were written while the catalogue was being
built, so they overlap with its vocabulary and the numbers are optimistic. The two "hard" samples show
the real weakness: paraphrases outside the catalogue ("REST services", "deep neural nets", "analytical
thinker") are missed. For your report, label 15–20 real classmates' resumes (with consent) that were
**not** used to build the catalogue, add them to `backend/test/fixtures/labelled-resumes.json`, and
report those numbers instead.

---

## 6. Where this build differs from the implementation plan (and why)

| Plan | This build | Reason |
|---|---|---|
| Role fit = Σ(w·s) / (3·Σw) × 100 | Role fit = Σ(w·min(s, r)) / Σ(w·r) × 100. The plan's version is still calculated and shown as the "proficiency index". | With the plan's formula, a student who meets every requirement of a role scores below 100%, which contradicts "requirement met, no gaps". See `docs/ALGORITHMS.md`. |
| Aliases only | Aliases (true synonyms) **plus** related terms (evidence only, lower confidence) and implied skills (MySQL → SQL) | Keeps the plan's rule "never merge non-equivalent terms" while still detecting "hypothesis testing" as evidence of Statistics |
| One skill per requirement | Alternative groups ("Java, C++, Python or C#") | Without them a Python student shows a false "missing Java" gap for Software Developer |
| `NEXT_PUBLIC_API_URL`, browser calls the API directly | Browser calls `/api/*`, Next.js proxies to `BACKEND_URL` (server-side only) | First-party cookies: avoids cross-site cookie and CSRF problems between two Railway domains |
| `bcrypt` | `bcryptjs` | Same algorithm and hash format, pure JavaScript, so no native build problems on Windows or Railway |
| Temporary files removed after processing | PDFs are processed in memory and never written to disk | Nothing to clean up; the original PDF is not retained |
| Prisma (latest) | Prisma 6.19.3 (pinned) | Prisma 7+ requires driver adapters and a generated TypeScript client, which adds friction for a plain-JavaScript backend |
| Rate limit authentication by IP | Limit per email (login/register) and per user (uploads) | Behind the Next.js proxy, every student can appear to share one IP |

---

## 7. Known limitations

- **Scanned (image-only) PDFs are not read.** They get a clear error message. OCR is a planned enhancement.
- **Extraction is vocabulary-based.** Skills phrased in ways the catalogue doesn't know are missed (see section 5). LLM- or embedding-based extraction is the plan's "later enhancement".
- **Role requirements are a curated, illustrative baseline**, not live labour-market data. Each role carries this note and a last-reviewed date. Review them with a mentor or the placement cell.
- **Self-assessed proficiency.** Levels are what the student says. Detection is evidence of a mention, never proof of skill.
- **The roadmap uses one curated resource per task.** Soft skills get practice suggestions without links.
- **Mentor and placement-cell dashboards** are out of scope for this release, as the plan specifies.

---

## 8. Deployment

Railway: PostgreSQL, backend and frontend as three services. Step by step in
[`docs/DEPLOY_RAILWAY.md`](docs/DEPLOY_RAILWAY.md).
