# Talent Scout Backend

Node.js + TypeScript + Express + Prisma backend for the Talent Scout Hub platform. PostgreSQL is the database; authentication uses JWT access + refresh tokens.

## Requirements

- Node.js 20+
- Docker + Docker Compose (for local Postgres) or any reachable PostgreSQL 16 instance.

## Getting started

```bash
cd backend
cp .env.example .env              # edit secrets as needed
docker compose up -d postgres     # start Postgres (+ adminer on :8081)
npm install
npm run prisma:migrate -- --name init
npm run seed                      # loads the mock data from src/data/mockData.ts
npm run dev                       # http://localhost:4000
```

Health check: `GET http://localhost:4000/health`.

## Scripts

| Script | What it does |
| --- | --- |
| `dev` | Run the server with hot reload (tsx) |
| `build` | Type-check and emit to `dist/` |
| `start` | Run the built server |
| `prisma:migrate` | Run `prisma migrate dev` |
| `prisma:deploy` | Run migrations non-interactively |
| `prisma:studio` | Open Prisma Studio |
| `seed` | Seed the database from the mock data |
| `test` | Run vitest suite |

## Environment

See `.env.example` for the full list. Required:

- `DATABASE_URL`
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (min 16 chars)
- `CORS_ORIGIN` (default `http://localhost:8080`, matching the Vite dev server)

## API

All endpoints are prefixed with `/api/v1`.

### Auth
- `POST /auth/register` — body: `{ email, password, name, role, companyName? }`
- `POST /auth/login`
- `POST /auth/refresh`
- `GET  /auth/me` (auth)

### Jobs
- `GET    /jobs`
- `POST   /jobs` (business)
- `GET    /jobs/:id`
- `PATCH  /jobs/:id` (business owner)
- `DELETE /jobs/:id` (business owner)
- `POST   /jobs/:id/apply` (candidate)
- `GET    /jobs/:id/applicants?search=&status=` (business owner) — returns the `CandidateDTO[]` shape consumed by `src/pages/business/Applicants.tsx`
- `POST   /jobs/:id/assessment` (business owner)
- `GET    /jobs/:id/assessment`

### Assessments
- `GET    /assessments/:id` (auth)
- `PATCH  /assessments/:id` (business owner)
- `POST   /assessments/:id/questions` (business owner)
- `PATCH  /assessments/questions/:questionId` (business owner)
- `DELETE /assessments/questions/:questionId` (business owner)
- `GET    /assessments/slug/:shareSlug` — **public**, powers the candidate take-assessment link flow

### Applications
- `GET    /applications`
- `GET    /applications/:id`
- `POST   /applications/:id/submission/start` (candidate)
- `PATCH  /applications/:id/status` (business owner) — `APPROVED | REJECTED | INTERVIEW`

### Submissions
- `GET    /submissions/:id`
- `PATCH  /submissions/:id/answers` (candidate) — upsert a single answer, powers the auto-save UX
- `POST   /submissions/:id/submit` (candidate) — triggers grading

### Analytics
- `GET /analytics/jobs/:jobId` — returns `{ scoreDistribution, passFail, questionAverages, topCandidates }` matching `src/pages/business/Analytics.tsx`
- `GET /analytics/overview` — company-wide KPIs

## Grading model

Scoring lives in `src/services/grading.ts`:

1. `MULTIPLE_CHOICE` and `TRUE_FALSE` answers are auto-graded (`answer.value === question.correctAnswer`).
2. `SHORT_ANSWER` and `FILE_UPLOAD` are left for manual review (`isCorrect = null`).
3. Overall score is a percentage over auto-graded points.
4. Application status becomes `PASSED` if `score >= assessment.passingScore`, otherwise `FAILED`.

## Tests

Integration tests live in `tests/` (vitest + supertest). They require a reachable Postgres; point `DATABASE_URL` at a throwaway database before running `npm test`.
