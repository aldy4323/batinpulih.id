import { useState, useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  LifeBuoy,
  NotebookPen,
  TrendingUp,
  Sparkles,
  Users,
  MessageCircleHeart,
  HeartHandshake,
  Settings,
  Compass,
  Crown,
  Zap,
  ArrowRight,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  validateAndCompleteMayarTransaction,
  syncLatestUserMembership,
  notifyPaymentSuccessOnce,
} from "@/lib/mayar";
import { setActiveSessionId } from "@/lib/ai-session-store";
import { CommunityNotificationsSection } from "@/components/app/CommunityNotificationsSection";
import { ConsultationBookingNotificationSection } from "@/components/app/ConsultationBookingNotificationSection";
import { getNotifyThresholdDays } from "@/lib/membershipPlans";

export const Route = createFileRoute("/_authenticated/app")({
  head: () => ({
    meta: [
      { title: "Beranda Pemulihan — batinpulih.id" },
      {
        name: "description",
        content: "Dashboard harian: SOS penenangan, jurnal emosi, dan progres pemulihanmu.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Beranda Pemulihan — batinpulih.id" },
      { property: "og:description", content: "Dashboard harian pemulihan emosional kamu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const { user, profile, isPremium, tierPlan, refresh } = useAuth();
  const [justUpgraded, setJustUpgraded] = useState<string | null>(null);

  // Auto-validate payment redirect & sync membership tier from Mayar gateway
  useEffect(() => {
    if (!user?.id) return;

    const urlParams = new URLSearchParams(window.location.search);
    const txId = urlParams.get("txId");

    void (async () => {
      if (txId) {
        const updatedTx = await validateAndCompleteMayarTransaction(txId);
        if (updatedTx && updatedTx.status === "paid") {
          if (updatedTx.item_type === "consultation_1on1") {
            // Booking konsultasi privat 1-on-1 berhasil dibayar
            notifyPaymentSuccessOnce(
              updatedTx.id || txId,
              "✅ Pembayaran Konsultasi Privat berhasil! Tim Batin Pulih akan menghubungi kamu via WhatsApp.",
            );
          } else {
            // Membership upgrade
            setJustUpgraded(updatedTx.reference_id || "VIP");
            notifyPaymentSuccessOnce(
              updatedTx.id || txId,
              "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.",
            );
          }
        }
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      // Sync latest paid membership transaction to user profile tier
      await syncLatestUserMembership(user.id);
      await refresh();
    })();
  }, [user?.id, refresh]);

  const { data: entries } = useQuery({
    queryKey: ["mood-entries-recent"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mood_entries")
        .select("id, initial_mood, initial_intensity, post_intensity, journal_response, created_at")
        .neq("initial_mood", "COMMUNITY_COMMENT")
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data;
    },
  });

  const nama = profile?.full_name || "Sahabat";

  // Calculate membership expiration date & remaining days
  const expiresAt = profile?.tier_expires_at || profile?.membership_expires_at;
  let expiresDateStr = "";
  let daysRemaining: number | null = null;

  if (expiresAt) {
    const expDate = new Date(expiresAt);
    expiresDateStr = expDate.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const diffMs = expDate.getTime() - Date.now();
    daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }

  // Check tier-specific expiration threshold:
  // - Starter: H-1 (<= 1 day)
  // - Basic: H-3 (<= 3 days)
  // - Premium: H-7 (<= 7 days)
  const notifyThreshold = getNotifyThresholdDays(tierPlan);
  const isNearExpiry =
    isPremium && daysRemaining !== null && daysRemaining <= notifyThreshold && daysRemaining >= 0;

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm text-muted-foreground">Halo, {nama}</p>
        <h1 className="mt-1 font-display text-2xl font-bold">Apa kabar hatimu hari ini?</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tidak ada perasaan yang salah. Mulai dari langkah kecil saja.
        </p>
      </section>

      {/* Upgrade Success Celebratory Banner */}
      {justUpgraded && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 p-5 text-white shadow-xl animate-fade-in border border-emerald-400/40">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20 text-white shadow-xs">
                <Crown className="h-6 w-6 fill-amber-300 text-amber-300" />
              </span>
              <div className="space-y-0.5">
                <h2 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  🎉 Upgrade Membership Berhasil!
                </h2>
                <p className="text-xs text-emerald-100 leading-relaxed">
                  Selamat! Paket keanggotaan{" "}
                  <strong className="uppercase text-amber-300 font-extrabold">
                    {justUpgraded}
                  </strong>{" "}
                  kamu telah aktif.
                  {expiresDateStr && (
                    <>
                      {" "}
                      Masa berlaku hingga <strong className="text-white">{expiresDateStr}</strong>.
                    </>
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={() => setJustUpgraded(null)}
              className="text-emerald-200 hover:text-white text-xs font-bold px-2.5 py-1 rounded-xl bg-black/20 hover:bg-black/30 transition cursor-pointer"
            >
              ✕ Tutup
            </button>
          </div>
        </div>
      )}

      {/* 1-Week (7-Days) Expiration Warning Reminder Banner */}
      {isNearExpiry && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-amber-500/5 p-4 sm:p-5 border border-amber-500/30 text-foreground shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400">
                <Clock className="h-5 w-5 animate-pulse" />
              </span>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300 border border-amber-500/30">
                    ⚠️ Pengingat Perpanjangan (Sisa {daysRemaining} Hari)
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                  Masa berlaku Paket Membership{" "}
                  <strong className="text-foreground uppercase">{tierPlan}</strong> kamu akan
                  berakhir pada <strong className="text-foreground">{expiresDateStr}</strong>.
                  Perpanjang keanggotaan kamu sekarang agar sesi Konsultasi AI 24/7 & modul audio
                  relaksasi tetap aktif tanpa hambatan!
                </p>
              </div>
            </div>
            <Link
              to="/upgrade"
              className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2.5 text-xs transition shadow-sm cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-slate-950" />
              <span>Perpanjang Membership</span>
            </Link>
          </div>
        </div>
      )}

      {/* Membership Active Status Card */}
      {(() => {
        const rawTier = (tierPlan || "free").toLowerCase();
        const tierInfo =
          rawTier === "starter"
            ? {
                label: "Paket Starter (Trial)",
                description: "Akses trial 7 hari untuk fitur utama & modul pemulihan.",
                isPaid: true,
              }
            : rawTier === "basic"
              ? {
                  label: "Paket Basic",
                  description: "Akses modul pemulihan harian & fitur pendampingan.",
                  isPaid: true,
                }
              : rawTier === "premium" || rawTier === "vip"
                ? {
                    label: "Paket Pemulihan VIP",
                    description:
                      "Akses penuh tanpa batas seluruh fitur, audio, & Konsultasi AI 24/7.",
                    isPaid: true,
                  }
                : {
                    label: "Paket Gratis",
                    description: "Akses fitur dasar & panduan emosional harian.",
                    isPaid: false,
                  };

        return (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5 rounded-3xl border border-emerald-500/20 bg-emerald-500/5 p-4 sm:p-4.5 shadow-xs transition-all hover:border-emerald-500/30">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white shadow-xs">
                <Crown className="h-5 w-5 fill-emerald-200 text-emerald-100" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-sm font-bold text-foreground">
                    Membership:{" "}
                    <span className="text-emerald-600 dark:text-emerald-400">{tierInfo.label}</span>
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                      tierInfo.isPaid && isPremium
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                        : "bg-muted text-muted-foreground border-border"
                    }`}
                  >
                    {tierInfo.isPaid && isPremium && (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    )}
                    {tierInfo.isPaid && isPremium ? "Aktif" : "Gratis"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {tierInfo.description}
                  {isPremium && expiresDateStr && (
                    <span className="block mt-0.5 font-medium text-foreground">
                      📅 Masa berlaku hingga: <strong>{expiresDateStr}</strong>
                      {daysRemaining !== null &&
                        daysRemaining > 0 &&
                        ` (Sisa ${daysRemaining} hari)`}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <Link
              to="/upgrade"
              className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground transition hover:bg-accent active:scale-95 cursor-pointer shadow-xs"
            >
              <span>
                {isNearExpiry
                  ? "Perpanjang Membership"
                  : tierInfo.isPaid
                    ? "Detail Paket"
                    : "Lihat Opsi Paket"}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>
          </div>
        );
      })()}

      {/* Active Consultation Booking Notification Banner for User Dashboard */}
      <ConsultationBookingNotificationSection />

      {/* Community Activity Realtime Notification Section for User Dashboard */}
      <CommunityNotificationsSection />

      <Link
        to="/sos"
        className="block animate-sos-pulse rounded-3xl bg-sos p-6 text-sos-foreground shadow-[var(--shadow-soft)] transition hover:brightness-105"
      >
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/20">
            <LifeBuoy className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-90">
              Darurat 24/7
            </p>
            <p className="font-display text-xl font-bold">Tombol SOS Penenangan</p>
            <p className="mt-1 text-sm opacity-90">Sedang panik atau sesak? Tekan ini sekarang.</p>
          </div>
        </div>
      </Link>

      {/* Primary Tools Grid */}
      <div className="grid grid-cols-2 gap-3">
        <Tile
          to="/discovery"
          icon={Compass}
          title="Penemuan Materi"
          desc="3 Cara Temukan Panduan"
          badge="Finder"
        />
        <Tile
          to="/konsultasi-ai"
          icon={HeartHandshake}
          title="Konsultasi AI"
          desc="Life Coach & Psikolog 24/7"
          badge="R.A.S.A"
        />
        <Tile to="/jurnal" icon={NotebookPen} title="Tulis Jurnal" desc="Panduan R.A.S.A" />
        <Tile to="/healing" icon={Sparkles} title="Healing Path" desc="7 hari pemulihan" />
        <Tile to="/progres" icon={TrendingUp} title="Progres" desc="Tren mood 30 hari" />
        <Tile
          to="/mentoring"
          icon={MessageCircleHeart}
          title="Konsultasi 1-on-1"
          desc="Pendampingan privat"
        />
        <Tile to="/komunitas" icon={Users} title="Komunitas" desc="Dinding dukungan anonim" />
        <Tile to="/pengaturan" icon={Settings} title="Pengaturan" desc="PIN & akun" />
      </div>

      <section className="rounded-3xl border border-border/70 bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Catatan Terakhirmu</h2>
          <Link to="/progres" className="text-xs font-semibold text-primary hover:underline">
            Lihat Semua →
          </Link>
        </div>
        {!entries?.length ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Belum ada catatan. Tulis satu kalimat saja hari ini — itu sudah cukup.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {entries.map((e) => {
              const isAiSession = e.initial_mood === "AI_CHAT_SESSION";
              let aiTitle = "Konsultasi AI";
              let sessionId: string | null = null;

              if (isAiSession && e.journal_response) {
                try {
                  const payload = JSON.parse(e.journal_response);
                  if (payload.sessionId) sessionId = payload.sessionId;
                  if (payload.userMessage) {
                    const msgSnippet =
                      payload.userMessage.length > 30
                        ? payload.userMessage.slice(0, 30) + "..."
                        : payload.userMessage;
                    aiTitle = `Konsultasi AI — ${msgSnippet}`;
                  }
                } catch {
                  // ignore parse error
                }
              }

              const handleClick = () => {
                if (isAiSession) {
                  if (sessionId) setActiveSessionId(sessionId, user?.id);
                  void navigate({ to: "/konsultasi-ai" });
                } else {
                  void navigate({ to: "/progres" });
                }
              };

              return (
                <li
                  key={e.id}
                  onClick={handleClick}
                  className="flex items-center justify-between rounded-2xl bg-muted/60 px-4 py-3 text-sm transition hover:bg-muted cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    {isAiSession ? (
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                        <HeartHandshake className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                        <NotebookPen className="h-4 w-4" />
                      </span>
                    )}
                    <span className="font-medium text-foreground truncate">
                      {isAiSession ? aiTitle : e.initial_mood}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs text-muted-foreground">
                    {!isAiSession && (
                      <span>
                        {e.initial_intensity}
                        {e.post_intensity != null ? ` → ${e.post_intensity}` : ""} ·{" "}
                      </span>
                    )}
                    <span>
                      {new Date(e.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                      })}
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

function Tile({
  to,
  onClick,
  icon: Icon,
  title,
  desc,
  badge,
  className = "",
}: {
  to?: string;
  onClick?: () => void;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  badge?: string;
  className?: string;
}) {
  const content = (
    <>
      <div className="flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary-soft text-primary">
          <Icon className="h-5 w-5" />
        </span>
        {badge && (
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-bold text-primary">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-sm font-bold text-foreground">{title}</p>
      <p className="text-xs text-muted-foreground">{desc}</p>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`rounded-3xl border border-border/70 bg-card p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 text-left cursor-pointer ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      to={to!}
      className={`rounded-3xl border border-border/70 bg-card p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 ${className}`}
    >
      {content}
    </Link>
  );
}
