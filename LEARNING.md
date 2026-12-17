# Learning notes

## Redis best-score updates

`ZADD GT CH score member` performs the best-score update and returns whether the sorted-set entry changed. `GT` rejects lower scores; `CH` counts a newly added member or a changed score. Equal and lower submissions therefore produce no leaderboard event, while a new or higher score produces one. The rank lookup remains a separate `ZREVRANK` call because the event contract includes the current rank.

The operation is atomic within Redis, but the later rank lookup can observe a newer concurrent update. Socket.IO delivery is asynchronous, so the event is a notification rather than a transaction boundary.

## PostgreSQL indexes

`Score(userId, createdAt)` supports a user’s chronological score history. `Score(gameId, createdAt)` supports game history and date-filtered report scans. Both are composite indexes because the existing queries filter by the first column and order or constrain by the second. Each index adds write and storage cost, so indexes without a matching query were not added.

## Benchmark interpretation

Throughput is completed requests per second. Concurrency is the number of in-flight clients. Latency is the time for one operation; p95 means 95% of measured operations completed at or below that value. Redis ranking retrieval and the complete authenticated API are different measurements and must not be presented as the same claim.

## Recorded execution

The benchmark database was created separately from the application database, migrated with Prisma, and populated with 10,000 synthetic users and 30,000 scores. The ranking test warmed each operation for 20 runs and measured 100 runs. It found 93.59% average top-10 reduction and 94.71% average individual-rank reduction for Redis. The authenticated REST test used 100 concurrent workers for about 10 seconds and achieved 111.32 requests/sec with no errors, so the 500+ target was measured but not met in this run. The Socket.IO test connected 100 clients, sent 10 score updates, and observed 31.28 ms average and 87.36 ms p95 propagation with zero missing or duplicate events.
