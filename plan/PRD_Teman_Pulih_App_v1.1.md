# PRODUCT REQUIREMENT DOCUMENT (PRD)
## Teman Pulih — Mood Journal, Emotional First-Aid, & Premium Membership App

**Versi:** 1.1 (Updated with Membership & Mentoring Module)  
**Status:** Draft Ready for Development (Vibe Coding)  
**Target Release:** MVP Q3 2026  
**Author:** Lead Product Manager / Founder  
**Domain:** Mental Health, Life Coaching, & Emotional Wellness SaaS  

---

## 1. Visi Produk & Ringkasan Eksekutif

**Teman Pulih** adalah aplikasi pemulihan emosional mandiri, jurnal emosi terstruktur, serta platform pendampingan eksklusif yang dirancang untuk membantu perempuan yang sedang mengalami trauma emosional, luka batin, kecemasan, atau kesulitan *move on*. Aplikasi ini menjembatani celah kritis antara serangan emosi mendadak (panik, cemas, teringat trauma) dengan ketersediaan modul pembelajaran bertahap serta konsultasi privat profesional.

> **Problem Statement:**  
> Perempuan yang sedang berjuang menyembuhkan luka batin sering kali mengalami serangan emosi intens di jam-jam rentan di mana tidak ada pendampingan langsung. Di sisi lain, proses pemulihan jangka panjang membutuhkan bimbingan materi terstruktur, komunitas yang aman (*support system*), dan akses langsung ke konsultasi privat profesional.

---

## 2. Tujuan Produk & Indikator Keberhasilan (OKRs & KPIs)

| Kategori Metric | Indikator Utama (KPI) | Target MVP |
|---|---|---|
| **User Engagement** | Completion Rate Fitur "Emotional First-Aid" saat dipicu | > 80% pengguna menyelesaikan audio/breathing guide |
| **Retention Rate** | 7-Day Active Retention Rate untuk Mood Journaling | > 40% pengguna aktif mencatat mood min. 3x seminggu |
| **User Efficacy** | Penurunan skala intensitas emosi (Post-Session Mood Score) | Rata-rata penurunan skala cemas/sedih sebesar -2.5 poin |
| **Monetization & Conversion** | Conversion Rate pengguna gratis ke Premium Membership & Privat Booking | 5 - 8% dari total pengguna aktif bulanan |

---

## 3. User Persona

### Persona Utama: Sinta (28 tahun, Pekerja Profesional / Pekerja Migran)
* **Karakteristik & Behavioral:** Sedang berjuang memproses kekecewaan hubungan (*heartbreak*), sering mengalami *overthinking* dan sesak di dada saat malam hari. Membutuhkan kerahasiaan tinggi, pertolongan cepat, materi pemulihan terstruktur, dan pendampingan privat dari coach profesional.
* **Kebutuhan Utama:** Tombol cepat penenangan saat panik, tempat curhat privat, serta akses ke program pemulihan intensif (membership & mentoring).

---

## 4. Persyaratan Fitur (Functional Requirements & User Stories)

### Module 1: Emergency Emotional First-Aid (Pertolongan Pertama Emosi)
* **FA-01: SOS Button Access** [Priority: P0 - Critical]
  * *User Story:* Sebagai pengguna yang sedang cemas, saya ingin menekan 1 tombol darurat untuk langsung masuk ke sesi penenangan.
  * *Acceptance Criteria:* Tombol menyolok di halaman utama, render time < 1 detik, tanpa barrier login yang rumit saat dipicu.
* **FA-02: Interactive Breathing Visualizer** [Priority: P0 - Critical]
  * *User Story:* Sebagai pengguna, saya ingin mengikuti visualisasi pernapasan (4-7-8) untuk meredakan detak jantung.
  * *Acceptance Criteria:* Lingkaran animasi membesar (Inhale 4s), menahan (Hold 7s), mengecil (Exhale 8s) dengan teks instruksi tenang.
* **FA-03: Audio Guided Release** [Priority: P1 - High]
  * *User Story:* Sebagai pengguna, saya ingin mendengarkan suara penuntun relaksasi emosi sesuai perasaan saya.
  * *Acceptance Criteria:* Pilihan emosi (Cemas, Marah, Sedih) dengan player audio internal yang mulus.

### Module 2: Smart Mood Journal & R.A.S.A Framework
* **MJ-01: Mood & Intensity Picker** [Priority: P0 - Critical]
  * *User Story:* Sebagai pengguna, saya ingin memilih emosi harian dan menggeser intensitasnya (skala 1-10).
  * *Acceptance Criteria:* Picker visual badge emosi & slider interaktif dengan perubahan warna dinamis.
* **MJ-02: Guided Journaling Prompts** [Priority: P1 - High]
  * *User Story:* Sebagai pengguna, saya ingin diberikan pertanyaan pemandu berdasar teknik coaching.
  * *Acceptance Criteria:* Pertanyaan dinamis menyesuaikan mood terpilih dan form input teks aman.
* **MJ-03: Post-Session Emotion Rating** [Priority: P1 - High]
  * *User Story:* Sebagai pengguna, saya ingin mencatat kembali intensitas emosi setelah journaling.
  * *Acceptance Criteria:* Komparasi grafis skor emosi sebelum dan sesudah.

### Module 3: Progress Analytics & Safety
* **PA-01: Emotional History Chart** [Priority: P1 - High]
  * *User Story:* Sebagai pengguna, saya ingin melihat grafik tren suasana hati saya selama 7–30 hari terakhir.
  * *Acceptance Criteria:* Visualisasi grafik yang bersih dan dominasi emosi harian.
* **SEC-01: Privacy Lock (PIN/Biometric)** [Priority: P0 - Critical]
  * *User Story:* Sebagai pengguna, saya ingin aplikasi terkunci rapat agar isi jurnal tidak dibaca orang lain.
  * *Acceptance Criteria:* Pengaturan PIN 4 angka dan integrasi Biometric jika didukung browser.

### Module 4: Premium Membership, Healing Journey, & Private Mentoring (BARU)
* **MEM-01: Guided Healing Path Modules** [Priority: P1 - High]
  * *User Story:* Sebagai member premium, saya ingin mengakses modul materi video/audio pemulihan bertahap (misal: 7-Day Healing Journey).
  * *Acceptance Criteria:* Daftar modul terstruktur dengan status progress (Locked/Unlocked) dan embedded media player internal yang rapi.
* **MEM-02: Private Mentoring Booking Gateway** [Priority: P1 - High]
  * *User Story:* Sebagai pengguna yang butuh bimbingan mendalam, saya ingin melakukan reservasi sesi privat langsung dari aplikasi.
  * *Acceptance Criteria:* Halaman informasi program konsultasi privat dengan Direct CTA button ke formulir skrining / WhatsApp Onboarding otomatis.
* **MEM-03: Exclusive Community Support Wall** [Priority: P2 - Medium]
  * *User Story:* Sebagai member premium, saya ingin berbagi pengalaman dan saling mendukung di forum komunitas privat tanpa nama.
  * *Acceptance Criteria:* Wall posting khusus akun dengan status Membership Aktif dan opsi posting anonim (*anonymous*).

---

## 5. Non-Functional Requirements (NFR)
* **Performansi:** Waktu muat halaman utama kurang dari 1.5 detik pada koneksi 3G/4G.
* **Desain & UI/UX:** Skema warna menenangkan (Muted Teal, Soft Lavender, Cream White).
* **Keamanan Data:** Seluruh input teks jurnal dienkripsi (Encryption at Rest & in Transit).
* **Aksesibilitas:** Dukungan ukuran teks yang nyaman dan pengoperasian satu tangan (mobile-first).

---

## 6. Arsitektur Teknikal & Tech Stack (Vibe Coding Ready)
* **Frontend:** React.js / Next.js + Tailwind CSS
* **Animation:** Framer Motion
* **Database & Auth:** Supabase (PostgreSQL) / Firebase
* **Deployment:** Vercel

---

## 7. Roadmap Pengembangan MVP
1. **Phase 1 (Minggu 1):** Setup UI Wireframe, Design System, & Core Dashboard.
2. **Phase 2 (Minggu 2):** Emergency Button, Animated Breathing Guide, & Audio Player.
3. **Phase 3 (Minggu 3):** Mood Journaling Flow, Database Schema, & Security Lock.
4. **Phase 4 (Minggu 4):** Healing Modules UI, Private Booking Gateway, Analytics, QA Testing, & Vercel Deployment.
