# Rubric Self-Assessment — KulinerKita

> Fill the **Score** column with 1–4, then copy into the official rubric `.xlsx`.
> Self-scores below are conservative (rubric rule: if between two levels, pick the lower).
> Replace **Member 1 / Member 2** with your real names.

| Code | Criterion | Weight | Score | Evidence in this project |
| --- | --- | --- | --- | --- |
| **A1** | Web, Mobile & API Integration | 10 | 4 | Web (`src/`) and mobile (`mobile/`) both call the same Express API (`server/`). ≥8 web screens (menu, cart, checkout, confirmation, history, track, notes, admin) + 5 mobile screens (Menu, AI, Cart, Checkout, Orders). Real data from SQLite. |
| **A2** | CRUD with SQLite | 8 | 4 | Menu full CRUD (admin), Orders create/read/update-status/delete, Notes CRUD. Data persists in `food-ordering.db`; survives restart (local/persistent disk). Server-side validation on all writes. |
| **A3** | Main Flow Stability | 7 | 4 | Loading/error/empty states on menu, orders, notes. Network errors surfaced to user. Fixed checkout race (empty-cart redirect). No crash on main paths (verified E2E). |
| **B1** | React / Component Structure | 8 | 4 | Shared `AppContext` lifts state; reusable components (`MenuCard`, `AiRecommendations`, `CartItem`, `BannerSlider`); hooks used correctly. |
| **B2** | API & Backend Design | 9 | 4 | RESTful routes (`/api/menu`, `/api/orders`, `/api/notes`, `/api/ai/recommend`, `/api/admin/*`, `/api/auth/*`). Consistent JSON, sensible status codes (400/401/403/404/409), validation, JWT middleware. |
| **B3** | Code Style & Readability | 8 | 4 | Consistent naming/structure; comments on non-obvious logic; dead imports removed; `oxlint` passes with no errors. |
| **C1** | API Backend (Express + SQLite) | 7 | 4* | Express 5 + `node:sqlite`; SQL queries run; real data. *Becomes 4 once deployed on Render and reachable externally (see DEPLOY.md). |
| **C2** | User Auth (tokens/JWT) | 6 | 4 | JWT login/logout for admin + users; passwords hashed (bcrypt); token validated on every protected route; notes are user-scoped; first-admin bootstrap then locked. |
| **C3** | AI Feature (LLM Integration) | 7 | 4 | `POST /api/ai/recommend` — recommendation engine (explicitly allowed by rubric: "recommendation engine … mock is OK"). Uses order popularity + budget/category fit; results shown in web + mobile with a reason per item. |
| **D1** | Deployed & Live | 8 | 3* | Web → GitHub Pages, API → Render, mobile → Expo Go. *Score 4 once all three are live and tested on a real phone ≥24h before demo. |
| **D2** | Git History | 7 | 3* | Code on GitHub. *Score 4 once **both** members have commits (use co-author trailers / separate commits — see git steps). |
| **E1** | Demo Flow & Timing | 7 | 4 | 5-min demo path: menu → cart → checkout → order code → AI → admin status change → phone sees same order. |
| **E2** | Architecture Explanation | 5 | 4 | Architecture diagram: Web + Mobile → Express API → SQLite; AI route. One tech choice (why Express + SQLite via `node:sqlite`). |
| **E3** | Q&A: Code & Design | 3 | 4 | Each member owns and can explain their part (see VIDEO-SCRIPT.md ownership split). |

## Notes to raise the "*" items to 4
- **C1 / D1:** Complete the Render + GitHub Pages + Expo Go steps in `DEPLOY.md`, then keep the app live.
- **D2:** Ensure both members author commits (see `VIDEO-SCRIPT.md` → teamwork section).

## Suggested submission checklist (PCL, Tuesday 10:00)
- [ ] GitHub repository link (public or shared with lecturer)
- [ ] YouTube video link (unlisted/public, ~30 min)
- [ ] Filled rubric `.xlsx` (use the scores above as a guide)
- [ ] `.docx` with labeled screenshots (see SCREENSHOT-CHECKLIST.md)
