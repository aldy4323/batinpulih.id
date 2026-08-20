import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Lock, Sparkles, CheckCircle2, X, BookOpen, HeartHandshake } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { parseAudioUrl } from "@/lib/audioUtils";

export const Route = createFileRoute("/_authenticated/healing")({
  head: () => ({
    meta: [
      { title: "7-Day Healing Path — batinpulih.id" },
      { name: "description", content: "Program 7 hari pemulihan luka batin & regulasi emosi." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "7-Day Healing Path — batinpulih.id" },
      { property: "og:description", content: "Modul pemulihan terstruktur tujuh hari." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HealingPage,
});

// Detailed content for each day's module
const MODULE_CONTENTS: Record<number, { lesson: string; exercise: string }> = {
  1: {
    lesson:
      "Semua emosi yang hadir dalam dirimu—baik itu sedih, marah, takut, atau cemas—adalah respons tubuh yang alami. Kamu tidak 'lemah' karena merasa hancur; kamu sedang merespons pengalaman yang menyakitkan. Langkah awal penyembuhan adalah berhenti menolak perasaan tersebut.",
    exercise:
      "Tutup matamu sejenak, letakkan tangan di dada, dan katakan pada dirimu: 'Aku mengizinkan diriku merasakan ini. Aku aman bersama perasaanku sendiri.'",
  },
  2: {
    lesson:
      "Pemicu (trigger) adalah sinyal dari luka masa lalu yang belum sepenuhnya terproses. Saat pemicu hadir, otak emosional merespons seolah bahaya tersebut sedang terjadi hari ini.",
    exercise:
      "Catat 1 hal sederhana yang paling cepat membuatmu cemas minggu ini. Bedakan antara fakta hari ini dengan kenangan masa lalu.",
  },
  3: {
    lesson:
      "Rasa bersalah sering kali menjadi beban berlebih yang kita pikul atas keputusan atau perilaku orang lain. Memaafkan diri bukan berarti membenarkan apa yang terjadi, melainkan memilih untuk berhenti menghukum diri sendiri.",
    exercise:
      "Tuliskan 1 kalimat penyesalan yang sering membayangimu, lalu tambahkan di bawahnya: 'Aku sudah melakukan yang terbaik dengan pemahaman yang kumiliki saat itu.'",
  },
  4: {
    lesson:
      "Batasan (boundaries) bukanlah tembok untuk memisahkanmu dari orang lain, melainkan gerbang untuk melindungi kedamaian mentalmu. Berkata 'tidak' pada hal yang menguras energi adalah bentuk berkata 'ya' pada pemulihanmu.",
    exercise:
      "Identifikasi 1 situasi minggu ini di mana kamu perlu menegaskan batasan diri dengan sopan namun tegas.",
  },
  5: {
    lesson:
      "Menulis surat pelepasan yang tidak dikirimkan adalah metode katarsis yang ampuh. Di sini kamu bebas mengekspresikan segala kekecewaan tanpa perlu khawatir memicu konflik baru.",
    exercise:
      "Gunakan fitur Jurnal R.A.S.A untuk menuliskan seluruh rasa sakit yang belum sempat kamu sampaikan kepada orang yang melukaimu.",
  },
  6: {
    lesson:
      "Trauma dan kecemasan tersimpan di sistem saraf dan otot tubuh. Tidur yang cukup serta aktivitas gerak lembut (seperti stretching atau berjalan santai) membantu menurunkan kadar kortisol.",
    exercise:
      "Lakukan sesi SOS Breathing 4-7-8 selama 3 siklus sebelum tidur malam ini dan matikan layar ponsel 30 menit sebelum tidur.",
  },
  7: {
    lesson:
      "Pemulihan bukanlah garis finish, melainkan arah perjalanan. Hari ini, kamu merayakan keberanianmu melangkah selama 7 hari berturut-turut untuk mencintai dirimu secara utuh.",
    exercise:
      "Tuliskan 3 komitmen kecil yang akan kamu teruskan untuk merawat kesehatan emosionalmu ke depan.",
  },
};

function HealingPage() {
  const { isPremium } = useAuth();
  const [activeModule, setActiveModule] = useState<{
    id: string;
    order_index: number;
    title: string;
    description: string;
    media_url?: string | null;
  } | null>(null);

  const [completedModules, setCompletedModules] = useState<number[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("tp_completed_modules") || "[]");
    } catch {
      return [];
    }
  });

  const { data: modules, isLoading } = useQuery({
    queryKey: ["healing-modules"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("healing_modules")
        .select("*")
        .order("order_index", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const toggleComplete = (day: number) => {
    const updated = completedModules.includes(day)
      ? completedModules.filter((d) => d !== day)
      : [...completedModules, day];
    setCompletedModules(updated);
    localStorage.setItem("tp_completed_modules", JSON.stringify(updated));
  };

  return (
    <div className="space-y-6">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          <BookOpen className="h-3.5 w-3.5" /> Modul Pemulihan Bertahap
        </span>
        <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">7-Day Healing Path</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Satu modul sehari. Pelan-pelan saja — pemulihan bukan perlombaan, melainkan perjalanan
          kembali menyayangi diri.
        </p>
      </header>

      {/* Progress Summary Card */}
      <div className="flex items-center justify-between rounded-3xl border border-primary/20 bg-gradient-to-r from-primary-soft/50 to-lavender/30 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Progres Kamu
          </p>
          <p className="font-display text-lg font-bold text-foreground">
            {completedModules.length} dari 7 Hari Selesai
          </p>
        </div>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5, 6, 7].map((d) => (
            <span
              key={d}
              className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
                completedModules.includes(d)
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {d}
            </span>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground">
          Memuat modul pemulihan…
        </div>
      )}

      {/* Modules List */}
      <div className="space-y-3">
        {modules?.map((m) => {
          const day = m.order_index;
          const locked = m.is_premium && !isPremium;
          const isDone = completedModules.includes(day);

          return (
            <article
              key={m.id}
              className={`group relative overflow-hidden rounded-3xl border p-5 transition-all ${
                locked
                  ? "border-border/60 bg-muted/40 opacity-80"
                  : isDone
                    ? "border-emerald-300/80 bg-emerald-50/40 dark:bg-emerald-950/20"
                    : "border-border/70 bg-card hover:shadow-[var(--shadow-soft)]"
              }`}
            >
              <div className="flex items-start gap-4">
                <button
                  onClick={() => !locked && toggleComplete(day)}
                  disabled={locked}
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl font-display text-sm font-bold transition ${
                    isDone
                      ? "bg-emerald-600 text-white"
                      : locked
                        ? "bg-muted text-muted-foreground"
                        : "bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground"
                  }`}
                >
                  {isDone ? <CheckCircle2 className="h-5 w-5" /> : `Hari ${day}`}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-foreground">{m.title}</h2>
                    {isDone && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">
                        Selesai
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {m.description}
                  </p>

                  <div className="mt-3 flex items-center gap-3">
                    {locked ? (
                      <Link
                        to="/upgrade"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition hover:underline"
                      >
                        <Lock className="h-3.5 w-3.5" /> Khusus Anggota Premium
                      </Link>
                    ) : (
                      <Button
                        size="sm"
                        variant={isDone ? "outline" : "default"}
                        onClick={() =>
                          setActiveModule({
                            id: m.id,
                            order_index: day,
                            title: m.title,
                            description: m.description || "",
                            media_url: m.media_url,
                          })
                        }
                        className="rounded-full text-xs font-semibold"
                      >
                        <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Baca & Praktikkan
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!isPremium && (
        <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-lavender to-primary-soft p-6 text-foreground shadow-sm">
          <div className="flex items-center gap-2 font-display text-base font-bold text-primary">
            <HeartHandshake className="h-5 w-5" /> Buka Seluruh 7-Day Healing Path
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Dapatkan akses penuh ke seluruh modul, audio penenang terpandu, dan dinding komunitas
            anonim.
          </p>
          <Link
            to="/upgrade"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-110"
          >
            Upgrade Keanggotaan Membership
          </Link>
        </div>
      )}

      {/* Interactive Module Reader Modal */}
      {activeModule && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-[fade-in_0.2s_ease-out]">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border/80 bg-card p-6 shadow-2xl">
            <button
              onClick={() => setActiveModule(null)}
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground transition hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              Modul Hari {activeModule.order_index}
            </span>
            <h2 className="mt-3 font-display text-xl font-bold sm:text-2xl">
              {activeModule.title}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">{activeModule.description}</p>

            {activeModule.media_url &&
              (() => {
                const mediaInfo = parseAudioUrl(activeModule.media_url);
                const isVideo = mediaInfo.type === "youtube";

                return (
                  <div className="mt-4 rounded-2xl border border-border/80 bg-muted/40 p-3">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                      {isVideo ? "📹 Video Pembelajaran LMS:" : "🎧 Audio / Panduan Suara:"}
                    </span>
                    <AudioPlayer src={activeModule.media_url} title={activeModule.title} />
                  </div>
                );
              })()}

            <hr className="my-4 border-border/60" />

            <div className="space-y-4 text-sm leading-relaxed">
              <div>
                <h3 className="font-display font-bold text-primary">📖 Materi Pembelajaran</h3>
                <p className="mt-1 text-muted-foreground whitespace-pre-wrap">
                  {activeModule.description ||
                    MODULE_CONTENTS[activeModule.order_index]?.lesson ||
                    "Materi pemulihan emosional untuk hari ini."}
                </p>
              </div>

              {MODULE_CONTENTS[activeModule.order_index]?.exercise && (
                <div className="rounded-2xl bg-lavender/60 p-4 dark:bg-lavender/20">
                  <h3 className="font-display font-bold text-foreground">
                    💡 Latihan Refleksi Hari Ini
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {MODULE_CONTENTS[activeModule.order_index]?.exercise}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex gap-2">
              <Button
                onClick={() => {
                  toggleComplete(activeModule.order_index);
                  setActiveModule(null);
                }}
                className="w-full rounded-full py-6 font-semibold"
              >
                <CheckCircle2 className="mr-2 h-5 w-5" />
                {completedModules.includes(activeModule.order_index)
                  ? "Tandai Belum Selesai"
                  : "Tandai Hari Ini Selesai"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
