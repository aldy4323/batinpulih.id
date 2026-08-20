import { Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sparkles,
  Send,
  HeartHandshake,
  User as UserIcon,
  AlertCircle,
  Zap,
  RotateCcw,
  Trash2,
  Clock,
  Crown,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import {
  sendAIChatMessage,
  getRemainingResetTime,
  isNewDayWIB,
  getSessionLimit,
  getSessionSecondsRemaining,
  type ChatMessage,
} from "@/lib/ai-agent";
import {
  getActiveSessionId,
  setActiveSessionId,
  fetchAIMessagesForSession,
  deleteAISession,
  fetchUserActiveSession,
} from "@/lib/ai-session-store";

interface AIChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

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

const DEFAULT_WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  sender: "assistant",
  content:
    "Halo Sahabat, aku **Batin Pulih AI**. Aku hadir 24/7 untuk mendampingi dan mendengarkan keluh kesahmu di ruang aman yang tenang. 🌿\n\nBagaimana kondisi batin dan pikiranmu hari ini? Silakan ceritakan apa saja yang sedang membuat dadamu terasa berat atau sesak...",
  created_at: new Date().toISOString(),
};

export function AIChatDialog({ open, onOpenChange }: AIChatDialogProps) {
  const navigate = useNavigate();
  const { user, profile, isPremium, tierPlan, refresh } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([DEFAULT_WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const effectiveTier = tierPlan?.toLowerCase() || "free";
  const sessionLimit = getSessionLimit(effectiveTier);
  const isResetNeeded = isNewDayWIB(profile?.last_chat_reset);
  const currentDailyCount = isResetNeeded ? 0 : profile?.daily_chat_count || 0;
  const rawSessionStartedAt = isResetNeeded ? null : profile?.session_started_at;
  const resetInfo = getRemainingResetTime(profile?.last_chat_reset);
  const isSessionRunning = Boolean(
    rawSessionStartedAt && getSessionSecondsRemaining(rawSessionStartedAt, effectiveTier) > 0,
  );

  // Load persistent active session whenever dialog opens
  useEffect(() => {
    if (!open || !user?.id) return;
    const currentUserId = user.id;
    async function loadActiveSession() {
      let activeId = getActiveSessionId(currentUserId);
      if (!activeId) {
        const dbActiveSession = await fetchUserActiveSession(currentUserId);
        if (dbActiveSession?.id) {
          activeId = dbActiveSession.id;
          setActiveSessionId(activeId, currentUserId);
        }
      }
      if (activeId) {
        try {
          const storedMsgs = await fetchAIMessagesForSession(activeId, [], currentUserId);
          if (storedMsgs && storedMsgs.length > 0) {
            setSessionId(activeId);
            setMessages(
              storedMsgs.map((m) => ({
                id: m.id,
                sender: m.sender,
                content: m.content,
                created_at: m.created_at,
              })),
            );
          } else {
            setActiveSessionId(null, currentUserId);
            setSessionId(undefined);
          }
        } catch (e) {
          console.warn("Failed to load active chat session in dialog:", e);
        }
      } else {
        setSessionId(undefined);
        setMessages([DEFAULT_WELCOME_MESSAGE]);
      }
    }
    void loadActiveSession();
  }, [open, user?.id]);

  // Close limit modal and unlock chat when tier is upgraded
  const prevTierRef = useRef(effectiveTier);
  useEffect(() => {
    if (prevTierRef.current !== effectiveTier) {
      if (currentDailyCount < sessionLimit) {
        setLimitModalOpen(false);
      }
      prevTierRef.current = effectiveTier;
    }
  }, [effectiveTier, currentDailyCount, sessionLimit]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;

    const activeUserId = user?.id || "guest-user";
    const activeEmail = user?.email || profile?.email || undefined;
    const activeName =
      profile?.full_name ||
      user?.user_metadata?.full_name ||
      (user?.email ? user.email.split("@")[0] : undefined);

    if (currentDailyCount >= sessionLimit && !isSessionRunning) {
      setLimitModalOpen(true);
      return;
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
        if (!hasUserMsg) nextMsgs.push(res.userMessage);
        if (!hasAssistantMsg) nextMsgs.push(res.assistantMessage);
        return nextMsgs;
      });

      void refresh();
    } catch (err: unknown) {
      setMessages((prev) =>
        prev.filter((m) => m.id !== userMsgPlaceholder.id && m.id !== assistantTempId),
      );
      console.error("AI Dialog error:", err);
      const errorMessage = err instanceof Error ? err.message : "";
      if (errorMessage === "CHAT_LIMIT_EXHAUSTED") {
        setLimitModalOpen(true);
      } else {
        toast.error("Gagal mengirim pesan. Silakan coba beberapa saat lagi.");
      }
    } finally {
      setSending(false);
    }
  };

  const handleCreateNewSession = () => {
    if (isSessionRunning) {
      toast.error(
        "Sesi konsultasi sedang berlangsung. Selesaikan sesi ini terlebih dahulu sebelum memulai sesi baru.",
      );
      return;
    }
    if (currentDailyCount >= sessionLimit) {
      setLimitModalOpen(true);
      return;
    }
    setActiveSessionId(null, user?.id);
    setSessionId(undefined);
    setMessages([
      {
        ...DEFAULT_WELCOME_MESSAGE,
        id: "welcome-" + Date.now(),
        content:
          "Sesi konsultasi baru telah dimulai. Apa yang ingin kita refleksikan atau uraikan bersama saat ini? Saya siap mendengarkan. 🌿",
      },
    ]);
    toast.success("Sesi konsultasi baru dibuat.");
  };

  const handleDeleteSession = async () => {
    if (sessionId) {
      await deleteAISession(sessionId);
    }
    setActiveSessionId(null, user?.id);
    setSessionId(undefined);
    setMessages([
      {
        ...DEFAULT_WELCOME_MESSAGE,
        id: "welcome-" + Date.now(),
      },
    ]);
    setDeleteModalOpen(false);
    toast.success("Percakapan sesi ini berhasil dihapus.");
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl rounded-3xl p-0 overflow-hidden sm:max-h-[85vh] flex flex-col h-[600px]">
          {/* Header */}
          <DialogHeader className="p-4 sm:p-6 border-b border-border/70 bg-card flex flex-row items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
                <HeartHandshake className="h-5 w-5" />
              </span>
              <div>
                <DialogTitle className="font-display font-bold text-base sm:text-lg flex items-center gap-2">
                  Konsultasi Life Coach AI
                  <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-primary">
                    Empati R.A.S.A
                  </span>
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  {effectiveTier === "free"
                    ? `Sisa Sesi Hari Ini: ${Math.max(0, sessionLimit - currentDailyCount)}/${sessionLimit} (Reset 00:01 WIB)`
                    : `Paket ${effectiveTier.toUpperCase()} (${sessionLimit} Sesi/Hari · Reset 00:01 WIB)`}
                </DialogDescription>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCreateNewSession}
                disabled={currentDailyCount >= sessionLimit || isSessionRunning}
                className="rounded-full text-xs gap-1 h-8 px-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                title={
                  isSessionRunning
                    ? "Sesi konsultasi sedang berlangsung. Selesaikan sesi ini terlebih dahulu."
                    : "Buat Sesi Konsultasi Baru"
                }
              >
                <RotateCcw className="h-3.5 w-3.5" />{" "}
                <span className="hidden sm:inline">Sesi Baru</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteModalOpen(true)}
                className="rounded-full text-xs gap-1 h-8 px-2.5 border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-950/30"
                title="Hapus Chat Sesi Ini"
              >
                <Trash2 className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Hapus</span>
              </Button>
              {effectiveTier === "free" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onOpenChange(false);
                    navigate({ to: "/upgrade" });
                  }}
                  className="rounded-full text-xs font-semibold h-8 px-2.5 border-primary/30 text-primary hover:bg-primary-soft"
                >
                  <Zap className="h-3.5 w-3.5" /> Upgrade
                </Button>
              )}
            </div>
          </DialogHeader>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-muted/20">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.sender === "assistant" && (
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs">
                    <HeartHandshake className="h-4 w-4" />
                  </span>
                )}

                {m.sender === "assistant" && !m.content ? (
                  <div className="bg-card border border-border/70 rounded-2xl rounded-tl-none p-4 text-xs text-muted-foreground animate-pulse shadow-xs flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary animate-spin" />
                    <span>Life Coach AI sedang merespons dengan empati...</span>
                  </div>
                ) : (
                  <div
                    className={`max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      m.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-none shadow-sm"
                        : "bg-card border border-border/70 text-foreground rounded-tl-none shadow-sm"
                    }`}
                  >
                    <FormattedMessageContent content={m.content} />
                    {m.sender === "assistant" && m.id.startsWith("a-temp-") && (
                      <span className="inline-block ml-1 h-3.5 w-1.5 bg-primary animate-pulse rounded-xs align-middle" />
                    )}
                  </div>
                )}

                {m.sender === "user" && (
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground text-xs font-bold">
                    <UserIcon className="h-4 w-4" />
                  </span>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-4 border-t border-border/70 bg-card shrink-0">
            {currentDailyCount >= sessionLimit ? (
              <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-center text-xs text-amber-800 dark:text-amber-200 space-y-2">
                <p className="font-semibold flex items-center justify-center gap-1.5">
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  Limit {sessionLimit} sesi harian kamu sudah habis.
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Sesi baru terbuka otomatis pada pukul <strong>00:01 WIB</strong> (dalam{" "}
                  {resetInfo.formatted}).
                </p>
                {effectiveTier === "free" && (
                  <Button
                    size="sm"
                    onClick={() => {
                      onOpenChange(false);
                      navigate({ to: "/upgrade" });
                    }}
                    className="mt-1 rounded-full text-xs font-bold gap-1"
                  >
                    <Crown className="h-3.5 w-3.5" /> Upgrade Ke Premium Sekarang
                  </Button>
                )}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSend();
                }}
                className="flex items-center gap-2"
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ketik curahan hatimu di sini..."
                  className="rounded-full bg-muted/50 text-base sm:text-sm px-4"
                  disabled={sending}
                />
                <Button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="rounded-full h-10 w-10 p-0 shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Limit Modal Exceeded */}
      <Dialog open={limitModalOpen} onOpenChange={setLimitModalOpen}>
        <DialogContent className="max-w-md rounded-3xl p-6 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-500/10 text-rose-600">
            <AlertCircle className="h-7 w-7" />
          </div>
          <DialogTitle className="mt-4 font-display text-xl font-bold">
            Limit Sesi Harian Tercapai 🔒
          </DialogTitle>
          <DialogDescription className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">
            Limit <strong>{sessionLimit} sesi</strong> harian untuk paket{" "}
            <strong className="capitalize text-foreground">
              {effectiveTier === "free" ? "Gratis" : effectiveTier}
            </strong>{" "}
            kamu sudah tercapai. Sesi ini telah ditutup.
            <br />
            <br />
            Sesi baru akan otomatis terbuka kembali pada pukul <strong>
              00:01 WIB
            </strong> (dalam <strong>{resetInfo.formatted}</strong>).
          </DialogDescription>
          <div className="mt-6 flex flex-col gap-2">
            {effectiveTier === "free" && (
              <Button
                onClick={() => {
                  setLimitModalOpen(false);
                  onOpenChange(false);
                  navigate({ to: "/upgrade" });
                }}
                className="rounded-full py-5 text-xs font-bold gap-1.5"
              >
                <Crown className="h-4 w-4" /> Upgrade Ke Premium (Tanpa Menunggu)
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => setLimitModalOpen(false)}
              className="rounded-full text-xs"
            >
              Menunggu Reset Jam 00:01 WIB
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
    </>
  );
}
