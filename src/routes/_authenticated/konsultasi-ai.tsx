import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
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
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { sendAIChatMessage, getRemainingResetTime, type ChatMessage } from "@/lib/ai-agent";
import { getActiveSessionId, setActiveSessionId, fetchAIMessagesForSession, deleteAISession, trackConsultationPresence } from "@/lib/ai-session-store";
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

const DEFAULT_WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  sender: "assistant",
  content: "Halo Sahabat, aku Teman Pulih AI — representasi digital dari Aldi Wonk Aksan (Professional Life Coach & Certified Clinical Hypnotherapist). Aku hadir 24/7 untuk mendampingi dan mendengarkan keluh kesahmu di ruang aman yang tenang tanpa penghakiman ini. 🌿\n\nBagaimana kondisi batin dan pikiranmu hari ini? Silakan ceritakan apa saja yang sedang membuat dadamu terasa berat atau sesak...",
  created_at: new Date().toISOString(),
};

function KonsultasiAIPage() {
  const { user, profile, refresh } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([DEFAULT_WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isFreeUser = profile?.tier_plan === "free" || !profile?.tier_plan;
  const currentDailyCount = profile?.daily_chat_count || 0;
  const resetInfo = getRemainingResetTime(profile?.last_chat_reset);

  // Load persistent active session on mount
  useEffect(() => {
    async function loadActiveSession() {
      const activeId = getActiveSessionId();
      if (activeId) {
        try {
          const storedMsgs = await fetchAIMessagesForSession(activeId);
          if (storedMsgs && storedMsgs.length > 0) {
            setSessionId(activeId);
            setMessages(storedMsgs.map((m) => ({
              id: m.id,
              sender: m.sender,
              content: m.content,
              created_at: m.created_at,
            })));
          }
        } catch (e) {
          console.warn("Failed to load persistent active chat session:", e);
        }
      }
    }
    void loadActiveSession();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── Supabase Realtime Presence & Live Messages: aktif sejak halaman dibuka (cross-browser) ──
  useEffect(() => {
    if (!user) return;

    const untrack = trackConsultationPresence({
      // Gunakan real sessionId jika sudah ada, atau ID sementara
      sessionId: sessionId || `pending-${user.id.slice(0, 8)}`,
      userId: user.id,
      userName: profile?.full_name || user.email?.split("@")[0] || "Pengguna",
      userEmail: user.email || profile?.email || "",
      messages: messages.map((m) => ({
        id: m.id,
        session_id: sessionId || `pending-${user.id.slice(0, 8)}`,
        sender: m.sender,
        content: m.content,
        created_at: m.created_at,
      })),
    });

    return () => {
      untrack();
    };
  }, [user?.id, sessionId, profile?.full_name, profile?.email, messages]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || sending) return;

    const activeUserId = user?.id || "guest-user";
    const activeEmail = user?.email || profile?.email || undefined;
    const activeName = profile?.full_name || user?.user_metadata?.full_name || (user?.email ? user.email.split("@")[0] : undefined);

    if (isFreeUser && currentDailyCount >= 5) {
      setPricingModalOpen(true);
      return;
    }

    if (!textToSend) setInput("");
    setSending(true);

    try {
      const res = await sendAIChatMessage({
        sessionId,
        userId: activeUserId,
        userEmail: activeEmail,
        userName: activeName,
        userContent: text,
        history: messages,
      });

      setSessionId(res.sessionId);
      setActiveSessionId(res.sessionId);
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
      void refresh();
    } catch (err: unknown) {
      console.error("AI Consultation error:", err);
      const errorMessage = err instanceof Error ? err.message : "";
      if (errorMessage === "CHAT_LIMIT_EXHAUSTED") {
        setPricingModalOpen(true);
      } else {
        toast.error("Gagal mengirim pesan. Silakan coba beberapa saat lagi.");
      }
    } finally {
      setSending(false);
    }
  };

  const handleCreateNewSession = () => {
    setActiveSessionId(null);
    setSessionId(undefined);
    setMessages([
      {
        ...DEFAULT_WELCOME_MESSAGE,
        id: "welcome-" + Date.now(),
        content: "Sesi konsultasi baru telah dimulai. Apa yang ingin kita refleksikan atau uraikan bersama saat ini? Saya siap mendengarkan. 🌿",
      },
    ]);
    toast.success("Sesi konsultasi baru dibuat.");
  };

  const handleDeleteSession = async () => {
    if (sessionId) {
      await deleteAISession(sessionId);
    }
    setActiveSessionId(null);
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
    <div className="space-y-6 pb-8">
      {/* Navigation Breadcrumb */}
      <div>
        <Link
          to="/app"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
        </Link>
      </div>

      {/* Header Banner */}
      <section className="rounded-3xl border border-primary/20 bg-linear-to-br from-primary-soft/50 via-card to-background p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-md">
              <HeartHandshake className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="rounded-full bg-primary/10 px-3 py-0.5 text-[10px] font-bold text-primary">
                  R.A.S.A Framework
                </span>
                <span className="rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-3 py-0.5 text-[10px] font-bold">
                  24/7 Aktif
                </span>
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold text-foreground">
                Konsultasi Life Coach & Psikolog AI
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Ruang refleksi & pemulihan emosional mandiri yang tenang, privat, dan tanpa penghakiman.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCreateNewSession}
              className="rounded-full text-xs gap-1.5 border-border/80 hover:bg-muted"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Sesi Baru
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteModalOpen(true)}
              className="rounded-full text-xs gap-1.5 border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <Trash2 className="h-3.5 w-3.5" /> Hapus Chat
            </Button>
            {isFreeUser && (
              <Button
                size="sm"
                onClick={() => setPricingModalOpen(true)}
                className="rounded-full text-xs font-semibold gap-1.5 shadow-sm"
              >
                <Zap className="h-3.5 w-3.5" /> Upgrade
              </Button>
            )}
          </div>
        </div>

        {/* Quota & Status Bar */}
        <div className="mt-4 pt-4 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <span>
              Status Sesi:{" "}
              <strong className="text-foreground">
                {isFreeUser
                  ? `Gratis (${Math.min(currentDailyCount, 5)}/5 kuota • Reset setiap 5 jam)`
                  : "Unlimited Membership Active"}
              </strong>
            </span>
          </div>
          <span className="hidden sm:inline-block text-[11px] opacity-80">
            Pendampingan Berbasis Psikologi Emosi & Refleksi
          </span>
        </div>
      </section>

      {/* Main Chat Workspace */}
      <section className="rounded-3xl border border-border/70 bg-card shadow-sm overflow-hidden flex flex-col min-h-[500px]">
        {/* Workspace Top Bar */}
        <div className="px-5 py-3.5 border-b border-border/60 bg-muted/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-display text-xs font-bold text-foreground">
              Ruang Konsultasi Privat
            </span>
          </div>
          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Terenkripsi & Privat
          </span>
        </div>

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
                <div
                  className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    m.sender === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-none shadow-sm"
                      : "bg-card border border-border/70 text-foreground rounded-tl-none shadow-xs"
                  }`}
                >
                  {m.content}
                </div>
              </div>

              {m.sender === "user" && (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-muted text-muted-foreground text-xs font-bold">
                  <UserIcon className="h-4.5 w-4.5" />
                </span>
              )}
            </div>
          ))}

          {sending && (
            <div className="flex gap-3 justify-start">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground text-xs font-bold shadow-sm">
                <HeartHandshake className="h-5 w-5" />
              </span>
              <div className="bg-card border border-border/70 rounded-2xl rounded-tl-none p-4 text-xs text-muted-foreground animate-pulse shadow-xs">
                Life Coach AI sedang menyerap & merespons dengan empati...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts Chip Carousel */}
        {messages.length <= 2 && (
          <div className="p-4 border-t border-border/40 bg-background/50">
            <p className="text-[11px] font-semibold text-muted-foreground mb-2 flex items-center gap-1">
              <HelpCircle className="h-3.5 w-3.5 text-primary" /> Topik Refleksi Cepat:
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => void handleSend(prompt)}
                  disabled={sending || (isFreeUser && currentDailyCount >= 5)}
                  className="shrink-0 rounded-full border border-border/70 bg-card px-3.5 py-1.5 text-xs text-foreground transition hover:border-primary/60 hover:bg-primary-soft/40 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Box Area */}
        <div className="p-4 border-t border-border/70 bg-card">
          {isFreeUser && currentDailyCount >= 5 ? (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 text-center space-y-2">
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-200 flex items-center justify-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                Batas 5 sesi gratis kamu sudah tercapai.
              </p>
              <p className="text-xs text-muted-foreground">
                Sesi akan di-reset otomatis dalam <strong>{resetInfo.formatted}</strong>. Upgrade ke Paket Membership untuk sesi tanpa batas.
              </p>
              <Button
                onClick={() => setPricingModalOpen(true)}
                className="mt-1 rounded-full text-xs font-bold"
              >
                <Sparkles className="mr-1.5 h-4 w-4" /> Upgrade Paket Sekarang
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
                placeholder="Tuliskan curahan hati atau hal yang sedang kamu rasakan di sini..."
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

      {/* Human Mentoring Upgrade Promo */}
      <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 text-center sm:text-left">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
            <MessageCircleHeart className="h-6 w-6" />
          </span>
          <div>
            <h3 className="font-display text-base font-bold text-foreground">
              Butuh Pendampingan Langsung Bersama Konselor Manusia?
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Jadwalkan sesi Private 1-on-1 Konsultasi bersama Certified Coach Teman Pulih.
            </p>
          </div>
        </div>
        <Link to="/mentoring" className="shrink-0">
          <Button variant="outline" className="rounded-full text-xs font-semibold border-primary/40 text-primary hover:bg-primary-soft">
            Lihat Sesi 1-on-1 →
          </Button>
        </Link>
      </section>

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

      {/* Membership Pricing Modal */}
      <MembershipPricingModal open={pricingModalOpen} onOpenChange={setPricingModalOpen} />
    </div>
  );
}

