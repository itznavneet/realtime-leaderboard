# RealLeader — Real-Time Leaderboard Platform

A full-stack real-time leaderboard platform where users can participate in games, submit scores, view rankings, and receive leaderboard updates instantly.

Built with **Next.js, Node.js, Express.js, PostgreSQL, Prisma, Redis, Socket.IO, Docker, and AWS EC2**.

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
