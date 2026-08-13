import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  HeartHandshake,
  Send,
  Sparkles,
  User as UserIcon,
  AlertCircle,
  Zap,
  ArrowLeft,
  RotateCcw,
  ShieldCheck,
  MessageCircleHeart,
  HelpCircle,
  Clock,
  Trash2,
  History,
  MessageSquare,
  Plus,
  Timer,
  CheckCircle2,
  XCircle,
  Crown,
  PlayCircle,
  Info,
  ChevronUp,
  ChevronDown,
  Check,
  Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import {
  sendAIChatMessage,
  getRemainingResetTime,
  getSessionLimit,
  getSessionDurationMinutes,
  getSessionSecondsRemaining,
  startConsultationSession,
  endConsultationSession,
  type ChatMessage,
} from "@/lib/ai-agent";
import {
  getActiveSessionId,
  setActiveSessionId,
  fetchAIMessagesForSession,
  deleteAISession,
  trackConsultationPresence,
  fetchUserAISessions,
  fetchUserActiveSession,
  subscribeToRealtimeAIChats,
  type SessionWithProfile,
} from "@/lib/ai-session-store";
import { MembershipPricingModal } from "@/components/app/MembershipPricingModal";

export const Route = createFileRoute("/_authenticated/konsultasi-ai")({
  head: () => ({
    meta: [
      { title: "Konsultasi Life Coach & Psikolog AI — Teman Pulih" },
      { name: "description", content: "Ruang sesi konsultasi emosional 24/7 berbasis Framework Empati R.A.S.A." },
      { property: "og:title", content: "Konsultasi Life Coach & Psikolog AI — Teman Pulih" },
      { property: "og:description", content: "Pendampingan emosional privat dan profesional 24/7." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: KonsultasiAIPage,
});

const QUICK_PROMPTS = [
  "🌿 Saya merasa cemas & overthinking hari ini",
  "💔 Kebingungan dengan konflik pasangan / pernikahan",
  "🌧️ Merasa lelah batin dan kurang dihargai",
  "🧭 Bingung mengambil keputusan besar dalam hidup",
  "🌸 Saya butuh ruang tenang untuk merawat emosi",
];

function buildWelcomeMessage(tier: string, sessionNumber: number, totalSessions: number): ChatMessage {
  const duration = getSessionDurationMinutes(tier);
  const tierLabel = tier === "free" ? "Gratis" : tier.charAt(0).toUpperCase() + tier.slice(1);
  const sessionInfo = totalSessions > 0
    ? `Ini adalah **Sesi ${sessionNumber} dari ${totalSessions}** yang tersedia hari ini untuk paket ${tierLabel} kamu.`
    : `Sesi konsultasi AI tersedia untuk paket ${tierLabel} kamu.`;

  return {
    id: "welcome-" + Date.now(),
    sender: "assistant",
    content: `Selamat datang di **Ruang Konsultasi Teman Pulih** 🌿

Halo Sahabat, aku Teman Pulih AI — hadir 24/7 untuk mendampingi dan mendengarkan keluh kesahmu di ruang aman yang tenang, privat, dan tanpa penghakiman.

${sessionInfo} Durasi sesi ini adalah **${duration} menit** yang akan berjalan sejak kamu mengirim pesan pertama.

Bagaimana kondisi batin dan pikiranmu hari ini? Silakan ceritakan apa saja yang sedang membuat dadamu terasa berat atau sesak... aku di sini untuk mendengarkan. 💚`,
    created_at: new Date().toISOString(),
  };
}

function formatSecondsToMMSS(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function getTierBadgeColor(tier: string) {
  switch (tier.toLowerCase()) {
    case "starter": return "bg-amber-500/20 text-amber-700 dark:text-amber-300";
    case "basic": return "bg-blue-500/20 text-blue-700 dark:text-blue-300";
    case "premium": return "bg-violet-500/20 text-violet-700 dark:text-violet-300";
    default: return "bg-muted text-muted-foreground";
  }
}

function KonsultasiAIPage() {
  const { user, profile, tierPlan, refresh } = useAuth();

  // Determine effective tier from profile (handles expiry)
  const effectiveTier = tierPlan?.toLowerCase() || "free";
  const sessionLimit = getSessionLimit(effectiveTier);
  const sessionDurationMin = getSessionDurationMinutes(effectiveTier);

  // Session state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [sessionActive, setSessionActive] = useState(false);        // true once first msg sent
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState<number>(sessionDurationMin * 60);
  const [sessionEnded, setSessionEnded] = useState(false);          // time expired flag

  const dbDailyCount = profile?.daily_chat_count || 0;
  // If user has session_started_at set, current session counts as 1 used session today
  const currentDailyCount = profile?.session_started_at ? Math.max(1, dbDailyCount) : dbDailyCount;
  const remainingSessions = Math.max(0, sessionLimit - currentDailyCount);
  const isSessionRunning = sessionActive && !sessionEnded;
  const isQuotaExhausted = remainingSessions <= 0 && !sessionActive;

  const resetInfo = getRemainingResetTime(profile?.last_chat_reset);

  // Modals
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [sessionOpeningModal, setSessionOpeningModal] = useState(false);
  const [sessionClosingModal, setSessionClosingModal] = useState(false);
  const [historySessions, setHistorySessions] = useState<SessionWithProfile[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [frameworkModalOpen, setFrameworkModalOpen] = useState(false);
  const [showCounselorBanner, setShowCounselorBanner] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyMessage = (id: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Pesan disalin ke clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionEndedRef = useRef(false);
  const isSendingRef = useRef(false);
  const hasWarned5MinRef = useRef(false);

  // Initialize welcome message (without session counter until profile loads)
  useEffect(() => {
    const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
    setMessages([welcome]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveTier, sessionLimit]);

  // Auto-listen to membership upgrade events and unlock chat automatically
  const prevTierRef = useRef(effectiveTier);
  useEffect(() => {
    const handleMembershipUpdate = () => {
      void refresh();
    };
    window.addEventListener("teman_pulih_membership_updated", handleMembershipUpdate);
    return () => {
      window.removeEventListener("teman_pulih_membership_updated", handleMembershipUpdate);
    };
  }, [refresh]);

  useEffect(() => {
    if (prevTierRef.current !== effectiveTier) {
      const oldLimit = getSessionLimit(prevTierRef.current);
      const newLimit = getSessionLimit(effectiveTier);

      if (newLimit > oldLimit && remainingSessions > 0) {
        setSessionEnded(false);
        sessionEndedRef.current = false;
        hasWarned5MinRef.current = false;
        toast.success(
          `🎉 Keanggotaan Berhasil Di-upgrade ke Paket ${effectiveTier.toUpperCase()}! Live Chat Konsultasi AI kini terbuka kembali dengan ${remainingSessions} sisa sesi hari ini.`
        );
      }
      prevTierRef.current = effectiveTier;
    }
  }, [effectiveTier, remainingSessions]);

  // Load persistent active session on mount, user change, or profile sync
  const loadActiveSession = useCallback(async () => {
    if (!user?.id || isSendingRef.current) return;

    // 1. Check if user's session_started_at in profile indicates an unexpired running session
    const remaining = profile?.session_started_at
      ? getSessionSecondsRemaining(profile.session_started_at, effectiveTier)
      : 0;
    const isRunning = remaining > 0;

    let activeId = getActiveSessionId(user.id);

    // Fallback: If activeId is not in localStorage, attempt discovering from DB or synthetic profile session
    if (!activeId) {
      const dbActiveSession = await fetchUserActiveSession(user.id);
      if (dbActiveSession?.id) {
        activeId = dbActiveSession.id;
        setActiveSessionId(activeId, user.id);
      } else if (isRunning) {
        activeId = `profile-session-${user.id}`;
        setActiveSessionId(activeId, user.id);
      }
    }

    const targetSessionId = activeId || (isRunning ? `profile-session-${user.id}` : undefined);

    if (targetSessionId) {
      try {
        let storedMsgs = await fetchAIMessagesForSession(targetSessionId, [user.id, `profile-session-${user.id}`], user.id);

        if (!storedMsgs || storedMsgs.length === 0) {
          const dbActiveSession = await fetchUserActiveSession(user.id);
          if (dbActiveSession?.id) {
            storedMsgs = await fetchAIMessagesForSession(dbActiveSession.id, [user.id], user.id);
            if (storedMsgs && storedMsgs.length > 0) {
              setSessionId(dbActiveSession.id);
              setActiveSessionId(dbActiveSession.id, user.id);
            }
          }
        }

        if (storedMsgs && storedMsgs.length > 0) {
          setSessionId(targetSessionId);
          setMessages(
            storedMsgs.map((m) => ({
              id: m.id,
              sender: m.sender,
              content: m.content,
              created_at: m.created_at,
            }))
          );
        }

        if (isRunning) {
          setSessionSecondsLeft(remaining);
          setSessionActive(true);
          setSessionEnded(false);
          if (remaining > 300) {
            hasWarned5MinRef.current = false;
          }
        } else if (profile?.session_started_at && remaining <= 0) {
          setSessionEnded(true);
          setSessionActive(false);
          setActiveSessionId(null, user.id);
        } else if (!storedMsgs || storedMsgs.length === 0) {
          setSessionActive(false);
          setSessionEnded(false);
          const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
          setMessages([welcome]);
        }
      } catch (e) {
        console.warn("Failed to load persistent active chat session:", e);
      }
    } else if (isRunning) {
      setSessionSecondsLeft(remaining);
      setSessionActive(true);
      setSessionEnded(false);
      if (remaining > 300) {
        hasWarned5MinRef.current = false;
      }
    } else {
      setSessionId(undefined);
      setSessionActive(false);
      setSessionEnded(false);
      hasWarned5MinRef.current = false;
      const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
      setMessages([welcome]);
    }
  }, [user?.id, profile?.session_started_at, effectiveTier, currentDailyCount, sessionLimit]);

  useEffect(() => {
    void loadActiveSession();
  }, [loadActiveSession]);

  // Subscribe to Realtime AI Chat updates across tabs & browsers
  useEffect(() => {
    if (!user?.id) return;
    const unsubscribe = subscribeToRealtimeAIChats(() => {
      if (!isSendingRef.current) {
        void loadActiveSession();
      }
    });
    return () => {
      unsubscribe();
    };
  }, [user?.id, loadActiveSession]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── Countdown Timer & 5-Minute Warning Toast ────────────────────────────────
  const handleSessionTimeUp = useCallback(() => {
    if (sessionEndedRef.current) return;
    sessionEndedRef.current = true;
    setSessionEnded(true);
    setSessionActive(false);
    setSessionClosingModal(true);
    setActiveSessionId(null, user?.id);
    // End session in DB (increment daily_chat_count)
    if (user?.id) {
      void endConsultationSession(user.id, currentDailyCount);
      void refresh();
    }
  }, [user?.id, currentDailyCount, refresh]);

  // 5-Minute Toast Warning Trigger
  useEffect(() => {
    if (sessionActive && !sessionEnded && sessionSecondsLeft <= 300 && sessionSecondsLeft > 0) {
      if (!hasWarned5MinRef.current) {
        hasWarned5MinRef.current = true;
        toast.warning(
          "⏰ Perhatian: Sesi konsultasi tersisa 5 menit lagi! Sampaikan poin-poin penting curahan hatimu sebelum waktu habis.",
          { duration: 8000 }
        );
      }
    }
  }, [sessionActive, sessionEnded, sessionSecondsLeft]);

  useEffect(() => {
    if (!sessionActive || sessionEnded) return;

    timerRef.current = setInterval(() => {
      setSessionSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleSessionTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sessionActive, sessionEnded, handleSessionTimeUp]);

  // Stable ref for presence heartbeat
  const messagesRef = useRef<ChatMessage[]>(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Supabase Realtime Presence
  useEffect(() => {
    if (!user) return;
    const sessionIdForPresence = sessionId || `pending-${user.id.slice(0, 8)}`;
    const untrack = trackConsultationPresence({
      sessionId: sessionIdForPresence,
      userId: user.id,
      userName: profile?.full_name || user.email?.split("@")[0] || "Pengguna",
      userEmail: user.email || profile?.email || "",
      getLatestMessages: () =>
        messagesRef.current.map((m) => ({
          id: m.id,
          session_id: sessionIdForPresence,
          sender: m.sender,
          content: m.content,
          created_at: m.created_at,
        })),
    });
    return () => { untrack(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, sessionId, profile?.full_name, profile?.email]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || sending || isSendingRef.current) return;

    if (sessionEnded) {
      toast.error("Sesi konsultasi ini telah berakhir. Silakan mulai sesi baru.");
      return;
    }

    if (isQuotaExhausted) {
      setPricingModalOpen(true);
      return;
    }

    isSendingRef.current = true;
    const activeUserId = user?.id || "guest-user";
    const activeEmail = user?.email || profile?.email || undefined;
    const activeName = profile?.full_name || user?.user_metadata?.full_name || (user?.email ? user.email.split("@")[0] : undefined);

    // If starting first message in session, mark session active & set timer
    if (!sessionActive) {
      setSessionActive(true);
      setSessionOpeningModal(true);
    }

    const userMsgPlaceholder: ChatMessage = {
      id: `u-temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sender: "user",
      content: text,
      created_at: new Date().toISOString(),
    };

    const assistantTempId = `a-temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const assistantMsgPlaceholder: ChatMessage = {
      id: assistantTempId,
      sender: "assistant",
      content: "",
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsgPlaceholder, assistantMsgPlaceholder]);
    setInput("");
    setSending(true);

    try {
      const res = await sendAIChatMessage({
        sessionId,
        userId: activeUserId,
        userEmail: activeEmail,
        userName: activeName,
        userContent: text,
        history: messages.filter((m) => m.id !== assistantTempId),
        onChunk: (accumulatedText) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantTempId ? { ...m, content: accumulatedText } : m
            )
          );
        },
      });

      setSessionId(res.sessionId);
      setActiveSessionId(res.sessionId, user?.id);

      setMessages((prev) => {
        const filtered = prev.filter(
          (m) =>
            m.id !== userMsgPlaceholder.id &&
            m.id !== assistantTempId &&
            !(m.sender === "user" && m.content.trim() === res.userMessage.content.trim())
        );

        const hasUserMsg = filtered.some(
          (m) => m.id === res.userMessage.id || (m.sender === "user" && m.content.trim() === res.userMessage.content.trim())
        );
        const hasAssistantMsg = filtered.some(
          (m) => m.id === res.assistantMessage.id || (m.sender === "assistant" && m.content.trim() === res.assistantMessage.content.trim())
        );

        const nextMsgs = [...filtered];
        if (!hasUserMsg) {
          nextMsgs.push(res.userMessage);
        }
        if (!hasAssistantMsg) {
          nextMsgs.push(res.assistantMessage);
        }
        return nextMsgs;
      });

      void refresh();
    } catch (err: unknown) {
      setMessages((prev) => prev.filter((m) => m.id !== userMsgPlaceholder.id && m.id !== assistantTempId));
      const errorMessage = err instanceof Error ? err.message : "";
      if (errorMessage === "CHAT_LIMIT_EXHAUSTED") {
        setPricingModalOpen(true);
      } else {
        toast.error("Gagal mengirim pesan. Silakan coba beberapa saat lagi.");
      }
    } finally {
      setSending(false);
      isSendingRef.current = false;
    }
  };

  const handleEndSession = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSessionActive(false);
    setSessionEnded(true);
    sessionEndedRef.current = true;
    setActiveSessionId(null, user?.id);
    if (user?.id) {
      await endConsultationSession(user.id, currentDailyCount);
      await refresh();
    }
    setSessionClosingModal(true);
    toast.success("Sesi konsultasi telah diselesaikan.");
  };

  const handleCreateNewSession = () => {
    if (sessionActive && !sessionEnded) {
      toast.error("Sesi konsultasi sedang berlangsung. Selesaikan sesi ini terlebih dahulu sebelum memulai sesi baru.");
      return;
    }
    // Clear timer
    if (timerRef.current) clearInterval(timerRef.current);
    setActiveSessionId(null, user?.id);
    setSessionId(undefined);
    setSessionActive(false);
    setSessionEnded(false);
    setSessionSecondsLeft(sessionDurationMin * 60);
    sessionEndedRef.current = false;
    hasWarned5MinRef.current = false;
    const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
    setMessages([welcome]);
    setSessionOpeningModal(true);
  };

  const handleDeleteSession = async () => {
    if (sessionId) await deleteAISession(sessionId);
    if (timerRef.current) clearInterval(timerRef.current);
    setActiveSessionId(null, user?.id);
    setSessionId(undefined);
    setSessionActive(false);
    setSessionEnded(false);
    setSessionSecondsLeft(sessionDurationMin * 60);
    sessionEndedRef.current = false;
    hasWarned5MinRef.current = false;
    if (user?.id) {
      await endConsultationSession(user.id, currentDailyCount);
      await refresh();
    }
    const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
    setMessages([welcome]);
    setDeleteModalOpen(false);
    toast.success("Percakapan sesi ini berhasil dihapus.");
  };

  const handleOpenHistory = async () => {
    setHistoryModalOpen(true);
    setLoadingHistory(true);
    try {
      const sessions = await fetchUserAISessions(user?.id || "");
      setHistorySessions(sessions);
    } catch (err) {
      console.warn("Error loading user session history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSelectSessionFromHistory = async (targetSessionId: string) => {
    try {
      const msgs = await fetchAIMessagesForSession(targetSessionId, [], user?.id);
      if (msgs && msgs.length > 0) {
        setSessionId(targetSessionId);
        setActiveSessionId(targetSessionId, user?.id);
        setMessages(
          msgs.map((m) => ({
            id: m.id,
            sender: m.sender,
            content: m.content,
            created_at: m.created_at,
          }))
        );
        setHistoryModalOpen(false);
        toast.success("Sesi konsultasi dimuat.");
      } else {
        toast.error("Tidak dapat memuat isi percakapan sesi ini.");
      }
    } catch (err) {
      toast.error("Gagal memuat sesi konsultasi.");
    }
  };

  const handleDeleteHistorySession = async (targetSessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteAISession(targetSessionId);
    setHistorySessions((prev) => prev.filter((s) => s.id !== targetSessionId));
    if (sessionId === targetSessionId) {
      setActiveSessionId(null, user?.id);
      setSessionId(undefined);
      const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
      setMessages([welcome]);
    }
    toast.success("Sesi berhasil dihapus.");
  };

  // Timer bar percentage
  const timerPercent = sessionActive
    ? Math.max(0, (sessionSecondsLeft / (sessionDurationMin * 60)) * 100)
    : 100;

  const timerUrgent = sessionSecondsLeft <= 300 && sessionActive; // last 5 minutes

  return (
    <div className="space-y-3 sm:space-y-4 pb-6 max-w-5xl mx-auto">
      {/* Streamlined Clean Top Navigation */}
      <div className="flex items-center justify-between gap-2 px-1">
        <Link
          to="/app"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
        </Link>
        
        <button
          onClick={() => setFrameworkModalOpen(true)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground bg-muted/60 hover:bg-muted px-3 py-1.5 rounded-full border border-border/60 transition cursor-pointer"
        >
          <Info className="h-3.5 w-3.5 text-primary" />
          <span>Info Framework R.A.S.A</span>
        </button>
      </div>

      {/* Hero Focus Consultation Workspace */}
      <section className="rounded-2xl sm:rounded-3xl border border-border/70 bg-card shadow-sm overflow-hidden flex flex-col h-[calc(100dvh-150px)] sm:h-[680px]">
        {/* Workspace Primary Header Bar */}
        <div className="px-3.5 sm:px-5 py-3 border-b border-border/60 bg-card/95 backdrop-blur flex items-center justify-between gap-2 shrink-0">
          {/* Left: AI Profile Avatar & Info */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-xs">
              <HeartHandshake className="h-5.5 w-5.5" />
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card ${
                  sessionActive && !sessionEnded
                    ? "bg-emerald-500 animate-pulse"
                    : isQuotaExhausted
                    ? "bg-rose-500"
                    : "bg-emerald-500"
                }`}
                title={sessionActive && !sessionEnded ? "Sesi Aktif" : "Siap Konsultasi"}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="font-display text-xs sm:text-sm font-bold text-foreground truncate">
                  Life Coach & Psikolog AI
                </h1>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${getTierBadgeColor(
                    effectiveTier
                  )}`}
                >
                  {effectiveTier === "free"
                    ? "Gratis"
                    : effectiveTier.charAt(0).toUpperCase() + effectiveTier.slice(1)}
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-muted-foreground flex items-center gap-1 truncate">
                <ShieldCheck className="h-3 w-3 text-primary shrink-0" /> Terenkripsi & Privat • R.A.S.A
              </p>
            </div>
          </div>

          {/* Right: Quick Action Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleOpenHistory()}
              title="Riwayat Chat"
              className="h-8 rounded-full text-xs px-2.5 gap-1.5 border-border/80 text-muted-foreground hover:text-foreground hover:bg-muted shrink-0"
            >
              <History className="h-3.5 w-3.5 text-primary" />
              <span className="hidden sm:inline">Riwayat</span>
            </Button>

            {isSessionRunning && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleEndSession()}
                className="h-8 rounded-full text-xs px-2.5 sm:px-3 gap-1.5 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 font-bold shadow-2xs shrink-0"
                title="Selesaikan Sesi Konsultasi"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span className="inline">Akhiri Sesi</span>
              </Button>
            )}

            <Button
              variant="outline"
              size="icon"
              onClick={handleCreateNewSession}
              disabled={isQuotaExhausted || isSessionRunning}
              title={isSessionRunning ? "Sesi sedang berlangsung." : "Mulai Sesi Baru"}
              className="h-8 w-8 rounded-full border-border/80 text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setDeleteModalOpen(true)}
              title="Hapus Chat Sesi Ini"
              className="h-8 w-8 rounded-full border-rose-200/80 text-rose-600 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-950/30 shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Workspace Secondary Status Strip (Quota, Timer & Plan) */}
        <div className="px-3.5 sm:px-5 py-2 bg-muted/40 border-b border-border/50 backdrop-blur flex items-center justify-between gap-2 shrink-0 text-xs text-muted-foreground">
          {/* Quota Badge */}
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-background/80 border border-border/70 text-[11px] font-medium text-foreground shadow-2xs">
              <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>
                Sisa Sesi Hari Ini:{" "}
                <strong className={isQuotaExhausted ? "text-rose-600" : "text-primary"}>
                  {remainingSessions}/{sessionLimit}
                </strong>
              </span>
            </span>
          </div>

          {/* Right Status: Active Countdown Timer & Upgrade */}
          <div className="flex items-center gap-2">
            {sessionActive && !sessionEnded ? (
              <div
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold shadow-2xs ${
                  timerUrgent
                    ? "bg-rose-500/15 border border-rose-500/40 text-rose-600 animate-pulse"
                    : "bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                }`}
              >
                <Timer className="h-3.5 w-3.5 shrink-0" />
                <span>{formatSecondsToMMSS(sessionSecondsLeft)}</span>
              </div>
            ) : (
              <span className="hidden sm:inline-block text-[11px] text-muted-foreground/80">
                Sesi {sessionDurationMin} Menit
              </span>
            )}

            {effectiveTier === "free" && (
              <Link to="/upgrade" className="inline-block">
                <Button size="sm" className="h-6 rounded-full text-[10px] font-bold gap-1 px-2.5 shadow-2xs bg-amber-500 hover:bg-amber-600 text-white border-0">
                  <Zap className="h-3 w-3 fill-current" /> Upgrade
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* 5-Minute Timer Warning Alert Banner */}
        {timerUrgent && (
          <div className="bg-amber-500/15 border-b border-amber-500/30 px-5 py-2.5 text-xs font-semibold text-amber-800 dark:text-amber-200 flex items-center justify-between animate-pulse">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>⏰ Peringatan: Sesi konsultasi kamu tersisa <strong>5 menit lagi</strong> ({formatSecondsToMMSS(sessionSecondsLeft)}). Sampaikan poin penting curahan hatimu!</span>
            </span>
            <span className="text-[10px] bg-amber-500/20 px-2 py-0.5 rounded-full font-bold text-amber-900 dark:text-amber-100 shrink-0">
              5-Min Warning
            </span>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-muted/10 min-h-[350px] max-h-[550px]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.sender === "assistant" && (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground text-xs font-bold shadow-sm">
                  <HeartHandshake className="h-5 w-5" />
                </span>
              )}

              <div className="space-y-1 max-w-[85%] sm:max-w-[75%]">
                <div className={`text-[10px] font-semibold text-muted-foreground px-1 ${m.sender === "user" ? "text-right" : "text-left"}`}>
                  {m.sender === "assistant" ? "Life Coach & Psikolog AI" : "Kamu"}
                </div>

                {m.sender === "assistant" && !m.content ? (
                  <div className="bg-card border border-border/70 rounded-2xl rounded-tl-none p-4 text-xs text-muted-foreground animate-pulse shadow-xs flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary animate-spin" />
                    <span>Life Coach AI sedang menyerap & merespons dengan empati...</span>
                  </div>
                ) : (
                  <div
                    className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      m.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-none shadow-sm"
                        : "bg-card border border-border/70 text-foreground rounded-tl-none shadow-xs"
                    }`}
                  >
                    {m.content}
                    {m.sender === "assistant" && m.id.startsWith("a-temp-") && (
                      <span className="inline-block ml-1 h-3.5 w-1.5 bg-primary animate-pulse rounded-xs align-middle" />
                    )}
                  </div>
                )}
              </div>

              {m.sender === "user" && (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-muted text-muted-foreground text-xs font-bold">
                  <UserIcon className="h-4.5 w-4.5" />
                </span>
              )}
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        {messages.length <= 2 && !sessionEnded && !isQuotaExhausted && (
          <div className="p-4 border-t border-border/40 bg-background/50">
            <p className="text-[11px] font-semibold text-muted-foreground mb-2 flex items-center gap-1">
              <HelpCircle className="h-3.5 w-3.5 text-primary" /> Topik Refleksi Cepat:
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => void handleSend(prompt)}
                  disabled={sending || isQuotaExhausted || sessionEnded}
                  className="shrink-0 rounded-full border border-border/70 bg-card px-3.5 py-1.5 text-xs text-foreground transition hover:border-primary/60 hover:bg-primary-soft/40 cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Box Area / Closed Session Cards */}
        <div className="p-4 sm:p-5 border-t border-border/70 bg-card">
          {isQuotaExhausted || (sessionEnded && remainingSessions <= 0) ? (
            <div className="rounded-3xl bg-linear-to-br from-rose-500/10 via-amber-500/5 to-background border border-rose-500/25 p-5 sm:p-6 text-center space-y-4 shadow-xs">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <XCircle className="h-6 w-6" />
              </div>

              <div className="space-y-1.5 max-w-xl mx-auto">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3.5 py-1 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                  <span>🔴 Sesi Tertutup • Limit Harian Tercapai</span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-foreground">
                  Sesi Konsultasi Harian Selesai & Tertutup 🔒
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Kamu telah menggunakan limit sesi konsultasi harian untuk paket{" "}
                  <strong className="text-foreground capitalize">{effectiveTier === "free" ? "Gratis" : effectiveTier}</strong> ({currentDailyCount}/{sessionLimit} sesi). 
                  Sesi baru akan terbuka secara otomatis pada pukul <strong className="text-foreground">00:01 WIB</strong>.
                </p>
              </div>

              {/* Reset Countdown Pill */}
              <div className="inline-flex items-center justify-center gap-2 rounded-2xl bg-card border border-border/80 px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground shadow-xs">
                <Clock className="h-4 w-4 text-primary animate-pulse" />
                <span>Menunggu Reset Sesi Jam 00:01 WIB (dalam <strong className="text-primary">{resetInfo.formatted}</strong>)</span>
              </div>

              {/* Recommendation Options */}
              {effectiveTier !== "premium" ? (
                <div className="pt-2 space-y-3 max-w-xl mx-auto">
                  <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    💡 Rekomendasi Pilihan Kamu Saat Ini:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                    {/* Option 1: Upgrade Premium */}
                    <div
                      onClick={() => setPricingModalOpen(true)}
                      className="group relative rounded-2xl border border-primary/40 bg-linear-to-br from-primary/10 via-card to-background p-4 cursor-pointer hover:border-primary hover:shadow-md transition flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-bold text-primary mb-1.5">
                          <span className="flex items-center gap-1.5">
                            <Sparkles className="h-4 w-4 text-primary" />
                            1. Upgrade Membership
                          </span>
                          <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[9px] font-extrabold text-primary">Rekomendasi</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-snug">
                          Dapatkan hingga <strong>20 sesi/hari</strong> & durasi hingga <strong>60 menit</strong>/sesi tanpa perlu menunggu jam 00:01 WIB.
                        </p>
                      </div>
                      <Button size="sm" className="mt-3.5 w-full rounded-full text-xs font-bold gap-1.5 shadow-xs">
                        <Crown className="h-3.5 w-3.5" /> Upgrade Ke Premium
                      </Button>
                    </div>

                    {/* Option 2: Wait until 00:01 WIB */}
                    <div className="rounded-2xl border border-border/70 bg-card p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-bold text-foreground mb-1.5">
                          <Timer className="h-4 w-4 text-amber-500" />
                          <span>2. Menunggu Reset Jam 00:01 WIB</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-snug">
                          Sesi konsultasi gratis kamu akan kembali aktif 100% tepat pada pukul <strong>00:01 WIB</strong> (dalam {resetInfo.formatted}).
                        </p>
                      </div>
                      <div className="mt-3.5 pt-2 border-t border-border/40 text-[10px] font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                        <span>Sesi otomatis kembali aktif di 00:01 WIB</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="pt-2 text-xs text-muted-foreground">
                  Sebagai pengguna <strong>Premium</strong>, seluruh kuota 20 sesi harian kamu akan aktif kembali pada pukul <strong>00:01 WIB</strong>.
                </div>
              )}
            </div>
          ) : sessionEnded ? (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 text-center space-y-3">
              <div className="flex items-center justify-center gap-1.5">
                <XCircle className="h-5 w-5 text-amber-500" />
                <p className="text-sm font-bold text-amber-800 dark:text-amber-200">
                  Waktu Sesi {sessionDurationMin} Menit Telah Berakhir
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Sesi konsultasi ini telah selesai. Kamu masih memiliki{" "}
                <strong className="text-foreground">{remainingSessions} sesi</strong> tersisa hari ini.
              </p>
              <Button
                onClick={handleCreateNewSession}
                disabled={isQuotaExhausted}
                className="mt-1 rounded-full text-xs font-bold"
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                {isQuotaExhausted ? "Kuota Hari Ini Habis (Reset 00:01 WIB)" : "Mulai Sesi Baru"}
              </Button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSend();
              }}
              className="flex items-end gap-2"
            >
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  sessionActive
                    ? "Lanjutkan curahan hatimu di sini..."
                    : "Tuliskan curahan hati atau hal yang sedang kamu rasakan di sini..."
                }
                rows={2}
                className="resize-none rounded-2xl bg-muted/40 text-xs sm:text-sm p-3.5"
                disabled={sending}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
              />
              <Button
                type="submit"
                disabled={sending || !input.trim()}
                className="rounded-2xl h-11 px-4 shrink-0 font-semibold gap-1.5"
              >
                <Send className="h-4 w-4" /> <span className="hidden sm:inline">Kirim</span>
              </Button>
            </form>
          )}
        </div>
      </section>

      {/* Human Mentoring Upgrade Promo (Optimized & Non-intrusive) */}
      <section className="rounded-2xl sm:rounded-3xl border border-border/60 bg-card/80 backdrop-blur p-3.5 sm:p-5 shadow-2xs transition-all duration-300">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="grid h-9 w-9 sm:h-10 sm:w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
              <MessageCircleHeart className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-xs sm:text-sm font-bold text-foreground truncate">
                Butuh Pendampingan Langsung Bersama Konselor Manusia?
              </h3>
              {showCounselorBanner ? (
                <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  Jadwalkan sesi Private 1-on-1 Konsultasi bersama Certified Coach Teman Pulih untuk pendampingan lebih personal.
                </p>
              ) : (
                <p className="text-[11px] text-muted-foreground truncate">
                  Jadwalkan sesi Private 1-on-1 bersama Certified Coach Teman Pulih.
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link to="/mentoring">
              <Button size="sm" variant="outline" className="rounded-full text-xs font-semibold border-primary/40 text-primary hover:bg-primary-soft h-8 sm:h-9 px-3">
                Lihat Sesi 1-on-1 <span className="hidden sm:inline">→</span>
              </Button>
            </Link>
            <button
              onClick={() => setShowCounselorBanner((prev) => !prev)}
              className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
              title={showCounselorBanner ? "Ciutkan info" : "Perluas info"}
            >
              {showCounselorBanner ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </section>

      {/* ── Modals ─────────────────────────────────────────────────────────── */}

      {/* Framework R.A.S.A Info Modal */}
      <Dialog open={frameworkModalOpen} onOpenChange={setFrameworkModalOpen}>
        <DialogContent className="max-w-md rounded-3xl p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-xs">
              <HeartHandshake className="h-5 w-5" />
            </span>
            <div>
              <DialogTitle className="font-display text-base font-bold text-foreground">
                Framework Konsultasi Empati R.A.S.A 🌿
              </DialogTitle>
              <p className="text-[11px] text-muted-foreground">
                Pendekatan Konsultasi & Life Coaching Teman Pulih AI
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5 text-xs text-muted-foreground leading-relaxed">
            <p className="bg-muted/50 p-3 rounded-2xl border border-border/60 text-foreground">
              Konsultasi AI ini dirancang khusus dengan metodologi psikologi R.A.S.A untuk ruang aman berefleksi:
            </p>
            <ul className="space-y-2 pt-1">
              <li className="flex items-start gap-2">
                <span className="font-bold text-primary shrink-0">R — Receive:</span>
                <span>Menerima dan mendengarkan seluruh curahan hatimu tanpa penghakiman.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-primary shrink-0">A — Appreciate:</span>
                <span>Menghargai keberanianmu untuk terbuka dan merawat emosimu.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-primary shrink-0">S — Summarize:</span>
                <span>Membantu merangkum & memetakan akar masalah batin yang sedang kamu rasakan.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-primary shrink-0">A — Ask:</span>
                <span>Mengajukan pertanyaan reflektif untuk membantumu menemukan kedamaian & solusi mandiri.</span>
              </li>
            </ul>
          </div>

          <div className="mt-5 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">🔒 Terenkripsi & 100% Privat</span>
            <Button size="sm" className="rounded-full text-xs font-semibold" onClick={() => setFrameworkModalOpen(false)}>
              Paham & Lanjutkan
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Session Opening Modal */}
      <Dialog open={sessionOpeningModal} onOpenChange={setSessionOpeningModal}>
        <DialogContent className="max-w-md rounded-3xl p-6 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
            <PlayCircle className="h-7 w-7" />
          </div>
          <DialogTitle className="mt-4 font-display text-lg font-bold">
            Sesi Konsultasi Baru Dimulai 🌿
          </DialogTitle>
          <DialogDescription className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">
            <span className="block font-semibold text-foreground mb-2">
              {effectiveTier === "free" ? "Paket Gratis" : `Paket ${effectiveTier.charAt(0).toUpperCase() + effectiveTier.slice(1)}`}
              {" "}— {sessionDurationMin} menit / sesi · {sessionLimit} sesi / hari
            </span>
            Timer <strong>{sessionDurationMin} menit</strong> akan berjalan sejak kamu mengirim pesan pertama.
            Gunakan waktu ini sebaik mungkin untuk berefleksi dan bercerita dengan terbuka.
            <br /><br />
            Ruang ini bersifat <strong>privat, aman, dan tanpa penghakiman</strong>. Aku siap mendengarkan.
          </DialogDescription>
          <div className="mt-5 flex flex-wrap gap-2 justify-center">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
              {sessionDurationMin} menit / sesi
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
              {remainingSessions} sesi tersisa hari ini
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
              Reset 00:00 WIB
            </div>
          </div>
          <Button
            className="mt-5 w-full rounded-full font-bold"
            onClick={() => setSessionOpeningModal(false)}
          >
            Mulai Berbagi Cerita ✨
          </Button>
        </DialogContent>
      </Dialog>

      {/* Session Closing Modal */}
      <Dialog open={sessionClosingModal} onOpenChange={setSessionClosingModal}>
        <DialogContent className="max-w-md rounded-3xl p-6 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600">
            <HeartHandshake className="h-7 w-7" />
          </div>
          <DialogTitle className="mt-4 font-display text-lg font-bold">
            Sesi Konsultasi Telah Selesai 🌸
          </DialogTitle>
          <DialogDescription className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">
            Terima kasih sudah meluangkan <strong>{sessionDurationMin} menit</strong> untuk dirimu sendiri hari ini.
            <br /><br />
            Setiap langkah refleksi adalah bagian penting dari perjalanan pemulihanmu.
            Ingatlah bahwa <strong>kamu tidak sendirian</strong>, dan pertumbuhan membutuhkan waktu.
            <br /><br />
            <span className="text-foreground font-semibold">
              💚 Rawat dirimu baik-baik hingga kita bertemu lagi.
            </span>
          </DialogDescription>

          <div className="mt-4 rounded-2xl bg-muted/50 p-3 text-xs text-muted-foreground text-center">
            Sisa sesi hari ini:{" "}
            <strong className="text-foreground">
              {remainingSessions} sesi
            </strong>{" "}
            · Reset jam <strong>00:01 WIB</strong> ({resetInfo.formatted} lagi)
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {!isQuotaExhausted && (
              <Button
                className="w-full rounded-full font-bold"
                onClick={() => {
                  setSessionClosingModal(false);
                  handleCreateNewSession();
                }}
              >
                <RotateCcw className="mr-1.5 h-4 w-4" /> Mulai Sesi Baru
              </Button>
            )}
            <Button
              variant="outline"
              className="w-full rounded-full text-xs"
              onClick={() => setSessionClosingModal(false)}
            >
              Tutup & Kembali
            </Button>
            {effectiveTier === "free" && (
              <Link to="/upgrade" onClick={() => setSessionClosingModal(false)}>
                <Button variant="ghost" className="w-full rounded-full text-xs text-primary gap-1.5">
                  <Crown className="h-3.5 w-3.5" /> Upgrade untuk Lebih Banyak Sesi
                </Button>
              </Link>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Chat Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="max-w-md rounded-3xl p-6 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-500/10 text-rose-600">
            <Trash2 className="h-6 w-6" />
          </div>
          <DialogTitle className="mt-4 font-display text-lg font-bold">
            Hapus Percakapan Sesi Ini?
          </DialogTitle>
          <DialogDescription className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">
            Apakah kamu yakin ingin menghapus seluruh percakapan pada sesi konsultasi ini? Catatan chat ini akan dibersihkan.
          </DialogDescription>
          <div className="mt-6 flex items-center justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)} className="rounded-full text-xs">
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleDeleteSession()}
              className="rounded-full text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
            >
              Ya, Hapus Chat
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Session History Modal */}
      <Dialog open={historyModalOpen} onOpenChange={setHistoryModalOpen}>
        <DialogContent className="max-w-lg rounded-3xl p-6">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-lg font-bold flex items-center gap-2">
              <History className="h-5 w-5 text-primary" /> Riwayat Sesi Konsultasi AI
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Pilih sesi terdahulu untuk melihat kembali percakapan atau buat sesi baru.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-3 max-h-[350px] overflow-y-auto pr-1">
            <Button
              variant="outline"
              onClick={() => {
                handleCreateNewSession();
                setHistoryModalOpen(false);
              }}
              disabled={isQuotaExhausted || isSessionRunning}
              title={
                isSessionRunning
                  ? "Sesi sedang berlangsung. Selesaikan sesi ini terlebih dahulu."
                  : isQuotaExhausted
                  ? "Kuota harian telah habis."
                  : "Mulai sesi baru"
              }
              className="w-full justify-start rounded-2xl text-xs gap-2 py-5 border-dashed border-primary/40 text-primary hover:bg-primary-soft/40 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="h-4 w-4" /> Mulai Sesi Konsultasi Baru
              {isSessionRunning ? (
                <span className="ml-auto text-[10px] text-amber-600 dark:text-amber-400 font-semibold">(Sesi sedang berlangsung)</span>
              ) : isQuotaExhausted ? (
                <span className="ml-auto text-[10px] opacity-60">(kuota habis)</span>
              ) : null}
            </Button>

            {loadingHistory ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                Memuat riwayat sesi konsultasi...
              </div>
            ) : historySessions.length === 0 ? (
              <div className="py-6 text-center text-xs text-muted-foreground">
                Belum ada riwayat sesi konsultasi terdahulu.
              </div>
            ) : (
              historySessions.map((s) => {
                const isActive = s.id === sessionId;
                return (
                  <div
                    key={s.id}
                    onClick={() => void handleSelectSessionFromHistory(s.id)}
                    className={`group flex items-center justify-between rounded-2xl border p-3.5 text-xs transition cursor-pointer ${
                      isActive
                        ? "border-primary bg-primary-soft/40 shadow-xs"
                        : "border-border/70 bg-card hover:bg-muted/60"
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0 pr-2">
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                        <MessageSquare className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-foreground truncate max-w-[220px]">
                            {s.title || "Konsultasi AI"}
                          </p>
                          {isActive && (
                            <span className="rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold text-primary-foreground">
                              Aktif
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                          {new Date(s.created_at).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => void handleDeleteHistorySession(s.id, e)}
                      className="h-8 w-8 rounded-xl text-muted-foreground opacity-70 hover:opacity-100 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      title="Hapus sesi ini"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Membership Pricing Upsell Modal */}
      <MembershipPricingModal open={pricingModalOpen} onOpenChange={setPricingModalOpen} />
    </div>
  );
}
