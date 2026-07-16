# MARQUEE Backend

Node/Express API for MARQUEE — a media tracker for movies, shows, and books.
Handles auth, a per-user library (saved items + ratings/notes), and two
external integrations: media search (TMDB + Google Books) and AI-generated
taste quizzes (Groq).

## Status

- ✅ MongoDB connection, User model, auth (signup/login/me) — tested
- ✅ Library CRUD (add/list/rate/remove saved items) — built, same pattern as tested auth routes
- ✅ TMDB search — tested, returns real data
- ✅ Google Books search — tested, returns real data
- ✅ Groq-powered quiz generation — tested, returns real data
- ⬜ Frontend is not yet wired to this API (still uses a mock session) — separate follow-up work

## Requirements

- Node.js 18+ (needs native `fetch`)
- A MongoDB instance (local or Atlas)
- API keys: TMDB, Google Books, Groq (see below)

## Setup

```bash
cd backend
npm install
cp env.example .env   # then fill in real values, see below
npm start              # or: npm run dev (nodemon, auto-restart)
```

Server boots on `PORT` (default `5000`). Health check:
`GET /api/health` → `{"status":"ok","service":"marquee-api"}`

## Environment variables

| Variable | Required | Where to get it |
|---|---|---|
| `PORT` | no (defaults to 5000) | — |
| `MONGODB_URI` | yes | Local: `mongodb://localhost:27017/marquee`. Production: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free cluster connection string |
| `JWT_SECRET` | yes | Any long random string. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `TMDB_API_KEY` | yes | [themoviedb.org](https://www.themoviedb.org/settings/api) — use the **v4 Read Access Token**, not the v3 API key |
| `GOOGLE_BOOKS_API_KEY` | yes | [Google Cloud Console](https://console.cloud.google.com/apis/library) — enable "Books API", then create an **API key** restricted to it, application restriction "None" is fine for a server-side key |
| `GROQ_API_KEY` | yes | [console.groq.com](https://console.groq.com) → API Keys → Create API Key. Free tier, no billing/card required |

**Note:** an earlier version of this used Gemini for the quiz feature, but
Google's free tier requires a billing account attached in some regions
(returns `429`/quota-exceeded with `limit: 0` otherwise). Groq's free tier
has no such requirement, which is why the quiz endpoint calls Groq's
OpenAI-compatible chat completions API instead.

## API routes

All routes are prefixed `/api`.

### Auth (`/api/auth`)
| Method | Path | Auth | Body | Notes |
|---|---|---|---|---|
| POST | `/signup` | — | `{ email, password }` | password min 8 chars |
| POST | `/login` | — | `{ email, password }` | returns `{ token, user }` |
| GET | `/me` | Bearer token | — | returns the logged-in user |

### Media (`/api/media`)
| Method | Path | Auth | Query | Notes |
|---|---|---|---|---|
| GET | `/search` | — | `?query=...&type=movie\|book` | proxies TMDB or Google Books |
| GET | `/quiz` | — | `?selectedGenres=a,b,c` | returns `{ questions: [...] }` via Groq |

### Library (`/api/library`) — all routes require `Authorization: Bearer <token>`
| Method | Path | Body | Notes |
|---|---|---|---|
| GET | `/` | — | returns the user's full library array |
| POST | `/` | `{ itemId, title, type, coverImage }` | adds an item; 409 if `itemId` already saved |
| PATCH | `/:entryId` | `{ userRating?, reviewNotes? }` | `entryId` is the library sub-document `_id`, not the external `itemId` |
| DELETE | `/:entryId` | — | removes the item |

## Deployment notes

- Any Node host works (Render, Railway, Fly.io, etc.). Set the env vars above
  in the host's dashboard — don't commit `.env`.
- `MONGODB_URI` needs to point at a reachable cluster from the host (Atlas
  with network access set to allow the host's IP, or `0.0.0.0/0` for quick setup).
- CORS is currently wide open (`app.use(cors())`) — fine for development,
  consider restricting to the deployed frontend's origin before going public.
- No file uploads or static assets are served from this backend.
