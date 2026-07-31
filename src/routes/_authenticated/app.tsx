import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { LifeBuoy, NotebookPen, TrendingUp, Sparkles, Users, MessageCircleHeart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/app")({
  head: () => ({
    meta: [
      { title: "Beranda Pemulihan — Teman Pulih" },
      { name: "description", content: "Dashboard harian: SOS penenangan, jurnal emosi, dan progres pemulihanmu." },
      { property: "og:title", content: "Beranda Pemulihan — Teman Pulih" },
      { property: "og:description", content: "Dashboard harian pemulihan emosional kamu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { profile, isPremium } = useAuth();

  const { data: entries } = useQuery({
    queryKey: ["mood-entries-recent"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mood_entries")
        .select("id, initial_mood, initial_intensity, post_intensity, created_at")
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data;
    },
  });

  const nama = profile?.full_name || "Teman";

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm text-muted-foreground">Halo, {nama}</p>
        <h1 className="mt-1 font-display text-2xl font-bold">Apa kabar hatimu hari ini?</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tidak ada perasaan yang salah. Mulai dari langkah kecil saja.
        </p>
      </section>

      <Link
        to="/sos"
        className="block animate-sos-pulse rounded-3xl bg-sos p-6 text-sos-foreground shadow-[var(--shadow-soft)] transition hover:brightness-105"
      >
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/20">
            <LifeBuoy className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-90">Darurat 24/7</p>
            <p className="font-display text-xl font-bold">Tombol SOS Penenangan</p>
            <p className="mt-1 text-sm opacity-90">Sedang panik atau sesak? Tekan ini sekarang.</p>
          </div>
        </div>
      </Link>

      <div className="grid grid-cols-2 gap-3">
        <Tile to="/jurnal" icon={NotebookPen} title="Tulis Jurnal" desc="Panduan R.A.S.A" />
        <Tile to="/progres" icon={TrendingUp} title="Progres" desc="Tren mood 30 hari" />
        <Tile to="/healing" icon={Sparkles} title="Healing Path" desc="7 hari pemulihan" />
        <Tile to="/mentoring" icon={MessageCircleHeart} title="Konsultasi 1-on-1" desc="Pendampingan privat" />
        <Tile to="/komunitas" icon={Users} title="Komunitas" desc={isPremium ? "Dinding dukungan" : "Khusus Premium"} />
        <Tile to="/pengaturan" icon={NotebookPen} title="Pengaturan" desc="PIN & akun" />
      </div>

      <section className="rounded-3xl border border-border/70 bg-card p-5">
        <h2 className="font-display text-lg font-bold">Catatan Terakhirmu</h2>
        {!entries?.length ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Belum ada catatan. Tulis satu kalimat saja hari ini — itu sudah cukup.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {entries.map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between rounded-2xl bg-muted/60 px-4 py-3 text-sm"
              >
                <span className="font-medium">{e.initial_mood}</span>
                <span className="text-muted-foreground">
                  {e.initial_intensity}
                  {e.post_intensity != null ? ` → ${e.post_intensity}` : ""} ·{" "}
                  {new Date(e.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Tile({
  to,
  icon: Icon,
  title,
  desc,
}: {
  to: string;
  icon: typeof LifeBuoy;
  title: string;
  desc: string;
}) {
  return (
    <Link
      to={to}
      className="rounded-3xl border border-border/70 bg-card p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5"
    >
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary-soft text-primary">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 font-display text-sm font-bold">{title}</p>
      <p className="text-xs text-muted-foreground">{desc}</p>
    </Link>
  );
}
