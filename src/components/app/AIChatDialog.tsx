import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Send, HeartHandshake, User as UserIcon, AlertCircle, Zap } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { sendAIChatMessage, type ChatMessage } from "@/lib/ai-agent";
import { MembershipPricingModal } from "./MembershipPricingModal";

interface AIChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AIChatDialog({ open, onOpenChange }: AIChatDialogProps) {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "assistant",
      content: "Halo Sahabat, aku Teman Pulih AI — representasi digital dari Aldi Wonk Aksan (Professional Life Coach & Certified Clinical Hypnotherapist). Aku hadir 24/7 untuk mendampingi dan mendengarkan keluh kesahmu di ruang aman yang tenang tanpa penghakiman ini. 🌿\n\nBagaimana kondisi batin dan pikiranmu hari ini? Silakan ceritakan apa saja yang sedang membuat dadamu terasa berat atau sesak...",
      created_at: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isFreeUser = profile?.tier_plan === "free" || !profile?.tier_plan;
  const currentDailyCount = profile?.daily_chat_count || 0;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || sending) return;

    const activeUserId = user?.id || "guest-user";
    const activeEmail = user?.email || profile?.email || undefined;
    const activeName = profile?.full_name || user?.user_metadata?.full_name || (user?.email ? user.email.split("@")[0] : undefined);

    // Client-side guard for 5/5 daily limit if free user
    if (isFreeUser && currentDailyCount >= 5) {
      setLimitModalOpen(true);
      return;
    }

    const text = input.trim();
    setInput("");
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
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
    } catch (err: unknown) {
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
                  {isFreeUser
                    ? `Kuota Sesi Harian: ${Math.min(currentDailyCount, 5)}/5`
                    : "Sesi Pendampingan Unlimited Active"}
                </DialogDescription>
              </div>
            </div>
            {isFreeUser && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPricingModalOpen(true)}
                className="rounded-full text-xs font-semibold border-primary/30 text-primary hover:bg-primary-soft"
              >
                <Zap className="mr-1 h-3.5 w-3.5" /> Upgrade
              </Button>
            )}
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

                <div
                  className={`max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    m.sender === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-none shadow-sm"
                      : "bg-card border border-border/70 text-foreground rounded-tl-none shadow-sm"
                  }`}
                >
                  {m.content}
                </div>

                {m.sender === "user" && (
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground text-xs font-bold">
                    <UserIcon className="h-4 w-4" />
                  </span>
                )}
              </div>
            ))}
            {sending && (
              <div className="flex gap-3 justify-start">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground text-xs font-bold">
                  <HeartHandshake className="h-4 w-4" />
                </span>
                <div className="bg-card border border-border/70 rounded-2xl rounded-tl-none p-4 text-xs text-muted-foreground animate-pulse">
                  Life Coach AI sedang merespons dengan empati...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-4 border-t border-border/70 bg-card shrink-0">
            {isFreeUser && currentDailyCount >= 5 ? (
              <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3 text-center text-xs text-amber-800 dark:text-amber-200 space-y-2">
                <p className="font-semibold flex items-center justify-center gap-1.5">
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  Batas chat harian gratis kamu (5/5) sudah habis hari ini.
                </p>
                <Button
                  size="sm"
                  onClick={() => setPricingModalOpen(true)}
                  className="rounded-full text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white"
                >
                  <Sparkles className="mr-1 h-3.5 w-3.5" /> Upgrade Paket Sekarang
                </Button>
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
                  className="rounded-full bg-muted/50 text-xs sm:text-sm px-4"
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
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-500/10 text-amber-600">
            <AlertCircle className="h-7 w-7" />
          </div>
          <DialogTitle className="mt-4 font-display text-xl font-bold">
            Batas Chat Harian Habis
          </DialogTitle>
          <DialogDescription className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">
            Batas chat harian gratis kamu <strong>(5/5)</strong> sudah habis hari ini. Agar proses pemulihan emosimu tidak terputus, yuk upgrade ke paket Starter (Free Trial 7 Hari), Basic, atau Premium!
          </DialogDescription>
          <div className="mt-6 flex flex-col gap-2">
            <Button
              onClick={() => {
                setLimitModalOpen(false);
                setPricingModalOpen(true);
              }}
              className="rounded-full py-5 text-xs font-semibold"
            >
              <Sparkles className="mr-1.5 h-4 w-4" /> Upgrade Paket Sekarang
            </Button>
            <Button
              variant="ghost"
              onClick={() => setLimitModalOpen(false)}
              className="rounded-full text-xs"
            >
              Nanti Saja
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pricing Modal Integration */}
      <MembershipPricingModal open={pricingModalOpen} onOpenChange={setPricingModalOpen} />
    </>
  );
}
