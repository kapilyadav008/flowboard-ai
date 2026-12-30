# FlowBoard AI

FlowBoard AI is a Kanban project management web application built with React, Node.js, Express, MongoDB, `@dnd-kit`, and the Google Gemini API. Reviewers can immediately use the app inside an isolated guest workspace without creating an account.

## Core Features

- **Isolated guest workspaces**: Generates 256-bit random access tokens via `node:crypto`, stores only SHA-256 hashes in MongoDB, and verifies `Authorization: Bearer <token>` on every protected route using `crypto.timingSafeEqual`.
- **Boards, lists, and cards CRUD**: Full create, read, update, and delete workflows with persistent MongoDB storage, card priorities (`low`, `medium`, `high`, `urgent`), optional due dates, and timestamps.
- **Atomic version-checked updates**: Every mutating board operation uses `findOneAndUpdate` with optimistic concurrency (`version`) and `$inc: { version: 1 }`. Stale or concurrent requests return `409 Conflict` (`VERSION_CONFLICT`) with `currentVersion`.
- **Persistent drag-and-drop**: Built with `@dnd-kit` (mouse, touch, and keyboard support) using a dedicated drag handle, `DragOverlay`, optimistic TanStack Query updates, automatic rollback on failure, and a single atomic MongoDB aggregation pipeline move endpoint (`PATCH /api/boards/:boardId/cards/:cardId/move`). Cards can also be moved between lists directly from the task detail drawer.
- **Gemini-powered AI board summary**: Calculates exact board statistics on the backend (total, completed, in-progress, remaining, high/urgent pending, overdue, completion percentage) and calls the official `@google/genai` SDK for a structured JSON summary (`overview`, `risks`, `nextSteps`) validated with Zod. Includes prompt-injection hardening, input limits, request timeouts, rate limiting, version-based caching, and in-flight duplicate request deduplication.

## Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Lucide React, React Router, TanStack Query, `@dnd-kit`
- **Backend**: Node.js (`>=20`, ES modules), Express 5, Mongoose 9, Zod 4, Helmet, CORS, `express-rate-limit`, `@google/genai`
- **Database**: MongoDB (Atlas or local)
- **Testing**: Node.js built-in test runner (`node --test`), Supertest, `mongodb-memory-server`

## Architecture

```text
FlowBoard-AI/
├── client/                  # React + Vite SPA (builds into client/dist)
│   └── src/
│       ├── api/             # REST client functions for boards, lists, cards, summary
│       ├── components/      # Layout, UI primitives, board overview, Kanban, AI summary dialog
│       ├── context/         # Guest workspace initialization and token restoration
│       ├── lib/             # API wrapper, storage helpers, formatting, QueryClient
│       └── pages/           # BoardsOverviewPage, BoardDetailPage
├── server/                  # Express 5 API + production static file server
│   ├── src/
│   │   ├── config/          # Zod-validated env config & Mongoose connection
│   │   ├── controllers/     # HTTP controllers
│   │   ├── middleware/      # Workspace auth, Zod validation, rate limits, error handler
│   │   ├── models/          # Workspace & Board (embedded lists/cards) schemas
│   │   ├── routes/          # Health, workspace, and board routes
│   │   ├── schemas/         # Zod request validation schemas
│   │   ├── services/        # Workspace, atomic board/move, and Gemini summary services
│   │   └── utils/           # AppError and token crypto helpers
│   └── tests/               # Integration tests against isolated in-memory MongoDB
├── .env.example
├── package.json             # Root scripts
└── render.yaml              # Render free web service blueprint
```

### Database Design

- **`Workspace`**: Stores `tokenHash` (unique, indexed, `select: false`), `label`, `lastActiveAt`, and timestamps. Raw workspace tokens are returned once on creation and never stored in plaintext.
- **`Board`**: Stores `workspaceId` (indexed ref), `title`, `description`, `version` (optimistic concurrency counter), timestamps, and ordered embedded `lists`.
  - **Embedded List**: Stable UUID `id`, `title`, `status` (`todo | in_progress | review | done | custom`), and ordered embedded `cards`.
  - **Embedded Card**: Stable UUID `id`, `title`, `description`, `priority` (`low | medium | high | urgent`), optional `dueDate`, and timestamps.

## API Overview

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Service status, DB state, uptime, timestamp |
| `POST` | `/api/workspaces` | Public | Create isolated guest workspace; returns `{ workspace, token }` |
| `GET` | `/api/workspaces/me` | Bearer | Return authenticated workspace metadata |
| `GET` | `/api/boards` | Bearer | List boards in the workspace |
| `POST` | `/api/boards` | Bearer | Create a board |
| `GET` | `/api/boards/:boardId` | Bearer | Get a board with ordered lists and cards |
| `PATCH` | `/api/boards/:boardId` | Bearer | Update board metadata (requires `version`) |
| `DELETE` | `/api/boards/:boardId` | Bearer | Delete a board (optional `?version=N`) |
| `POST` | `/api/boards/:boardId/lists` | Bearer | Add a list (requires `version`) |
| `PATCH` | `/api/boards/:boardId/lists/:listId` | Bearer | Update list title/status (requires `version`) |
| `DELETE` | `/api/boards/:boardId/lists/:listId` | Bearer | Delete a list (requires `version`) |
| `POST` | `/api/boards/:boardId/lists/:listId/cards` | Bearer | Create a card (requires `version`) |
| `PATCH` | `/api/boards/:boardId/lists/:listId/cards/:cardId` | Bearer | Update card fields (requires `version`) |
| `DELETE` | `/api/boards/:boardId/lists/:listId/cards/:cardId` | Bearer | Delete a card (requires `version`) |
| `PATCH` | `/api/boards/:boardId/cards/:cardId/move` | Bearer | Atomically reorder or move a card (requires `version`) |
| `POST` | `/api/boards/:boardId/summary` | Bearer | Compute stats & generate Gemini AI board summary |

## Local Development

### Prerequisites
- Node.js `>=20`
- MongoDB (local or MongoDB Atlas)
- Optional: Google Gemini API key for AI board summaries

### Setup

```bash
npm run install:all
cp .env.example server/.env
```

Fill in `server/.env`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/flowboard_ai
CLIENT_ORIGIN=http://localhost:5173

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
WORKSPACE_CREATE_RATE_LIMIT_MAX=20
AI_SUMMARY_RATE_LIMIT_MAX=15

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
AI_SUMMARY_TIMEOUT_MS=15000

VITE_API_BASE_URL=/api
```

### Run

```bash
# Run frontend (http://localhost:5173) and backend (http://localhost:5000) together
npm run dev

# Or run separately
npm run dev:server
npm run dev:client
```

## Testing & Verification

```bash
# Run backend integration tests (uses isolated in-memory MongoDB)
npm test

# Build frontend into client/dist
npm run build

# Run dependency security audits across root, client, and server
npm run audit:all
```

## Deployment (Render)

FlowBoard AI deploys as a single Render web service serving both the API (`/api/*`) and the built React SPA (`client/dist`) with Express 5 SPA routing fallback (`/{*splat}`).

Using the included [render.yaml](render.yaml):

1. Push the repository to GitHub.
2. In Render, create a new **Blueprint** or **Web Service** pointing to the repository.
3. Verify settings:
   - **Build command**: `npm --prefix server install --omit=dev && npm --prefix client install && npm --prefix client run build`
   - **Start command**: `npm start`
   - **Health check path**: `/api/health`
4. Configure secret environment variables in Render:
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `CLIENT_ORIGIN` — your deployed Render URL (e.g. `https://flowboard-ai.onrender.com`)
   - `GEMINI_API_KEY` — your Gemini API key
   - `GEMINI_MODEL` — e.g. `gemini-3.5-flash-lite` (or another available Gemini model)

The server respects `process.env.PORT` and binds to `0.0.0.0`. Unknown `/api/*` routes always return JSON `404`.

## Limitations & Future Improvements

- **Guest workspace persistence**: Access tokens are stored in browser `localStorage`; clearing site data creates a new workspace. User accounts/OAuth can be added if multi-device sync is needed.
- **In-memory AI summary cache & rate limiter**: Suitable for a single free-tier instance; multi-instance deployments would benefit from Redis-backed caching and rate limiting.
- **List reordering**: Cards can be reordered and moved across lists; dragging entire lists to reorder columns is a natural next enhancement.
- **Automated E2E UI tests**: Backend CRUD, concurrency, isolation, drag-and-drop move invariants, and Gemini validation are covered by automated integration tests; Playwright browser tests could be added for end-to-end UI regression coverage.
