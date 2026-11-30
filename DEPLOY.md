# Deployment Guide — KulinerKita

Aplikasi ini terdiri dari tiga bagian yang **berbagi satu API**:

```
  Web (React/Vite)   ─┐
  GitHub Pages        │
                      ├──►  Express API + SQLite (server/)  ──►  food-ordering.db (/data volume)
  Mobile (Expo Go)   ─┘        (Railway)
```

- **Web** (`src/`) — React + Vite, dideploy ke **GitHub Pages**.
- **Mobile** (`mobile/`) — React Native / Expo, dijalankan lewat **Expo Go**.
- **API** (`server/`) — Express 5 + SQLite (`node:sqlite`), dideploy ke **Railway** memakai `Dockerfile` di root repo.

Semua data (menu, order, admin, user, catatan) disimpan di satu database SQLite,
sehingga web dan mobile melihat data yang sama.

> `render.yaml` di repo adalah konfigurasi **legacy** dari percobaan awal. Deployment
> yang dipakai sekarang adalah **Railway** seperti dijelaskan di bawah.

---

## 1. Prasyarat

- Node.js **22.5+** (fitur `node:sqlite`). Cek: `node -v`.
- Akun **GitHub** (repo sudah ada).
- Akun **Railway**: <https://railway.app>.
- Aplikasi **Expo Go** di HP (Android/iOS) dari Play Store / App Store.

---

## 2. Menjalankan secara lokal

Buka **dua terminal** (mobile opsional).

**Terminal 1 — API:**

```powershell
cd server
npm install
$env:JWT_SECRET = "ganti-dengan-rahasia-acak-minimal-32-karakter-123456"
$env:PORT = "3000"
npm start
```

Cek: buka <http://localhost:3000/health> → harus muncul `{ "status": "ok" }`.
Database `server/food-ordering.db` dibuat + di-seed otomatis saat pertama jalan
(4 kategori, 9 menu, 3 contoh order).

**Terminal 2 — Web:**

```powershell
npm install
npm run dev
```

Buka <http://localhost:5173/food-ordering/>. Web otomatis memanggil API di
`http://localhost:3000`.

**Mobile (opsional):** lihat bagian 6.

---

## 3. Deploy API ke Railway (Docker)

Repo sudah berisi `Dockerfile` di root yang membangun image API
(Node 22 + folder `server/` + dependency produksi).

**Langkah:**

1. Login ke <https://railway.app> → **New Project** → **Deploy from GitHub repo**.
2. Pilih repo `food-ordering` (branch `main`). Railway mendeteksi `Dockerfile` di root.
3. Tunggu build & deploy selesai sampai status **Active/Online**.
4. Buka service → **Variables** → tambahkan:
   - `JWT_SECRET` = string acak **minimal 32 karakter** (wajib; server menolak start jika kurang).
   - `DB_PATH` = `/data/food-ordering.db` (agar data tersimpan di volume).
   - `PORT` **tidak perlu** diisi — Railway menyuntikkannya otomatis.
5. Buka tab **Volumes** (atau Settings → Volumes) → **Add Volume** → **Mount path: `/data`**.
6. Buka **Settings → Networking → Generate Domain**. Catat URL-nya, contoh:
   `https://food-ordering-api-production-xxxx.up.railway.app`.
7. Verifikasi: buka `<URL>/health` → `{ "status": "ok" }`.

> **Penting soal persistensi:** filesystem Railway bersifat sementara. Tanpa Volume,
> file SQLite dibuat ulang (dan data admin/order hilang) setiap redeploy/restart.
> Dengan Volume di `/data` + `DB_PATH=/data/food-ordering.db`, data **bertahan**.

**Alternatif CLI (opsional):** install Railway CLI, lalu `railway login`,
`railway link`, `railway up` dari root repo.

---

## 4. Deploy Web ke GitHub Pages

Workflow `.github/workflows/deploy-pages.yml` sudah ada dan otomatis build +
publish setiap push ke `main`.

**Sekali setup:**

1. Buka **Settings → Secrets and variables → Actions → Variables**.
2. **(Opsional)** Tambah variabel **`VITE_API_URL`** = URL API Railway (tanpa slash
   di akhir), contoh: `https://food-ordering-api-production-xxxx.up.railway.app`.
   Jika tidak diisi, build memakai fallback di `src/utils/apiBase.js` (URL Railway saat ini).
3. Buka **Settings → Pages → Build and deployment → Source** = **GitHub Actions**.
4. Push ke `main` (atau jalankan workflow **Deploy to GitHub Pages** manual).
5. Web live di `https://junaldosababalat6-droid.github.io/food-ordering/`.

> Project memakai `base: '/food-ordering/'` di `vite.config.js`, jadi URL selalu
> berakhiran `/food-ordering/`. Workflow juga menyalin `index.html` menjadi
> `404.html` agar route SPA lebih aman saat refresh.

---

## 5. Setup admin pertama

Tidak ada kredensial admin hard-coded.

- **Web:** buka `/admin/login` → pertama kali akan muncul **"Buat Admin Pertama"**
  (password minimal 8 karakter). Setelah itu halaman menjadi login-only.
- **Mobile:** ketuk tombol **Admin** (ikon perisai) di header → buat/login.
- Akun admin **dipakai bersama** oleh web dan mobile karena memakai API yang sama.

---

## 6. Menjalankan Mobile di Expo Go

1. Pastikan API sudah live (Railway) **atau** berjalan di komputer.
2. Di folder `mobile/`, buat file `.env`:

   ```env
   EXPO_PUBLIC_API_URL=https://food-ordering-api-production-xxxx.up.railway.app
   ```

   Saat uji lokal di HP, pakai IP LAN komputer, contoh
   `http://192.168.1.10:3000` (HP dan komputer harus satu Wi-Fi).

3. Install dependency & jalankan:

   ```powershell
   cd mobile
   npm install
   npx expo start -c
   ```

4. Scan QR code dengan **Expo Go** (Android) atau **Camera** (iOS).
5. Aplikasi tampil dengan 4 tab: **Menu, AI, Cart, Orders**, plus tombol **Admin**
   dan pemilih bahasa **EN/ID** di header.

> Build Expo mem-bake URL API saat start. Jika `mobile/.env` diubah, jalankan ulang
> dengan cache bersih: `npx expo start -c`.

---

## 7. Checklist verifikasi (sebelum demo)

- [ ] `GET <API_URL>/health` → `{ "status": "ok" }`
- [ ] `GET <API_URL>/api/menu` → array 9 item
- [ ] Web: menu tampil, tambah ke cart, checkout → dapat kode `ORD-xxxxxx`
- [ ] Web: blok **AI** mengembalikan saran; chat menjawab (EN/ID)
- [ ] Mobile: menu & order tampil dari API yang sama
- [ ] Mobile: ganti bahasa **EN/ID** berubah di seluruh layar
- [ ] Admin: register admin pertama, login di web `/admin/login` dan di mobile
- [ ] Cross-device: order dibuat di mobile muncul di web; ubah status di mobile
      ikut berubah di web setelah refresh
- [ ] Persistensi: redeploy API → data admin/order tetap ada (Volume aktif)

---

## 8. Ringkasan URL

| Bagian | URL |
| --- | --- |
| Web (GitHub Pages) | `https://junaldosababalat6-droid.github.io/food-ordering/` |
| Web admin | `https://junaldosababalat6-droid.github.io/food-ordering/admin/login` |
| API (Railway) | `https://food-ordering-api-production-f0c06628.up.railway.app` |
| Health check | `https://food-ordering-api-production-f0c06628.up.railway.app/health` |
| Mobile | Expo Go (QR dari `npx expo start`) |

---

## 9. Troubleshooting

| Gejala | Penyebab & solusi |
| --- | --- |
| API gagal start / crash saat boot | `JWT_SECRET` kosong atau < 32 karakter. Set ulang di Railway Variables. |
| Data admin/order hilang setelah redeploy | Volume belum terpasang atau `DB_PATH` salah. Mount volume di `/data`, set `DB_PATH=/data/food-ordering.db`. |
| Web menampilkan data kosong / error fetch | `VITE_API_URL` salah atau build lama. Perbaiki variabel lalu redeploy Pages; pastikan API `/health` ok. |
| Mobile masih memakai URL lama | Bundle mem-bake env saat start. Jalankan `npx expo start -c`. |
| Halaman web 404 saat refresh route | Pastikan Pages source = GitHub Actions dan workflow sudah menyalin `404.html`. |
| CORS error di browser | Server memakai `cors()` terbuka; biasanya ini masalah URL API, bukan CORS. Cek `VITE_API_URL`. |

---

## 10. Kualitas kode

```powershell
npm run lint         # oxlint (web + mobile)
npm run build        # Vite production build
```
