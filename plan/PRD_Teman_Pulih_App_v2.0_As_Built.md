# PRODUCT REQUIREMENT DOCUMENT (PRD)

## Teman Pulih — Emotional Recovery, Guided Journaling, & Premium Mentoring Ecosystem

**Versi:** 2.0 (As-Built & Fully Implemented Specification)  
**Status:** Operational / Active Implementation  
**Tanggal Update:** 4 Agustus 2026  
**Target User:** Perempuan (Usia 20–45 Tahun) yang Sedang Memproses Trauma Emosional, Heartbreak, Kecemasan, dan Pemulihan Diri  
**Domain:** Mental Health & Emotional Wellness Web Application  
**Tech Stack:** TanStack Start (React 19, Vite, TanStack Router/Query), Tailwind CSS v4, Radix UI, Supabase (PostgreSQL, Auth, RLS, RPC)

---

## 1. Visi Produk & Ringkasan Eksekutif

**Teman Pulih** adalah aplikasi web kesehatan mental dan pemulihan emosi mandiri (_self-guided recovery platform_) berbasis bukti ilmiah dan pendekatan _coaching_ (R.A.S.A Framework) yang memadukan pertolongan emosi darurat, pemantauan suasana hati, komunitas pendukung anonim, materi pembelajaran pemulihan emosi, serta portal reservasi konsultasi privat dengan _coach_ profesional.

> **Problem Statement:**  
> Banyak individu (terutama perempuan) yang mengalami krisis emosi mendadak (panik, cemas, teringat memori trauma/luka batin) di jam-jam rentan tanpa akses langsung ke pendamping. Selain itu, proses pemulihan jangka panjang membutuhkan rutinitas refleksi harian (_journaling_), materi pembelajaran yang aman, lingkungan komunitas tanpa stigma, serta jembatan mudah menuju pendampingan profesional.

> **Solusi Teman Pulih:**  
> Ekosistem digital _end-to-end_ yang menyediakan **Tombol SOS Pertolongan Pertama Emosi** (render cepat + visual pernapasan 4-7-8), **Smart Journal R.A.S.A**, **Modul Pemulihan Audio/Video**, **Komunitas Anonim**, serta **Back-office Admin Portal** untuk pengelolaan pengguna, konten CMS, dan moderasi komunitas secara real-time.

---

## 2. Target User Persona

### Persona Utama: Sinta (28 Tahun, Pekerja / Profesional / Ibu Muda)

- **Karakteristik:** Mengalami kecemasan berlebih, luka pengkhianatan/perceraian/pemulihan trauma masa lalu, sering mengalami serangan cemas malam hari (_overthinking_).
- **Kebutuhan Utama:**
  1. Fitur pernapasan cepat saat panik melanda (tanpa langkah autentikasi yang membingungkan).
  2. Jurnal pribadi yang aman (dilengkapi kunci PIN 4 angka).
  3. Tempat bercerita tanpa penghakiman (Komunitas Anonim).
  4. Materi audio penenangan yang ramah (mendukung link drive/youtube/mp3).
  5. Kemudahan memesan sesi konsultasi privat langsung ke konselor/coach.

---

## 3. Arsitektur & Teknologi Terimplementasi

| Layer                       | Teknologi Utama                            | Deskripsi Implementasi                                                                   |
| --------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------- |
| **Frontend Framework**      | TanStack Start (React 19 + Vite)           | SSR & Client-side hybrid rendering dengan file-based routing `@tanstack/react-router`.   |
| **State & Data Fetching**   | `@tanstack/react-query` v5                 | Caching data Supabase, revalidation otomatis, optimistic updates.                        |
| **Styling & UI Components** | Tailwind CSS v4 + Radix UI + Lucide Icons  | Responsive mobile-first design, glassmorphism UI, animasi halus dengan `tw-animate-css`. |
| **Data Visualization**      | Recharts                                   | Grafik garis & batang interaktif untuk riwayat tren emosi harian.                        |
| **Backend & Database**      | Supabase (PostgreSQL)                      | Manajemen Auth, RLS Policies, Realtime subscriptions, dan Stored Procedures (RPC).       |
| **Security & Privacy**      | Custom PIN Gate + Row Level Security (RLS) | Kunci sandi PIN 4 angka lokal + RLS PostgreSQL untuk isolasi penuh data pengguna.        |

---

## 4. Persyaratan Fitur (As-Built Functional Specifications)

Berikut adalah seluruh fitur yang telah selesai dibangun dan berfungsi penuh pada aplikasi **Teman Pulih**:

### Module 1: Authentication, Profile, & Privacy Protection

- **FEAT-01: User Registration & Login (`/auth`)**
  - Registrasi & login menggunakan email & kata sandi.
  - Validasi kata sandi fleksibel & ramah pengguna.
  - _Forgot Password Flow_ (`/reset-password`) dengan verifikasi token email Supabase.
- **FEAT-02: Privacy PIN Lock System (`PinGate`)**
  - Keamanan berlapis berupa **PIN 4 Angka** untuk mengunci isi jurnal pribadi pengguna.
  - Verifikasi PIN sebelum pengguna dapat mengakses halaman sensitif (Jurnal & Progres).
- **FEAT-03: User Profile & Account Settings (`/pengaturan`)**
  - Manajemen nama tampilan (_display name_), bio, pengaturan PIN keamanan, serta opsi ganti password.

### Module 2: Emergency Emotional First-Aid (`/sos`)

- **FEAT-04: Instant SOS Button Access**
  - Akses 1-klik dari dashboard utama ke modul penenangan darurat tanpa _delay_.
- **FEAT-05: Animated Interactive 4-7-8 Breathing Guide**
  - Visualisasi lingkaran pernapasan interaktif dengan rhythm: **Tarik Napas (4 detik)** -> **Tahan (7 detik)** -> **Hembuskan (8 detik)**.
  - Didukung teks instruksi serta panduan ritme yang menenangkan.
- **FEAT-06: Guided Audio Release Player**
  - Pemutar audio penenangan terintegrasi dengan pilihan kategori emosi (Cemas, Marah, Sedih, Panik).
  - Mendukung sumber audio dari direct URL, Supabase Storage, Google Drive audio link, hingga embed YouTube.
- **FEAT-07: Emergency Contact Lines / Crisis Hotline**
  - Informasi nomor bantuan krisis emosional & layanan dukungan darurat.

### Module 3: Smart Mood Journal & R.A.S.A Framework (`/jurnal`)

- **FEAT-08: Emotion & Intensity Picker**
  - Pilihan jenis emosi (Sedih, Cemas, Marah, Takut, Lelah, Netral, Tenang, Bahagia).
  - Slider intensitas emosi (skala 1–10) dengan indikator warna dinamis.
- **FEAT-09: Guided Journaling (R.A.S.A Framework)**
  - **R**ecognize (Mengenali emosi saat ini).
  - **A**cknowledge (Menerima tanpa menghakimi).
  - **S**often (Melembutkan sensasi fisik di tubuh).
  - **A**llow (Izinkan proses pemulihan berjalan).
- **FEAT-10: Post-Session Mood Comparison**
  - Pengguna menginput kembali tingkat intensitas emosi setelah _journaling_ untuk menghitung penurunan skala kecemasan/kesedihan (_Mood Delta_).
- **FEAT-11: Journal History & Management**
  - Daftar riwayat jurnal pribadi dengan kemampuan edit dan hapus catatan.

### Module 4: Healing Journey & Learning Modules (`/healing`)

- **FEAT-12: Structured Audio/Video Recovery Modules**
  - Katalog modul pemulihan emosional bertahap (misal: "Memproses Kekecewaan", "Melepaskan Trauma Masa Lalu").
- **FEAT-13: Interactive Audio Player Component**
  - Mini-player audio internal yang dapat memutar materi bimbingan audio dengan kontrol play/pause/seek.
- **FEAT-14: Module Progress Tracking**
  - Indikator status modul (Terkunci / Terbuka / Selesai) sesuai tingkat keanggotaan pengguna.

### Module 5: Anonymous Community & Support Wall (`/komunitas`)

- **FEAT-15: Anonymous Story Posting**
  - Pengguna dapat berbagi cerita pemulihan secara anonim (_Anonymous_) atau menggunakan Nama Tampilan.
- **FEAT-16: Community Reactions & Support**
  - Opsi memberikan dukungan emosional (_Hug / Doa / Dukungan_) pada setiap postingan.
- **FEAT-17: Community Comment System**
  - Fitur komentar interaktif pada postingan komunitas untuk saling menguatkan antar anggota secara aman.
- **FEAT-18: Content Reporting / Moderation Trigger**
  - Kemampuan pengguna melaporkan konten yang tidak pantas ke tim admin.

### Module 6: Private Mentoring Booking Gateway (`/mentoring`)

- **FEAT-19: Mentoring Catalog & Coach Profile**
  - Informasi paket konsultasi privat / _life coaching_ untuk pendampingan pemulihan intensif.
- **FEAT-20: Client Intake / Screening Form**
  - Form pendaftaran calon klien yang mengumpulkan kendala emosional, jadwal yang diinginkan, dan kontak WhatsApp.
- **FEAT-21: WhatsApp Direct Integration & Lead Storage**
  - Data pendaftaran tersimpan otomatis di database `mentoring_leads` dan langsung mengarahkan pengguna ke WhatsApp admin/coach.

### Module 7: Progress Analytics & Emotional Health Insights (`/progres`)

- **FEAT-22: Emotional History Chart (7 - 30 Hari)**
  - Grafik visualisasi tren suasana hati dari waktu ke waktu menggunakan Recharts.
- **FEAT-23: Recovery Metrics & Mood Delta**
  - Statistik rata-rata penurunan intensitas emosi buruk setelah melakukan _journaling_ dan pertolongan pertama SOS.
- **FEAT-24: Streak & Habit Tracker**
  - Pencatatan konsistensi _check-in_ harian pengguna untuk membangun kebiasaan pemulihan emosi positif.

### Module 8: Back-Office Admin Portal & CMS (`/admin`)

- **FEAT-25: Admin Dashboard Overview**
  - Ringkasan statistik sistem: Total Pengguna, Jurnal Aktif, Post Komunitas, dan Lead Mentoring Baru.
- **FEAT-26: User Directory & Access Management (`UserDirectory.tsx`)**
  - Daftar seluruh akun terdaftar beserta detail tanggal pendaftaran & status role.
  - Fitur **Promosi / Demosi Admin Role** (`make_admin` & `remove_admin` via RPC Function).
  - Fitur **Hapus Akun User (Admin Deletion)** yang aman (penanganan cascading delete di tabel `profiles`, `mood_journals`, `community_posts`, `community_comments`, dll.).
- **FEAT-27: Audio & Healing Content CMS (`CMSManager.tsx`)**
  - Manajemen CRUD Modul Pembelajaran & Audio Healing.
  - Support URL fleksibel: Supabase Storage, Direct Link, Google Drive audio parser, dan YouTube player URL extractor.
  - Fitur Tambah, Edit, dan **Hapus Modul Audio**.
- **FEAT-28: Community Moderation (`CommunityModeration.tsx`)**
  - Pantauan seluruh postingan & komentar di forum komunitas.
  - Fitur **Hapus Post / Hapus Komentar** yang melanggar aturan komunitas secara real-time.
- **FEAT-29: Mentoring Leads Management (`MentoringLeadsManager.tsx`)**
  - Manajemen status lead calon peserta konsultasi (New, Contacted, Scheduled, Completed).
  - Tombol aksi langsung hubungi klien via WhatsApp (`https://wa.me/...`).

---

## 5. Spesifikasi Skema Database & Keamanan (Supabase PostgreSQL)

Aplikasi menggunakan arsitektur keamanan **Row Level Security (RLS)** dan **Secure Stored Procedures (RPC Functions)**:

### Main Database Tables

1. **`profiles`**: `id (UUID, PK)`, `full_name`, `avatar_url`, `pin_code`, `created_at`, `updated_at`.
2. **`user_roles`**: `id (UUID, PK)`, `user_id (FK)`, `role ('admin' | 'user')`, `created_at`.
3. **`mood_journals`**: `id (UUID, PK)`, `user_id (FK)`, `initial_mood`, `initial_intensity`, `journal_text`, `final_intensity`, `created_at`.
4. **`healing_modules`**: `id (UUID, PK)`, `title`, `description`, `category`, `audio_url`, `is_premium`, `duration_minutes`, `created_at`.
5. **`community_posts`**: `id (UUID, PK)`, `user_id (FK)`, `content`, `is_anonymous`, `support_count`, `created_at`.
6. **`community_comments`**: `id (UUID, PK)`, `post_id (FK)`, `user_id (FK)`, `comment_text`, `is_anonymous`, `created_at`.
7. **`mentoring_leads`**: `id (UUID, PK)`, `user_id (FK)`, `full_name`, `phone_number`, `issue_description`, `status ('new' | 'contacted' | 'completed')`, `created_at`.

### RPC Functions (Security Definer)

- **`public.is_admin(user_id)`**: Mengecek apakah pengguna memiliki atribut role `admin`.
- **`public.delete_user_by_admin(target_user_id)`**: Memungkingkan admin menghapus pengguna beserta seluruh data relasi (jurnal, postingan, komentar, role) secara aman tanpa melanggar constraint foreign key.
- **`public.set_user_admin_role(target_user_id, make_admin_bool)`**: Mengatur role admin/user secara terkontrol dari panel admin.

---

## 6. Persyaratan Non-Fungsional (NFRs)

1. **Keamanan & Privasi Data:**
   - Semua akses data antar pengguna diisolasi via Supabase Row Level Security (RLS).
   - Pengguna umum tidak dapat membaca catatan jurnal pengguna lain.
   - Proteksi tambahan PIN Gate pada perangkat lokal.
2. **Performa & Responsivitas:**
   - Waktu buka halaman awal (Landing Page & Auth) < 1.2 detik.
   - Respon tombol SOS < 100ms (dapat langsung diakses pengguna saat krisis emosi).
3. **Aksesibilitas & Tampilan (UI/UX):**
   - Palette warna menenangkan (Warm Teal, Soft Lavender, Cream Beige).
   - Tipografi yang jelas dan ramah pengguna (_mobile-first design_).
4. **Keandalan Stream Media:**
   - Fallback otomatis untuk audio player apabila link Google Drive atau YouTube memiliki batas akses.

---

## 7. Status Eksekusi & Roadmap Selanjutnya

### Status Saat Ini (v2.0): **100% Selesai & Siap Operasional**

Semua fitur dasar (MVP), fitur premium (Healing & Mentoring), sistem komunitas interaktif, serta Portal Admin CMS telah selesai dibangun dan diuji.

### Rencana Pengembangan Masa Depan (v3.0 Backlog Options)

1. **AI Emotional Companion / Chatbot Support**: Asisten AI berbasis LLM untuk memberikan empati awal saat jurnal diisi.
2. **Push Notifications & Reminders**: Reminders harian untuk _check-in_ mood jam 20.00 malam.
3. **Integrasi Payment Gateway (Midtrans / Xendit)**: Otomatisasi pembayaran Membership Premium & Paket Mentoring.
4. **Offline Mode Support (PWA Service Worker)**: Kemampuan mengakses panduan pernapasan 4-7-8 saat tanpa koneksi internet.

---

**Disetujui Oleh:**

- **Lead Product Manager / Founder**
- **Lead Fullstack Engineer & AI Pair Programmer**
