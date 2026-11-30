# KulinerKita — Food Ordering App (Web + Mobile + API)

A full-stack food ordering system for a restaurant, built as a final-semester (UAS) project.
One **Express + SQLite** API is shared by a **React web app** and a **React Native (Expo) mobile app**,
with a built-in **rule-based AI** recommendation and chat assistant.

```
  Web (React + Vite)   ─┐
  GitHub Pages          │
                        ├──►  Express 5 API + SQLite (server/)  ──►  food-ordering.db (/data volume)
  Mobile (Expo Go)     ─┘
```

## Live demo

| Part | URL |
| --- | --- |
| Web app (GitHub Pages) | https://junaldosababalat6-droid.github.io/food-ordering/ |
| Web admin | https://junaldosababalat6-droid.github.io/food-ordering/admin/login |
| API (Railway) | https://food-ordering-api-production-f0c06628.up.railway.app |
| API health check | https://food-ordering-api-production-f0c06628.up.railway.app/health |
| Mobile app | Expo Go (scan the QR from `npx expo start`) |

## Roles

- **Restaurant staff / admin → Web dashboard** (`/admin/login`): manage menu (CRUD), update order status, delete orders, view stats.
- **Customer → Mobile app**: browse the menu, add to cart, checkout from the table, track orders, and use the AI assistant.
- The web app also ships a **customer experience for desktop** (menu, cart, checkout, order tracking, history, notes, AI).

## Features

### Web (React + Vite)
- Landing page, menu with categories, best-seller carousel, and a discount banner.
- Cart & checkout with **server-authoritative pricing**: subtotal, **10% tax**, **5% service fee**, dine-in/takeaway, payment method (QRIS/cash/transfer).
- Order confirmation, live **track-order** page, and order history.
- **AI Recommendations + chat** assistant.
- **Bilingual UI (EN / ID)** with a language toggle.
- **Notes** feature: per-user notes protected by JWT (authenticated CRUD).
- **Admin**: login (JWT), dashboard with stats/filters, order status updates, delete orders, CSV/Excel export, and full menu CRUD.

### Mobile (Expo / React Native)
- Bottom-tab navigation: **Menu · AI · Cart · Orders**.
- Add-to-cart modal with quantity and special notes; sold-out handling.
- Checkout with validation and order confirmation.
- Order list with search and status badges.
- **AI chat** in both English and Indonesian, with recommendation cards and one-tap "add".
- **Admin screen** (shield button): login/register, update order status, toggle menu availability.
- **EN / ID language switcher** in the header; localized menu names and descriptions.

### API (Node.js + Express)
- JWT authentication with **bcrypt** password hashing and role-based access control (`requireAuth`, `requireAdmin`).
- Input validation on every write; **prices and totals are computed server-side** so clients cannot tamper with them.
- Safe order creation using **SQLite transactions** (order + items committed atomically).
- **Rule-based AI** (`/api/ai/recommend`, `/api/ai/chat`): ranks dishes by real order popularity, understands budget/category/greeting/spicy/sweet/cheap intent in EN/ID. No external API key required.
- Automatic schema creation and seed data (4 categories, 9 menu items, 3 sample orders) on first run.

## Tech stack

| Layer | Tech |
| --- | --- |
| Web | React 19, Vite 8, React Router 7, lucide-react, oxlint |
| Mobile | React Native 0.88, Expo SDK 58, `react-native-safe-area-context` |
| API | Node.js 22, Express 5, `jsonwebtoken`, `bcryptjs`, `cors` |
| Database | SQLite via Node's built-in `node:sqlite` (`DatabaseSync`) |
| Hosting | API: **Railway** (Docker) · Web: **GitHub Pages** (Actions) · Mobile: **Expo Go** |

## Project layout

```
src/            React web app (pages, components, context, translations, styles)
mobile/         Expo / React Native app (App.js, screens, components, i18n, api.js)
server/         Express + SQLite API (routes, db, middleware, mappers)
database/       Reference SQL schema (database/schema.sql)
Dockerfile      Server image used by Railway
DEPLOY.md       Deployment guide (note: it still describes the earlier Render setup)
render.yaml     Legacy Render blueprint (not used; the API now runs on Railway)
notes-api/      Optional Cloudflare D1 variant of the notes service (separate workflow)
```

## Run locally

Requires **Node.js 22.5+** (for the built-in `node:sqlite`).

**1) API** (terminal 1):

```powershell
cd server
npm install
$env:JWT_SECRET = "replace-with-a-random-secret-at-least-32-characters"
npm start            # http://localhost:3000  (health: /health)
```

The SQLite file `server/food-ordering.db` is created and seeded automatically on first run.
`JWT_SECRET` is required and must be at least 32 characters, or the server refuses to start.

**2) Web** (terminal 2):

```powershell
npm install
npm run dev          # http://localhost:5173/food-ordering/
```

In local development the web app calls `http://localhost:3000` automatically.

**3) Mobile** (optional, terminal 3):

```powershell
cd mobile
npm install
# create mobile/.env with:
#   EXPO_PUBLIC_API_URL=http://<your-LAN-IP>:3000     (phone + PC on the same Wi-Fi)
#   or the Railway URL to use production data
npx expo start -c     # scan the QR with Expo Go
```

> The API URL is baked into the bundle at start time. After changing `mobile/.env`, restart with `npx expo start -c`.
> For **cross-device sync**, point web and mobile at the **same** API URL.

## Environment variables

| Variable | Where | Notes |
| --- | --- | --- |
| `JWT_SECRET` | API (server) | Required, at least 32 characters |
| `PORT` | API (server) | Defaults to `3000`; set automatically by the host |
| `DB_PATH` | API (server) | Optional SQLite file path, e.g. `/data/food-ordering.db` for a persistent volume |
| `VITE_API_URL` | Web build | Optional API base URL (GitHub Actions repository variable) |
| `EXPO_PUBLIC_API_URL` | Mobile | API base URL in `mobile/.env` |

> Never commit real secrets. The repo only documents variable **names**.

## API overview

Base URL: `http://localhost:3000` (local) or the Railway URL (production).

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | — | Health check |
| GET | `/api/categories` | — | List categories |
| GET | `/api/menu` | — | List menu items (add `?available=1` to filter) |
| GET | `/api/menu/:id` | — | Menu item detail |
| POST | `/api/menu` | Admin | Create menu item |
| PUT | `/api/menu/:id` | Admin | Update menu item |
| PATCH | `/api/menu/:id` | Admin | Toggle availability (`{ "available": boolean }`) |
| DELETE | `/api/menu/:id` | Admin | Delete menu item (blocked if referenced by an order) |
| GET | `/api/orders` | — | List orders (newest first) |
| GET | `/api/orders/:code` | — | Order detail by code |
| POST | `/api/orders` | — | Place an order (server computes totals) |
| PATCH | `/api/orders/:code/status` | Admin | Update status (`pending` / `in-progress` / `completed` / `cancelled`) |
| DELETE | `/api/orders/:code` | Admin | Delete order |
| GET | `/api/admin/bootstrap-status` | — | Whether an admin already exists |
| POST | `/api/admin/register` | — / Admin | Register first admin (bootstrap), later registrations require admin |
| POST | `/api/admin/login` | — | Admin login → JWT |
| GET | `/api/admin/me` | Admin | Current admin |
| POST | `/api/auth/register` | — | Customer register |
| POST | `/api/auth/login` | — | Customer login → JWT |
| GET/POST/PUT/DELETE | `/api/notes...` | User | Per-user notes CRUD |
| POST | `/api/ai/recommend` | — | AI recommendations (category/budget/count) |
| POST | `/api/ai/chat` | — | AI chat assistant (EN/ID) |

## Admin first-time setup

There are no hard-coded admin credentials.
- **Web:** open `/admin/login`; the first visit offers **"Create First Admin"** (password ≥ 8 chars). After that it becomes login-only.
- **Mobile:** tap the **Admin** (shield) button in the header, then create/login.
- The admin account is **shared** across web and mobile because both use the same API.

## Deployment

**API — Railway (Docker)**
1. The repo root `Dockerfile` builds the API image (`server/` + production deps, Node 22).
2. Set environment variables: `JWT_SECRET` (≥32 chars), and optionally `DB_PATH=/data/food-ordering.db`.
3. Attach a **Volume** mounted at `/data` so SQLite data survives redeploys.
4. Health check: `GET /health` → `{ "status": "ok" }`.

**Web — GitHub Pages**
- Workflow `.github/workflows/deploy-pages.yml` builds and publishes on every push to `main`.
- Optional repository variable `VITE_API_URL`; if unset, the build falls back to the Railway URL in `src/utils/apiBase.js`.
- Pages source must be **GitHub Actions**.

**Mobile — Expo Go**
- Set `EXPO_PUBLIC_API_URL` to the Railway URL (or a LAN IP for local testing) and run `npx expo start -c`.

## Quality checks

```powershell
npm run lint         # oxlint (web + mobile)
npm run build        # Vite production build
```

## Team

William Thang · Junaldo · Nizam Ahamad Fahrezi · Kimi Dean Mafazan
