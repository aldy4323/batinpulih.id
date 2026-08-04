import { useQuery } from "@tanstack/react-query";
import { Users, Sparkles, TrendingDown, BookOpen, MessageCircleHeart, ArrowUpRight } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar } from "recharts";
import { supabase } from "@/integrations/supabase/client";

export function DashboardOverview() {
  // Fetch profiles summary
  const usersQuery = useQuery({
    queryKey: ["admin-overview-users"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*");
      if (error) throw error;
      return data;
    },
  });

  // Fetch mood entries summary
  const moodQuery = useQuery({
    queryKey: ["admin-overview-moods"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mood_entries")
        .select("*")
        .neq("initial_mood", "COMMUNITY_COMMENT")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // Fetch mentoring leads summary
  const leadsQuery = useQuery({
    queryKey: ["admin-overview-leads"],
    queryFn: async () => {
      const { data, error } = await supabase.from("mentoring_leads").select("*");
      if (error) throw error;
      return data;
    },
  });

  const totalUsers = usersQuery.data?.length ?? 0;
  const premiumUsers = usersQuery.data?.filter((u) => u.membership_status === "premium").length ?? 0;
  const conversionRate = totalUsers > 0 ? ((premiumUsers / totalUsers) * 100).toFixed(1) : "0";

  const totalEntries = moodQuery.data?.length ?? 0;
  const avgDrop =
    totalEntries > 0
      ? (
          moodQuery.data!.reduce(
            (acc, e) => acc + (e.initial_intensity - (e.post_intensity ?? e.initial_intensity)),
            0,
          ) / totalEntries
        ).toFixed(1)
      : "0";

  const totalLeads = leadsQuery.data?.length ?? 0;

  // Aggregate weekly chart data
  const chartData = (moodQuery.data ?? []).reduce<
    Record<string, { tanggal: string; totalJurnal: number; rataAwal: number; rataAkhir: number; count: number }>
  >((acc, entry) => {
    const dateStr = new Date(entry.created_at).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
    });
    if (!acc[dateStr]) {
      acc[dateStr] = { tanggal: dateStr, totalJurnal: 0, rataAwal: 0, rataAkhir: 0, count: 0 };
    }
    acc[dateStr].totalJurnal += 1;
    acc[dateStr].rataAwal += entry.initial_intensity;
    acc[dateStr].rataAkhir += entry.post_intensity ?? entry.initial_intensity;
    acc[dateStr].count += 1;
    return acc;
  }, {});

  const formattedChart = Object.values(chartData)
    .slice(-14)
    .map((item) => ({
      tanggal: item.tanggal,
      JumlahJurnal: item.totalJurnal,
      Awal: Number((item.rataAwal / item.count).toFixed(1)),
      Akhir: Number((item.rataAkhir / item.count).toFixed(1)),
    }));

  return (
    <div className="space-y-6">
      {/* Overview Cards Grid */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        <KpiCard
          title="Total Pengguna"
          value={String(totalUsers)}
          sub={`${premiumUsers} Anggota Premium`}
          icon={Users}
          badge={`${conversionRate}% Konversi`}
        />
        <KpiCard
          title="Rata-rata Penurunan Cemas"
          value={`-${avgDrop} Poin`}
          sub="Post-Session Mood Score"
          icon={TrendingDown}
          highlight
        />
        <KpiCard
          title="Sesi Jurnal R.A.S.A"
          value={String(totalEntries)}
          sub="Total Catatan Emosi"
          icon={BookOpen}
        />
        <KpiCard
          title="Leads Mentoring"
          value={String(totalLeads)}
          sub="Pengajuan Konseling Privat"
          icon={MessageCircleHeart}
        />
      </div>

      {/* Analytics Visualization Section */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Line Chart: Mood Intensity Reduction Trend */}
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-foreground">
                Tren Rata-rata Skala Emosi (Sebelum vs Sesudah)
              </h2>
              <p className="text-xs text-muted-foreground">Perbandingan skor intensitas emosi pengguna</p>
            </div>
            <Sparkles className="h-4 w-4 text-primary" />
          </div>

          {formattedChart.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">Belum ada data jurnal.</div>
          ) : (
            <div className="mt-5 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border, #e2e8f0)" opacity={0.5} />
                  <XAxis dataKey="tanggal" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 10]} fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-card, #ffffff)",
                      borderRadius: "0.75rem",
                      border: "1px solid var(--color-border, #cbd5e1)",
                      fontSize: "12px",
                    }}
                  />
                  <Line type="monotone" dataKey="Awal" stroke="#e11d48" strokeWidth={2.5} name="Skala Awal" />
                  <Line type="monotone" dataKey="Akhir" stroke="#0d9488" strokeWidth={2.5} name="Skala Akhir" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Bar Chart: Daily/Weekly Journal Log Activity */}
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-foreground">
                Volume Aktivitas Jurnal Harian
              </h2>
              <p className="text-xs text-muted-foreground">Jumlah entri jurnal per hari</p>
            </div>
            <ArrowUpRight className="h-4 w-4 text-primary" />
          </div>

          {formattedChart.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">Belum ada data jurnal.</div>
          ) : (
            <div className="mt-5 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formattedChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border, #e2e8f0)" opacity={0.5} />
                  <XAxis dataKey="tanggal" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-card, #ffffff)",
                      borderRadius: "0.75rem",
                      border: "1px solid var(--color-border, #cbd5e1)",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="JumlahJurnal" fill="#0d9488" radius={[6, 6, 0, 0]} name="Total Entri" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function KpiCard({
  title,
  value,
  sub,
  icon: Icon,
  badge,
  highlight,
}: {
  title: string;
  value: string;
  sub: string;
  icon: typeof Users;
  badge?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl border p-5 shadow-[var(--shadow-soft)] ${
        highlight
          ? "border-primary/30 bg-primary-soft/60 text-primary"
          : "border-border/70 bg-card text-foreground"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="grid h-9 w-9 place-items-center rounded-2xl bg-primary-soft text-primary">
          <Icon className="h-4 w-4" />
        </span>
        {badge && (
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
            {badge}
          </span>
        )}
      </div>

      <div className="mt-3">
        <p className="text-xs font-semibold text-muted-foreground">{title}</p>
        <p className="mt-1 font-display text-2xl font-black text-primary tabular-nums">{value}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{sub}</p>
      </div>
    </div>
  );
}
