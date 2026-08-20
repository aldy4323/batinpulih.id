import { createFileRoute } from "@tanstack/react-router";
import {
  ShieldCheck,
  HeartPulse,
  NotebookPen,
  Sparkles,
  Users,
  Lock,
  Leaf,
  Star,
  ArrowRight,
  MessageCircle,
  Fingerprint,
  Waves,
} from "lucide-react";
import { BreathingWidget } from "@/components/landing/BreathingWidget";
import { PainCards } from "@/components/landing/PainCards";
import { FreeOffer } from "@/components/landing/FreeOffer";
import { Testimonials } from "@/components/landing/Testimonials";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "batinpulih.id — Ruang Aman Pemulihan Emosional untuk Perempuan" },
      {
        name: "description",
        content:
          "Jurnal emosi terstruktur, SOS pertolongan pertama panik 24/7, dan 7-Day Healing Path. Aman, privat, dan terenkripsi.",
      },
      {
        name: "keywords",
        content:
          "kesehatan mental perempuan, jurnal emosi terstruktur, sos panik 24/7, pemulihan luka batin, konseling ai, healing path, batin pulih, pertolongan pertama cemas",
      },
      {
        name: "robots",
        content: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
      },
      {
        property: "og:title",
        content: "batinpulih.id — Ruang Aman Pemulihan Emosional untuk Perempuan",
      },
      {
        property: "og:description",
        content:
          "Jurnal emosi terstruktur, SOS pertolongan pertama panik 24/7, dan 7-Day Healing Path. Aman, privat, dan terenkripsi.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://batinpulih.id/" },
      { property: "og:site_name", content: "batinpulih.id" },
      { property: "og:locale", content: "id_ID" },
      { property: "og:image", content: "https://batinpulih.id/og-image.png" },
      { property: "og:image:secure_url", content: "https://batinpulih.id/og-image.png" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "batinpulih.id — Ruang Aman Pemulihan Emosional untuk Perempuan",
      },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "batinpulih.id — Ruang Aman Pemulihan Emosional untuk Perempuan",
      },
      {
        name: "twitter:description",
        content:
          "Jurnal emosi terstruktur, SOS pertolongan pertama panik 24/7, dan 7-Day Healing Path. Aman, privat, dan terenkripsi.",
      },
      { name: "twitter:image", content: "https://batinpulih.id/og-image.png" },
      {
        name: "twitter:image:alt",
        content: "batinpulih.id — Ruang Aman Pemulihan Emosional untuk Perempuan",
      },
    ],
    links: [{ rel: "canonical", href: "https://batinpulih.id/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "batinpulih.id",
          alternateName: "Batin Pulih",
          url: "https://batinpulih.id",
          logo: "https://batinpulih.id/logo.png",
          description:
            "Ruang aman pemulihan emosional untuk perempuan dengan jurnal emosi terstruktur, pertolongan pertama SOS panik 24/7, dan 7-Day Healing Path.",
          sameAs: ["https://batinpulih.id"],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "batinpulih.id — Ruang Aman Pemulihan Emosional untuk Perempuan",
          url: "https://batinpulih.id",
          applicationCategory: "HealthApplication",
          operatingSystem: "All",
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "IDR",
          },
          description:
            "Aplikasi pemulihan emosional privat dan terenkripsi untuk perempuan. Fitur jurnal emosi, konselor AI 24/7, SOS panik, dan path pemulihan 7 hari.",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "Apa itu batinpulih.id?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "batinpulih.id adalah ruang aman pemulihan emosional khusus perempuan yang menyediakan jurnal emosi terstruktur (R.A.S.A), pertolongan pertama penenangan panik/cemas (SOS 24/7), modul pemulihan 7 hari, dan konseling AI pendamping.",
              },
            },
            {
              "@type": "Question",
              name: "Apakah data jurnal emosi dan privasi saya aman?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Sangat aman. Seluruh data jurnal dan percakapan dilindungi dengan enkripsi privat, opsi proteksi PIN 4-digit, serta otentikasi biometrik.",
              },
            },
            {
              "@type": "Question",
              name: "Apakah batinpulih.id dapat diakses secara gratis?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Ya, batinpulih.id menyediakan akses gratis untuk fitur dasar jurnal emosi, penenangan cepat SOS panik, dan penelusuran modul pemulihan.",
              },
            },
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Beranda",
              item: "https://batinpulih.id",
            },
          ],
        }),
      },
    ],
  }),
  component: Landing,
});

function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <a href="#top" className="flex items-center gap-2 font-display font-bold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-base font-bold">batinpulih.id</span>
        </a>
        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
          <a href="#fitur" className="hover:text-foreground">
            Fitur
          </a>
          <a href="#demo" className="hover:text-foreground">
            Demo SOS
          </a>
          <a href="#mentoring" className="hover:text-foreground">
            Private 1-on-1 Konsultasi
          </a>
          <a href="#gratis" className="hover:text-foreground">
            Akses Gratis
          </a>
        </nav>
        <a
          href="/auth"
          className="hidden rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-110 sm:inline-flex"
        >
          Mulai Gratis
        </a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-hero-gradient">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-12 sm:px-6 md:grid-cols-2 md:items-center md:gap-10 md:pb-24 md:pt-20">
        <div className="animate-[fade-up_0.7s_ease-out_both]">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft/70 px-4 py-1.5 text-xs font-semibold text-primary sm:text-sm">
            🌿 Ruang Aman Pemulihan Emosional & Luka Batin
          </span>
          <h1 className="mt-5 font-display text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl md:text-6xl">
            Pulihkan Luka Batin & <span className="text-gradient-teal">Ambil Alih Kendali</span>{" "}
            Emosimu, Kapan Pun Kamu Membutuhkannya
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Aplikasi jurnal emosi terstruktur, pertolongan pertama saat panik/cemas 24/7, dan modul
            pemulihan bertahap dalam satu tempat yang aman & privat.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="/auth"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition hover:brightness-110 sm:text-base"
            >
              Mulai Pemulihan Gratis <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#demo"
              className="group relative inline-flex items-center justify-center gap-2 rounded-full bg-sos px-6 py-3.5 text-sm font-semibold text-sos-foreground animate-[sos-pulse_2s_ease-in-out_infinite] sm:text-base"
            >
              🆘 Butuh Penenangan Cepat? (SOS)
            </a>
          </div>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex -space-x-2">
              {["#0D9488", "#E8E5F0", "#E56B6F", "#F5D0A9"].map((c) => (
                <span
                  key={c}
                  className="grid h-8 w-8 place-items-center rounded-full border-2 border-background text-[10px] font-bold text-white"
                  style={{ backgroundColor: c }}
                >
                  ♥
                </span>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Dipercaya oleh 1,000+ perempuan</span>{" "}
              dalam perjalanan pulih.
            </p>
          </div>
        </div>

        <div className="animate-[fade-up_0.9s_ease-out_both]">
          <BreathingWidget />
        </div>
      </div>
    </section>
  );
}

function ProblemSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">
          Kamu Tidak Sendiri
        </p>
        <h2 className="mt-3 font-display text-3xl font-black tracking-tight sm:text-4xl">
          Pernahkah Kamu Merasakan Ini di Tengah Malam?
        </h2>
        <p className="mt-4 text-muted-foreground">
          Perasaan ini nyata — dan ada cara yang lebih lembut untuk melewatinya.
        </p>
      </div>
      <div className="mt-12">
        <PainCards />
      </div>
    </section>
  );
}

const FEATURES = [
  {
    icon: HeartPulse,
    tag: "FA-01 · FA-03",
    title: "Emergency Emotional First-Aid",
    body: "Visualizer nafas 4-7-8 interaktif + panduan audio grounding saat serangan panik menyerang.",
    color: "from-sos/20 to-primary-soft",
  },
  {
    icon: NotebookPen,
    tag: "MJ-01 · MJ-03",
    title: "Smart Mood Journal & R.A.S.A",
    body: "Track intensitas mood 1-10, coaching prompt terpandu, dan perbandingan skor sebelum-sesudah sesi.",
    color: "from-primary-soft to-lavender",
  },
  {
    icon: Sparkles,
    tag: "MEM-01",
    title: "Guided Healing Path 7 Hari",
    body: "Modul video & audio bertahap untuk memproses luka batin — bukan sekadar 'positive vibes'.",
    color: "from-lavender to-primary-soft/60",
  },
  {
    icon: Users,
    tag: "MEM-03",
    title: "Komunitas 'Saling Peluk'",
    body: "Support wall anonim untuk berbagi cerita dan menerima virtual hug dari sesama pejuang.",
    color: "from-primary-soft/60 to-sos/10",
  },
  {
    icon: Lock,
    tag: "SEC-01",
    title: "Privacy & Security First",
    body: "PIN 4-digit, biometric lock, dan jurnal terenkripsi end-to-end. Milikmu, hanya untukmu.",
    color: "from-primary/10 to-lavender",
  },
  {
    icon: Waves,
    tag: "New",
    title: "Grounding Sound Library",
    body: "Rain, ocean, & binaural beats yang dikurasi untuk membantu regulasi sistem saraf.",
    color: "from-lavender/70 to-primary-soft",
  },
];

function Features() {
  return (
    <section
      id="fitur"
      className="bg-gradient-to-b from-background via-lavender/20 to-background py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Fitur Inti</p>
          <h2 className="mt-3 font-display text-3xl font-black tracking-tight sm:text-4xl">
            Semua yang kamu butuhkan untuk pulih — di satu tempat aman.
          </h2>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className={`group relative overflow-hidden rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)] sm:p-7`}
              >
                <div
                  className={`pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${f.color} opacity-60 blur-3xl transition group-hover:opacity-100`}
                />
                <div className="relative">
                  <div className="inline-grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
                    <Icon className="h-6 w-6" />
                  </div>
                  <p className="mt-5 text-[10px] font-bold uppercase tracking-widest text-primary/70">
                    {f.tag}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function DemoSection() {
  return (
    <section id="demo" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="grid gap-10 md:grid-cols-2 md:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-sos/15 px-3 py-1 text-xs font-semibold text-sos">
            🆘 Coba Langsung
          </span>
          <h2 className="mt-4 font-display text-3xl font-black tracking-tight sm:text-4xl">
            Tenangkan dirimu dalam <span className="text-gradient-teal">2 menit</span> — tanpa perlu
            sign up.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Teknik 4-7-8 secara klinis membantu menurunkan detak jantung dan mengaktifkan sistem
            parasimpatik. Cocok saat:
          </p>
          <ul className="mt-5 space-y-3 text-sm">
            {[
              "Panic attack di tengah malam",
              "Overthinking sebelum tidur",
              "Serangan cemas sebelum meeting/presentasi",
              "Trigger emosional yang tiba-tiba muncul",
            ].map((x) => (
              <li key={x} className="flex items-start gap-2">
                <Star className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </div>
        <BreathingWidget />
      </div>
    </section>
  );
}

function MentoringSection() {
  return (
    <section id="mentoring" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="relative overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-primary via-primary to-primary/80 p-8 text-primary-foreground shadow-[var(--shadow-soft)] sm:p-12 md:p-16">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lavender/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sos/20 blur-3xl" />
        <div className="relative grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold">
              MEM-02 · Private Mentoring
            </span>
            <h2 className="mt-4 font-display text-3xl font-black tracking-tight sm:text-4xl">
              Butuh Bimbingan Private Konsultasi 1-on-1 Lebih Dalam?
            </h2>
            <p className="mt-4 max-w-xl text-primary-foreground/85">
              Sesi konsultasi privat langsung bersama Professional Life Coach & Certified Clinical
              Hypnotherapist. Untuk kamu yang siap menyelam lebih dalam.
            </p>
            <a
              href="https://wa.me/6281234567890?text=Halo%20Batin%20Pulih%2C%20saya%20ingin%20menjadwalkan%20konsultasi%20privat."
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-background px-6 py-3.5 text-sm font-semibold text-primary shadow-lg transition hover:scale-[1.02] sm:text-base"
            >
              <MessageCircle className="h-5 w-5" />
              Jadwalkan Konsultasi Privat via WhatsApp
            </a>
          </div>
          <ul className="space-y-4">
            {[
              { t: "Pre-consultation screening", d: "Sesi terarah sesuai kebutuhanmu." },
              { t: "Structured emotional release", d: "Protokol yang telah teruji secara klinis." },
              { t: "High privacy guaranteed", d: "Semua percakapan 100% konfidensial." },
            ].map((x) => (
              <li key={x.t} className="rounded-2xl bg-primary-foreground/10 p-4 backdrop-blur">
                <p className="font-display font-bold">{x.t}</p>
                <p className="mt-1 text-sm text-primary-foreground/80">{x.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function FreeOfferSection() {
  return (
    <section id="gratis" className="bg-gradient-to-b from-background to-lavender/25 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FreeOffer />
      </div>
    </section>
  );
}

function TestimonialsSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">
          Kisah Komunitas
        </p>
        <h2 className="mt-3 font-display text-3xl font-black tracking-tight sm:text-4xl">
          Perempuan yang lebih dulu memilih untuk pulih.
        </h2>
      </div>
      <div className="mt-12">
        <Testimonials />
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section id="cta" className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="relative overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary-soft via-background to-lavender p-8 text-center shadow-[var(--shadow-lav)] sm:p-12">
        <Leaf className="mx-auto h-10 w-10 text-primary" />
        <h2 className="mt-4 font-display text-3xl font-black tracking-tight sm:text-4xl">
          Kamu layak sembuh — dengan cara yang lembut.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Mulai perjalananmu hari ini. Gratis, tanpa kartu kredit.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="/auth"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition hover:brightness-110 sm:text-base"
          >
            Mulai Pemulihan Gratis <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="#demo"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3.5 text-sm font-semibold sm:text-base"
          >
            Coba SOS Breathing dulu
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 font-display font-bold">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Leaf className="h-5 w-5" />
              </span>
              batinpulih.id
            </div>
            <p className="mt-4 max-w-md text-sm text-muted-foreground">
              Pendamping digital untuk perempuan yang sedang menavigasi trauma, cemas, dan luka
              batin.
            </p>
            <div className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary-soft/50 px-4 py-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-primary">Privacy Lock Guarantee</p>
                <p className="text-xs text-muted-foreground">100% Konfidensial & Terenkripsi</p>
              </div>
              <Fingerprint className="ml-2 h-5 w-5 text-primary/70" />
            </div>
          </div>
          <div>
            <p className="text-sm font-bold">Produk</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#fitur" className="hover:text-foreground">
                  Fitur
                </a>
              </li>
              <li>
                <a href="#demo" className="hover:text-foreground">
                  Demo SOS
                </a>
              </li>
              <li>
                <a href="#gratis" className="hover:text-foreground">
                  Akses Gratis
                </a>
              </li>
              <li>
                <a href="#mentoring" className="hover:text-foreground">
                  Mentoring 1-on-1
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-bold">Dukungan</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-foreground">
                  Pusat Bantuan
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Kontak Support
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Kebijakan Privasi
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Syarat & Ketentuan
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} batinpulih.id (Batin Pulih). Dibuat dengan hati untuk
            perempuan Indonesia.
          </p>
          <p className="italic">
            *Aplikasi ini bukan pengganti layanan medis darurat. Jika kamu dalam bahaya, hubungi 119
            ext. 8.
          </p>
        </div>
      </div>
    </footer>
  );
}

function Landing() {
  return (
    <div className="min-h-screen">
      <Nav />
      <main>
        <Hero />
        <ProblemSection />
        <Features />
        <DemoSection />
        <MentoringSection />
        <FreeOfferSection />
        <TestimonialsSection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
