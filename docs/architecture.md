# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Use React routes for Activities, Teams, Leaderboard, and Workout Suggestions, with the shared `src/api/client.ts` owning API URL construction and fetch behavior. Reuse a shared card that exposes loading, empty, success, and accessible error states.
- Logic tier decision: Keep HTTP routing in `src/routes/api.ts` and validation, reference checks, and business behavior in `src/services/octofitService.ts`. Return deliberate 4xx responses for invalid input and missing resources.
- Data tier decision: Express Mongoose schemas own field validation and relationships; `src/scripts/seed.ts` uses stable, non-destructive upserts and reconciles demo users' prior team memberships.
- Activity tracking approach: POST accepts `userId`, `teamId`, `type`, and `minutes`; validate ObjectIds and existing references before creating an activity. Store submitted values with `points` equal to minutes and the current `occurredAt` timestamp.
- Team management approach: Require a name and mascot, default members to an empty array, validate member ObjectIds and existing users, and preserve submitted team and member data in API responses.
- Leaderboard approach: Sum activity points by team, omit teams with no points, sort descending by points with a deterministic name tie-breaker, and add 1-based ranks.
- Workout suggestions approach: Find the user by decoded email, prefer a workout matching a recent activity focus or fitness goal, include a reason based on recent activity or goal, and return 404 for an unknown email.

## Test plan

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Passed with 5/5 tests. It verifies Mongoose validation and idempotent representative seeding.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Passed with 4/4 tests. It verifies activity and team contracts, leaderboard ranking, and workout suggestions.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Passed with 15/15 tests. It verifies route rendering, API requests, loading, empty, success, and accessible error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Passed: TypeScript completed with no errors.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Passed: TypeScript and Vite production build completed successfully.
