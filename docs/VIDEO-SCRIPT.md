# 30-Minute Video Script — KulinerKita

Record in **six parts**, then join the clips (OBS / Xbox Game Bar / Mac recorder).
Every member must speak. Replace **Member 1 / Member 2** with real names.
For the phone: mirror the screen or film it next to the laptop — Expo Go connected
to the **deployed** API is exactly what the rubric wants to see.

Suggested split (swap as you like):
- **Member 1** → Backend + Web + deployment.
- **Member 2** → Mobile (Expo) + AI + git history.

---

## Part 1 — 0:00–2:00 · Team & Problem  *(—)*
**Who:** Member 1
- Introduce both members.
- Problem: ordering food at a canteen/restaurant is slow and error-prone.
- Who uses what: **customers** use web (kiosk/desktop) and mobile (phone); **admin/staff** use the web admin dashboard to manage the menu and order status.

## Part 2 — 2:00–5:00 · Architecture  *(E2)*
**Who:** Member 1
- Show a diagram: **Web (React/Vite)** and **Mobile (React Native/Expo)** → **one Express API** → **SQLite** database; plus the **AI recommendation** route.
- Say where each is deployed: Web → GitHub Pages, API → Render, Mobile → Expo Go.
- Explain **one tech choice**: "We used Express + SQLite because SQLite needs no separate DB server, so web and mobile share one file-backed database with the same REST API — simple to deploy and demo."

## Part 3 — 5:00–13:00 · Live walkthrough (deployed)  *(A1, A2, A3, C2, C3)*
**Who:** Member 1 (web) + Member 2 (mobile)
1. **Web:** open the live GitHub Pages URL → menu loads from the API.
2. Add item → Cart → Checkout → fill name → **Place Order** → show the `ORD-xxxxxx` code.
3. **AI:** in the AI Recommendations box choose a category / budget → click **Ask AI** → show 3 suggestions with reasons → add one to cart.
4. **Admin:** `/admin/login` → login → change an order's **status** (pending → in-progress → completed). *(C2)*
5. **Mobile:** open Expo Go → Menu tab shows the same menu → add to cart → Checkout → place order.
6. **Proof of shared backend:** the order placed on the phone appears on the **web** Orders/Status page (and vice-versa). *(A1)*
7. Mention empty-state / error handling (e.g., stop the API briefly to show a friendly error, then restore). *(A3)*

## Part 4 — 13:00–25:00 · Code walkthrough  *(B1, B2, B3, C1)*
**Who:** Every member (~4 min each)
- **Member 1 — Backend (`server/`):** `app.js` (routing/CORS), `db.js` (schema + seed), `middleware.js` (JWT `requireAuth`/`requireAdmin`), `routes/orders.js` (server-side total calc: subtotal + 10% tax + 5% service), `routes/ai.js` (recommender logic), validation + error codes.
- **Member 1 — Web (`src/`):** `context/AppContext.jsx` (state + API calls), `pages/CheckoutPage.jsx` (async order + race fix), `components/AiRecommendations.jsx`.
- **Member 2 — Mobile (`mobile/`):** `App.js` (bottom-tab nav), `src/api.js` (fetch wrappers), `src/AppContext.jsx` (cart + totals), screens `MenuScreen`, `AiScreen`, `CartScreen`, `CheckoutScreen`, `OrdersScreen`. Explain where the token/URL comes from (`EXPO_PUBLIC_API_URL`).

## Part 5 — 25:00–28:00 · Deployment & teamwork  *(D1, D2)*
**Who:** Member 2
- Show the **Render** dashboard (service env **variable names**, never values) and the **GitHub Actions** run for Pages.
- Show the **GitHub commit history** — point out commits by **both** members.
- Say: "Web, API, and mobile all live and tested ≥24h before the demo."

## Part 6 — 28:00–30:00 · Problem & how it was solved  *(Q&A prep)*
**Who:** Any member
- Tell a concrete bug story, e.g.: *"After placing an order the app bounced back to an empty cart instead of the confirmation page. Cause: `placeOrder` cleared the cart, and the checkout page's empty-cart guard redirected before navigation. Fix: a `placedRef` guard so the redirect only happens when nothing was just submitted."*
- Say what an AI coding agent helped with and how you verified it (tests + manual browser check).

---

## Recording tips
- Record each part separately; a mistake = re-record one part.
- Show the **real deployed** URLs, not localhost, for Part 3 and Part 5.
- Keep secrets (JWT, tokens) off-screen.
- Upload to YouTube (unlisted is fine), paste the link into the PCL submission.
