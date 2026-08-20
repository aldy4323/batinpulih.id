# PRODUCT REQUIREMENT DOCUMENT (PRD)

## Batin Pulih (`batinpulih.id`) — Ruang Aman Pemulihan Emosional, Jurnal Terstruktur & Konsultasi AI Ecosystem

**Versi:** 2.5 (Current Production & Operational Specification)  
**Status:** Live / Active Production  
**Tanggal Update:** 15 Agustus 2026  
**Nama Brand:** Batin Pulih  
**URL Live:** `batinpulih.id` / `teman-pulih-1.lovable.app`  
**Target User:** Perempuan & Pengguna umum (Usia 18–45 Tahun) yang sedang memproses trauma emosional, kecemasan (_anxiety/panic_), _overthinking_, patah hati (_heartbreak_), serta pemulihan diri.  
**Domain:** Mental Health & Emotional Wellness / Coaching SaaS  
**Tech Stack:** TanStack Start (React 19, Vite, TanStack Router/Query), Tailwind CSS v4, Radix UI, Supabase (PostgreSQL, Auth, RLS, RPC), Mayar Payment Gateway, OpenRouter/AI Engine.

---

## 1. Visi Produk & Ringkasan Eksekutif

**Batin Pulih** (`batinpulih.id`) adalah aplikasi web kesehatan mental dan pemulihan emosi mandiri (_self-guided recovery platform_) berbasis ilmiah dan pendekatan _coaching_ (R.A.S.A Framework). Aplikasi ini menggabungkan pertolongan emosi darurat (SOS 24/7), konsultasi interaktif dengan AI Coach 24/7, pencatatan emosi terstruktur (_Smart Mood Journal_), komunitas pendukung anonim, modul pembelajaran audio/video pemulihan emosi, serta portal reservasi konsultasi privat 1-on-1 bersama Professional Life Coach & Certified Clinical Hypnotherapist.

### 1.1 Problem Statement

1. **Krisis Emosi Malam Hari & Minim Akses Bantuan:** Banyak pengguna mengalami panik, kecemasan mendadak, atau _overthinking_ di jam-jam rentan tanpa ada pendamping yang dapat dihubungi secara cepat.
2. **Takut Di-judge & Kurangnya Ruang Aman:** Banyak orang kesulitan meluapkan isi pikiran dan perasaan karena takut dihakimi oleh keluarga maupun lingkungan sekitar.
3. **Biaya & Akses Konsultasi Tatap Muka:** Akses ke terapi atau _coaching_ profesional 1-on-1 sering kali berbiaya tinggi dan memiliki kendala waktu. Pengguna membutuhkan jembatan berupa pertolongan mandiri & AI sebelum melangkah ke konsultasi privat.

### 1.2 Solusi Batin Pulih

Ekosistem digital _end-to-end_ yang ramah pengguna dan berprivasi tinggi:

- **Tombol SOS Pertolongan Pertama Emosi:** Render kilat, animasi pernapasan 4-7-8, dan audio _grounding_ gratis 24/7.
- **Konsultasi AI 24/7 (Teman Pulih / Coach AI):** Ruang konsultasi interaktif berbasis AI yang dirancang empati untuk mendengarkan, merespon sesuai kerangka _coaching_, dan memandu pengguna kapan saja.
- **Smart Mood Journal (R.A.S.A Framework):** Pencatatan emosi dengan pengukur intensitas 1–10 dan perbandingan skala penurunan beban emosi (_Mood Delta_).
- **Modul Healing (7-Day Recovery Path):** Audio & video bimbingan terstruktur untuk melepas luka batin dan memproses kekecewaan.
- **Komunitas Dukungan Anonim:** Forum berbagi cerita tanpa identitas dengan fitur "Saling Peluk" (virtual hug) dan komentar positif.
- **Booking Mentoring Privat 1-on-1:** Gateway pendaftaran & penjadwalan sesi privat langsung bersama coach profesional via WhatsApp.
- **Sistem Membership & Integrasi Payment Gateway (Mayar):** Opsi berlangganan bulanan/tahunan (Starter, Basic, Premium) untuk membuka akses kuota AI lebih luas dan modul eksklusif.

---

## 2. Target User Persona

### Persona Utama: Sinta (28 Tahun, Pekerja / Ibu Muda / Professional)

- **Profil:** Sering mengalami _anxiety attack_, _overthinking_ malam hari, atau sedang berjuang memulihkan diri dari luka pengkhianatan/patah hati.
- **Kebutuhan Utama:**
  1. Akses tombol SOS penenangan darurat tanpa perlu _login_ berbelit saat krisis.
  2. Ruang obrolan curhat 24/7 dengan AI yang merespon hangat tanpa penghakiman.
  3. Kunci PIN 4-digit untuk memastikan isi jurnal dan riwayat tidak bisa dibaca orang lain.
  4. Komunitas aman untuk merasa tidak berjuang sendirian.
  5. Kemudahan upgrade membership & reservasi konsultasi privat saat membutuhkan pendampingan mendalam.

---

## 3. Arsitektur & Teknologi

| Component                   | Technology                                | Role & Functionality                                                                                                        |
| --------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Frontend Framework**      | TanStack Start (React 19 + Vite)          | SSR & Client-side hybrid rendering dengan file-based routing `@tanstack/react-router`.                                      |
| **State & Data Management** | `@tanstack/react-query` v5                | Caching data, sincronisasi state Supabase, dan optimistic UI update.                                                        |
| **Styling & Design System** | Tailwind CSS v4 + Radix UI + Lucide Icons | Responsive mobile-first design, palette warna Warm Teal (`#0D9488`), Soft Lavender (`#E8E5F0`), dan Soft Coral (`#E56B6F`). |
| **Database & Auth**         | Supabase (PostgreSQL)                     | Manajemen pengguna, RLS (Row Level Security), real-time subscription, dan Stored Procedures (RPC).                          |
| **AI Engine**               | OpenRouter / LLM API Integration          | Menyediakan respon emosional & _coaching_ pada fitur Ruang Konsultasi AI.                                                   |
| **Payment Gateway**         | Mayar API (`src/lib/mayar.ts`)            | Pembayaran otomatis untuk paket Membership (Basic & Premium) bulanan/tahunan.                                               |
| **Data Analytics Visual**   | Recharts                                  | Visualisasi grafik tren mood harian dan indikator _Mood Delta_.                                                             |

---

## 4. Persyaratan Fitur Terimplementasi (Functional Specifications)

### Modul 1: Authentikasi, Profil & Keamanan Privasi (Privacy-First)

- **FEAT-01: Authentikasi Pengguna (`/auth`, `/reset-password`)**
  - Registrasi & Login menggunakan Email & Password via Supabase Auth.
  - _Forgot Password Flow_ & reset PIN dengan konfirmasi token email.
- **FEAT-02: Privacy PIN Lock System (`PinGate`, `ResetPinModal`)**
  - Proteksi **PIN 4-Digit** untuk mengunci jurnal dan halaman sensitif.
  - Fitur penyembunyian/masking PIN saat diinput demi keamanan dari pandangan orang lain.
- **FEAT-03: Manajemen Profil Pengguna (`/pengaturan`)**
  - Pengaturan nama tampilan (_display name_), foto profil/avatar, ubah PIN, dan riwayat transaksi membership.

### Modul 2: Pertolongan Pertama Emosional / SOS (`/sos`)

- **FEAT-04: Akses Cepat Tombol SOS 24/7**
  - Dapat diakses 1-klik langsung dari landing page maupun dashboard tanpa hambatan navigasi.
- **FEAT-05: Animasi Panduan Pernapasan 4-7-8**
  - Visualizer lingkaran pernapasan interaktif dengan tempo: Tarik Napas (4 dtk) $\rightarrow$ Tahan (7 dtk) $\rightarrow$ Hembuskan (8 dtk).
- **FEAT-06: Audio Grounding & Release Player**
  - Pemutar audio penenangan terintegrasi dengan pilihan kategori emosi (Cemas, Panik, Marah, Sedih).
- **FEAT-07: Kontak Layanan Bantuan Krisis**
  - Informasi nomor kontak darurat kesehatan mental (_crisis hotline_).

### Modul 3: Ruang Konsultasi AI 24/7 (`/konsultasi-ai`)

- **FEAT-08: AI Emotional Coach & Counseling**
  - Fitur percakapan interaktif berbasis AI yang bertindak sebagai representasi digital _Professional Life Coach & Certified Clinical Hypnotherapist_.
  - Pilihan _Quick Prompts_ topik masalah (misal: "Overthinking malam hari", "Mengolah rasa cemas", "Patah hati & kekecewaan").
- **FEAT-09: Kuota & Timer Sesi Konsultasi Berdasarkan Tier**
  - Sistem membatasi durasi/kuota percakapan harian berdasarkan tier akun (Starter/Free vs Basic vs Premium).
  - Menampilkan timer aktif dan konfirmasi sebelum sesi berakhir.
- **FEAT-10: Trigger Referral Konsultasi Privat**
  - Ketika kuota/sesi habis, sistem secara otomatis menampilkan dialog rekomendasi untuk melakukan _Upgrade Membership_ atau memesan _Sesi Konsultasi Privat 1-on-1_.

### Modul 4: Smart Mood Journal & R.A.S.A Framework (`/jurnal`)

- **FEAT-11: Form Input Mood & Skala Intensitas**
  - Pilihan kategori emosi (Sedih, Cemas, Marah, Takut, Lelah, Netral, Tenang, Bahagia) dengan slider intensitas (skala 1–10).
- **FEAT-12: Panduan Refleksi R.A.S.A Framework**
  - Pemandu langkah refleksi: **R**ecognize $\rightarrow$ **A**cknowledge $\rightarrow$ **S**often $\rightarrow$ **A**llow.
- **FEAT-13: Perhitungan Mood Delta (Post-Session Comparison)**
  - Input ulang intensitas emosi setelah melepaskan beban emosi untuk menghitung nilai penurunan kecemasan (_Mood Delta_).
- **FEAT-14: Riwayat & Pengelolaan Jurnal**
  - Daftar arsip jurnal pribadi yang aman dan terenkripsi, dilengkapi opsi edit & hapus.

### Modul 5: Modul Pemulihan & Learning Path (`/healing`)

- **FEAT-15: Katalog Modul Pemulihan Bertahap**
  - Seri materi audio/video (contoh: _7-Day Healing Path_, Melepas Trauma Masa Lalu).
- **FEAT-16: Audio Player Internal & Progress Tracker**
  - Pemutar audio bawaan dengan status penyelesaian modul (_Belum Dibuka_, _Sedang Dipelajari_, _Selesai_).

### Modul 6: Komunitas Anonim & Dinding Dukungan (`/komunitas`)

- **FEAT-17: Post Cerita Anonim**
  - Berbagi pengalaman pemulihan secara anonim tanpa rasa takut akan stigma.
- **FEAT-18: Fitur "Saling Peluk" & Komentar Interaktif**
  - Beri dukungan berupa reaksi "Saling Peluk" (virtual hug) dan komentar positif.
- **FEAT-19: Pelaporan Konten & Moderasi**
  - Pelaporan postingan yang tidak sesuai agar dapat ditinjau oleh admin.

### Modul 7: Booking Konsultasi Privat 1-on-1 (`/booking-konsultasi`, `/mentoring`)

- **FEAT-20: Formulir Client Intake / Screening**
  - Pengisian data kendala emosi, pilihan jadwal, serta nomor kontak WhatsApp.
- **FEAT-21: Integrasi Direct WhatsApp & Leads Storage**
  - Data pendaftaran tersimpan di database `mentoring_leads` dan `consultation_bookings`, serta mengarahkan calon klien ke WhatsApp resmi coach.

### Modul 8: Membership & Payment Gateway (`/upgrade`, `MembershipPricingModal`)

- **FEAT-22: Struktur Tier Paket Membership**
  - **Free Starter:** Akses SOS 24/7, Jurnal dasar, dan kuota AI terbatas.
  - **Basic Membership (Rp 49.000 / bln):** Kuota AI lebih besar, full modul R.A.S.A & riwayat jurnal tanpa batas.
  - **Premium Membership (Rp 99.000 / bln):** Akses tanpa batas ke AI Coach, seluruh Modul Healing, Komunitas, & prioritas booking.
- **FEAT-23: Integrasi Mayar Payment Gateway**
  - Pembayaran instan via QRIS, e-wallet, VA bank, dan Kartu Kredit melalui link Mayar.
- **FEAT-24: Riwayat Transaksi & Banner Expiry Membership**
  - Halaman riwayat transaksi (`UserTransactionHistory`) dan banner pengingat masa aktif membership (`MembershipExpiryBanner`).

### Modul 9: Analisis Progres Kesehatan Emosional (`/progres`)

- **FEAT-25: Grafik Tren Emosi & Metrics**
  - Visualisasi grafik tren mood 7-30 hari terakhir.
- **FEAT-26: Habit & Streak Tracker**
  - Pelacakan konsistensi pengguna dalam melakukan refleksi emosi harian.

### Modul 10: Back-Office Admin Portal & Operations (`/admin`)

- **FEAT-27: Dashboard Overview**
  - Insight jumlah pengguna, total jurnal, postingan komunitas, dan lead booking.
- **FEAT-28: User Directory & Access Control (`UserDirectory.tsx`)**
  - Manajemen akun, promosi/demosi admin role (`set_user_admin_role`), serta fitur hapus akun pengguna yang aman (`delete_user_by_admin`).
- **FEAT-29: Content CMS Manager (`CMSManager.tsx`)**
  - Tambah, edit, dan hapus modul audio/video healing dengan fleksibilitas link (Supabase Storage, Google Drive, YouTube embed).
- **FEAT-30: Moderasi Komunitas (`CommunityModeration.tsx`)**
  - Tinjau dan hapus postingan atau komentar komunitas yang melanggar ketentuan.
- **FEAT-31: Management Booking & Leads (`MentoringLeadsManager.tsx`, `BookingListTable.tsx`)**
  - Kelola status jadwal booking konsultasi privat dan tindak lanjut calon klien.

---

## 5. Skema Database & Keamanan (Supabase PostgreSQL)

Aplikasi mengimplementasikan **Row Level Security (RLS)** ketat untuk memastikan data sensitif pengguna terisolasi penuh.

### 5.1 Entitas Utama Database

- `profiles`: `id`, `full_name`, `avatar_url`, `pin_code`, `membership_tier`, `membership_expires_at`, `created_at`.
- `user_roles`: `id`, `user_id`, `role ('admin' | 'user')`, `created_at`.
- `mood_journals`: `id`, `user_id`, `initial_mood`, `initial_intensity`, `journal_text`, `final_intensity`, `created_at`.
- `healing_modules`: `id`, `title`, `description`, `category`, `audio_url`, `is_premium`, `created_at`.
- `community_posts`: `id`, `user_id`, `content`, `is_anonymous`, `support_count`, `created_at`.
- `community_comments`: `id`, `post_id`, `user_id`, `comment_text`, `is_anonymous`, `created_at`.
- `mentoring_leads` / `consultation_bookings`: `id`, `user_id`, `full_name`, `phone_number`, `issue_description`, `status`, `created_at`.
- `membership_transactions`: `id`, `user_id`, `plan_name`, `amount`, `payment_status`, `mayar_transaction_id`, `created_at`.

### 5.2 Stored Procedures & Security Functions (RPC)

- `public.is_admin(user_id)`: Verifikasi hak akses admin.
- `public.delete_user_by_admin(target_user_id)`: Menghapus data pengguna secara aman beserta seluruh cascading dependencies.
- `public.set_user_admin_role(target_user_id, make_admin)`: Mengatur tingkatan role user.

---

## 6. Persyaratan Non-Fungsional (NFRs)

1. **Keamanan & Encrypted Privacy:**
   - Proteksi penuh RLS Supabase pada seluruh query database.
   - Fitur PIN Gate lokal untuk perlindungan tambahan pada layar HP/Browser.
2. **Kecepatan & Responsivitas (Performance):**
   - Halaman SOS Pertolongan Pertama dimuat kurang dari 100ms.
   - UI fully responsive dan dioptimalkan untuk perangkat _mobile_ (WhatsApp-like feel pada konsultasi AI).
3. **Desain & Estetika (UI/UX Aesthetics):**
   - Menggunakan palette warna yang memberikan rasa tenang: Deep Muted Teal (`#0D9488`), Soft Lavender (`#E8E5F0`), Off-White background (`#FAFAFA`), serta Soft Coral (`#E56B6F`) untuk penanda SOS.
   - Tipografi modern & bersih menggunakan font Plus Jakarta Sans / Inter.
4. **Reliabilitas System & Stream Player:**
   - Fallback otomatis apabila stream audio atau sambungan internet mengalami penurunan kecepatan.

---

## 7. Roadmap & Pengembangan Masa Depan (Future Enhancements)

1. **Voice-to-Text & Native Voice AI Counseling:** Layanan konsultasi AI berbasis suara interaktif (Gemini Live API Integration).
2. **PWA & Offline Mode:** Kemampuan menjalankan fitur SOS Pernapasan 4-7-8 tanpa koneksi internet.
3. **Push Notification Reminders:** Pengingat harian refleksi emosi malam (_Mood Check-in_ jam 20:00).
4. **Analisis Laporan Emosi Bulanan (PDF Export):** Ekspor grafik perkembangan pemulihan emosi untuk dibawa saat sesi konsultasi tatap muka.

---

**Disetujui Oleh:**

- **Product Owner / Founder Batin Pulih**
- **Lead AI & Fullstack Engineering Team**
