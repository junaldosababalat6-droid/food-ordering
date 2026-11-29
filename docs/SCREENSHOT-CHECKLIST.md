# Screenshot Checklist for the Proof `.docx`

Take each screenshot, paste it into a Word document, and caption it with the
label (e.g., "A1 — Web menu loaded from the deployed API"). Capture the
**deployed** URLs where possible, not localhost. Keep secrets off-screen.

> Tip (Windows): `Win + Shift + S` for a region shot; `Win + PrtScn` for full screen.
> Phone: use the built-in screenshot, then transfer via WhatsApp/Drive.

## A. Core Flow
- [ ] **A1-1** Web menu page (deployed URL) showing 9 items from the API.
- [ ] **A1-2** Mobile (Expo Go) Menu tab showing the same items.
- [ ] **A1-3** Phone-placed order visible on the web Orders/Status page (proves one shared API).
- [ ] **A2-1** Admin menu: create a new item (form filled).
- [ ] **A2-2** Admin menu: edit an item.
- [ ] **A2-3** Admin menu: delete an item (confirm).
- [ ] **A2-4** Orders list after CRUD (data persisted).
- [ ] **A3-1** Empty cart state ("Your cart is empty").
- [ ] **A3-2** Network error state (API stopped) with friendly message.

## B. Code Quality
- [ ] **B1-1** Folder structure of `src/` and `mobile/` (VS Code explorer).
- [ ] **B2-1** `server/routes/orders.js` open showing validation + total calculation.
- [ ] **B3-1** `npm run lint` output (no errors).

## C. AI & Backend
- [ ] **C1-1** Render dashboard: service **Live** (mask secret values).
- [ ] **C1-2** `GET <API_URL>/health` in browser → `{ "status": "ok" }`.
- [ ] **C1-3** `GET <API_URL>/api/menu` in browser → JSON array.
- [ ] **C2-1** Admin login screen.
- [ ] **C2-2** Notes page after login (user-scoped notes).
- [ ] **C3-1** Web AI Recommendations returning 3 suggestions with reasons.
- [ ] **C3-2** Mobile AI tab returning suggestions.

## D. Deployment & Git
- [ ] **D1-1** Web app open at the GitHub Pages URL (address bar visible).
- [ ] **D1-2** Mobile app running in Expo Go on a real phone, connected to deployed API.
- [ ] **D1-3** GitHub Actions "Deploy to GitHub Pages" run = success.
- [ ] **D2-1** GitHub commit history showing **both** members' commits.

## E. Demo & Explanation
- [ ] **E2-1** Architecture diagram (draw it once; screenshot or export).
- [ ] **E2-2** Optional: one tech-choice slide/snippet.
- [ ] **E3-1** (Optional) each member next to the part of the code they own.

## Order confirmation (nice to include)
- [ ] **EXTRA-1** Order confirmation page with `ORD-xxxxxx` code and totals (subtotal, 10% tax, 5% service).

## Document layout suggestion
1. Cover: project title, members, repo link, video link, live URLs.
2. Sections A → E, one screenshot per item with a one-line caption.
3. End: short architecture description (reuse Part 2 of the video).
