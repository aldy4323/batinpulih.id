# PRODUCT REQUIREMENT DOCUMENT (PRD)
## Teman Pulih — Emotional Recovery, Guided Journaling, & Premium Mentoring Ecosystem

> **Catatan Dokumen:** Dokumen ini telah diperbarui dari v1.1 menjadi **v2.0 (As-Built Specification)** untuk merefleksikan seluruh fitur, arsitektur, skema database, dan portal admin yang telah selesai diimplementasikan.
> Versi lengkap dapat diakses di [PRD_Teman_Pulih_App_v2.0_As_Built.md](file:///Users/aldiwonk/Documents/project%20vibe%20coding/Teman%20Pulih/teman-pulih-1/plan/PRD_Teman_Pulih_App_v2.0_As_Built.md).

**Versi:** 2.0 (As-Built & Fully Implemented Specification)  
**Status:** Operational / Active Implementation  
**Tanggal Update:** 4 Agustus 2026  
**Target User:** Perempuan (Usia 20–45 Tahun) yang Sedang Memproses Trauma Emosional, Heartbreak, Kecemasan, dan Pemulihan Diri  
**Domain:** Mental Health & Emotional Wellness Web Application  
**Tech Stack:** TanStack Start (React 19, Vite, TanStack Router/Query), Tailwind CSS v4, Radix UI, Supabase (PostgreSQL, Auth, RLS, RPC)  

---

## 1. Visi Produk & Ringkasan Eksekutif

**Teman Pulih** adalah aplikasi web kesehatan mental dan pemulihan emosi mandiri (*self-guided recovery platform*) berbasis bukti ilmiah dan pendekatan *coaching* (R.A.S.A Framework) yang memadukan pertolongan emosi darurat, pemantauan suasana hati, komunitas pendukung anonim, materi pembelajaran pemulihan emosi, serta portal reservasi konsultasi privat dengan *coach* profesional.

---

## 2. Ringkasan Modul Terimplementasi

1. **Authentication & PIN Security Gate (`/auth`, `/reset-password`, `PinGate`)**
   - Registrasi, Login, Forgot Password Token, serta Proteksi PIN 4 Angka lokal.
2. **Emergency Emotional First-Aid (`/sos`)**
   - Tombol SOS instan, visualisasi pernapasan interaktif 4-7-8, dan audio release player (Drive, YouTube, MP3).
3. **Smart Mood Journal R.A.S.A (`/jurnal`)**
   - Mood & Intensity Picker (1-10), R.A.S.A guided coaching prompts, post-session rating, dan riwayat jurnal.
4. **Healing Journey & Audio Modules (`/healing`)**
   - Modul pembelajaran & audio pemulihan bertahap dengan progress tracking.
5. **Anonymous Community & Support Wall (`/komunitas`)**
   - Posting cerita anonim/nama tampilan, fitur reaksi (dukungan/hugs/prayers), dan sistem komentar publik.
6. **Private Mentoring Booking Gateway (`/mentoring`)**
   - Katalog program konsultasi privat, formulir pendaftaran calon klien, dan integrasi WhatsApp onboarding.
7. **Progress Analytics (`/progres`)**
   - Grafik tren emosi harian (Recharts), statistik penurunan kecemasan (*mood delta*), dan habit streak.
8. **Back-Office Admin CMS Portal (`/admin`)**
   - User Directory (promosi/demosi admin role, hapus user aman via Supabase RPC).
   - Audio & Healing CMS (CRUD modul audio dengan support Google Drive & YouTube parser).
   - Moderasi Komunitas (Hapus post & komentar melanggar).
   - Mentoring Leads Manager (Tracking status calon klien & WhatsApp CTA).

---

Untuk melihat detail arsitektur teknis, skema tabel Supabase, dan RPC Stored Procedures, silakan merujuk ke dokumen [PRD v2.0 As-Built](file:///Users/aldiwonk/Documents/project%20vibe%20coding/Teman%20Pulih/teman-pulih-1/plan/PRD_Teman_Pulih_App_v2.0_As_Built.md).
