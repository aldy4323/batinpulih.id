import { useState, useEffect } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { Heart, Home, LifeBuoy, NotebookPen, TrendingUp, Sparkles, LogOut, Shield, Compass, Crown, Bell } from "lucide-react";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { PIN_SESSION_KEY } from "@/lib/pin";
import { fetchUserCommunityNotifications } from "@/lib/communityNotifications";
import { NotificationHistoryModal } from "@/components/app/NotificationHistoryModal";
import { MembershipExpiryBanner } from "@/components/app/MembershipExpiryBanner";

const NAV = [
  { to: "/app", label: "Beranda", icon: Home },
  { to: "/discovery", label: "Discovery", icon: Compass },
  { to: "/sos", label: "SOS", icon: LifeBuoy },
  { to: "/jurnal", label: "Jurnal", icon: NotebookPen },
  { to: "/progres", label: "Progres", icon: TrendingUp },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { user, profile, isAdmin, isPremium, tierPlan, isBanned, signOut } = useAuth();
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdminRoute = pathname.startsWith("/admin");
  const isUpgradeRoute = pathname.startsWith("/upgrade");
  const isKonsultasiRoute = pathname.startsWith("/konsultasi-ai");
  const containerClass = isUpgradeRoute
    ? "max-w-6xl"
    : isKonsultasiRoute
    ? "max-w-4xl"
    : "max-w-3xl";

  const [notifHistoryOpen, setNotifHistoryOpen] = useState(false);
  const [vvHeight, setVvHeight] = useState<number | null>(null);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;

    const handleViewportChange = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      setVvHeight(vv.height);
      const isMobile = window.innerWidth <= 768;
      const keyboardActive = isMobile && vv.height < window.innerHeight - 100;
      setIsKeyboardOpen(keyboardActive);
      if (keyboardActive) {
        window.scrollTo(0, 0);
      }
    };

    window.visualViewport.addEventListener("resize", handleViewportChange);
    window.visualViewport.addEventListener("scroll", handleViewportChange);
    handleViewportChange();

    return () => {
      window.visualViewport?.removeEventListener("resize", handleViewportChange);
      window.visualViewport?.removeEventListener("scroll", handleViewportChange);
    };
  }, []);

  // Lock window & document scroll when inside Konsultasi AI live chat route
  useEffect(() => {
    if (!isKonsultasiRoute || typeof window === "undefined") return;

    const lockDocument = () => {
      document.documentElement.style.overflow = "hidden";
      document.documentElement.style.height = "100%";
      document.body.style.overflow = "hidden";
      document.body.style.height = "100%";
      document.body.style.position = "fixed";
      document.body.style.width = "100%";
      window.scrollTo(0, 0);
    };

    lockDocument();

    const handleWindowScroll = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener("scroll", handleWindowScroll, { passive: true });

    return () => {
      document.documentElement.style.overflow = "";
      document.documentElement.style.height = "";
      document.body.style.overflow = "";
      document.body.style.height = "";
      document.body.style.position = "";
      document.body.style.width = "";
      window.removeEventListener("scroll", handleWindowScroll);
    };
  }, [isKonsultasiRoute]);

  const { data: notifData } = useQuery({
    queryKey: ["community-user-notifications", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      return await fetchUserCommunityNotifications(user!.id);
    },
  });

  const unreadCount = notifData?.unreadCount ?? 0;

  const handleSignOut = async () => {
    sessionStorage.removeItem(PIN_SESSION_KEY);
    await signOut();
    router.navigate({ to: "/auth", replace: true });
  };

  if (isBanned) {
    return (
      <div className="min-h-screen w-full grid place-items-center bg-background p-4 text-center">
        <div className="max-w-md space-y-4 rounded-3xl border border-destructive/30 bg-card p-6 shadow-2xl">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-destructive/15 text-destructive">
            <Shield className="h-8 w-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-foreground">Akun Dinonaktifkan</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Akun Anda (<strong>{profile?.email}</strong>) saat ini ditangguhkan / diblokir oleh administrator Teman Pulih.
            Anda tidak memiliki akses ke fitur aplikasi.
          </p>
          <button
            onClick={handleSignOut}
            className="w-full rounded-2xl bg-destructive py-3 text-xs font-bold text-destructive-foreground transition hover:opacity-90"
          >
            Keluar dari Akun
          </button>
        </div>
      </div>
    );
  }

  if (isAdminRoute) {
    return <div className="min-h-screen w-full bg-background text-foreground">{children}</div>;
  }

  if (isKonsultasiRoute) {
    return (
      <div
        className="fixed inset-0 w-full flex flex-col bg-background overflow-hidden overscroll-none touch-none"
        style={vvHeight ? { height: `${vvHeight}px` } : { height: "100dvh" }}
      >
        <header
          className={`shrink-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur overflow-x-hidden w-full transition-all duration-200 ${
            isKeyboardOpen ? "hidden sm:block" : "block"
          }`}
        >
          <div className="mx-auto flex max-w-4xl items-center justify-between px-3 sm:px-4 py-2 sm:py-2.5 transition-all duration-300 gap-2 min-w-0">
            <Link to="/app" className="flex items-center gap-2 shrink-0">
              <span className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Heart className="h-4 w-4" />
              </span>
              <span className="font-display text-sm sm:text-base font-bold text-foreground truncate">Teman Pulih</span>
            </Link>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Link
                to="/upgrade"
                className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-semibold transition hover:scale-[1.03] active:scale-95 cursor-pointer ${
                  isPremium
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
                }`}
              >
                {isPremium ? (
                  <>
                    <Crown className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current shrink-0" />
                    <span className="capitalize text-ellipsis overflow-hidden max-w-[70px] sm:max-w-none">{tierPlan}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                    <span><span className="hidden sm:inline">Upgrade </span>Membership</span>
                  </>
                )}
              </Link>

              <button
                onClick={() => setNotifHistoryOpen(true)}
                aria-label="Riwayat Notifikasi"
                className="relative grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-xl border border-border text-foreground transition hover:bg-muted cursor-pointer shrink-0"
              >
                <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs animate-pulse">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-xl border border-border text-foreground transition hover:bg-muted shrink-0"
                  aria-label="Panel admin"
                >
                  <Shield className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Link>
              )}
              <button
                onClick={handleSignOut}
                aria-label="Keluar"
                className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-xl border border-border text-foreground transition hover:bg-muted shrink-0"
              >
                <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            </div>
          </div>
        </header>

        <MembershipExpiryBanner />

        <main className="flex-1 min-h-0 flex flex-col overflow-hidden mx-auto max-w-4xl w-full px-0 sm:px-4 py-0 sm:py-1.5 transition-all duration-300">
          <p className="sr-only">{profile?.email}</p>
          {children}
        </main>

        <nav
          className={`shrink-0 z-40 border-t border-border/70 bg-background/95 backdrop-blur w-full transition-all duration-200 ${
            isKeyboardOpen ? "hidden sm:block" : "block"
          }`}
        >
          <div className="mx-auto grid max-w-3xl grid-cols-5">
            {NAV.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex flex-col items-center gap-1 py-2 sm:py-2.5 text-[11px] font-medium text-muted-foreground transition"
                activeProps={{ className: "text-primary" }}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            ))}
          </div>
        </nav>

        <NotificationHistoryModal
          open={notifHistoryOpen}
          onOpenChange={setNotifHistoryOpen}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24 overflow-x-hidden w-full max-w-full">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur overflow-x-hidden w-full">
        <div className={`mx-auto flex ${containerClass} items-center justify-between px-3 sm:px-4 py-2 sm:py-3 transition-all duration-300 gap-2 min-w-0`}>
          <Link to="/app" className="flex items-center gap-2 shrink-0">
            <span className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Heart className="h-4 w-4" />
            </span>
            <span className="font-display text-sm sm:text-base font-bold text-foreground truncate">Teman Pulih</span>
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/upgrade"
              className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-semibold transition hover:scale-[1.03] active:scale-95 cursor-pointer ${
                isPremium
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
              }`}
            >
              {isPremium ? (
                <>
                  <Crown className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current shrink-0" />
                  <span className="capitalize text-ellipsis overflow-hidden max-w-[70px] sm:max-w-none">{tierPlan}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                  <span><span className="hidden sm:inline">Upgrade </span>Membership</span>
                </>
              )}
            </Link>

            {/* Notification Bell Button Opening History Modal */}
            <button
              onClick={() => setNotifHistoryOpen(true)}
              aria-label="Riwayat Notifikasi"
              className="relative grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-xl border border-border text-foreground transition hover:bg-muted cursor-pointer shrink-0"
            >
              <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs animate-pulse">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {isAdmin && (
              <Link
                to="/admin"
                className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-xl border border-border text-foreground transition hover:bg-muted shrink-0"
                aria-label="Panel admin"
              >
                <Shield className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Link>
            )}
            <button
              onClick={handleSignOut}
              aria-label="Keluar"
              className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-xl border border-border text-foreground transition hover:bg-muted shrink-0"
            >
              <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Membership Expiry Notification Banner */}
      <MembershipExpiryBanner />

      <main className={`mx-auto ${containerClass} px-4 py-5 transition-all duration-300`}>
        <p className="sr-only">{profile?.email}</p>
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 backdrop-blur">
        <div className="mx-auto grid max-w-3xl grid-cols-5">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground transition"
              activeProps={{ className: "text-primary" }}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Notification History Modal */}
      <NotificationHistoryModal
        open={notifHistoryOpen}
        onOpenChange={setNotifHistoryOpen}
      />
    </div>
  );
}
