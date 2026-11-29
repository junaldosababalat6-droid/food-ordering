# KulinerKita — Food Ordering App (Web + Mobile + API)

A full-stack food ordering system built for the final-semester (UAS) project.
One **Express + SQLite** API is shared by a **React web app** and a **React
Native (Expo) mobile app**, with an **AI recommendation** feature.

```
  Web (React + Vite)  ─┐
                       ├──►  Express 5 API + SQLite (server/)  ──►  food-ordering.db
  Mobile (Expo Go)    ─┘
```

## Features

- **Menu** — categories, best-seller carousel, bilingual (EN/ID) on web, add to cart with notes.
- **Cart & checkout** — server-authoritative pricing: subtotal, **10% tax**, **5% service fee**, dine-in / takeaway, payment method (QRIS / cash / transfer).
- **Orders** — place an order, get a `ORD-xxxxxx` code, track status (pending → in-progress → completed), history and live status page.
- **AI recommendations** — rule-based recommender (`POST /api/ai/recommend`) that suggests dishes by budget and category using order popularity + price fit.
- **Accounts & auth** — JWT login for admin and regular users; the first admin self-registers once (bootstrap), then admin registration closes.
- **Admin dashboard** — full CRUD on the menu, order status updates, delete orders.
- **Notes** — per-user notes (JWT-protected, user-scoped) demonstrating authenticated CRUD.
- **Mobile app** — the same menu/orders/AI served through bottom-tab navigation.

## Tech stack

| Layer | Tech |
| --- | --- |
| Web | React 19, Vite, React Router 7, lucide-react |
| Mobile | React Native, Expo (SDK 58), Expo Go |
| API | Node.js 22, Express 5, `jsonwebtoken`, `bcryptjs`, `cors` |
| Database | SQLite via Node's built-in `node:sqlite` (`DatabaseSync`) |

## Project layout

```
src/            React web app (pages, components, context, translations)
mobile/         Expo / React Native app (screens, components, context)
server/         Express + SQLite API (routes, db, middleware, mappers)
database/       Reference SQL schema
render.yaml     Render Blueprint for the API
DEPLOY.md       Step-by-step deployment guide (Render, GitHub Pages, Expo Go)
```

## Run locally

Requires **Node.js 22.5+** (for `node:sqlite`).

**1) API** (terminal 1):

```powershell
cd server
npm install
$env:JWT_SECRET = "replace-with-a-random-secret-at-least-32-characters"
npm start            # http://localhost:3000  (health: /health)
```

The SQLite file `server/food-ordering.db` is created and seeded automatically
(4 categories, 9 menu items, 3 sample orders) on first run.

**2) Web** (terminal 2):

```powershell
npm install
npm run dev          # http://localhost:5173/food-ordering/
```

**3) Mobile** (optional):

```powershell
cd mobile
npm install
# create .env with: EXPO_PUBLIC_API_URL=http://<your-LAN-IP>:3000
npx expo start       # scan the QR with Expo Go
```

## API overview

Base URL: `http://localhost:3000` (local) or your Render URL (production).

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | — | Health check |
| GET | `/api/categories` | — | List categories |
| GET | `/api/menu` | — | List menu items |
| GET | `/api/menu/:id` | — | Menu item detail |
| POST/PUT/PATCH/DELETE | `/api/menu...` | Admin | Menu CRUD |
| GET | `/api/orders` | — | List orders |
| GET | `/api/orders/:code` | — | Order detail |
| POST | `/api/orders` | — | Place an order (server computes totals) |
| PATCH | `/api/orders/:code/status` | Admin | Update status |
| DELETE | `/api/orders/:code` | Admin | Delete order |
| POST | `/api/ai/recommend` | — | AI recommendations |
| GET | `/api/admin/bootstrap-status` | — | Has an admin been created? |
| POST | `/api/admin/register` | — | Register first admin (bootstrap only) |
| POST | `/api/admin/login` | — | Admin login → JWT |
| GET | `/api/admin/me` | Admin | Current admin |
| POST | `/api/auth/register` \| `/api/auth/login` | — | User auth → JWT |
| GET/POST/PUT/DELETE | `/api/notes...` | User | Per-user notes CRUD |

## Environment variables

| Variable | Where | Notes |
| --- | --- | --- |
| `JWT_SECRET` | server | Required, ≥32 chars |
| `PORT` | server | Defaults to `3000` |
| `DB_PATH` | server | Optional SQLite path (for a persistent disk) |
| `VITE_API_URL` | web build | API base URL (GitHub Actions variable) |
| `EXPO_PUBLIC_API_URL` | mobile | API base URL (in `mobile/.env`) |

## Deployment

See **[DEPLOY.md](DEPLOY.md)** for deploying the API to Render, the web app to
GitHub Pages, and running the mobile app in Expo Go.

## Demo accounts

There are no hard-coded admin credentials. The **first** visit to `/admin/login`
offers one-time admin registration; afterwards it becomes login-only.
