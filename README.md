# NameDex

NameDex adalah aplikasi pemindai nama bernuansa RPG 8-bit. Aplikasi ini menghitung estimasi kelangkaan nama dari dataset token nama Indonesia, menampilkan statistik tiap kata, dan membuat analisis filosofi dengan Gemini.

## Fitur

- Pemindaian nama dan perhitungan skor kelangkaan serta tier rarity.
- Analisis asal kata, arti, filosofi, dan tagline menggunakan Google Gemini.
- Halaman hasil yang bisa dibagikan dan kartu koleksi PNG.
- Codex tier rarity dan leaderboard hasil scan publik.
- Dokumentasi interaktif untuk API.
- Health check untuk status koneksi database.

## Teknologi

- Next.js 16 dengan App Router, React 19, dan Tailwind CSS 4.
- PostgreSQL melalui Prisma 6.
- Google Gemini API untuk analisis filosofi nama.
- Dataset token nama Indonesia di `scripts/data/indonesian_names.csv`.

## Persiapan

Pastikan Node.js, npm, Python 3, dan PostgreSQL/Supabase tersedia. Buat database PostgreSQL, lalu siapkan environment lokal:

```bash
cp .env.example .env
```

Di Windows PowerShell, gunakan `Copy-Item .env.example .env`.

Isi `.env` dengan kredensial project-mu:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres"
GEMINI_API_KEY="your-gemini-api-key"
```

Gunakan connection string pooler Supabase untuk `DATABASE_URL` dan koneksi langsung untuk `DIRECT_URL`. Sesuaikan host, port, dan opsi query dengan connection string yang diberikan penyedia database. Encode karakter khusus pada password URL. Jangan commit `.env` atau membagikan API key.

## Menjalankan secara lokal

Pasang dependency JavaScript, buat tabel database dari Prisma schema, lalu impor dataset:

```bash
npm install
npx prisma generate
npx prisma db push
```

Seed dataset nama (opsional, tetapi dibutuhkan agar perhitungan rarity memakai data lengkap):

```bash
python -m pip install -r scripts/requirements.txt
python scripts/seed_names.py
```

Untuk memeriksa dataset tanpa menulis ke database:

```bash
python scripts/seed_names.py --dry-run
```

Jalankan server development:

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Perintah

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server development |
| `npm run build` | Membuat build production |
| `npm run start` | Menjalankan build production |
| `npm run lint` | Menjalankan ESLint |
| `npx prisma generate` | Membuat Prisma Client |
| `npx prisma db push` | Menyelaraskan schema ke database |
| `python scripts/seed_names.py --dry-run` | Memvalidasi dan merangkum CSV tanpa impor |

## Halaman dan API

| Path | Keterangan |
| --- | --- |
| `/` | Scanner nama |
| `/codex` | Panduan rarity tier |
| `/leaderboard` | Hasil scan publik |
| `/about` | Penjelasan aplikasi |
| `/api-docs` | Dokumentasi Swagger (development saja) |
| `/api/openapi.json` | Spesifikasi OpenAPI (development saja) |
| `/api/health` | Status aplikasi dan database |
| `/api/scan` | Membuat atau mengambil hasil scan |
| `/api/scan/[slug]` | Mengambil hasil scan berdasarkan slug |
| `/api/leaderboard` | Mengambil daftar hasil publik |

## Struktur proyek

```text
app/                 Halaman App Router dan API routes
components/          Komponen antarmuka
lib/                 Prisma client, rarity, validasi, dan analisis AI
prisma/schema.prisma Model PostgreSQL
scripts/data/        Dataset token nama
scripts/seed_names.py Pembersihan dan impor dataset
```

## Catatan data

Skor rarity merupakan estimasi statistik berdasarkan dataset yang tersedia, bukan ukuran nilai atau kualitas seseorang. Analisis etimologi dan filosofi dihasilkan oleh AI dan dapat keliru; gunakan sebagai eksplorasi, bukan rujukan akademik.

Dokumentasi Swagger dan spesifikasi OpenAPI hanya tersedia saat menjalankan aplikasi dalam mode development. Endpoint aplikasi seperti scan dan leaderboard tetap aktif sesuai kebutuhan fitur NameDex.
