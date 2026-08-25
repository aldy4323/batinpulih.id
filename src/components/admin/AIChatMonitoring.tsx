import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bot,
  MessageSquare,
  Sparkles,
  HeartHandshake,
  RefreshCw,
  Radio,
  Users,
  Clock,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  fetchAllAISessions,
  fetchAIMessagesForSession,
  subscribeToRealtimeAIChats,
  subscribeToConsultationPresence,
  getActivePresences,
  fetchLivePresencesFromDB,
  type SessionWithProfile,
  type ChatMessageRow,
  type UserPresence,
} from "@/lib/ai-session-store";

function timeSince(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const sec = Math.floor(diffMs / 1000);
  if (sec < 60) return `${sec} detik lalu`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} menit lalu`;
  return `${Math.floor(min / 60)} jam lalu`;
}

export function AIChatMonitoring() {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [presences, setPresences] = useState<UserPresence[]>([]);

  // ── Presence detection: Supabase Realtime + LocalStorage + DB Activity Fallback ──
  useEffect(() => {
    let isMounted = true;
    const syncPresences = async (realtimePresences?: UserPresence[]) => {
      const mergedMap = new Map<string, UserPresence>();

      // 1. Local storage (instant same-browser fast path)
      const local = getActivePresences();
      for (const p of local) {
        if (p.userId) mergedMap.set(p.userId, p);
      }

      // 2. Supabase Realtime Presence Channels (in-memory, WebSocket push)
      if (realtimePresences && realtimePresences.length > 0) {
        for (const p of realtimePresences) {
          if (p.userId) mergedMap.set(p.userId, p);
        }
      }

      // 3. Fail-safe DB activity fallback (detect users active in last 10 mins)
      try {
        const dbPresences = await fetchLivePresencesFromDB();
        for (const p of dbPresences) {
          if (p.userId && !mergedMap.has(p.userId)) {
            mergedMap.set(p.userId, p);
          }
        }
      } catch { /* ignore fallback errors */ }

      if (isMounted) {
        setPresences(Array.from(mergedMap.values()));
      }
    };

    // Subscribe to Supabase Realtime Presence updates
    const unsubscribeRealtime = subscribeToConsultationPresence((rtPresences) => {
      void syncPresences(rtPresences);
    });

    // Initial load
    void syncPresences();

    // Heartbeat sync every 5s to keep presence states fresh & sync DB fallback
    const intervalId = setInterval(() => void syncPresences(), 5000);

    // Event-driven sync for local, cross-tab, and chat updates
    const handleUpdate = () => void syncPresences();
    window.addEventListener("batin_pulih_presence_updated", handleUpdate);
    window.addEventListener("teman_pulih_presence_updated", handleUpdate);
    window.addEventListener("batin_pulih_ai_chat_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      unsubscribeRealtime();
      window.removeEventListener("batin_pulih_presence_updated", handleUpdate);
      window.removeEventListener("teman_pulih_presence_updated", handleUpdate);
      window.removeEventListener("batin_pulih_ai_chat_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);


  // ── Session list ─────────────────────────────────────────────────────────
  const {
    data: sessions,
    isLoading: loadingSessions,
    refetch: refetchSessions,
    isFetching,
  } = useQuery({
    queryKey: ["admin-ai-sessions"],
    refetchInterval: 15000, // Background fallback; Realtime pushes active changes
    queryFn: async () => (await fetchAllAISessions()) as SessionWithProfile[],
  });

  useEffect(() => {
    const unsubscribe = subscribeToRealtimeAIChats(() => void refetchSessions());
    return () => unsubscribe();
  }, [refetchSessions]);

  // Map of sessionId, userId, email → presence for quick lookup
  const presenceMap = new Map<string, UserPresence>();
  for (const p of presences) {
    if (p.sessionId) presenceMap.set(p.sessionId, p);
    if (p.userId) presenceMap.set(p.userId, p);
    if (p.userEmail) presenceMap.set(p.userEmail, p);
  }
  const liveCount = presences.length;

  // Active live presence matching selectedSessionId if clicked from Live top panel
  const activePresence = presences.find(
    (p) =>
      p.sessionId === selectedSessionId ||
      p.userId === selectedSessionId ||
      p.userEmail === selectedSessionId
  );

  // Resolve selected session from list OR build synthetic session from live presence if user is currently online
  const selectedSession =
    sessions?.find(
      (s) =>
        s.id === selectedSessionId ||
        (selectedSessionId && s.user_id === selectedSessionId) ||
        (activePresence &&
          (s.user_id === activePresence.userId ||
            (s.profiles?.email && activePresence.userEmail && s.profiles.email.toLowerCase() === activePresence.userEmail.toLowerCase())))
    ) ||
    (activePresence
      ? {
          id: activePresence.sessionId,
          user_id: activePresence.userId,
          title: "Sesi Live Konsultasi AI",
          created_at: activePresence.lastActiveAt || new Date().toISOString(),
          profiles: {
            full_name: activePresence.userName,
            email: activePresence.userEmail,
            user_profile_summary: "Client sedang aktif berkonsultasi secara live saat ini.",
          },
        }
      : sessions?.[0]);

  // ── Messages for selected session (1s polling + realtime broadcast listener) ──
  const { data: messages, isLoading: loadingMessages, refetch: refetchMessages } = useQuery({
    queryKey: ["admin-ai-messages", selectedSession?.id, selectedSession?.user_id, selectedSession?.profiles?.email],
    enabled: Boolean(selectedSession?.id || selectedSession?.user_id || selectedSession?.profiles?.email),
    refetchInterval: 1000,
    queryFn: async () => {
      if (!selectedSession) return [];
      const extraKeys = [
        selectedSession.user_id || "",
        selectedSession.profiles?.email || "",
      ].filter(Boolean);

      const msgs = await fetchAIMessagesForSession(selectedSession.id || selectedSession.user_id || "", extraKeys);
      return msgs as ChatMessageRow[];
    },
  });

  // Re-fetch messages immediately on realtime update event
  useEffect(() => {
    const handleUpdate = () => void refetchMessages();
    window.addEventListener("batin_pulih_ai_chat_updated", handleUpdate);
    return () => window.removeEventListener("batin_pulih_ai_chat_updated", handleUpdate);
  }, [refetchMessages]);

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-display text-xl font-bold text-foreground">
              AI Agent Chat Monitoring &amp; Client Profiling Insight
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
              <Radio className="h-3 w-3 animate-pulse" /> Live Auto-Sync
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Pantau riwayat percakapan 1-on-1 AI Agent dengan client secara real-time dan tinjau memori profil masalah client.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void refetchSessions()}
          disabled={isFetching}
          className="rounded-full text-xs font-semibold gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
          Refresh Data
        </Button>
      </div>

      {/* ── LIVE NOW PANEL ─────────────────────────────────────────────────── */}
      <div
        className={`rounded-3xl border p-5 transition-all ${
          liveCount > 0
            ? "border-emerald-400/50 bg-gradient-to-r from-emerald-500/10 via-emerald-400/5 to-transparent"
            : "border-border/50 bg-muted/20"
        }`}
      >
        <div className="flex items-center gap-3 mb-4">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl font-bold text-sm ${
              liveCount > 0
                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {liveCount > 0 ? (
              <Wifi className="h-4 w-4" />
            ) : (
              <WifiOff className="h-4 w-4" />
            )}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-sm text-foreground">
                {liveCount > 0
                  ? `${liveCount} Pengguna Sedang Konsultasi Sekarang`
                  : "Tidak Ada Sesi Live Saat Ini"}
              </h3>
              {liveCount > 0 && (
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {liveCount > 0
                ? "Heartbeat diperbarui setiap 10 detik dari perangkat client"
                : "Belum ada client yang membuka halaman Konsultasi AI saat ini"}
            </p>
          </div>
        </div>

        {liveCount > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {presences.map((p) => (
              <button
                key={p.sessionId}
                onClick={() => setSelectedSessionId(p.sessionId)}
                className="group text-left flex items-start gap-3 p-3.5 rounded-2xl bg-white/60 dark:bg-card/80 border border-emerald-400/30 hover:border-emerald-500/60 hover:shadow-md transition-all"
              >
                {/* Avatar */}
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white font-bold text-sm">
                  {p.userName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-xs text-foreground truncate">{p.userName}</p>
                    <span className="shrink-0 flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40 px-1.5 py-0.5 rounded-full">
                      <span className="relative flex h-1.5 w-1.5 mr-0.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                      </span>
                      Live
                    </span>
                  </div>
                  <p className="text-[10px] text-primary/80 font-medium truncate">{p.userEmail}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                    <Clock className="h-2.5 w-2.5" />
                    Aktif {timeSince(p.lastActiveAt)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Users className="h-4 w-4 shrink-0" />
            <span>Semua sesi client sedang tidak aktif. Panel akan otomatis memperbarui saat ada client yang masuk.</span>
          </div>
        )}
      </div>

      {/* ── Sessions + Conversation + Profile ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[620px]">
        {/* Left: Session List */}
        <div className="lg:col-span-4 rounded-3xl border border-border/70 bg-card p-4 flex flex-col overflow-hidden">
          <h3 className="font-display font-bold text-sm text-foreground flex items-center gap-2 mb-3">
            <MessageSquare className="h-4 w-4 text-primary" />
            Sesi Chat AI Client ({sessions?.length || 0})
          </h3>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {loadingSessions ? (
              <p className="text-xs text-muted-foreground font-semibold p-4">Memuat sesi...</p>
            ) : !sessions?.length ? (
              <p className="text-xs text-muted-foreground p-4 text-center">Belum ada sesi chat AI.</p>
            ) : (
              sessions.map((s) => {
                const isSelected = selectedSession?.id === s.id || (Boolean(selectedSession?.user_id) && selectedSession?.user_id === s.user_id);
                const isLive = presenceMap.has(s.id) || (Boolean(s.user_id) && presenceMap.has(s.user_id)) || (Boolean(s.profiles?.email) && presenceMap.has(s.profiles!.email!));
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSessionId(s.id)}
                    className={`w-full text-left p-3.5 rounded-2xl transition border ${
                      isSelected
                        ? "bg-primary-soft/40 border-primary text-foreground shadow-sm"
                        : isLive
                        ? "border-emerald-400/50 bg-emerald-50/50 dark:bg-emerald-900/10 text-foreground hover:border-emerald-500"
                        : "border-border/60 hover:bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-xs text-foreground truncate">
                        {s.profiles?.full_name || s.profiles?.email || "Client"}
                      </p>
                      <div className="flex items-center gap-1.5 shrink-0 ml-1">
                        {isLive && (
                          <span className="flex items-center gap-0.5 text-[9px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40 px-1.5 py-0.5 rounded-full">
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                            </span>
                            Live
                          </span>
                        )}
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(s.created_at).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>
                    </div>
                    {s.profiles?.email && (
                      <p className="text-[10px] text-primary/80 font-medium truncate mt-0.5">
                        {s.profiles.email}
                      </p>
                    )}
                    <p className="text-[11px] truncate mt-1 text-muted-foreground">{s.title}</p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Center: Conversation Viewer */}
        <div className="lg:col-span-5 rounded-3xl border border-border/70 bg-card p-4 flex flex-col overflow-hidden">
          <div className="border-b border-border/70 pb-3 mb-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-foreground flex items-center gap-2">
                <Bot className="h-4 w-4 text-primary" /> Percakapan Live Chat AI
              </h3>
              {selectedSession &&
                (presenceMap.has(selectedSession.id) ||
                  (selectedSession.user_id && presenceMap.has(selectedSession.user_id)) ||
                  (selectedSession.profiles?.email && presenceMap.has(selectedSession.profiles.email))) && (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5 rounded-full">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                    </span>
                    Sedang Online
                  </span>
                )}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Client:{" "}
              <strong>
                {selectedSession?.profiles?.full_name || selectedSession?.profiles?.email || "-"}
              </strong>{" "}
              ({selectedSession?.profiles?.email || "no-email"})
            </p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 p-2 bg-muted/20 rounded-2xl">
            {loadingMessages ? (
              <p className="text-xs text-muted-foreground font-semibold p-4">Memuat percakapan...</p>
            ) : !messages?.length ? (
              <p className="text-xs text-muted-foreground p-4 text-center">
                Pilih sesi chat di sebelah kiri.
              </p>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex gap-2.5 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  {m.sender === "assistant" && (
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground text-[10px] font-bold">
                      <Bot className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                      m.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-none"
                        : "bg-card border border-border/70 text-foreground rounded-tl-none"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Client Profiling Insight */}
        <div className="lg:col-span-3 rounded-3xl border border-border/70 bg-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-border/70 pb-3 mb-4">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary/10 text-primary">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display font-bold text-sm text-foreground">
                  Profil &amp; Context Insight
                </h3>
                <p className="text-[10px] text-muted-foreground">Dirangkum Otomatis oleh AI</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {/* Live status detail */}
              {selectedSession &&
                (presenceMap.has(selectedSession.id) ||
                  (selectedSession.user_id && presenceMap.has(selectedSession.user_id)) ||
                  (selectedSession.profiles?.email && presenceMap.has(selectedSession.profiles.email))) && (() => {
                const p =
                  presenceMap.get(selectedSession.id) ||
                  (selectedSession.user_id ? presenceMap.get(selectedSession.user_id) : undefined) ||
                  (selectedSession.profiles?.email ? presenceMap.get(selectedSession.profiles.email) : undefined);
                if (!p) return null;
                return (
                  <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/30">
                    <p className="font-bold text-emerald-700 dark:text-emerald-400 text-[11px] flex items-center gap-1.5 mb-1">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                      </span>
                      Sedang Aktif Konsultasi
                    </p>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Clock className="h-2.5 w-2.5" />
                      Terakhir aktif: {timeSince(p.lastActiveAt)}
                    </p>
                  </div>
                );
              })()}

              <div>
                <span className="font-semibold text-muted-foreground">Nama &amp; Email Client:</span>
                <p className="font-bold text-foreground mt-0.5">
                  {selectedSession?.profiles?.full_name || selectedSession?.profiles?.email || "Client"}
                </p>
                {selectedSession?.profiles?.email && (
                  <p className="text-[11px] text-primary font-medium mt-0.5">
                    {selectedSession.profiles.email}
                  </p>
                )}
              </div>

              <div>
                <span className="font-semibold text-muted-foreground">Ringkasan Masalah &amp; Profil:</span>
                <div className="mt-1.5 p-3 rounded-2xl bg-primary-soft/30 border border-primary/20 text-xs text-foreground leading-relaxed">
                  {selectedSession?.profiles?.user_profile_summary || (
                    <span className="italic text-muted-foreground">
                      Belum ada profil emosional khusus yang terekstraksi.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-border/70 text-[11px] text-muted-foreground flex items-center gap-1.5">
            <HeartHandshake className="h-4 w-4 text-primary shrink-0" />
            <span>AI Memory diperbarui secara otomatis setiap kali client berinteraksi.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
