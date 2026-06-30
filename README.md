# Surya OS — Personal Operating System

> _Sistem Operasi untuk Membangun Masa Depan_

Surya OS adalah pusat kendali kehidupan pribadi — menyatukan tubuh, mental, energi, uang, karier, dan proyek menjadi satu _single source of truth_ untuk mengambil keputusan berdasarkan kondisi nyata, bukan motivasi sesaat.

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Drizzle ORM** + **PostgreSQL** (Neon)
- **Recharts** untuk visualisasi
- **Tailwind CSS** untuk styling
- Command Center ala Linear (⌘K / Ctrl+K)

## Modul

- **Dashboard** — Life Score, 4 pilar (Health/Career/Finance/Discipline), tren
- **Daily Check-In** — Recovery engine + Mode otomatis (Build / Focus / Deep Work / Learning / Recovery)
- **Health Center** — tidur, energi, hidrasi, berat badan, insight
- **Finance Center** — cash flow, savings rate, dana darurat, proyeksi tabungan
- **Developer Career** — 7 skill Laravel/Flutter/React/PHP/Database/Git/UI/UX
- **Project Center** — KForLife, Portfolio, Freelance, Eksperimen
- **Habit Center** — streak, completion rate, grid 14 hari
- **Future Vision** — milestone usia 20 / 25 / 30
- **Weekly Review** — auto-analisis kemenangan, masalah, prioritas

---

## 🚀 Deploy ke Vercel (15 menit)

### 1. Buat database di Neon

1. Buka [neon.tech](https://neon.tech) → sign up gratis via GitHub
2. **Create Project** → nama `surya-os`, region **Singapore**
3. Copy **Connection String** (pooled) — simpan baik-baik

### 2. Push ke GitHub

```bash
git init
git add .
git commit -m "Initial commit — Surya OS"
git branch -M main
git remote add origin https://github.com/username/surya-os.git
git push -u origin main
```

### 3. Deploy di Vercel

1. Buka [vercel.com](https://vercel.com) → **New Project**
2. Import repo `surya-os`
3. Buka **Settings → Environment Variables**, tambahkan:
   - **Key**: `DATABASE_URL`
   - **Value**: connection string Neon dari step 1
4. Klik **Deploy** 🚀

### 4. Setup schema & seed

Setelah deploy pertama berhasil, di terminal lokal (yang punya `DATABASE_URL` Neon):

```bash
# Apply schema ke Neon
DATABASE_URL="postgresql://..." npx drizzle-kit push

# Seed data 30 hari (opsional, atau klik tombol "Seed" di dashboard nanti)
# Atau trigger via endpoint setelah menambahkan route seed button di UI
```

Atau lebih mudah: buka URL Vercel, lalu gunakan curl (lihat step 5).

### 5. Seed data via terminal

Ganti `<URL>` dengan URL Vercel kamu:

```bash
curl -X POST https://surya-os.vercel.app/api/seed
```

Atau install Vercel CLI:

```bash
npm i -g vercel
vercel link
vercel env pull .env.local
# edit .env.local → DATABASE_URL = Neon connection string
npx drizzle-kit push
curl -X POST http://localhost:3000/api/seed   # test lokal
```

---

## 🛠️ Development Lokal

```bash
npm install

# .env.local
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db

# setup database lokal
npx drizzle-kit push

# seed
npm run dev
# buka http://localhost:3000
# Di UI akan ada tombol "Seed Demo Data" (jika database masih kosong)
```

---

## 📐 Arsitektur

```
src/db/        schema + client
src/lib/       scores (Recovery, Career, Finance, Discipline engine), data aggregation, formatting
src/app/       pages per modul + API routes
src/components Shell (sidebar+topbar), Command Palette, UI primitives (Card, Badge, ProgressBar, ScoreRing, Stat)
```

### ERD

- `check_ins` (1 per tanggal, unique) → Health & Discipline & Recovery
- `skills` 1—* `skill_logs` → Career level & hours
- `habits` 1—* `habit_logs` → Streak & Completion
- `finance_entries` + `finance_targets` → Cash flow, savings, projections
- `projects` → portfolio, KForLife, freelance
- `visions` → milestone oleh age

---

## 💎 Filosofi

- Bertumbuh 1% setiap hari
- Konsistensi > Motivasi
- Tidak mengejar kesempurnaan
- Fokus pada proses jangka panjang

---

Built for **Surya Pratama** — Pelajar Informatika, calon Software Engineer, pejuang proses.
# surya-os
