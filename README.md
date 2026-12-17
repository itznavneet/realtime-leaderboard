# RealLeader — Real-Time Leaderboard Platform

A full-stack real-time leaderboard platform where users can participate in games, submit scores, view rankings, and receive leaderboard updates instantly.

Built with **Next.js, Node.js, Express.js, PostgreSQL, Prisma, Redis, Socket.IO, and Docker**. AWS EC2 was used historically for deployment; the current verification workflow is local-only.

---

## 🚀 Features

### Authentication
- User registration and login
- JWT-based authentication
- Protected API routes
- Current user profile
- Password hashing with bcrypt
- Role-based users (`USER`, `ADMIN`)

### Game Management
- Create games
- View available games
- Update game information
- Activate/deactivate games
- Admin-protected game management APIs

### Score Management
- Submit scores for games
- Validate score submissions
- Track user scores
- Calculate player rankings
- Prevent unauthorized score submissions

### Real-Time Leaderboard
- Redis-backed leaderboard ranking
- Fast ranking queries using Redis
- Real-time leaderboard updates using Socket.IO
- Connected clients receive leaderboard changes instantly

### Reports
- Top-player reports
- Date-range filtering
- Total score calculation
- Best score calculation
- Submission count
- Player ranking

### Frontend
- Next.js + React
- Tailwind CSS
- Axios API client
- JWT authentication flow
- Game selection
- Score submission
- Real-time leaderboard updates
- Responsive dashboard

## Local setup

Create `backend/.env` with `DATABASE_URL`, `JWT_SECRET`, and optional `PORT`, `REDIS_URL`, and `CLIENT_URL` values. Start PostgreSQL and Redis with `backend/docker-compose.yml`, then run:

```text
cd backend
npm install
npx prisma migrate deploy
npm run dev
```

The authenticated API is served under `/api/v1`. Start the frontend separately from `frontend/` with `npm install` and `npm run dev`.

## Local benchmark workflow

Use a dedicated benchmark database and Redis logical database. The seed script refuses to run unless `BENCHMARK_DATABASE_URL` is set:

```text
cd backend
$env:BENCHMARK_DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/leaderboard_benchmark"
$env:BENCHMARK_REDIS_URL="redis://localhost:6379/15"
npm run seed:benchmark
npm run benchmark:ranking
```

For authenticated API and Socket.IO tests, provide `LOAD_TEST_TOKEN`, `LOAD_TEST_GAME_ID`, `SOCKET_TEST_TOKEN`, and `SOCKET_TEST_GAME_ID`, then run `npm run benchmark:load` or `npm run benchmark:socket`. See `BENCHMARKS.md` for measurement definitions and status.

## Verified local benchmark results

The 10,000-player local fixture produced 93.59% lower average top-10 ranking latency with Redis than PostgreSQL (0.700 ms vs 10.919 ms), and 94.71% lower average individual-rank latency (0.752 ms vs 14.219 ms). A 100-client Socket.IO run achieved 31.28 ms average and 87.36 ms p95 propagation latency with no missing or duplicate events. The authenticated REST read workload reached 111.32 requests/sec with 0% errors; the 500+ requests/sec target was not achieved in this run. Full methodology and limitations are documented in `BENCHMARKS.md`.

---

## 🏗️ Architecture

```text
                    ┌─────────────────────┐
                    │      Next.js        │
                    │      Frontend       │
                    └──────────┬──────────┘
                               │
                         Axios / Socket.IO
                               │
                               ▼
                    ┌─────────────────────┐
                    │   Express.js API    │
                    │      Backend        │
                    └───────┬─────┬───────┘
                            │     │
                ┌───────────┘     └────────────┐
                ▼                              ▼
       ┌─────────────────┐            ┌─────────────────┐
       │   PostgreSQL    │            │      Redis      │
       │                 │            │                 │
       │ Users           │            │ Leaderboards    │
       │ Games           │            │ Rankings        │
       │ Scores          │            │ Fast lookups    │
       └─────────────────┘            └─────────────────┘
