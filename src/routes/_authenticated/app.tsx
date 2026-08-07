import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { LifeBuoy, NotebookPen, TrendingUp, Sparkles, Users, MessageCircleHeart, HeartHandshake, Settings, Compass, Crown, Zap, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { MembershipPricingModal } from "@/components/app/MembershipPricingModal";
import { setActiveSessionId } from "@/lib/ai-session-store";
import { CommunityNotificationsSection } from "@/components/app/CommunityNotificationsSection";

export const Route = createFileRoute("/_authenticated/app")({
  head: () => ({
    meta: [
      { title: "Beranda Pemulihan — Teman Pulih" },
      { name: "description", content: "Dashboard harian: SOS penenangan, jurnal emosi, dan progres pemulihanmu." },
      { property: "og:title", content: "Beranda Pemulihan — Teman Pulih" },
      { property: "og:description", content: "Dashboard harian pemulihan emosional kamu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const { user, profile, isPremium, tierPlan } = useAuth();
  const [pricingModalOpen, setPricingModalOpen] = useState(false);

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

  const nama = profile?.full_name || "Teman";

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm text-muted-foreground">Halo, {nama}</p>
        <h1 className="mt-1 font-display text-2xl font-bold">Apa kabar hatimu hari ini?</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tidak ada perasaan yang salah. Mulai dari langkah kecil saja.
        </p>
      </section>

      {/* Upgrade Membership Prominent Banner */}
      {!isPremium ? (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-teal-900 to-slate-900 p-5 sm:p-6 text-white shadow-xl border border-emerald-500/30 animate-fade-in">
          <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-emerald-500/20 blur-2xl pointer-events-none" />
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
            <div className="space-y-1.5 flex-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-400/30">
                <Crown className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                <span>Paket Pemulihan VIP</span>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">Upgrade Membership Teman Pulih</h2>
              <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                Nikmati Konsultasi AI 24/7 tanpa kuota harian, seluruh modul audio First Aid, dan prioritas respons konselor.
              </p>
            </div>
            <Link
              to="/upgrade"
              className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 px-5 py-3 text-xs font-bold text-slate-950 shadow-lg transition hover:brightness-110 active:scale-95 cursor-pointer"
            >
              <Zap className="h-4 w-4 fill-current text-slate-950" />
              <span>Upgrade Membership</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-3xl border border-primary/30 bg-primary/5 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <Crown className="h-5 w-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm font-bold text-foreground">
                  Status Membership: <span className="capitalize">{tierPlan === "premium" ? "Premium VIP" : tierPlan}</span> Aktif
                </h3>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-600">Aktif</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {tierPlan === "starter"
                  ? "Kamu menikmati akses paket Starter (Trial 7 Hari)."
                  : tierPlan === "basic"
                  ? "Kamu menikmati akses paket Basic (14 Hari)."
                  : "Kamu menikmati akses penuh seluruh fitur & AI tanpa batas."}
              </p>
            </div>
          </div>
          <Link
            to="/upgrade"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted cursor-pointer"
          >
            <span>Detail Paket</span>
          </Link>
        </div>
      )}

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
            <p className="text-xs font-semibold uppercase tracking-widest opacity-90">Darurat 24/7</p>
            <p className="font-display text-xl font-bold">Tombol SOS Penenangan</p>
            <p className="mt-1 text-sm opacity-90">Sedang panik atau sesak? Tekan ini sekarang.</p>
          </div>
        </div>
      </Link>

      {/* Primary Tools Grid */}
      <div className="grid grid-cols-2 gap-3">
        <Tile to="/discovery" icon={Compass} title="Penemuan Materi" desc="3 Cara Temukan Panduan" badge="Finder" />
        <Tile to="/konsultasi-ai" icon={HeartHandshake} title="Konsultasi AI" desc="Life Coach & Psikolog 24/7" badge="R.A.S.A" />
        <Tile to="/jurnal" icon={NotebookPen} title="Tulis Jurnal" desc="Panduan R.A.S.A" />
        <Tile to="/healing" icon={Sparkles} title="Healing Path" desc="7 hari pemulihan" />
        <Tile to="/progres" icon={TrendingUp} title="Progres" desc="Tren mood 30 hari" />
        <Tile to="/mentoring" icon={MessageCircleHeart} title="Konsultasi 1-on-1" desc="Pendampingan privat" />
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
                    const msgSnippet = payload.userMessage.length > 30 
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
                  if (sessionId) setActiveSessionId(sessionId);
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
                      {new Date(e.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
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

