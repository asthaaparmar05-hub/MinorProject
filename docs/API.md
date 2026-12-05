# NoCapSkills REST API

Base path: `/api`. In the browser, call it on the frontend origin (Next.js proxies it to Express).

**Envelope:**
- Success: `{ "success": true, "message": "...", "data": { ... } }`
- Error: `{ "success": false, "message": "...", "errors": [{ "field": "email", "message": "..." }] }`

**Auth:** an HTTP-only cookie `ncs_token` (JWT, 7 days) set by register and login. 🔒 marks endpoints that need it.
Every student-specific query is filtered by the logged-in user. Another student's record returns **404**, so nothing about it leaks.

**Status codes:** 200 ok · 201 created · 400 invalid input · 401 not logged in · 404 not found · 409 conflict · 413 file too large · 422 valid request but not possible (e.g. no confirmed skills) · 429 rate limited · 500 server error · 503 database unreachable.

## Health
| Method | Path | Notes |
|---|---|---|
| GET | `/health` | `{ database, databaseEncoding, uptimeSeconds }`. Encoding must be `UTF8`. |

## Auth
| Method | Path | Body / notes |
|---|---|---|
| POST | `/auth/register` | `{ name, email, password }`. Password: 8+ characters, with a letter and a number. Rate-limited per email. |
| POST | `/auth/login` | `{ email, password }`. Same error for an unknown email or a wrong password. |
| POST | `/auth/logout` | Clears the cookie. |
| GET 🔒 | `/auth/me` | Current user, with `avatarUrl`, `hasPassword` and `hasGoogle` (never the hash or Google id). |
| DELETE 🔒 | `/auth/account` | `{ password }` for accounts with a password, `{ confirm: "DELETE" }` for Google-only accounts. Deletes the account and all of its data (cascade). |
| GET | `/auth/google?next=/dashboard/...` | Browser navigation, not fetch. Redirects to Google with state, nonce and PKCE (S256), kept in a signed 10-minute HTTP-only cookie. `next` must be a `/dashboard` path or it is ignored. If Google is not configured, redirects to `/login?error=google_unavailable`. |
| GET | `/auth/google/callback` | Google redirects here. Checks state, exchanges the code, checks the ID token's issuer, audience, expiry, nonce and verified email, then finds the user by Google id, links by verified email, or creates a password-less account. Sets the session cookie and redirects to `next` (new accounts: `/dashboard/profile`). On failure redirects to `/login?error=` `google_denied`, `google_state`, `google_email`, `google_conflict` or `google_failed`. |

## Profile 🔒
| Method | Path | Body / notes |
|---|---|---|
| GET | `/profile` | `{ user, profile \| null, completeness }` |
| POST | `/profile` | Create (409 if it exists). |
| PUT | `/profile` | Create or update. Fields: `name, college, degree, branch, semester, graduationYear, bio, interests[], projects[{title, description, techStack[], url}], certifications[{name, issuer, year, url}], preferredRoleIds[] (max 5)` |

## Resume 🔒
| Method | Path | Notes |
|---|---|---|
| POST | `/resume/upload` | `multipart/form-data`, field `resume`, PDF only, max 5 MB. The content is checked for a PDF signature. Returns `{ resume (with detections), summary: { detected, newSuggestions, alreadyConfirmed, previouslyRejected } }`. Scanned or empty PDF → 422. |
| GET | `/resume` | Upload history, including failed uploads with their reason. |
| GET | `/resume/:id` | Metadata and detections (skill, matched text, snippet, confidence, implied). |
| GET | `/resume/:id/text` | Extracted text (owner only). |

## Skills
| Method | Path | Notes |
|---|---|---|
| GET | `/skills/catalogue` | Public. All canonical skills with aliases. |
| GET | `/skills/normalize?term=JS&term=ReactJS` | Public. Maps terms to canonical skills, or `null`. |
| GET 🔒 | `/skills` | `{ confirmed[], pending[], rejected[] }` |
| PUT 🔒 | `/skills` | `{ updates: [{ skillId, status: "CONFIRMED", proficiency: 0-3 } \| { skillId, status: "REJECTED" }] }`. Skills not yet in the profile are added as manual entries. |
| DELETE 🔒 | `/skills/:skillId` | Removes the skill from the profile. |

## Roles (public)
| Method | Path | Notes |
|---|---|---|
| GET | `/roles` | List with requirement counts. |
| GET | `/roles/:id` | Requirements grouped (alternatives together), with importance, weight, minimum level and source notes. |

## Analysis 🔒
| Method | Path | Notes |
|---|---|---|
| POST | `/analysis` | `{ targetRoleId? }`. Without it, the top-ranked role becomes the target. Needs at least one confirmed skill (else 422). |
| GET | `/analysis/latest` | `{ analysis \| null }` |
| GET | `/analysis/history` | Snapshots, each with the score of every role (for trends). |
| GET | `/analysis/:id?roleId=` | Full analysis: target role, `viewingRole`, `gaps[]`, ranked `matches[]`. |
| GET | `/analysis/:id/gaps?roleId=` | Skill-by-skill rows for one role. |
| GET | `/analysis/:id/matches` | Ranked roles with explanations. |

## Roadmap 🔒
| Method | Path | Notes |
|---|---|---|
| POST | `/roadmap/generate` | `{ analysisId }`. Returns 201 when created, or 200 with the existing roadmap. 422 if the target role has no gaps. |
| GET | `/roadmap` | Roadmaps with progress. |
| GET | `/roadmap/:id` | Tasks (ordered, with reason, resource and project) and recommended projects. |
| PATCH | `/roadmap/tasks/:id` | `{ status: "NOT_STARTED" \| "IN_PROGRESS" \| "COMPLETED" }` |

## Projects and progress 🔒
| Method | Path | Notes |
|---|---|---|
| GET | `/projects/recommended?roadmapId=` | From a roadmap, or computed from the latest analysis. |
| GET | `/progress` | Profile completeness, skill counts, task totals, roadmaps, analysis history, fit trend. |
