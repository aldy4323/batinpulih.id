import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, X, Crown, RefreshCw } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

function getDaysUntilExpiry(expiresAt?: string | null): number | null {
  if (!expiresAt) return null;
  const now = new Date();
  const expiry = new Date(expiresAt);
  const diffMs = expiry.getTime() - now.getTime();
  if (diffMs <= 0) return 0;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function getNotifyThreshold(tier: string): number {
  switch (tier.toLowerCase()) {
    case "starter": return 1;
    case "basic": return 3;
    case "premium": return 7;
    default: return 0;
  }
}

function getTierColor(tier: string): { bg: string; border: string; text: string; badge: string; btnBg: string } {
  switch (tier.toLowerCase()) {
    case "starter":
      return {
        bg: "from-amber-500/15 to-orange-500/10",
        border: "border-amber-400/40",
        text: "text-amber-900 dark:text-amber-200",
        badge: "bg-amber-500/20 text-amber-800 dark:text-amber-300",
        btnBg: "bg-amber-500 hover:bg-amber-600 text-white",
      };
    case "basic":
      return {
        bg: "from-blue-500/15 to-cyan-500/10",
        border: "border-blue-400/40",
        text: "text-blue-900 dark:text-blue-200",
        badge: "bg-blue-500/20 text-blue-800 dark:text-blue-300",
        btnBg: "bg-blue-600 hover:bg-blue-700 text-white",
      };
    case "premium":
      return {
        bg: "from-violet-500/15 to-purple-500/10",
        border: "border-violet-400/40",
        text: "text-violet-900 dark:text-violet-200",
        badge: "bg-violet-500/20 text-violet-800 dark:text-violet-300",
        btnBg: "bg-violet-600 hover:bg-violet-700 text-white",
      };
    default:
      return {
        bg: "from-muted to-muted/50",
        border: "border-border",
        text: "text-foreground",
        badge: "bg-muted text-muted-foreground",
        btnBg: "bg-primary hover:bg-primary/90 text-primary-foreground",
      };
  }
}

export function MembershipExpiryBanner() {
  const { profile, tierPlan, isPremium } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [visible, setVisible] = useState(false);

  const expiresAt = profile?.tier_expires_at ?? profile?.membership_expires_at;
  const daysLeft = getDaysUntilExpiry(expiresAt);
  const threshold = getNotifyThreshold(tierPlan);

  useEffect(() => {
    if (!isPremium || daysLeft === null || threshold === 0) {
      setVisible(false);
      return;
    }
    if (daysLeft <= threshold && !dismissed) {
      // Slight delay for smooth entry
      setTimeout(() => setVisible(true), 400);
    } else {
      setVisible(false);
    }
  }, [isPremium, daysLeft, threshold, dismissed]);

  if (!visible || dismissed) return null;

  const colors = getTierColor(tierPlan);

  const urgencyLabel =
    daysLeft === 0
      ? "Hari ini berakhir!"
      : daysLeft === 1
      ? "Berakhir besok"
      : `${daysLeft} hari lagi berakhir`;

  const urgencyText =
    daysLeft === 0
      ? "Membership kamu berakhir HARI INI. Perpanjang sekarang agar tidak kehilangan akses."
      : `Membership ${tierPlan.charAt(0).toUpperCase() + tierPlan.slice(1)} kamu akan berakhir dalam ${daysLeft} hari. Perpanjang atau upgrade untuk menjaga akses tanpa gangguan.`;

  return (
    <div
      className={`animate-in slide-in-from-top-2 fade-in duration-500 w-full border-b ${colors.border} bg-gradient-to-r ${colors.bg} px-4 py-2.5`}
    >
      <div className="mx-auto max-w-3xl flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${colors.badge}`}
          >
            <AlertTriangle className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[11px] font-bold ${colors.text} flex items-center gap-1`}>
                <Crown className="h-3 w-3 fill-current opacity-70" />
                {urgencyLabel}
              </span>
            </div>
            <p className={`text-[11px] ${colors.text} opacity-80 leading-snug hidden sm:block`}>
              {urgencyText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link to="/upgrade">
            <button
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition ${colors.btnBg} shadow-sm`}
            >
              <RefreshCw className="h-3 w-3" />
              Perpanjang Sekarang
            </button>
          </Link>
          <button
            onClick={() => setDismissed(true)}
            className={`grid h-7 w-7 place-items-center rounded-lg transition hover:bg-black/10 dark:hover:bg-white/10 ${colors.text} opacity-60 hover:opacity-100`}
            aria-label="Tutup notifikasi"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
