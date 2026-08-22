# CareerPrep — College Placement Preparation Portal

A full-stack MERN application that helps college students prepare for campus
placements: aptitude tests, coding practice, mock interviews, a resume
builder, a company directory, and a unified progress dashboard — plus an
admin console for managing all of that content.

## Overview

Students register, track a live "placement readiness" score computed from
their actual activity, and work through four practice modules (Aptitude,
Coding, Mock Interview, Resume) plus a company directory for upcoming
campus drives. Admins get a separate console to manage companies and every
practice module's question/problem bank, with platform-wide statistics.

Every number shown to a student — readiness score, coding progress, resume
score, streak — is computed live from their real activity in MongoDB; none
of it is mocked or hardcoded.

## Key features

**Student-facing**
- Registration/login with hashed passwords and JWT sessions
- **Dashboard** — placement readiness gauge, recent activity, recommended practice
- **Companies** — browse campus drives with search, filters (industry, location, package, CGPA cutoff, branch, difficulty, status) and sorting
- **Aptitude** — timed MCQ tests by category/difficulty, auto-save, category-wise scoring, attempt history
- **Coding** — DSA problem bank with search/filter, solved-problem tracking
- **Mock Interview** — one-question-at-a-time practice sessions by type (HR/Technical/Behavioral) and difficulty
- **Resume Builder** — structured resume editor with a live preview, print-to-PDF, and an ATS-style completeness score
- **Progress** — aggregated stats across every module, streak tracking, a readiness trend chart
- **Profile** — edit personal/academic details, avatar, skills, links

**Admin-facing**
- Platform-wide statistics (students, companies, question banks, activity)
- Full CRUD for Companies, Aptitude questions, Coding problems, and Interview questions
- Role-gated: only accounts with `role: "admin"` can reach `/admin` or its APIs

## Technology stack

**Frontend:** React 19, Vite, React Router 7, Bootstrap 5 + Bootstrap Icons,
Framer Motion, Chart.js, Axios

**Backend:** Node.js, Express, MongoDB + Mongoose, JWT (`jsonwebtoken`),
`bcryptjs`, `express-validator`

No Tailwind — all styling is Bootstrap 5 plus a custom design-token layer
(`frontend/src/styles/theme.css`) implementing a warm-ivory/charcoal/sage
palette with full light and dark mode support.

## Project structure

```
careerprep-auth/
├── backend/
│   ├── config/           # MongoDB connection
│   ├── controllers/      # Route handler logic, one file per module
│   ├── middleware/       # JWT auth guard, role authorization, validators, error handler
│   ├── models/           # Mongoose schemas (User, Company, Question, CodingProblem,
│   │                      #   InterviewQuestion, TestAttempt, SolvedProblem, InterviewResult,
│   │                      #   Resume, Progress)
│   ├── routes/           # Express routers, one per module + adminRoutes
│   ├── seed/             # Sample data + seed scripts, admin-promotion script
│   ├── utils/            # JWT helper, regex-escaping helper
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/   # Grouped by module (dashboard/, companies/, aptitude/, coding/,
    │   │                  #   mock-interview/, resume/, progress/, profile/, admin/, layout/)
    │   ├── context/       # AuthContext, ThemeContext
    │   ├── hooks/         # useChartInstance, useThemeColors
    │   ├── pages/         # One page per route, admin/ subfolder for the admin console
    │   ├── routes/        # ProtectedRoute, AdminRoute
    │   ├── services/      # One Axios-based service module per API
    │   ├── styles/        # theme.css + one stylesheet per module
    │   ├── utils/         # Formatting/validation helpers, one per module
    │   ├── App.jsx
    │   └── main.jsx
    └── .env.example
```

## Prerequisites

- Node.js 18+ and npm
- A MongoDB instance — either local (`mongod` running on `27017`) or a free
  [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

## MongoDB setup

**Local:** install MongoDB Community Server and make sure `mongod` is
running on the default port (`27017`); the default `.env.example` value
(`mongodb://127.0.0.1:27017/careerprep`) will work as-is.

**Atlas (no local install):** create a free cluster at
[mongodb.com/atlas](https://www.mongodb.com/atlas), create a database user,
allow your IP (or `0.0.0.0/0` for quick testing), and copy the provided
connection string into `MONGO_URI` — it looks like
`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/careerprep`.

## Environment variables

Copy each `.env.example` to `.env` in the same folder and fill in real
values — **never commit the resulting `.env` files** (already covered by
`.gitignore`).

**`backend/.env`**

| Variable | Purpose | Example |
|---|---|---|
| `PORT` | Port the API listens on | `5000` |
| `NODE_ENV` | `development` or `production` — gates stack traces and request logging | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/careerprep` |
| `JWT_SECRET` | Secret used to sign session tokens — **generate your own long random value, never reuse the example** | *(generate one, see below)* |
| `JWT_EXPIRES_IN` | How long a login session lasts | `7d` |
| `CLIENT_URL` | The frontend's origin, used for CORS | `http://localhost:5173` |

Generate a strong `JWT_SECRET` locally rather than typing one by hand:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**`frontend/.env`**

| Variable | Purpose | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL the frontend calls for the API | `http://localhost:5000/api` |

## Backend installation

```bash
cd backend
cp .env.example .env    # then edit MONGO_URI and JWT_SECRET
npm install
```

## Frontend installation

Open a second terminal:

```bash
cd frontend
cp .env.example .env    # default already points at http://localhost:5000/api
npm install
```

## How to run locally

**Terminal 1 — backend:**
```bash
cd backend
npm run dev              # nodemon, restarts on file changes — http://localhost:5000
```
Confirm it's up: `GET http://localhost:5000/api/health` → `{ "status": "ok" }`

**Terminal 2 — frontend:**
```bash
cd frontend
npm run dev               # http://localhost:5173
```
Visit **http://localhost:5173**, register an account, and you're in.

## Database seed instructions

All seed scripts live in `backend/seed/` and are safe to re-run (they
upsert by a natural key, not blindly insert duplicates). Run from
`backend/` with `.env` configured:

```bash
npm run seed:companies          # ~12 sample companies
npm run seed:questions          # aptitude question bank
npm run seed:coding             # coding problem bank
npm run seed:interview          # mock interview question bank
```

Each has a `:clear` variant (e.g. `npm run seed:companies:clear`) that
wipes the collection before reseeding — useful for a clean demo dataset.

> `npm run seed:progress` also exists but is legacy — see **Known
> limitations** below; it's safe to run but has no visible effect.

## Admin setup

There's no separate admin registration flow, by design — an admin is just
a normal account with its role promoted:

```bash
# 1. Register a normal account through the app (or curl) first, then:
cd backend
node seed/makeAdmin.js you@example.com

# 2. Log out and back in (or just log in again) so the new session
#    reflects the updated role — the Admin link then appears in the sidebar.
```

## Production deployment guidance

This repo ships two independently deployable pieces — a static frontend
build and a Node API — plus a MongoDB database. A common, low-effort setup:

- **Database:** MongoDB Atlas (free tier is enough for a demo).
- **Backend:** any Node host (Render, Railway, Fly.io, a VM, etc.).
  - Set `MONGO_URI`, `JWT_SECRET` (a fresh strong value — **not** the one
    used locally), `NODE_ENV=production`, and `CLIENT_URL` to your deployed
    frontend's exact origin (CORS will reject anything else).
  - Start command: `npm install && npm start` (`node server.js`).
- **Frontend:** any static host (Vercel, Netlify, Cloudflare Pages, etc.).
  - Set `VITE_API_BASE_URL` to your deployed backend's `/api` URL at build
    time (Vite inlines env vars into the build — this must be set
    *before* running `npm run build`, not after).
  - Build command: `npm install && npm run build`; output directory: `dist/`.
- Redeploy the frontend if `VITE_API_BASE_URL` ever changes — it's baked
  into the static build, not read at runtime.
- Set `NODE_ENV=production` on the backend — this suppresses stack traces
  in error responses and disables the dev request logger.

## API overview

All routes are mounted under `/api`. `Private` requires a valid
`Authorization: Bearer <token>` header; `Admin` additionally requires the
logged-in account's role to be `admin`.

| Module | Base path | Notable routes |
|---|---|---|
| Auth | `/api/auth` | `POST /register`, `POST /login`, `GET /me` (Private) |
| Profile | `/api/profile` | `GET /me`, `PUT /me` (Private) |
| Companies | `/api/companies` | `GET /`, `GET /:id`, `GET /meta/filters` (Public); `POST /`, `PUT /:id`, `DELETE /:id` (Admin) |
| Aptitude | `/api/aptitude` | `GET /meta`, `POST /tests` (start), `GET /tests/:id`, `POST /tests/:id/submit`, `GET /tests/:id/result`, `GET /tests` (history) — all Private; question-bank CRUD (Admin) |
| Coding | `/api/coding` | `GET /`, `GET /:id`, `GET /meta/filters` (Public); `GET /progress`, `GET/POST/DELETE /:id/solve(d)` (Private); problem CRUD (Admin) |
| Mock Interview | `/api/interview` | `GET /questions[/:category/:difficulty]` (Public); `GET/POST /results` (Private); question CRUD (Admin) |
| Resume | `/api/resume` | `GET /me`, `POST /me`, `PUT /me` (Private) |
| Progress | `/api/progress` | `GET /me` (Private) — computed live from every other module |
| Admin | `/api/admin` | `GET /stats` (Admin) |

`GET /api/health` is unauthenticated and returns `{ status: "ok" }`.

## Demo account setup

1. Start both servers and register a normal student account through the
   UI (`/register`).
2. Run the seed scripts above so Companies/Aptitude/Coding/Interview have
   content to browse.
3. Log in as that student, then use it to generate realistic Progress
   data: take an aptitude test, solve a coding problem, run a mock
   interview, and fill out the Resume Builder.
4. Optionally promote that same account (or a second one) to admin with
   `node seed/makeAdmin.js <email>` to demo the Admin console.

## Known limitations

- **Mock Interview answers aren't scored.** There's no AI/rubric grading
  engine wired up — sessions save with `score: 0` by design, and the UI
  tells the student this ("nothing is scored yet"). This means the
  "average interview score" shown on Dashboard/Progress stays at 0% even
  after completing interviews.
- **`npm run seed:progress` is legacy.** Progress is now computed live
  from real Aptitude/Coding/Interview/Resume data rather than a separate
  stored snapshot, so this older script's output is no longer read
  anywhere. It's harmless to run but won't change what you see.
- **No password reset / email verification flow.** Registration and login
  only; forgotten passwords require direct database access today.
- **No file upload for resumes/avatars** — the Resume Builder produces a
  print-to-PDF export rather than accepting an uploaded document, and the
  profile avatar is a URL field, not an image upload.
- **JWTs aren't server-side revocable.** Logout clears the token
  client-side only; a stolen token stays valid until it naturally expires
  (`JWT_EXPIRES_IN`, 7 days by default).
