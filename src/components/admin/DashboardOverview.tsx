import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Sparkles,
  TrendingDown,
  BookOpen,
  MessageCircleHeart,
  ArrowUpRight,
  HeartHandshake,
  MessageSquare,
  Crown,
  LifeBuoy,
  Activity,
  RefreshCw,
  Clock,
  ChevronRight,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllAISessions } from "@/lib/ai-session-store";
import { getEffectiveTier } from "@/hooks/useAuth";

export function DashboardOverview() {
  const [filterDays, setFilterDays] = useState<number>(30);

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

  // Fetch community posts summary
  const communityPostsQuery = useQuery({
    queryKey: ["admin-overview-community-posts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("community_posts").select("id, created_at");
      if (error) throw error;
      return data;
    },
  });

  // Fetch community comments summary
  const communityCommentsQuery = useQuery({
    queryKey: ["admin-overview-community-comments"],
    queryFn: async () => {
      const { data, error } = await supabase.from("community_comments").select("id, created_at");
      if (error) throw error;
      return data;
    },
  });

  // Fetch AI consultation sessions
  const aiSessionsQuery = useQuery({
    queryKey: ["admin-overview-ai-sessions"],
    queryFn: async () => {
      const sessions = await fetchAllAISessions();
      return sessions;
    },
  });

  const isLoading =
    usersQuery.isLoading ||
    moodQuery.isLoading ||
    leadsQuery.isLoading ||
    communityPostsQuery.isLoading;

  const totalUsers = usersQuery.data?.length ?? 0;
  const premiumUsers = usersQuery.data?.filter((u) => getEffectiveTier(u) !== "free").length ?? 0;
  const conversionRate = totalUsers > 0 ? ((premiumUsers / totalUsers) * 100).toFixed(1) : "0";

  const allMoodEntries = moodQuery.data ?? [];
  const journalEntries = allMoodEntries.filter((e) => e.initial_mood !== "AI_CHAT_SESSION");
  const aiMoodSessions = allMoodEntries.filter((e) => e.initial_mood === "AI_CHAT_SESSION");

  // AI Sessions total: combine DB sessions and mood entries AI logs
  const totalAiSessionsCount = Math.max(aiSessionsQuery.data?.length ?? 0, aiMoodSessions.length);

  const totalJournalCount = journalEntries.length;

  // Average mood intensity reduction
  const entriesWithPost = allMoodEntries.filter((e) => e.post_intensity != null);
  const avgDrop =
    entriesWithPost.length > 0
      ? (
          entriesWithPost.reduce(
            (acc, e) => acc + (e.initial_intensity - (e.post_intensity ?? e.initial_intensity)),
            0,
          ) / entriesWithPost.length
        ).toFixed(1)
      : "0";

  const totalLeads = leadsQuery.data?.length ?? 0;
  const totalPosts = communityPostsQuery.data?.length ?? 0;
  const totalComments = communityCommentsQuery.data?.length ?? 0;

  // Aggregate daily chart data (Jurnal vs Konsultasi AI & Trend Intensitas Emosi)
  const chartDataMap: Record<
    string,
    {
      tanggal: string;
      jurnalCount: number;
      aiCount: number;
      rataAwal: number;
      rataAkhir: number;
      countIntensity: number;
      timestamp: number;
    }
  > = {};

  allMoodEntries.forEach((entry) => {
    const entryDate = new Date(entry.created_at);
    const dateStr = entryDate.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
    });

    if (!chartDataMap[dateStr]) {
      chartDataMap[dateStr] = {
        tanggal: dateStr,
        jurnalCount: 0,
        aiCount: 0,
        rataAwal: 0,
        rataAkhir: 0,
        countIntensity: 0,
        timestamp: entryDate.getTime(),
      };
    }

    if (entry.initial_mood === "AI_CHAT_SESSION") {
      chartDataMap[dateStr].aiCount += 1;
    } else {
      chartDataMap[dateStr].jurnalCount += 1;
    }

    if (entry.initial_intensity != null) {
      chartDataMap[dateStr].rataAwal += entry.initial_intensity;
      chartDataMap[dateStr].rataAkhir += entry.post_intensity ?? entry.initial_intensity;
      chartDataMap[dateStr].countIntensity += 1;
    }
  });

  // Limit chart data based on filterDays
  const formattedChart = Object.values(chartDataMap)
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-filterDays)
    .map((item) => ({
      tanggal: item.tanggal,
      "Jurnal Emosi": item.jurnalCount,
      "Konsultasi AI": item.aiCount,
      Awal: item.countIntensity > 0 ? Number((item.rataAwal / item.countIntensity).toFixed(1)) : 0,
      Akhir:
        item.countIntensity > 0 ? Number((item.rataAkhir / item.countIntensity).toFixed(1)) : 0,
    }));

  // Calculate emotion distribution breakdown (aligned with User Dashboard /progres)
  const emotionCounts: Record<string, number> = {};
  allMoodEntries.forEach((e) => {
    let m = e.initial_mood || "Lainnya";
    if (m === "AI_CHAT_SESSION") m = "Konsultasi AI";
    emotionCounts[m] = (emotionCounts[m] || 0) + 1;
  });

  const totalEntriesForBreakdown = allMoodEntries.length || 1;

  // Recent User Activities Stream (aligned with user dashboard activity stream)
  const recentActivities = [...allMoodEntries]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Filter & Refresh Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
              <Activity className="h-4 w-4" />
            </span>
            <h1 className="font-display text-lg font-bold text-foreground">
              Overview Analitik & Aktivitas Pengguna
            </h1>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Sinkronisasi statistik real-time sesuai modul Dashboard Pengguna (Jurnal R.A.S.A, AI
            Coach, Komunitas, Mentoring & VIP).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-2xl border border-border bg-card p-1 text-xs shadow-sm">
            <button
              onClick={() => setFilterDays(7)}
              className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
                filterDays === 7
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              7 Hari
            </button>
            <button
              onClick={() => setFilterDays(14)}
              className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
                filterDays === 14
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              14 Hari
            </button>
            <button
              onClick={() => setFilterDays(30)}
              className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
                filterDays === 30
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              30 Hari
            </button>
          </div>

          <button
            onClick={() => {
              void usersQuery.refetch();
              void moodQuery.refetch();
              void leadsQuery.refetch();
              void communityPostsQuery.refetch();
              void aiSessionsQuery.refetch();
            }}
            className="grid h-8 w-8 place-items-center rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground transition cursor-pointer shadow-sm"
            title="Refresh Data"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-primary" : ""}`} />
          </button>
        </div>
      </div>

      {/* Primary Overview Cards Grid (Synced with User App Features) */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        <KpiCard
          title="Total Pengguna"
          value={String(totalUsers)}
          sub={`${premiumUsers} Member Premium`}
          icon={Users}
          badge={`${conversionRate}% Konversi VIP`}
        />
        <KpiCard
          title="Konsultasi AI 24/7"
          value={String(totalAiSessionsCount)}
          sub="Sesi Life Coach & Psikolog"
          icon={HeartHandshake}
          badge="Live R.A.S.A"
        />
        <KpiCard
          title="Sesi Jurnal R.A.S.A"
          value={String(totalJournalCount)}
          sub="Refleksi Emosi Mandiri"
          icon={BookOpen}
          badge="Jurnal Harian"
        />
        <KpiCard
          title="Rata-rata Penurunan Cemas"
          value={`-${avgDrop} Poin`}
          sub="Post-Session Mood Score"
          icon={TrendingDown}
          highlight
        />
      </div>

      {/* Secondary Core Modules Quick Stats Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MiniStat
          title="Komunitas Anonim"
          value={`${totalPosts} Post`}
          sub={`${totalComments} Interaksi Komentar`}
          icon={MessageSquare}
        />
        <MiniStat
          title="Leads Mentoring 1-on-1"
          value={`${totalLeads} Lead`}
          sub="Pengajuan Konseling Privat"
          icon={MessageCircleHeart}
        />
        <MiniStat
          title="Member VIP Active"
          value={`${premiumUsers} VIP`}
          sub="Langganan Pemulihan VIP"
          icon={Crown}
        />
        <MiniStat
          title="Fitur Penenangan SOS"
          value="24/7 Aktif"
          sub="Modul First Aid & Audio"
          icon={LifeBuoy}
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
              <p className="text-xs text-muted-foreground">
                Perbandingan skor intensitas emosi pengguna saat awal & akhir sesi ({filterDays}{" "}
                Hari)
              </p>
            </div>
            <Sparkles className="h-4 w-4 text-primary" />
          </div>

          {formattedChart.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              Belum ada data jurnal.
            </div>
          ) : (
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedChart}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--color-border, #e2e8f0)"
                    opacity={0.5}
                  />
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
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                  <Line
                    type="monotone"
                    dataKey="Awal"
                    stroke="#e11d48"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    name="Skala Awal (Sebelum)"
                  />
                  <Line
                    type="monotone"
                    dataKey="Akhir"
                    stroke="#0d9488"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    name="Skala Akhir (Sesudah)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Bar Chart: User Activity Mix (Jurnal Emosi vs Konsultasi AI) */}
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-foreground">
                Volume Aktivitas Pengguna (Jurnal vs AI)
              </h2>
              <p className="text-xs text-muted-foreground">
                Perbandingan penggunaan Jurnal R.A.S.A & Konsultasi AI
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 text-primary" />
          </div>

          {formattedChart.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              Belum ada data jurnal.
            </div>
          ) : (
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formattedChart}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--color-border, #e2e8f0)"
                    opacity={0.5}
                  />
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
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                  <Bar
                    dataKey="Jurnal Emosi"
                    fill="#0d9488"
                    radius={[4, 4, 0, 0]}
                    name="Jurnal Emosi R.A.S.A"
                  />
                  <Bar
                    dataKey="Konsultasi AI"
                    fill="#8b5cf6"
                    radius={[4, 4, 0, 0]}
                    name="Konsultasi AI 24/7"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Emotion Distribution Breakdown (Aligned with User Progres Page) */}
      <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-foreground">
              Distribusi Emosi Pengguna Dashboard
            </h2>
            <p className="text-xs text-muted-foreground">
              Rincian kategori emosi yang dialami pengguna Batin Pulih
            </p>
          </div>
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
            {allMoodEntries.length} Total Entri
          </span>
        </div>

        {Object.keys(emotionCounts).length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Belum ada data emosi terdaftar.
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {Object.entries(emotionCounts).map(([mood, count]) => {
              const pct = Math.round((count / totalEntriesForBreakdown) * 100);
              const isAi = mood === "Konsultasi AI";
              return (
                <div
                  key={mood}
                  className={`rounded-2xl border p-3 transition ${
                    isAi
                      ? "border-purple-500/30 bg-purple-500/5 text-purple-950 dark:text-purple-100"
                      : "border-border/60 bg-muted/40 text-foreground"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1.5 truncate">
                      {isAi ? (
                        <HeartHandshake className="h-3.5 w-3.5 text-purple-500 shrink-0" />
                      ) : (
                        <BookOpen className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                      )}
                      <span className="truncate">{mood}</span>
                    </span>
                    <span className="text-primary font-bold shrink-0">
                      {count}x ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
                    <div
                      className={`h-full transition-all ${isAi ? "bg-purple-500" : "bg-primary"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Live Recent User Activities Log */}
      <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-foreground">
              Aktivitas Terkini Pengguna Dashboard
            </h2>
            <p className="text-xs text-muted-foreground">Entri jurnal dan konsultasi AI terbaru</p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            <Clock className="h-3.5 w-3.5" />
            <span>Realtime Activity Log</span>
          </span>
        </div>

        {recentActivities.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Belum ada aktivitas terkini.
          </div>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {recentActivities.map((entry) => {
              const isAiSession = entry.initial_mood === "AI_CHAT_SESSION";
              let title = entry.initial_mood || "Refleksi Emosi";
              if (isAiSession) {
                title = "Konsultasi AI";
                if (entry.journal_response) {
                  try {
                    const parsed = JSON.parse(entry.journal_response);
                    if (parsed.userMessage) {
                      const snippet =
                        parsed.userMessage.length > 40
                          ? parsed.userMessage.slice(0, 40) + "..."
                          : parsed.userMessage;
                      title = `Konsultasi AI — "${snippet}"`;
                    }
                  } catch {
                    // ignore
                  }
                }
              }

              const timeStr = new Date(entry.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <li
                  key={entry.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between rounded-2xl bg-muted/40 p-3.5 text-xs transition hover:bg-muted/70 gap-2 border border-border/40"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
                        isAiSession
                          ? "bg-purple-500/10 text-purple-600"
                          : "bg-teal-500/10 text-teal-600"
                      }`}
                    >
                      {isAiSession ? (
                        <HeartHandshake className="h-4 w-4" />
                      ) : (
                        <BookOpen className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">{title}</p>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <span>{isAiSession ? "Sesi AI Coach 24/7" : "Jurnal R.A.S.A"}</span>
                        <span>·</span>
                        <span>{timeStr}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    {!isAiSession && (
                      <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                        Skala: {entry.initial_intensity}
                        {entry.post_intensity != null ? ` → ${entry.post_intensity}` : ""}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-0.5 text-[11px] text-primary font-semibold">
                      <span>Detail</span>
                      <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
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

function MiniStat({
  title,
  value,
  sub,
  icon: Icon,
}: {
  title: string;
  value: string;
  sub: string;
  icon: typeof Users;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-xl bg-muted text-muted-foreground">
          <Icon className="h-3.5 w-3.5" />
        </span>
        <span className="text-xs font-semibold text-muted-foreground truncate">{title}</span>
      </div>
      <p className="mt-2 font-display text-lg font-bold text-foreground tabular-nums">{value}</p>
      <p className="text-[11px] text-muted-foreground truncate">{sub}</p>
    </div>
  );
}
