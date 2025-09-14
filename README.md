# Absensi Guru SMKS Muhammadiyah Satui

Fullstack Next.js (App Router) + Prisma + SQLite (default) dengan Auth.js (NextAuth) Credentials, RBAC middleware, dan API endpoints inti untuk absensi.

## Jalankan Lokal

1. Salin `.env.example` menjadi `.env` dan sesuaikan `NEXTAUTH_SECRET`.
2. Install deps: `npm i`
3. Generate + migrate: `npx prisma migrate dev`
4. Seed data: `npm run db:seed`
5. Jalan: `npm run dev`

SQLite default: `DATABASE_URL="file:./dev.db"`. Untuk Postgres/MySQL, ubah `provider` di `prisma/schema.prisma` dan set `DATABASE_URL` sesuai.

Admin awal (seed): email `admin@example.com` / `Admin123!`.

## Endpoints Utama

- POST `/api/absen/scan` — body `{ auth_mode: 'session'|'nip_pin', nip?, pin? }`.
- POST `/api/admin/manual-input` — Admin TU/Super Admin.
- POST `/api/cron/auto-alpha`
- POST `/api/export/pdf`, `/api/export/xlsx`
- POST `/api/backup`
- POST `/api/upload` — upload avatar/logo ke `public/uploads/` (form-data `file`).

Semua mutasi menulis jejak di logs. Rate limit 1 scan / 60 detik berbasis tabel `RateLimit`.

## Catatan

- Zona waktu: `Asia/Makassar` (konfigurasi `APP_TIMEZONE`).
- Tidak ada PWA/service-worker.
- UI dasar dengan Tailwind; siap diperkaya ShadCN, Radix, Recharts, dsb.
