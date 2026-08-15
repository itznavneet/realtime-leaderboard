# Real-Time Leaderboard System

A backend system for managing game scores and real-time leaderboards.

The project uses PostgreSQL for persistent score history, Redis Sorted Sets for fast leaderboard operations, and Socket.IO for real-time leaderboard updates.

## Features

- User registration and login
- JWT authentication
- Password hashing with bcrypt
- Multiple games
- Score submission
- Score history
- Redis Sorted Set leaderboards
- Best-score ranking
- Current user rank
- Real-time leaderboard updates using Socket.IO
- Top players reports for a specific time period
- Redis leaderboard rebuild from PostgreSQL
- Dockerized PostgreSQL and Redis
- Health check endpoint
- Graceful server shutdown

## Tech Stack

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Prisma ORM
- Redis
- ioredis
- Socket.IO
- JWT
- bcrypt
- Zod
- Docker

## Architecture

```text
                    Client
                      |
                      v
                Express API
                      |
        +-------------+-------------+
        |             |             |
        v             v             v
   PostgreSQL       Redis       Socket.IO
        |             |             |
        |             |             v
        |             |        Real-time clients
        |             |
        |             v
        |        Current ranking
        |
        v
   Score history