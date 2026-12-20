# AksiMudah Frontend (V1)

Frontend Next.js (JavaScript, App Router, `src/`) yang diintegrasikan dari layout (`LandingPage.txt`, `CampaignCards.txt`, `DetailCampaign.txt`, `DashboardLeader.txt`) dan kontrak API Express (`bundle_kode.txt`).

## Menjalankan di VS Code
1. Ekstrak `AksiMudah_frontend_V1.zip` ke folder kerja Anda.
2. Salin `.env.example` menjadi `.env.local` dan sesuaikan `NEXT_PUBLIC_API_BASE_URL`.
3. Install dependensi:
   ```bash
   npm install
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```

## Rute Utama
- `/` — Landing Page & Kampanye Pilihan
- `/campaigns` — Daftar Kampanye Aktif (filter kategori & status preview)
- `/campaigns/[id]` — Detail Kampanye, Kontribusi (Midtrans Snap & Pledge), Ajukan Gabung Tim, Bukti Penyaluran, & WA Group Role-Gated
- `/dashboard/leader` — Dashboard Leader (5 tab, owner guard `403`, catatan admin read-only, pengaturan WA)
- `/auth/login` — Login / Register (terhubung ke `/api/auth/login` & `/api/auth/register`)
- `/qualifications` — Pengajuan & Tinjauan Kualifikasi Leader (`/api/leader-qualifications`)
