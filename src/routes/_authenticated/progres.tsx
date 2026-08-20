import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp, Sparkles, Calendar, HeartHandshake } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/progres")({
  head: () => ({
    meta: [
      { title: "Progres Pemulihan — batinpulih.id" },
      { name: "description", content: "Grafik mood 30 hari dan perbandingan skor emosi." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Progres Pemulihan — batinpulih.id" },
      { property: "og:description", content: "Grafik tren emosi 30 hari terakhir." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgresPage,
});

export function ProgresPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["mood-entries-30"],
    queryFn: async () => {
      const since = new Date(Date.now() - 30 * 864e5).toISOString();
      const { data, error } = await supabase
        .from("mood_entries")
        .select("created_at, initial_intensity, post_intensity, initial_mood")
        .neq("initial_mood", "COMMUNITY_COMMENT")
        .gte("created_at", since)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const chart = (data ?? []).map((e) => ({
    tanggal: new Date(e.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
    Sebelum: e.initial_intensity,
    Sesudah: e.post_intensity ?? e.initial_intensity,
    mood: e.initial_mood,
  }));

  const total = data?.length ?? 0;
  const avgDrop =
    total > 0
      ? (
          data!.reduce(
            (a, e) => a + (e.initial_intensity - (e.post_intensity ?? e.initial_intensity)),
            0,
          ) / total
        ).toFixed(1)
      : "0";

  // Calculate emotion distribution breakdown
  const emotionCounts: Record<string, number> = {};
  data?.forEach((e) => {
    let m = e.initial_mood || "Lainnya";
    if (m === "AI_CHAT_SESSION") m = "Konsultasi AI";
    emotionCounts[m] = (emotionCounts[m] || 0) + 1;
  });

  return (
    <div className="space-y-6">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          <TrendingUp className="h-3.5 w-3.5" /> PA-01 · Analitik Pemulihan
        </span>
        <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Progres Pemulihanmu</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Penyembuhan itu tidak selalu lurus. Naik-turunnya grafik adalah bukti nyata keberanianmu
          menghadapi perasaan.
        </p>
      </header>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Total Catatan (30 Hari)" value={String(total)} icon={Calendar} />
        <Stat label="Rata-rata Penurunan" value={`-${avgDrop} poin`} icon={Sparkles} highlight />
        <div className="col-span-2 rounded-3xl border border-border/70 bg-card p-4 sm:col-span-1">
          <p className="text-xs text-muted-foreground">Status Pemulihan</p>
          <p className="mt-1 font-display text-base font-bold text-foreground">
            {total >= 5 ? "Konsisten & Rutin 🌿" : "Memulai Langkah Sederhana 💫"}
          </p>
        </div>
      </div>

      {/* Main Intensity Line Chart */}
      <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">Tren Intensitas Emosi (30 Hari)</h2>
            <p className="text-xs text-muted-foreground">
              Garis <span className="font-semibold text-rose-500">merah/sebelum</span> vs Garis{" "}
              <span className="font-semibold text-teal-600">hijau/sesudah</span> sesi jurnal.
            </p>
          </div>
        </div>

        {isLoading && (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Memuat grafik progres…
          </div>
        )}

        {!isLoading && chart.length === 0 ? (
          <div className="my-8 rounded-2xl bg-muted/40 p-6 text-center text-sm text-muted-foreground">
            Belum ada catatan emosi. Tulis jurnal pertamamu hari ini untuk melihat grafik pola
            pemulihanmu.
          </div>
        ) : (
          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chart}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border, #e2e8f0)"
                  opacity={0.6}
                />
                <XAxis dataKey="tanggal" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 10]} fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-card, #ffffff)",
                    borderRadius: "1rem",
                    border: "1px solid var(--color-border, #cbd5e1)",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="Sebelum"
                  stroke="#e11d48"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  name="Awal (Sebelum)"
                />
                <Line
                  type="monotone"
                  dataKey="Sesudah"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  name="Akhir (Sesudah)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Emotion Distribution Breakdown */}
      {total > 0 && (
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]">
          <h2 className="font-display text-base font-bold text-foreground">
            Distribusi Emosi yang Paling Sering Dirasakan
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Mengenali emosi dominan membantumu memahami pemicu utama.
          </p>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {Object.entries(emotionCounts).map(([mood, count]) => {
              const pct = Math.round((count / total) * 100);
              return (
                <div key={mood} className="rounded-2xl border border-border/60 bg-muted/40 p-3">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-foreground">{mood}</span>
                    <span className="text-primary">
                      {count}x ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Encapsulated Encouragement */}
      <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary-soft/50 to-lavender/30 p-5 text-center">
        <HeartHandshake className="mx-auto h-6 w-6 text-primary" />
        <p className="mt-2 font-display text-sm font-bold text-foreground">
          "Setiap kali kamu bersedia mencatat rasa sakitmu, kamu sedang menyembuhkannya."
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Terus lanjutkan langkah kecilmu setiap hari.
        </p>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
  highlight,
}: {
  label: string;
  value: string;
  icon: typeof Calendar;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-3xl border p-4 shadow-[var(--shadow-soft)] ${
        highlight
          ? "border-primary/30 bg-primary-soft/60 text-primary"
          : "border-border/70 bg-card text-foreground"
      }`}
    >
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5 text-primary" />
        <span>{label}</span>
      </div>
      <p className="mt-2 font-display text-2xl font-black text-primary">{value}</p>
    </div>
  );
}
