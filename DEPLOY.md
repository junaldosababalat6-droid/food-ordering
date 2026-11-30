# Deployment Guide — KulinerKita

Aplikasi ini terdiri dari tiga bagian yang **berbagi satu API**:

```
  Web (React/Vite)  ─┐
                     ├──►  Express API + SQLite  ──►  food-ordering.db
  Mobile (Expo Go)  ─┘        (server/)
```

- **Web** (`src/`) — React + Vite, dideploy ke **GitHub Pages**.
- **Mobile** (`mobile/`) — React Native / Expo, dijalankan lewat **Expo Go** di HP.
- **API** (`server/`) — Express 5 + SQLite (`node:sqlite`), dideploy ke **Render**.

Semua data (menu, order, admin, user, catatan) disimpan di satu database SQLite
di server, sehingga web dan mobile melihat data yang sama.

---

## 1. Prasyarat

- Node.js **22.5+** (fitur `node:sqlite`). Cek: `node -v`.
- Akun **GitHub** (repo sudah ada).
- Akun **Render** gratis: <https://render.com>.
- Aplikasi **Expo Go** di HP (Android/iOS) dari Play Store / App Store.

---

## 2. Menjalankan secara lokal

Buka **dua terminal**.

**Terminal 1 — API:**

```powershell
cd server
npm install
$env:JWT_SECRET = "ganti-dengan-rahasia-acak-minimal-32-karakter-123456"
$env:PORT = "3000"
npm start
```

Cek: buka <http://localhost:3000/health> → harus muncul JSON `{ "status": "ok" }`.
Database `server/food-ordering.db` dibuat + di-seed otomatis saat pertama jalan.

**Terminal 2 — Web:**

```powershell
npm install
npm run dev
```

Buka <http://localhost:5173/food-ordering/>. Web otomatis memanggil API di
`http://localhost:3000`.

**Mobile (opsional, untuk uji di HP):** lihat bagian 5.

---

## 3. Deploy API ke Render

Repo sudah berisi `render.yaml` (Render Blueprint) dengan konfigurasi:

- `rootDir: server`, `npm install` lalu `npm start`
- `JWT_SECRET` dibuat otomatis, `NODE_VERSION=22.13.1`
- Free plan (filesystem sementara — lihat catatan di bawah)

**Langkah:**

1. Login ke <https://dashboard.render.com> → **New +** → **Blueprint**.
2. Hubungkan repo GitHub `food-ordering`.
3. Render membaca `render.yaml` dan membuat service **food-ordering-api**.
4. Tunggu build selesai (status **Live**). Catat URL-nya, contoh:
   `https://food-ordering-api.onrender.com`.
5. Buka URL `/health` → pastikan `{ "status": "ok" }`.

> **Catatan free plan:** filesystem Render gratis bersifat sementara. Saat
> service restart/redeploy, file SQLite dibuat ulang dan di-seed lagi (menu +
> contoh order kembali). Ini aman untuk demo. Jika butuh data permanen, upgrade
> ke instance berbayar, aktifkan blok `disk:` di `render.yaml`, dan set env
> `DB_PATH=/var/data/food-ordering.db`.

### Alternatif: deploy manual (tanpa blueprint)

1. **New +** → **Web Service** → pilih repo.
2. **Root Directory**: `server`
3. **Build Command**: `npm install`
4. **Start Command**: `npm start`
5. **Environment**: tambah `JWT_SECRET` (random ≥32 karakter) dan
   `NODE_VERSION=22.13.1`.
6. **Create Web Service**.

---

## 4. Deploy Web ke GitHub Pages

Workflow `.github/workflows/deploy-pages.yml` sudah ada dan otomatis build +
publish setiap push ke `main`.

**Sekali setup:**

1. Buka **Settings → Secrets and variables → Actions → Variables**.
2. **(Opsional)** Tambah variabel **`VITE_API_URL`** = URL API Render (tanpa slash
   di akhir), contoh: `https://food-ordering-api.onrender.com`. Jika tidak diisi,
   build otomatis memakai URL default di `src/utils/apiBase.js`.
3. Buka **Settings → Pages** → **Build and deployment → Source** = **GitHub Actions**.
4. Push ke `main` (atau jalankan workflow **Deploy to GitHub Pages** manual).
5. Web live di `https://<username>.github.io/food-ordering/`.

> Jika `VITE_API_URL` kosong, build tetap jalan dan memakai API default
> `https://food-ordering-api.onrender.com` (lihat `src/utils/apiBase.js`).
> Set variabel hanya kalau URL Render berbeda.

---

## 5. Menjalankan Mobile di Expo Go

1. Pastikan API sudah live (Render) **atau** berjalan di komputer.
2. Di folder `mobile/`, buat file `.env`:

   ```env
   EXPO_PUBLIC_API_URL=https://food-ordering-api.onrender.com
   ```

   Saat uji lokal di HP, pakai IP LAN komputer, contoh
   `http://192.168.1.10:3000` (HP dan komputer harus satu Wi-Fi).

3. Install dependency & jalankan:

   ```powershell
   cd mobile
   npm install
   npx expo start
   ```

4. Scan QR code dengan **Expo Go** (Android) atau **Camera** (iOS).
5. Aplikasi tampil dengan 4 tab: **Menu, AI, Cart, Orders**.

> Build web/Expo mem-bake URL API saat start. Jika `.env` diubah, jalankan
> ulang `npx expo start` dengan cache bersih: `npx expo start -c`.

---

## 6. Checklist verifikasi (sebelum demo)

- [ ] `GET <API_URL>/health` → `{ "status": "ok" }`
- [ ] `GET <API_URL>/api/menu` → array 9 item
- [ ] Web: menu tampil, tambah ke cart, checkout → dapat kode `ORD-xxxxxx`
- [ ] Web: blok **AI Recommendations** mengembalikan 3 saran
- [ ] Mobile: menu & order tampil dari API yang sama
- [ ] Admin: register admin pertama lalu login di `/admin/login`
- [ ] Web live 24 jam sebelum demo (biarkan service Render tetap hidup)

---

## 7. Ringkasan URL

| Bagian | URL |
| --- | --- |
| Web (GitHub Pages) | `https://<username>.github.io/food-ordering/` |
| API (Render) | `https://food-ordering-api.onrender.com` |
| Health check | `https://food-ordering-api.onrender.com/health` |
| Mobile | Expo Go (QR dari `npx expo start`) |
