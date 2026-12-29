# QuickOps

## Project Overview

Create and filter requests, then assign them to agents by skill and available capacity.

## Screenshot

![QuickOps Dashboard](./screenshot/dashboard.png)

## Tech Stack

Next.js, TypeScript, Tailwind CSS, PostgreSQL, Prisma, Zod and Vitest.

## Setup and Installation

Use Node.js 24 and npm. For a new local PostgreSQL database, run Docker once.

```sh
docker run -d -e POSTGRES_DB=ops_queue -e POSTGRES_PASSWORD=quickops_local -p 5432:5432 -v quickops-data:/var/lib/postgresql postgres
```

Create `.env` in the project root. Adjust the credentials if you use an existing database.

```env
DATABASE_URL="postgresql://postgres:quickops_local@localhost:5432/ops_queue"
```

When PostgreSQL is ready, run these commands from the project root.

```sh
npm install 
npx prisma migrate dev
npx prisma generate
npx tsx prisma/seed.ts
```

## Running the Application

```sh
npm run dev
```

Open [QuickOps](http://localhost:3000). With fresh data, **Run Assignment** assigns 6 of 9 requests. A second run leaves the queue unchanged.

## API Endpoints

- `GET /api/agents` lists agents.
- `GET /api/requests` lists requests and their status.
- `POST /api/requests` creates a request.
- `POST /api/assign` returns the number assigned and the remaining request IDs.

## Running Tests

Run `npm test` to check input validation, skill matching, capacity limits, tie-breaking and repeated assignments.

## Design Notes

- **Data model** — Each request links to at most one agent. Assigned effort reduces the agent's remaining capacity.
- **Assignment algorithm** — Process unassigned requests by priority (1 first), then oldest first, then lowest request ID. Among agents with the required skill and enough capacity, choose the one with the most capacity left. The lowest agent ID wins a tie.
- **Assumptions** — Existing assignments stay fixed. A request with no agent or failure reason is pending.
- **Future improvement** — Save each run in one transaction to prevent partial updates.

## Time Spent

[4 hours]

