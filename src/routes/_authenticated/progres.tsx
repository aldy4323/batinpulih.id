import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/progres")({
  head: () => ({
    meta: [
      { title: "Progres Pemulihan — Teman Pulih" },
      { name: "description", content: "Lihat tren intensitas emosimu 30 hari terakhir dan rayakan kemajuan kecil." },
      { property: "og:title", content: "Progres Pemulihan — Teman Pulih" },
      { property: "og:description", content: "Grafik tren emosi 30 hari terakhir." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgresPage,
});

function ProgresPage() {
  const { data } = useQuery({
    queryKey: ["mood-entries-30"],
    queryFn: async () => {
      const since = new Date(Date.now() - 30 * 864e5).toISOString();
      const { data, error } = await supabase
        .from("mood_entries")
        .select("created_at, initial_intensity, post_intensity, initial_mood")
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
  }));

  const total = data?.length ?? 0;
  const avgDrop =
    total > 0
      ? (
          data!.reduce((a, e) => a + (e.initial_intensity - (e.post_intensity ?? e.initial_intensity)), 0) / total
        ).toFixed(1)
      : "0";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold">Progres Pemulihanmu</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Penyembuhan itu tidak lurus. Naik-turun pun tetap kemajuan.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Catatan 30 hari" value={String(total)} />
        <Stat label="Rata-rata penurunan" value={`-${avgDrop} poin`} />
      </div>

      <section className="rounded-3xl border border-border/70 bg-card p-4">
        <h2 className="font-display text-lg font-bold">Tren Intensitas Emosi</h2>
        {chart.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Belum ada data. Tulis jurnal pertamamu untuk mulai melihat pola.
          </p>
        ) : (
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chart}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="tanggal" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 10]} fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="Sebelum" stroke="var(--color-chart-3)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Sesudah" stroke="var(--color-chart-1)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-primary">{value}</p>
    </div>
  );
}
