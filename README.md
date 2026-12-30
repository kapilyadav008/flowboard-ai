# FlowBoard AI

FlowBoard AI is an original Kanban project management application built for the Atomic Computing AI Software Engineering Internship assignment. Reviewers can open the app and start using it immediately inside an isolated guest workspace — no registration required.

- **Live Demo:** https://flowboard-ai-36ch.onrender.com
- **GitHub Repository:** https://github.com/kapilyadav008/flowboard-ai

> **Note:** The app is hosted on Render's free tier, so the first request after a period of inactivity may take up to ~30–60 seconds due to a cold start.

## Core Features

- **No-registration guest workspaces**: Generates 256-bit random access tokens (`node:crypto`), stores only SHA-256 hashes in MongoDB (`select: false`), and verifies `Authorization: Bearer <token>` with `crypto.timingSafeEqual` on every protected route.
- **Boards, lists, and cards CRUD**: Full create, read, update, and delete workflows persisted in MongoDB. Cards support title, description, priority (`low`, `medium`, `high`, `urgent`), optional due date, and timestamps. Lists support a stable UUID, title, status (`todo`, `in_progress`, `review`, `done`, `custom`), and ordered cards.
- **Atomic version-checked updates**: Mutating board operations run through `findOneAndUpdate` with optimistic concurrency (`version`) and `$inc: { version: 1 }`. Stale or concurrent requests return `409 Conflict` (`VERSION_CONFLICT`) with `currentVersion`, and the frontend refetches automatically.
- **Persistent drag-and-drop**: Powered by `@dnd-kit` (mouse, touch, and keyboard) with a dedicated drag handle, `DragOverlay`, optimistic TanStack Query updates, and rollback on failure. Server persistence uses a single atomic MongoDB aggregation pipeline (`PATCH /api/boards/:boardId/cards/:cardId/move`) covering same-list reordering, cross-list moves, and empty destination lists without duplicating or losing cards. Cards can also be moved between lists directly from the task detail drawer.
- **Gemini AI board summary**: Uses the official `@google/genai` SDK with **`gemini-3.5-flash-lite`**. The backend computes exact statistics (total, completed, in-progress, remaining, high/urgent pending, overdue, completion percentage), treats board content as untrusted data, requests structured JSON (`overview`, `risks`, `nextSteps`), and validates responses with Zod. Includes input size limits, timeouts, rate limiting, version-based caching, and in-flight duplicate request deduplication.

## Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Lucide React, React Router, TanStack Query, `@dnd-kit`
- **Backend**: Node.js (`22.18.0`, ES modules), Express 5, Mongoose 9, Zod 4, Helmet, CORS, `express-rate-limit`, `@google/genai`
- **Database**: MongoDB (Atlas in production)
- **Testing**: Node.js built-in test runner (`node --test`), Supertest, `mongodb-memory-server`
- **Hosting**: Single Render web service serving both the built React frontend (`client/dist`) and Express API (`/api/*`)

## Architecture & Database Design

```text
FlowBoard-AI/
├── client/                  # React + Vite SPA (builds into client/dist)
│   └── src/
│       ├── api/             # REST API client functions
│       ├── components/      # Shared layout, UI primitives, board & Kanban UI, AI summary dialog
│       ├── context/         # Deduplicated guest workspace initialization
│       ├── lib/             # API wrapper, storage helpers, formatting, QueryClient
│       └── pages/           # BoardsOverviewPage, BoardDetailPage
├── server/                  # Express 5 API + production static file server
│   ├── src/
│   │   ├── config/          # Zod-validated env config & Mongoose connection
│   │   ├── controllers/     # HTTP handlers
│   │   ├── middleware/      # Workspace auth, Zod validation, rate limits, error handler
│   │   ├── models/          # Workspace & Board (embedded lists/cards)
│   │   ├── routes/          # Health, workspace, and board routes
│   │   ├── schemas/         # Zod request validation schemas
│   │   ├── services/        # Workspace, atomic board/move, and Gemini summary services
│   │   └── utils/           # AppError and token crypto helpers
│   └── tests/               # Integration tests against isolated in-memory MongoDB
├── .env.example
├── .node-version            # Pinned Node.js LTS version (22.18.0)
├── package.json             # Root scripts
└── render.yaml              # Render blueprint configuration
```

- **`Workspace` collection**: `tokenHash` (unique, indexed, `select: false`), `label`, `lastActiveAt`, timestamps.
- **`Board` collection**: `workspaceId` (indexed ref), `title`, `description`, `version`, timestamps, and embedded ordered `lists` containing embedded ordered `cards` with stable UUID `id` fields.

## API Overview

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Service status, DB state, uptime, timestamp |
| `POST` | `/api/workspaces` | Public | Create isolated guest workspace; returns `{ workspace, token }` |
| `GET` | `/api/workspaces/me` | Bearer | Return authenticated workspace metadata |
| `GET` | `/api/boards` | Bearer | List boards in the workspace |
| `POST` | `/api/boards` | Bearer | Create a board |
| `GET` | `/api/boards/:boardId` | Bearer | Get a board with ordered lists and cards |
| `PATCH` | `/api/boards/:boardId` | Bearer | Update board title/description (requires `version`) |
| `DELETE` | `/api/boards/:boardId` | Bearer | Delete a board (optional `?version=N`) |
| `POST` | `/api/boards/:boardId/lists` | Bearer | Add a list (requires `version`) |
| `PATCH` | `/api/boards/:boardId/lists/:listId` | Bearer | Update list title/status (requires `version`) |
| `DELETE` | `/api/boards/:boardId/lists/:listId` | Bearer | Delete a list (requires `version`) |
| `POST` | `/api/boards/:boardId/lists/:listId/cards` | Bearer | Create a card (requires `version`) |
| `PATCH` | `/api/boards/:boardId/lists/:listId/cards/:cardId` | Bearer | Update card fields (requires `version`) |
| `DELETE` | `/api/boards/:boardId/lists/:listId/cards/:cardId` | Bearer | Delete a card (requires `version`) |
| `PATCH` | `/api/boards/:boardId/cards/:cardId/move` | Bearer | Atomically reorder or move a card (requires `version`) |
| `POST` | `/api/boards/:boardId/summary` | Bearer | Compute stats & generate Gemini AI board summary |

## Local Setup

### Prerequisites
- Node.js `22.x`
- MongoDB (local or MongoDB Atlas)
- Optional: Google Gemini API key for AI board summaries

### Install & Configure

```bash
npm run install:all
cp .env.example server/.env
```

Set required values in `server/.env`:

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
npm run dev          # Frontend (http://localhost:5173) + Backend (http://localhost:5000)
npm run dev:server   # Backend only
npm run dev:client   # Frontend only
```

## Verification & Quality

- **22 passing backend integration tests** (`4 suites, 22 passed, 0 failed`) running against isolated in-memory MongoDB (`mongodb-memory-server`), covering workspace auth/isolation, CRUD & persistence, validation, atomic version conflicts, drag-and-drop move invariants, statistics calculation, caching/deduplication, and Gemini error handling.
- **0 reported dependency vulnerabilities** across root, `client`, and `server` (`npm run audit:all`).
- **Live Gemini integration test verified** against `gemini-3.5-flash-lite`.

```bash
npm test             # Run backend integration test suite
npm run build        # Build frontend into client/dist
npm run audit:all    # Run npm audit for root, client, and server
```

## Deployment

Deployed as a single Render web service using [render.yaml](render.yaml), which serves both the Express API under `/api/*` and the built React SPA from `client/dist` with Express 5 SPA fallback routing (`/{*splat}`). Unknown `/api/*` routes return JSON `404`.

- **Build command:** `npm --prefix server ci --omit=dev && npm --prefix client ci --include=dev && npm --prefix client run build`
- **Start command:** `npm start`
- **Health check path:** `/api/health`
- **Required secrets:** `MONGODB_URI`, `CLIENT_ORIGIN` (`https://flowboard-ai-36ch.onrender.com`), `GEMINI_API_KEY`

## Limitations & Future Improvements

- **Free-tier cold starts**: Render's free web service spins down when idle, causing a brief startup delay on the first visit.
- **Guest workspace persistence**: Workspace tokens are stored in browser `localStorage`; clearing browser data creates a new workspace. Adding user accounts/OAuth would enable cross-device sync.
- **In-memory cache & rate limits**: Suitable for a single free-tier instance; multi-instance deployments would use Redis.
- **Column reordering**: Cards can be reordered within lists and moved across lists; dragging entire columns to reorder lists is a natural next step.
