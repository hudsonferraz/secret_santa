---
name: verify
description: Use after changing secret_santa code, before saying it is done or committing. Runs the app against a throwaway local Postgres with test data and checks the change for real.
---

# Verify a change in secret_santa

## Start

Never point the app at the database in `.env`: it may be production. Use a throwaway Postgres in Docker instead:

```bash
docker run -d --rm --name santa-verify-db -e POSTGRES_PASSWORD=verify -p 55432:5432 postgres:16-alpine
export DATABASE_URL="postgresql://postgres:verify@localhost:55432/postgres"
export SESSION_SECRET="verify-session-secret-at-least-32-characters"
export NEXT_PUBLIC_APP_URL="http://localhost:3000"
npm run db:migrate:dev     # applies prisma/migrations to the throwaway DB
npm run dev                # http://localhost:3000, in the background
```

## Check the change

1. Walk the flow the change touches, with made-up data: register an organizer (for example `verify@example.com`), create an event, add at least three participants, run the draw.
2. Check the result where users would see it (the page, or the API response with `curl -s -i`), and for data changes the row in the database: `docker exec santa-verify-db psql -U postgres -c "<query>"`.
3. Try one thing that should fail: a draw with fewer than the minimum participants, a duplicate participant, or a request without a session. It must be rejected with a clear error.
4. Stop the app, then remove the database: `docker stop santa-verify-db`.

## Rules

- Test data only. Never use real keys, real accounts or a production database, and never read `.env` files (a deny rule blocks it): override settings inline as shown above.
- Start every server in the background and stop it when you are done, by the process ID you started. Leave nothing running.
- `bash scripts/check.sh` proves the code builds and the tests pass. This skill proves the change works when the app really runs, so do both.
- Report what you ran and what came back: the request and response, log lines, or a screenshot. "It should work" is not evidence.
- If a step here is wrong or out of date, fix this file in the same change.
