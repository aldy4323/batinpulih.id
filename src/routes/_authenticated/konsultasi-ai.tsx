import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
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
  ArrowRight,
  Check,
  Copy,
  CheckCheck,
  Search,
  Filter,
  X,
  Calendar,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import {
  sendAIChatMessage,
  getRemainingResetTime,
  getMostRecentResetThresholdWIB,
  isNewDayWIB,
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

export const Route = createFileRoute("/_authenticated/konsultasi-ai")({
  head: () => ({
    meta: [
      { title: "Konsultasi Life Coach & Psikolog AI — batinpulih.id" },
      { name: "description", content: "Sesi konseling interaktif 24/7 dengan pendekatan R.A.S.A." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Konsultasi Life Coach & Psikolog AI — batinpulih.id" },
      {
        property: "og:description",
        content: "Pendampingan emosional privat dan profesional 24/7.",
      },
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

function FormattedMessageContent({ content }: { content: string }) {
  if (!content) return null;
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[\s\S]+?\*\*|\*[\s\S]+?\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push(content.substring(lastIndex, match.index));
    }

    const matchedStr = match[0];
    if (matchedStr.startsWith("**") && matchedStr.endsWith("**") && matchedStr.length >= 4) {
      parts.push(
        <strong key={match.index} className="font-semibold text-foreground dark:text-foreground">
          {matchedStr.slice(2, -2)}
        </strong>,
      );
    } else if (matchedStr.startsWith("*") && matchedStr.endsWith("*") && matchedStr.length >= 2) {
      parts.push(
        <em key={match.index} className="italic">
          {matchedStr.slice(1, -1)}
        </em>,
      );
    } else {
      parts.push(matchedStr);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < content.length) {
    parts.push(content.substring(lastIndex));
  }

  return <>{parts}</>;
}

function buildWelcomeMessage(
  tier: string,
  sessionNumber: number,
  totalSessions: number,
): ChatMessage {
  const duration = getSessionDurationMinutes(tier);
  const tierLabel = tier === "free" ? "Gratis" : tier.charAt(0).toUpperCase() + tier.slice(1);
  const sessionInfo =
    totalSessions > 0
      ? `**Sesi ${sessionNumber} dari ${totalSessions}** (${tierLabel})`
      : `Paket **${tierLabel}**`;

  return {
    id: "welcome-" + Date.now(),
    sender: "assistant",
    content: `Halo Sahabat, aku **Batin Pulih AI** 🌿

📌 ${sessionInfo} • Durasi **${duration} menit**

Bagaimana kondisi batin & pikiranmu hari ini? Ceritakan saja, aku siap mendengarkan. 💚`,
    created_at: new Date().toISOString(),
  };
}

function formatSecondsToMMSS(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatMessageTime(isoString?: string): string {
  if (!isoString)
    return new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function getTierBadgeColor(tier: string) {
  switch (tier.toLowerCase()) {
    case "starter":
      return "bg-amber-500/20 text-amber-700 dark:text-amber-300";
    case "basic":
      return "bg-blue-500/20 text-blue-700 dark:text-blue-300";
    case "premium":
      return "bg-violet-500/20 text-violet-700 dark:text-violet-300";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function KonsultasiAIPage() {
  const navigate = useNavigate();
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
  const [sessionActive, setSessionActive] = useState(false); // true once first msg sent
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState<number>(sessionDurationMin * 60);
  const [sessionEnded, setSessionEnded] = useState(false); // time expired flag

  const remainingSessionSecs = profile?.session_started_at
    ? getSessionSecondsRemaining(profile.session_started_at, effectiveTier)
    : 0;
  const isSessionStillActiveInDb = remainingSessionSecs > 0;
  const isResetNeeded = isNewDayWIB(profile?.last_chat_reset);

  const dbDailyCount =
    isResetNeeded && !isSessionStillActiveInDb ? 0 : profile?.daily_chat_count || 0;
  const currentDailyCount = dbDailyCount;
  const effectiveSessionStartedAt = isSessionStillActiveInDb
    ? profile?.session_started_at
    : isResetNeeded
      ? null
      : profile?.session_started_at;

  // Detect whether profile has an unexpired active session running in DB
  const isDbSessionActive = Boolean(
    effectiveSessionStartedAt &&
    getSessionSecondsRemaining(effectiveSessionStartedAt, effectiveTier) > 0,
  );

  // Session is running if state indicates active OR DB session is running, and not ended
  const isSessionRunning = (sessionActive || isDbSessionActive) && !sessionEnded;

  // The current session number being conducted or started
  const currentSessionNumber = useMemo(() => {
    return Math.min(dbDailyCount + 1, sessionLimit);
  }, [dbDailyCount, sessionLimit]);

  // Remaining new sessions available today
  const remainingSessions = Math.max(0, sessionLimit - dbDailyCount);

  // Quota is exhausted ONLY if user completed their daily limit AND no session is running!
  const isQuotaExhausted = dbDailyCount >= sessionLimit && !isSessionRunning;

  const resetInfo = getRemainingResetTime(profile?.last_chat_reset);

  useEffect(() => {
    if (isResetNeeded && !isSessionStillActiveInDb && user?.id) {
      void refresh();
    }
  }, [isResetNeeded, isSessionStillActiveInDb, user?.id, refresh]);

  // Midnight (00:01 WIB) reset notification & background sync listener
  const resetNotifiedRef = useRef<string | null>(null);
  useEffect(() => {
    const checkMidnightWIB = setInterval(() => {
      if (!profile?.last_chat_reset) return;
      const needsReset = isNewDayWIB(profile.last_chat_reset);
      const thresholdIso = getMostRecentResetThresholdWIB().toISOString();

      if (needsReset && resetNotifiedRef.current !== thresholdIso) {
        resetNotifiedRef.current = thresholdIso;
        toast.info(
          "✨ Hari baru telah tiba (00:01 WIB)! Kuota harian Anda telah diperbarui. Sesi live chat saat ini tetap berlanjut hingga durasi selesai.",
          { duration: 8000 },
        );
        if (user?.id) {
          void refresh();
        }
      }
    }, 10000);

    return () => clearInterval(checkMidnightWIB);
  }, [profile?.last_chat_reset, user?.id, refresh]);

  // Modals
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [sessionOpeningModal, setSessionOpeningModal] = useState(false);
  const [sessionClosingModal, setSessionClosingModal] = useState(false);
  const [historySessions, setHistorySessions] = useState<SessionWithProfile[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [frameworkModalOpen, setFrameworkModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Enhanced history modal state
  const [historySearchQuery, setHistorySearchQuery] = useState("");
  const [historyDateFilter, setHistoryDateFilter] = useState<
    "all" | "today" | "yesterday" | "week" | "month"
  >("all");
  const [historySortOrder, setHistorySortOrder] = useState<"newest" | "oldest">("newest");
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);

  const handleCopyMessage = (id: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Pesan disalin ke clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scrollToBottom = useCallback((smooth = true) => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: smooth ? "smooth" : "auto",
      });
    }
  }, []);

  // WhatsApp-style dynamic auto-resizing textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const newHeight = Math.min(textareaRef.current.scrollHeight, 120);
      textareaRef.current.style.height = `${Math.max(42, newHeight)}px`;
    }
  }, [input]);
  const sessionEndedRef = useRef(false);
  const isSendingRef = useRef(false);
  const hasWarned5MinRef = useRef(false);

  // Initialize welcome message
  useEffect(() => {
    const welcome = buildWelcomeMessage(effectiveTier, currentSessionNumber, sessionLimit);
    setMessages([welcome]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveTier, sessionLimit]);

  // Auto-listen to membership upgrade events and unlock chat automatically
  const prevTierRef = useRef(effectiveTier);
  useEffect(() => {
    const handleMembershipUpdate = () => {
      void refresh();
    };
    window.addEventListener("batin_pulih_membership_updated", handleMembershipUpdate);
    return () => {
      window.removeEventListener("batin_pulih_membership_updated", handleMembershipUpdate);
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
          `🎉 Keanggotaan Berhasil Di-upgrade ke Paket ${effectiveTier.toUpperCase()}! Live Chat Konsultasi AI kini terbuka kembali dengan ${remainingSessions} sisa sesi hari ini.`,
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
        let storedMsgs = await fetchAIMessagesForSession(
          targetSessionId,
          [user.id, `profile-session-${user.id}`],
          user.id,
        );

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
            })),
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
          if (!isRunning) {
            setSessionActive(false);
            setSessionEnded(false);
          }
          const sessionNum = isRunning
            ? Math.min(Math.max(1, dbDailyCount), sessionLimit)
            : Math.min(dbDailyCount + 1, sessionLimit);
          const welcome = buildWelcomeMessage(effectiveTier, sessionNum, sessionLimit);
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
      const sessionNum = Math.min(dbDailyCount + 1, sessionLimit);
      const welcome = buildWelcomeMessage(effectiveTier, sessionNum, sessionLimit);
      setMessages([welcome]);
    }
  }, [user?.id, profile?.session_started_at, effectiveTier, dbDailyCount, sessionLimit]);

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

  // Scroll messages container to bottom without scrolling window/body
  useEffect(() => {
    scrollToBottom(true);
  }, [messages, scrollToBottom]);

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
          { duration: 8000 },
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
    return () => {
      untrack();
    };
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
      toast.error(
        effectiveTier === "free"
          ? "Kuota sesi harian kamu telah habis. Silakan upgrade membership untuk sesi tambahan."
          : "Kuota sesi harian kamu telah habis. Silakan tunggu reset sesi jam 00:01 WIB.",
        effectiveTier === "free"
          ? {
              action: {
                label: "Upgrade",
                onClick: () => void navigate({ to: "/upgrade" }),
              },
            }
          : undefined,
      );
      return;
    }

    isSendingRef.current = true;
    const activeUserId = user?.id || "guest-user";
    const activeEmail = user?.email || profile?.email || undefined;
    const activeName =
      profile?.full_name ||
      user?.user_metadata?.full_name ||
      (user?.email ? user.email.split("@")[0] : undefined);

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
            prev.map((m) => (m.id === assistantTempId ? { ...m, content: accumulatedText } : m)),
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
            !(m.sender === "user" && m.content.trim() === res.userMessage.content.trim()),
        );

        const hasUserMsg = filtered.some(
          (m) =>
            m.id === res.userMessage.id ||
            (m.sender === "user" && m.content.trim() === res.userMessage.content.trim()),
        );
        const hasAssistantMsg = filtered.some(
          (m) =>
            m.id === res.assistantMessage.id ||
            (m.sender === "assistant" && m.content.trim() === res.assistantMessage.content.trim()),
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
      setMessages((prev) =>
        prev.filter((m) => m.id !== userMsgPlaceholder.id && m.id !== assistantTempId),
      );
      const errorMessage = err instanceof Error ? err.message : "";
      if (errorMessage === "CHAT_LIMIT_EXHAUSTED") {
        toast.error(
          effectiveTier === "free"
            ? "Kuota sesi harian kamu telah habis. Silakan upgrade membership untuk sesi tambahan."
            : "Kuota sesi harian kamu telah habis. Silakan tunggu reset sesi jam 00:01 WIB.",
          effectiveTier === "free"
            ? {
                action: {
                  label: "Upgrade",
                  onClick: () => void navigate({ to: "/upgrade" }),
                },
              }
            : undefined,
        );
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
      toast.error(
        "Sesi konsultasi sedang berlangsung. Selesaikan sesi ini terlebih dahulu sebelum memulai sesi baru.",
      );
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
    const welcome = buildWelcomeMessage(effectiveTier, currentSessionNumber, sessionLimit);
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
      await endConsultationSession(user.id, dbDailyCount);
      await refresh();
    }
    const welcome = buildWelcomeMessage(effectiveTier, currentSessionNumber, sessionLimit);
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
          })),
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
    setDeletingSessionId(targetSessionId);
  };

  const confirmDeleteHistorySession = async (targetSessionId: string) => {
    await deleteAISession(targetSessionId);
    setHistorySessions((prev) => prev.filter((s) => s.id !== targetSessionId));
    if (sessionId === targetSessionId) {
      setActiveSessionId(null, user?.id);
      setSessionId(undefined);
      const welcome = buildWelcomeMessage(effectiveTier, currentSessionNumber, sessionLimit);
      setMessages([welcome]);
    }
    setDeletingSessionId(null);
    toast.success("Sesi berhasil dihapus.");
  };

  // Filter and sort history sessions
  const filteredHistorySessions = useMemo(() => {
    let filtered = [...historySessions];

    // Apply search filter
    if (historySearchQuery.trim()) {
      const query = historySearchQuery.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.title.toLowerCase().includes(query) ||
          s.profiles?.full_name?.toLowerCase().includes(query) ||
          s.profiles?.email?.toLowerCase().includes(query),
      );
    }

    // Apply date filter
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    if (historyDateFilter !== "all") {
      filtered = filtered.filter((s) => {
        const sessionDate = new Date(s.created_at);
        switch (historyDateFilter) {
          case "today":
            return sessionDate >= today;
          case "yesterday":
            return sessionDate >= yesterday && sessionDate < today;
          case "week":
            return sessionDate >= weekAgo;
          case "month":
            return sessionDate >= monthAgo;
          default:
            return true;
        }
      });
    }

    // Apply sort order
    filtered.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return historySortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

    return filtered;
  }, [historySessions, historySearchQuery, historyDateFilter, historySortOrder]);

  // Timer bar percentage
  const timerPercent = sessionActive
    ? Math.max(0, (sessionSecondsLeft / (sessionDurationMin * 60)) * 100)
    : 100;

  const timerUrgent = sessionSecondsLeft <= 300 && sessionActive; // last 5 minutes

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full max-w-4xl mx-auto space-y-1 sm:space-y-1.5 pb-0 overflow-hidden overscroll-none">
      {/* Streamlined Clean Top Navigation */}
      <div className="flex items-center justify-between gap-2 px-1 shrink-0 text-xs">
        <Link
          to="/app"
          className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground hover:text-primary transition"
        >
          <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">Kembali ke Beranda</span>
          <span className="sm:hidden">Kembali</span>
        </Link>

        <button
          onClick={() => setFrameworkModalOpen(true)}
          className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground hover:text-foreground bg-muted/60 hover:bg-muted px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border border-border/60 transition cursor-pointer text-[11px] sm:text-xs"
        >
          <Info className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="hidden sm:inline">Info Framework R.A.S.A</span>
          <span className="sm:hidden">Info R.A.S.A</span>
        </button>
      </div>

      {/* Hero Focus Consultation Workspace (WhatsApp Style Layout) */}
      <section className="flex-1 min-h-0 rounded-none sm:rounded-3xl border-x-0 sm:border border-border/70 bg-card shadow-xs overflow-hidden flex flex-col transition-all w-full max-w-full">
        {/* Workspace Primary Header Bar */}
        <div className="px-2.5 sm:px-4 py-2 sm:py-2.5 border-b border-border/60 bg-card/95 backdrop-blur flex items-center justify-between gap-1.5 shrink-0 overflow-hidden min-w-0">
          {/* Left: AI Profile Avatar & Info */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="relative grid h-8 w-8 sm:h-9 sm:w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-xs">
              <HeartHandshake className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              <span
                className={`absolute bottom-0 right-0 h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full border-2 border-card ${
                  sessionActive && !sessionEnded
                    ? "bg-emerald-500 animate-pulse"
                    : isQuotaExhausted
                      ? "bg-rose-500"
                      : "bg-emerald-500"
                }`}
                title={sessionActive && !sessionEnded ? "Sesi Aktif" : "Siap Konsultasi"}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1 min-w-0">
                <h1 className="font-display text-xs sm:text-sm font-bold text-foreground truncate">
                  <span className="hidden sm:inline">Life Coach & Psikolog AI</span>
                  <span className="sm:hidden">Life Coach AI</span>
                </h1>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[9px] sm:text-[10px] font-bold shrink-0 ${getTierBadgeColor(
                    effectiveTier,
                  )}`}
                >
                  {effectiveTier === "free"
                    ? "Gratis"
                    : effectiveTier.charAt(0).toUpperCase() + effectiveTier.slice(1)}
                </span>
              </div>
              <p className="text-[9px] sm:text-xs text-muted-foreground flex items-center gap-1 truncate">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block shrink-0" />
                <span className="truncate">Online • Terenkripsi & Privat</span>
              </p>
            </div>
          </div>

          {/* Right: Quick Action Controls */}
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleOpenHistory()}
              title="Riwayat Chat"
              className="h-7 w-7 sm:h-8 sm:w-auto rounded-full text-xs p-0 sm:px-2.5 gap-1.5 border-border/80 text-muted-foreground hover:text-foreground hover:bg-muted shrink-0"
            >
              <History className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="hidden sm:inline">Riwayat</span>
            </Button>

            {isSessionRunning && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleEndSession()}
                className="h-7 sm:h-8 rounded-full text-[11px] sm:text-xs px-2 sm:px-3 gap-1 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 font-bold shadow-2xs shrink-0"
                title="Selesaikan Sesi Konsultasi"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span className="hidden sm:inline">Akhiri Sesi</span>
                <span className="sm:hidden">Akhiri</span>
              </Button>
            )}

            <Button
              variant="outline"
              size="icon"
              onClick={handleCreateNewSession}
              disabled={isQuotaExhausted || isSessionRunning}
              title={isSessionRunning ? "Sesi sedang berlangsung." : "Mulai Sesi Baru"}
              className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border-border/80 text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setDeleteModalOpen(true)}
              title="Hapus Chat Sesi Ini"
              className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border-rose-200/80 text-rose-600 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-950/30 shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Workspace Secondary Status Strip (Quota, Timer & Plan) */}
        <div className="px-2.5 sm:px-4 py-1 sm:py-1.5 bg-muted/30 border-b border-border/50 backdrop-blur flex items-center justify-between gap-1.5 shrink-0 text-[11px] sm:text-xs text-muted-foreground overflow-hidden">
          {/* Quota & Session Badge */}
          <div className="flex items-center gap-1 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background/90 border border-border/70 text-[10px] sm:text-[11px] font-medium text-foreground shadow-2xs truncate">
              <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-primary shrink-0" />
              <span className="truncate">
                {isSessionRunning ? (
                  <span>
                    Sesi{" "}
                    <strong className="text-primary">
                      {currentSessionNumber}/{sessionLimit}
                    </strong>{" "}
                    Aktif
                  </span>
                ) : (
                  <span>
                    <span className="hidden sm:inline">Sisa Sesi Hari Ini: </span>
                    <span className="sm:hidden">Sisa: </span>
                    <strong className={isQuotaExhausted ? "text-rose-600" : "text-primary"}>
                      {remainingSessions}/{sessionLimit}
                    </strong>
                  </span>
                )}
              </span>
            </span>
          </div>

          {/* Right Status: Active Countdown Timer & Upgrade */}
          <div className="flex items-center gap-1.5 shrink-0">
            {sessionActive && !sessionEnded ? (
              <div
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-mono font-bold shadow-2xs ${
                  timerUrgent
                    ? "bg-rose-500/15 border border-rose-500/40 text-rose-600 animate-pulse"
                    : "bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                }`}
              >
                <Timer className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                <span>{formatSecondsToMMSS(sessionSecondsLeft)}</span>
              </div>
            ) : (
              <span className="hidden sm:inline-block text-[11px] text-muted-foreground/80">
                Sesi {sessionDurationMin} Menit
              </span>
            )}

            {effectiveTier === "free" && (
              <Link to="/upgrade" className="inline-block shrink-0">
                <Button
                  size="sm"
                  className="h-5 sm:h-6 rounded-full text-[9px] sm:text-[10px] font-bold gap-0.5 sm:gap-1 px-2 sm:px-2.5 shadow-2xs bg-amber-500 hover:bg-amber-600 text-white border-0"
                >
                  <Zap className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-current" /> Upgrade
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* 5-Minute Timer Warning Alert Banner */}
        {timerUrgent && (
          <div className="bg-amber-500/15 border-b border-amber-500/30 px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-amber-800 dark:text-amber-200 flex items-center justify-between animate-pulse shrink-0">
            <span className="flex items-center gap-1.5 truncate">
              <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="truncate">
                ⏰ Sesi tersisa <strong>5 menit lagi</strong> (
                {formatSecondsToMMSS(sessionSecondsLeft)}).
              </span>
            </span>
          </div>
        )}

        {/* Messages Feed (WhatsApp Style Chat Canvas) */}
        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto p-2.5 sm:p-4 space-y-3 bg-slate-100/60 dark:bg-zinc-950/40 relative scroll-smooth overflow-x-hidden w-full max-w-full"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2.5 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.sender === "assistant" && (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground text-xs font-bold shadow-xs mt-1">
                  <HeartHandshake className="h-4.5 w-4.5" />
                </span>
              )}

              <div className={`relative max-w-[85%] sm:max-w-[78%] space-y-1 group`}>
                {m.sender === "assistant" && !m.content ? (
                  <div className="bg-card border border-border/70 rounded-2xl rounded-tl-xs p-3.5 text-xs text-muted-foreground animate-pulse shadow-xs flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary animate-spin" />
                    <span>Life Coach AI sedang menyerap & merespons dengan empati...</span>
                  </div>
                ) : (
                  <div
                    className={`rounded-2xl p-3 sm:p-3.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-xs relative ${
                      m.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-xs"
                        : "bg-card border border-border/70 text-foreground rounded-tl-xs"
                    }`}
                  >
                    {m.sender === "assistant" && (
                      <div className="text-[10px] font-semibold text-primary mb-1 pb-0.5 border-b border-border/40 flex items-center justify-between">
                        <span>Life Coach & Psikolog AI</span>
                      </div>
                    )}

                    <div>
                      <FormattedMessageContent content={m.content} />
                      {m.sender === "assistant" && m.id.startsWith("a-temp-") && (
                        <span className="inline-block ml-1 h-3.5 w-1.5 bg-primary animate-pulse rounded-xs align-middle" />
                      )}
                    </div>

                    {/* Timestamp & Meta footer (WhatsApp style) */}
                    <div className="flex items-center justify-end gap-1.5 mt-1 pt-0.5">
                      {m.sender === "assistant" && (
                        <button
                          onClick={() => handleCopyMessage(m.id, m.content)}
                          className="opacity-0 group-hover:opacity-100 transition text-[10px] text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5 mr-auto cursor-pointer"
                          title="Salin Pesan"
                        >
                          {copiedId === m.id ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      )}
                      <span
                        className={`text-[10px] font-sans ${
                          m.sender === "user"
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground/70"
                        }`}
                      >
                        {formatMessageTime(m.created_at)}
                      </span>
                      {m.sender === "user" && (
                        <CheckCheck className="h-3.5 w-3.5 text-primary-foreground/90 inline" />
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          <div id="messages-bottom-anchor" />
        </div>

        {/* Input Box Area / Quick Prompts / Closed Session Cards */}
        <div className="p-2 sm:p-3 border-t border-border/60 bg-card backdrop-blur shrink-0 mt-auto">
          {messages.length <= 2 && !sessionEnded && !isQuotaExhausted && (
            <div className="mb-2 space-y-1">
              <p className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1 px-1">
                <HelpCircle className="h-3 w-3 text-primary" /> Topik Refleksi Cepat:
              </p>
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {QUICK_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => void handleSend(prompt)}
                    disabled={sending || isQuotaExhausted || sessionEnded}
                    className="shrink-0 rounded-full border border-border/70 bg-background px-3 py-1 text-[11px] text-foreground transition hover:border-primary hover:bg-primary-soft/50 cursor-pointer disabled:opacity-50 shadow-2xs"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isQuotaExhausted || (sessionEnded && remainingSessions <= 0) ? (
            <div className="rounded-2xl bg-linear-to-br from-rose-500/10 via-amber-500/5 to-background border border-rose-500/25 p-4 sm:p-5 text-center space-y-3 shadow-xs">
              <div className="mx-auto grid h-10 w-10 place-items-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <XCircle className="h-5 w-5" />
              </div>

              <div className="space-y-1 max-w-xl mx-auto">
                <div className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300">
                  <span>🔴 Sesi Tertutup • Limit Harian Tercapai</span>
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-foreground">
                  Sesi Konsultasi Harian Selesai & Tertutup 🔒
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Kamu telah menggunakan limit sesi konsultasi harian untuk paket{" "}
                  <strong className="text-foreground capitalize">
                    {effectiveTier === "free" ? "Gratis" : effectiveTier}
                  </strong>{" "}
                  ({currentDailyCount}/{sessionLimit} sesi). Sesi baru akan terbuka secara otomatis
                  pada pukul <strong className="text-foreground">00:01 WIB</strong>.
                </p>
              </div>

              {/* Reset Countdown Pill */}
              <div className="inline-flex items-center justify-center gap-2 rounded-2xl bg-card border border-border/80 px-3.5 py-2 text-xs font-semibold text-foreground shadow-2xs">
                <Clock className="h-3.5 w-3.5 text-primary animate-pulse" />
                <span>
                  Menunggu Reset Sesi Jam 00:01 WIB (dalam{" "}
                  <strong className="text-primary">{resetInfo.formatted}</strong>)
                </span>
              </div>

              {/* Upgrade Membership CTA */}
              {effectiveTier === "free" && (
                <div className="pt-2 flex items-center justify-center max-w-md mx-auto">
                  <Link to="/upgrade">
                    <Button className="w-full sm:w-auto rounded-full font-bold bg-amber-500 hover:bg-amber-600 text-white gap-2 shadow-sm text-xs h-9 px-5 cursor-pointer">
                      <Crown className="h-4 w-4" /> Upgrade Membership Sekarang
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          ) : sessionEnded ? (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 text-center space-y-3">
              <div className="flex items-center justify-center gap-1.5">
                <XCircle className="h-4.5 w-4.5 text-amber-500" />
                <p className="text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-200">
                  Waktu Sesi {sessionDurationMin} Menit Telah Berakhir
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Sesi konsultasi ini telah selesai. Kamu masih memiliki{" "}
                <strong className="text-foreground">{remainingSessions} sesi</strong> tersisa hari
                ini.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1">
                <Button
                  onClick={handleCreateNewSession}
                  disabled={isQuotaExhausted}
                  className="w-full sm:w-auto rounded-full text-xs font-bold h-9 px-4"
                >
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  Mulai Sesi Baru
                </Button>
                {effectiveTier === "free" && (
                  <Button
                    onClick={() => void navigate({ to: "/upgrade" })}
                    className="w-full sm:w-auto rounded-full text-xs font-bold h-9 px-4 bg-amber-500 hover:bg-amber-600 text-white gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Crown className="h-3.5 w-3.5" /> Upgrade Membership
                  </Button>
                )}
              </div>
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
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onFocus={() => {
                  scrollToBottom(false);
                }}
                placeholder={
                  sessionActive
                    ? "Lanjutkan curahan hatimu di sini..."
                    : "Tuliskan curahan hati atau hal yang sedang kamu rasakan di sini..."
                }
                rows={1}
                className="flex-1 min-h-[42px] max-h-[120px] resize-none rounded-[22px] bg-muted/40 hover:bg-muted/60 focus:bg-background border border-border/70 focus:border-primary/60 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-hidden px-4 py-2.5 text-base sm:text-sm text-foreground placeholder:text-muted-foreground/70 transition-[background-color,border-color] leading-relaxed scrollbar-none shadow-2xs"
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
                className="h-10 w-10 sm:h-11 sm:w-11 rounded-full p-0 grid place-items-center bg-primary text-primary-foreground shadow-sm hover:scale-[1.04] active:scale-90 transition shrink-0 border-0 disabled:opacity-40 disabled:hover:scale-100 mb-0.5"
                title="Kirim pesan"
              >
                <Send className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
              </Button>
            </form>
          )}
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
                Pendekatan Konsultasi & Life Coaching Batin Pulih AI
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5 text-xs text-muted-foreground leading-relaxed">
            <p className="bg-muted/50 p-3 rounded-2xl border border-border/60 text-foreground">
              Konsultasi AI ini dirancang khusus dengan metodologi psikologi R.A.S.A untuk ruang
              aman berefleksi:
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
                <span>
                  Membantu merangkum & memetakan akar masalah batin yang sedang kamu rasakan.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-primary shrink-0">A — Ask:</span>
                <span>
                  Mengajukan pertanyaan reflektif untuk membantumu menemukan kedamaian & solusi
                  mandiri.
                </span>
              </li>
            </ul>
          </div>

          <div className="mt-5 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">🔒 Terenkripsi & 100% Privat</span>
            <Button
              size="sm"
              className="rounded-full text-xs font-semibold"
              onClick={() => setFrameworkModalOpen(false)}
            >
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
              {effectiveTier === "free"
                ? "Paket Gratis"
                : `Paket ${effectiveTier.charAt(0).toUpperCase() + effectiveTier.slice(1)}`}{" "}
              — {sessionDurationMin} menit / sesi · {sessionLimit} sesi / hari
            </span>
            Timer <strong>{sessionDurationMin} menit</strong> akan berjalan sejak kamu mengirim
            pesan pertama. Gunakan waktu ini sebaik mungkin untuk berefleksi dan bercerita dengan
            terbuka.
            <br />
            <br />
            Ruang ini bersifat <strong>privat, aman, dan tanpa penghakiman</strong>. Aku siap
            mendengarkan.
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
            Terima kasih sudah meluangkan <strong>{sessionDurationMin} menit</strong> untuk dirimu
            sendiri hari ini. Setiap langkah refleksi adalah bagian penting dari perjalanan
            pemulihanmu.
          </DialogDescription>

          {/* 1-on-1 Counselor Pop-up Promo */}
          <div className="mt-4 rounded-2xl border border-primary/20 bg-primary-soft/40 p-4 text-left shadow-xs">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground mt-0.5">
                <MessageCircleHeart className="h-5 w-5" />
              </span>
              <div className="flex-1 min-w-0">
                <h4 className="font-display text-xs sm:text-sm font-bold text-foreground">
                  Butuh Pendampingan Langsung Bersama Konselor Manusia?
                </h4>
                <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 leading-relaxed">
                  Jadwalkan sesi Private 1-on-1 bersama Certified Coach Batin Pulih.
                </p>
                <Link to="/mentoring" onClick={() => setSessionClosingModal(false)}>
                  <Button
                    size="sm"
                    className="mt-3 w-full rounded-full text-xs font-semibold gap-1.5 shadow-xs"
                  >
                    Lihat Sesi 1-on-1 <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-2xl bg-muted/50 p-3 text-xs text-muted-foreground text-center">
            Sisa sesi hari ini:{" "}
            <strong className="text-foreground">{remainingSessions} sesi</strong> · Reset jam{" "}
            <strong>00:01 WIB</strong> ({resetInfo.formatted} lagi)
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {effectiveTier === "free" && (
              <Button
                className="w-full rounded-full font-bold text-xs bg-amber-500 hover:bg-amber-600 text-white gap-1.5 shadow-xs py-2.5 cursor-pointer"
                onClick={() => {
                  setSessionClosingModal(false);
                  void navigate({ to: "/upgrade" });
                }}
              >
                <Crown className="h-4 w-4 text-white" /> Upgrade Membership (Durasi & Sesi Lebih
                Banyak)
              </Button>
            )}

            {!isQuotaExhausted && (
              <Button
                variant="outline"
                className="w-full rounded-full font-semibold text-xs py-2.5"
                onClick={() => {
                  setSessionClosingModal(false);
                  handleCreateNewSession();
                }}
              >
                <RotateCcw className="mr-1.5 h-4 w-4" /> Mulai Sesi Baru ({remainingSessions} Sesi
                Tersisa)
              </Button>
            )}

            <Button
              variant="ghost"
              className="w-full rounded-full text-xs text-muted-foreground"
              onClick={() => setSessionClosingModal(false)}
            >
              Tutup & Kembali
            </Button>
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
            Apakah kamu yakin ingin menghapus seluruh percakapan pada sesi konsultasi ini? Catatan
            chat ini akan dibersihkan.
          </DialogDescription>
          <div className="mt-6 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteModalOpen(false)}
              className="rounded-full text-xs"
            >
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

      {/* Session History Modal - Enhanced with Search & Filter */}
      <Dialog
        open={historyModalOpen}
        onOpenChange={(open) => {
          setHistoryModalOpen(open);
          if (!open) {
            setHistorySearchQuery("");
            setHistoryDateFilter("all");
            setHistorySortOrder("newest");
            setDeletingSessionId(null);
          }
        }}
      >
        <DialogContent className="max-w-2xl rounded-3xl p-6 max-h-[85vh] flex flex-col">
          <DialogHeader className="text-left pb-3 border-b border-border/60">
            <DialogTitle className="font-display text-lg font-bold flex items-center gap-2">
              <History className="h-5 w-5 text-primary" /> Riwayat Sesi Konsultasi AI
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Pilih sesi terdahulu untuk melihat kembali percakapan atau buat sesi baru.
            </DialogDescription>
          </DialogHeader>

          {/* Search & Filter Controls */}
          <div className="space-y-2.5 pt-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={historySearchQuery}
                onChange={(e) => setHistorySearchQuery(e.target.value)}
                placeholder="Cari berdasarkan judul atau nama..."
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border/70 bg-muted/40 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition"
              />
              {historySearchQuery && (
                <button
                  onClick={() => setHistorySearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Filter Pills Row */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Date Filter */}
              <div className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                <select
                  value={historyDateFilter}
                  onChange={(e) => setHistoryDateFilter(e.target.value as any)}
                  className="text-xs px-2.5 py-1.5 rounded-lg border border-border/70 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
                >
                  <option value="all">Semua Waktu</option>
                  <option value="today">Hari Ini</option>
                  <option value="yesterday">Kemarin</option>
                  <option value="week">Minggu Ini</option>
                  <option value="month">Bulan Ini</option>
                </select>
              </div>

              {/* Sort Order */}
              <div className="flex items-center gap-1">
                <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                <select
                  value={historySortOrder}
                  onChange={(e) => setHistorySortOrder(e.target.value as any)}
                  className="text-xs px-2.5 py-1.5 rounded-lg border border-border/70 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
                >
                  <option value="newest">Terbaru</option>
                  <option value="oldest">Terlama</option>
                </select>
              </div>

              {/* Results Count */}
              {filteredHistorySessions.length > 0 && (
                <span className="ml-auto text-xs text-muted-foreground bg-muted/60 px-2.5 py-1 rounded-full">
                  {filteredHistorySessions.length} sesi
                </span>
              )}
            </div>
          </div>

          {/* Sessions List */}
          <div className="mt-4 space-y-3 flex-1 overflow-y-auto pr-1">
            {/* Create New Session Button */}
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
              className="w-full justify-start rounded-2xl text-xs gap-2 py-5 border-dashed border-2 border-primary/40 text-primary hover:bg-primary-soft/40 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="h-4 w-4" /> Mulai Sesi Konsultasi Baru
              {isSessionRunning ? (
                <span className="ml-auto text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                  (Sesi sedang berlangsung)
                </span>
              ) : isQuotaExhausted ? (
                <span className="ml-auto text-[10px] opacity-60">(kuota habis)</span>
              ) : null}
            </Button>

            {/* Loading State with Skeleton */}
            {loadingHistory ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-border/70 bg-card p-3.5 animate-pulse"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-xl bg-muted" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-muted rounded w-3/4" />
                        <div className="h-2.5 bg-muted rounded w-1/2" />
                      </div>
                      <div className="h-8 w-8 rounded-xl bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredHistorySessions.length === 0 ? (
              /* Empty State */
              <div className="py-12 text-center space-y-3">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-muted/60 text-muted-foreground">
                  <MessageSquare className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-sm text-foreground">
                    {historySearchQuery || historyDateFilter !== "all"
                      ? "Tidak Ada Sesi yang Cocok"
                      : "Belum Ada Riwayat Sesi"}
                  </h3>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    {historySearchQuery || historyDateFilter !== "all"
                      ? "Coba ubah filter atau kata kunci pencarian."
                      : "Riwayat percakapan konsultasi AI kamu akan muncul di sini setelah memulai sesi pertama."}
                  </p>
                </div>
              </div>
            ) : (
              /* Session Items */
              filteredHistorySessions.map((s) => {
                const isActive = s.id === sessionId;
                const isDeleting = deletingSessionId === s.id;
                return (
                  <div
                    key={s.id}
                    className={`group relative rounded-2xl border p-3.5 text-xs transition ${
                      isActive
                        ? "border-primary bg-primary-soft/40 shadow-xs"
                        : "border-border/70 bg-card hover:bg-muted/60"
                    } ${isDeleting ? "ring-2 ring-rose-500/50" : ""}`}
                  >
                    {isDeleting ? (
                      /* Delete Confirmation Overlay */
                      <div className="absolute inset-0 bg-background/95 backdrop-blur-sm rounded-2xl flex items-center justify-center gap-2 z-10">
                        <p className="text-xs font-semibold text-foreground">Hapus sesi ini?</p>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => void confirmDeleteHistorySession(s.id)}
                          className="h-7 px-3 text-xs rounded-lg"
                        >
                          Ya, Hapus
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDeletingSessionId(null)}
                          className="h-7 px-3 text-xs rounded-lg"
                        >
                          Batal
                        </Button>
                      </div>
                    ) : (
                      <div
                        onClick={() => void handleSelectSessionFromHistory(s.id)}
                        className="flex items-center justify-between cursor-pointer"
                      >
                        <div className="flex items-start gap-3 min-w-0 pr-2 flex-1">
                          <span
                            className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                          >
                            <MessageSquare className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 space-y-0.5 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-foreground truncate max-w-[280px]">
                                {s.title || "Konsultasi AI"}
                              </p>
                              {isActive && (
                                <span className="rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold text-primary-foreground shrink-0">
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
                          className="h-8 w-8 rounded-xl text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-opacity shrink-0"
                          title="Hapus sesi ini"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
