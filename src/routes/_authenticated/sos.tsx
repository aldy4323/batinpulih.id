import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Headphones, HeartPulse, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { BreathingWidget } from "@/components/landing/BreathingWidget";
import { AudioPlayer } from "@/components/common/AudioPlayer";

export const Route = createFileRoute("/_authenticated/sos")({
  head: () => ({
    meta: [
      { title: "SOS Penenangan Panik — batinpulih.id" },
      {
        name: "description",
        content: "Teknik 4-7-8 interaktif & grounding audio saat serangan panik.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "SOS Penenangan Panik — batinpulih.id" },
      {
        property: "og:description",
        content: "Panduan nafas 4-7-8 dan audio penenang kapan pun kamu butuh.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SosPage,
});

const CATEGORIES = ["Semua", "Cemas", "Marah", "Sedih"] as const;

function SosPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");

  const { data: tracks, isLoading } = useQuery({
    queryKey: ["audio-first-aid"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("audio_first_aid")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const filteredTracks =
    tracks?.filter((t) =>
      selectedCategory === "Semua"
        ? true
        : t.category.toLowerCase() === selectedCategory.toLowerCase(),
    ) ?? [];

  return (
    <div className="space-y-6">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sos/15 px-3 py-1 text-xs font-semibold text-sos">
          <HeartPulse className="h-3.5 w-3.5" /> Pertolongan Pertama 24/7
        </span>
        <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
          Tarik nafas. Kamu tidak sendirian.
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Ikuti panduan nafas di bawah ini atau dengarkan audio penenang. Serangan panik akan mereda
          — tubuhmu aman.
        </p>
      </header>

      {/* Interactive 4-7-8 Breathing Guide */}
      <BreathingWidget />

      {/* Grounding Technique Card (5-4-3-2-1) */}
      <section className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary-soft/60 to-lavender/40 p-5 shadow-[var(--shadow-soft)]">
        <div className="flex items-center gap-2 font-display text-sm font-bold text-primary">
          <Sparkles className="h-4 w-4" /> Teknik Penjernih Pikiran (5-4-3-2-1 Grounding)
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Jika pikiranmu terasa berputar, alihkan panca inderamu sejenak:
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-foreground sm:grid-cols-5">
          <div className="rounded-2xl border border-border/60 bg-card p-2.5 text-center">
            <span className="font-bold text-primary">5</span> Benda terlihat
          </div>
          <div className="rounded-2xl border border-border/60 bg-card p-2.5 text-center">
            <span className="font-bold text-primary">4</span> Hal tersentuh
          </div>
          <div className="rounded-2xl border border-border/60 bg-card p-2.5 text-center">
            <span className="font-bold text-primary">3</span> Suara terdengar
          </div>
          <div className="rounded-2xl border border-border/60 bg-card p-2.5 text-center">
            <span className="font-bold text-primary">2</span> Aroma tercium
          </div>
          <div className="col-span-2 rounded-2xl border border-border/60 bg-card p-2.5 text-center sm:col-span-1">
            <span className="font-bold text-primary">1</span> Rasa dirasakan
          </div>
        </div>
      </section>

      {/* Audio Guided Release Section */}
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">Audio Guided Release</h2>
            <p className="text-xs text-muted-foreground">
              Dengarkan instruksi suara lembut yang disesuaikan dengan apa yang kamu rasakan.
            </p>
          </div>
          {/* Emotion Filter Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {isLoading && (
          <div className="rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground">
            Memuat daftar audio penenang…
          </div>
        )}

        {!isLoading && filteredTracks.length === 0 && (
          <div className="rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground">
            Belum ada audio untuk kategori ini.
          </div>
        )}

        <div className="grid gap-3">
          {filteredTracks.map((t) => (
            <article
              key={t.id}
              className="group relative overflow-hidden rounded-3xl border border-border/70 bg-card p-4 transition hover:shadow-[var(--shadow-soft)]"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lavender text-lavender-foreground">
                    <Headphones className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold text-foreground">{t.title}</h3>
                    <p className="text-xs text-muted-foreground">
                      Kategori: <span className="font-semibold text-primary">{t.category}</span> ·{" "}
                      {t.duration_seconds
                        ? `${Math.round(t.duration_seconds / 60)} menit`
                        : "Audio Terbuka"}
                    </p>
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  {t.audio_url ? (
                    <AudioPlayer src={t.audio_url} title={t.title} />
                  ) : (
                    <p className="text-xs text-muted-foreground">Audio sedang disiapkan.</p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
