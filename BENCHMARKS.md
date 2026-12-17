# RealLeader benchmark record

## Status

Executed locally on 2026-12-17 against the dedicated `leaderboard_benchmark` database and Redis logical database 15. Results are measured observations from this machine, not production capacity guarantees.

## Dataset

- 10,000 synthetic users named `benchmark_player_N`.
- One benchmark game.
- Three deterministic score submissions per synthetic player (30,000 submissions).
- Deterministic timestamps and score values.
- Redis contains one best-score member per player.

Synthetic records are benchmark fixtures, not real users.

## Environment and measured results

- CPU: 13th Gen Intel(R) Core(TM) i7-13620H
- Memory: 16,869,351,424 bytes (approximately 15.7 GiB)
- Node.js: v22.13.1
- npm: 11.0.0
- PostgreSQL: 17.10
- Redis: 7.4.9
- Prisma: 7.9.1
- Ranking runs: 100 measured runs plus 20 warmups per operation
- REST load duration: 10,950 ms, 100 concurrent workers
- Socket.IO run: 100 connected clients, 10 controlled updates

| Measurement | PostgreSQL | Redis / result | Reduction or status |
| --- | ---: | ---: | --- |
| Top-10 average latency | 10.919 ms | 0.700 ms | 93.59% lower with Redis |
| Top-10 p50 latency | 10.016 ms | 0.584 ms | Redis lower |
| Top-10 p95 latency | 16.994 ms | 1.349 ms | Redis lower |
| Individual rank average latency | 14.219 ms | 0.752 ms | 94.71% lower with Redis |
| Individual rank p50 latency | 13.295 ms | 0.713 ms | Redis lower |
| Individual rank p95 latency | 20.873 ms | 1.004 ms | Redis lower |
| REST throughput | — | 111.32 requests/sec | 500+ target not met |
| REST error rate | — | 0% (0/1,219) | Under 1% target met |
| REST average / p95 latency | — | 860.38 ms / 1,427.72 ms | Observed under 100-worker load |
| Socket.IO connections | — | 100/100 | Target met |
| Socket.IO propagation average / p50 / p95 | — | 31.28 / 25.81 / 87.36 ms | Sub-100 ms p95 target met |
| Socket.IO missing / duplicate events | — | 0 / 0 | Target met |

## Reproduction

From `backend/`, set `BENCHMARK_DATABASE_URL` to a dedicated local database and `BENCHMARK_REDIS_URL` to a dedicated local Redis database. Then run:

```text
npm run seed:benchmark
npm run benchmark:ranking
npm run benchmark:load
npm run benchmark:socket
```

The ranking benchmark performs 20 warm-up iterations and then 100 measured runs by default. It reports average, p50, p95, and percentage reduction using:

```text
((PostgreSQL latency - Redis latency) / PostgreSQL latency) * 100
```

The Redis ranking comparison measures sorted-set retrieval only. The complete API additionally performs JWT authentication and PostgreSQL metadata lookup.

The API load test reports requests/sec, concurrency, total requests, error rate, average latency, and p95 latency. The Socket.IO test connects 100 clients by default, joins one game room, submits controlled authenticated score updates, and measures the time from score request start to the first matching update event received. It also reports missing and duplicate events.

## Environment

The Redis measurements are sorted-set retrieval only. The complete leaderboard API also performs JWT authentication and PostgreSQL user-metadata lookup. The REST result is a read-only authenticated leaderboard workload; it did not achieve 500 requests/sec on this local run. The Socket.IO latency is measured from score POST start until the first connected client receives the matching update event.
