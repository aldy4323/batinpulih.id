import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bot, User as UserIcon, MessageSquare, Sparkles, HeartHandshake, RefreshCw, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  fetchAllAISessions,
  fetchAIMessagesForSession,
  subscribeToRealtimeAIChats,
  type SessionWithProfile,
  type ChatMessageRow,
} from "@/lib/ai-session-store";

export function AIChatMonitoring() {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  // Fetch all chat sessions with 3s live polling + robust fallback store
  const { data: sessions, isLoading: loadingSessions, refetch: refetchSessions, isFetching } = useQuery({
    queryKey: ["admin-ai-sessions"],
    refetchInterval: 3000,
    queryFn: async () => {
      return (await fetchAllAISessions()) as SessionWithProfile[];
    },
  });

  // Listen for real-time local, cross-tab, and Supabase Postgres CDC chat updates
  useEffect(() => {
    const unsubscribe = subscribeToRealtimeAIChats(() => {
      void refetchSessions();
    });
    return () => {
      unsubscribe();
    };
  }, [refetchSessions]);

  const selectedSession = sessions?.find((s) => s.id === selectedSessionId) || sessions?.[0];

  // Fetch messages for selected session
  const { data: messages, isLoading: loadingMessages } = useQuery({
    queryKey: ["admin-ai-messages", selectedSession?.id],
    enabled: Boolean(selectedSession?.id),
    refetchInterval: 2000,
    queryFn: async () => {
      if (!selectedSession?.id) return [];
      return (await fetchAIMessagesForSession(selectedSession.id)) as ChatMessageRow[];
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-bold text-foreground">
              AI Agent Chat Monitoring & Client Profiling Insight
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
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh Data
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[650px]">
        {/* Left Sidebar: Session List */}
        <div className="lg:col-span-4 rounded-3xl border border-border/70 bg-card p-4 flex flex-col overflow-hidden">
          <h3 className="font-display font-bold text-sm text-foreground flex items-center gap-2 mb-3">
            <MessageSquare className="h-4 w-4 text-primary" /> Sesi Chat AI Client ({sessions?.length || 0})
          </h3>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {loadingSessions ? (
              <p className="text-xs text-muted-foreground font-semibold p-4">Memuat sesi...</p>
            ) : !sessions?.length ? (
              <p className="text-xs text-muted-foreground p-4 text-center">Belum ada sesi chat AI.</p>
            ) : (
              sessions.map((s) => {
                const isSelected = selectedSession?.id === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSessionId(s.id)}
                    className={`w-full text-left p-3.5 rounded-2xl transition border ${
                      isSelected
                        ? "bg-primary-soft/40 border-primary text-foreground shadow-sm"
                        : "border-border/60 hover:bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-xs text-foreground truncate">
                        {s.profiles?.full_name || s.profiles?.email || "Client"}
                      </p>
                      <span className="text-[10px] text-muted-foreground shrink-0 ml-1">
                        {new Date(s.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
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
            <h3 className="font-display font-bold text-sm text-foreground flex items-center gap-2">
              <Bot className="h-4 w-4 text-primary" /> Percakapan Live Chat AI
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Client: <strong>{selectedSession?.profiles?.full_name || selectedSession?.profiles?.email || "-"}</strong> ({selectedSession?.profiles?.email || "no-email"})
            </p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 p-2 bg-muted/20 rounded-2xl">
            {loadingMessages ? (
              <p className="text-xs text-muted-foreground font-semibold p-4">Memuat percakapan...</p>
            ) : !messages?.length ? (
              <p className="text-xs text-muted-foreground p-4 text-center">Pilih sesi chat di sebelah kiri.</p>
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

        {/* Right: Client Profiling Insight Sidebar */}
        <div className="lg:col-span-3 rounded-3xl border border-border/70 bg-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-border/70 pb-3 mb-4">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary/10 text-primary">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display font-bold text-sm text-foreground">Profil & Context Insight</h3>
                <p className="text-[10px] text-muted-foreground">Dirangkum Otomatis oleh AI</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-semibold text-muted-foreground">Nama & Email Client:</span>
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
                <span className="font-semibold text-muted-foreground">Ringkasan Masalah & Profil:</span>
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
