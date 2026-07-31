import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Lock, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/healing")({
  head: () => ({
    meta: [
      { title: "7-Day Healing Path — Teman Pulih" },
      { name: "description", content: "Modul pemulihan terstruktur tujuh hari untuk melepaskan luka dan menata diri." },
      { property: "og:title", content: "7-Day Healing Path — Teman Pulih" },
      { property: "og:description", content: "Modul pemulihan terstruktur tujuh hari." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HealingPage,
});

function HealingPage() {
  const { isPremium } = useAuth();

  const { data: modules } = useQuery({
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

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold">7-Day Healing Path</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Satu modul sehari. Pelan-pelan saja — pemulihan bukan perlombaan.
        </p>
      </header>

      <div className="space-y-3">
        {modules?.map((m, i) => {
          const locked = m.is_premium && !isPremium;
          return (
            <article
              key={m.id}
              className={`rounded-3xl border p-4 ${
                locked ? "border-border/60 bg-muted/40" : "border-border/70 bg-card"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary-soft font-display text-sm font-bold text-primary">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold">{m.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{m.description}</p>
                  {locked ? (
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      <Lock className="h-3 w-3" /> Khusus Premium
                    </p>
                  ) : m.media_url ? (
                    <a
                      href={m.media_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary underline underline-offset-4"
                    >
                      <Sparkles className="h-3 w-3" /> Buka modul
                    </a>
                  ) : (
                    <p className="mt-2 text-xs text-muted-foreground">Materi segera hadir.</p>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!isPremium && (
        <div className="rounded-3xl bg-lavender p-5 text-lavender-foreground">
          <p className="font-display text-base font-bold">Buka Seluruh Healing Path</p>
          <p className="mt-1 text-sm">
            Anggota Premium mendapat semua modul, audio penenang, dan akses komunitas.
          </p>
          <Link
            to="/mentoring"
            className="mt-3 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Pelajari Premium
          </Link>
        </div>
      )}
    </div>
  );
}
