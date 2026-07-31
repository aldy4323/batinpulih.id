import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Headphones, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BreathingWidget } from "@/components/landing/BreathingWidget";

export const Route = createFileRoute("/_authenticated/sos")({
  head: () => ({
    meta: [
      { title: "SOS Penenangan Panik — Teman Pulih" },
      { name: "description", content: "Pertolongan pertama panik: panduan nafas 4-7-8 dan audio penenang 24/7." },
      { property: "og:title", content: "SOS Penenangan Panik — Teman Pulih" },
      { property: "og:description", content: "Panduan nafas 4-7-8 dan audio penenang kapan pun kamu butuh." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SosPage,
});

function SosPage() {
  const { isPremium } = useAuth();

  const { data: tracks } = useQuery({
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

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-sos">Pertolongan Pertama</p>
        <h1 className="mt-1 font-display text-2xl font-bold">Tarik nafas. Kamu tidak sendirian.</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ikuti lingkaran nafas di bawah ini. Serangan panik akan mereda — tubuhmu tahu caranya.
        </p>
      </header>

      <BreathingWidget />

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold">Audio Penenang</h2>
        {!tracks?.length && <p className="text-sm text-muted-foreground">Audio sedang disiapkan.</p>}
        {tracks?.map((t) => {
          const locked = t.is_premium && !isPremium;
          return (
            <article key={t.id} className="rounded-3xl border border-border/70 bg-card p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-lavender text-lavender-foreground">
                  {locked ? <Lock className="h-4 w-4" /> : <Headphones className="h-4 w-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold">{t.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.description} · {t.duration_seconds ? Math.round(t.duration_seconds / 60) : "—"} menit
                  </p>
                  {locked ? (
                    <p className="mt-2 text-xs font-semibold text-primary">Tersedia untuk anggota Premium</p>
                  ) : t.audio_url ? (
                    <audio controls preload="none" src={t.audio_url} className="mt-3 w-full" />
                  ) : (
                    <p className="mt-2 text-xs text-muted-foreground">Audio segera hadir.</p>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
