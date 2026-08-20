import {
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  HeartPulse,
  NotebookPen,
  Waves,
  Users,
  Lock,
  Zap,
} from "lucide-react";

export function FreeOffer() {
  return (
    <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[2.5rem] border border-primary/20 bg-gradient-to-b from-card via-background to-primary-soft/30 p-6 shadow-[var(--shadow-lav)] sm:p-10 md:p-12">
      {/* Background glow effects */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-sos/10 blur-3xl" />

      {/* Header Banner */}
      <div className="relative text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary sm:text-sm">
          <Sparkles className="h-4 w-4" /> Penawaran Istimewa · Akses Fitur Starter Gratis
        </div>

        <h3 className="mt-5 font-display text-3xl font-black tracking-tight text-foreground sm:text-4xl md:text-5xl">
          Mulai Pemulihan Emosionalmu Hari Ini <br className="hidden sm:inline" />
          <span className="text-gradient-teal">Tanpa Biaya, Tanpa Kartu Kredit</span>
        </h3>

        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
          Kami percaya setiap perempuan berhak mendapatkan ruang aman dan dukungan pertolongan
          emosional kapan pun dibutuhkan. Klaim akun gratis kamu sekarang dan nikmati seluruh
          fasilitas starter:
        </p>
      </div>

      {/* Value Proposition Box / Features Grid */}
      <div className="relative mt-10 rounded-3xl border border-border bg-card/80 p-6 backdrop-blur-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Paket Pemulihan Starter
            </span>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="font-display text-3xl font-black text-primary sm:text-4xl">
                Rp 0
              </span>
              <span className="text-sm font-semibold text-muted-foreground line-through">
                Rp 149.000
              </span>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                100% GRATIS DICOBA
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>Tanpa Komitmen · Registrasi 10 Detik</span>
          </div>
        </div>

        {/* Included items checklist */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            {
              title: "5 Sesi AI Life Coach & Psikolog / 5 Jam",
              desc: "Teman curhat & pendampingan emosi 24/7 yang aman dan solutif.",
              icon: Zap,
              highlight: true,
            },
            {
              title: "Pertolongan Pertama Panic Attack (SOS 24/7)",
              desc: "Breathing 4-7-8 interaktif & audio penenang kecemasan instan.",
              icon: HeartPulse,
            },
            {
              title: "Smart Mood Journal & Metodologi R.A.S.A",
              desc: "Catat emosi harian, lacak grafik mood, dan rilis luka batin.",
              icon: NotebookPen,
            },
            {
              title: "Modul Guided Healing Path 7-Hari",
              desc: "Langkah terstruktur pemulihan trauma & kecemasan bertahap.",
              icon: Sparkles,
            },
            {
              title: "Komunitas Anonim 'Saling Peluk'",
              desc: "Berbagi cerita dan dapatkan dukungan hangat tanpa takut di-judge.",
              icon: Users,
            },
            {
              title: "Grounding Sound Library & Binaural Beats",
              desc: "Suara alam & gelombang relaksasi penenang sistem saraf.",
              icon: Waves,
            },
          ].map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div
                key={idx}
                className={`flex items-start gap-3.5 rounded-2xl p-3.5 transition-all ${
                  item.highlight
                    ? "border border-primary/20 bg-primary-soft/50 dark:bg-primary-soft/20"
                    : "hover:bg-muted/50"
                }`}
              >
                <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                  <IconComponent className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-bold text-foreground">
                    {item.title}
                    {item.highlight && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                        Populer
                      </span>
                    )}
                  </h4>
                  <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Single High-Converting Action Box */}
        <div className="mt-8 flex flex-col items-center justify-center border-t border-border pt-8 text-center">
          <a
            href="/auth"
            className="group relative inline-flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-primary px-8 py-4 text-base font-bold text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:scale-[1.02] hover:brightness-110 sm:w-auto sm:text-lg"
          >
            <span>Klaim Akun Pemulihan Gratis Kamu Sekarang</span>
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </a>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Akses Langsung dalam 10 Detik
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-primary" /> 100% Privat & Terenkripsi
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" /> Tanpa Kartu Kredit
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
