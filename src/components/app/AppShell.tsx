import { useState } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { Heart, Home, LifeBuoy, NotebookPen, TrendingUp, Sparkles, LogOut, Shield, Compass, Crown } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { PIN_SESSION_KEY } from "@/lib/pin";
import { MembershipPricingModal } from "@/components/app/MembershipPricingModal";

const NAV = [
  { to: "/app", label: "Beranda", icon: Home },
  { to: "/discovery", label: "Discovery", icon: Compass },
  { to: "/sos", label: "SOS", icon: LifeBuoy },
  { to: "/jurnal", label: "Jurnal", icon: NotebookPen },
  { to: "/progres", label: "Progres", icon: TrendingUp },
  { to: "/healing", label: "Healing", icon: Sparkles },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { profile, isAdmin, isPremium, isBanned, signOut } = useAuth();
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdminRoute = pathname.startsWith("/admin");
  const [pricingModalOpen, setPricingModalOpen] = useState(false);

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

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link to="/app" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Heart className="h-4 w-4" />
            </span>
            <span className="font-display text-base font-bold">Teman Pulih</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/upgrade"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition hover:scale-[1.03] active:scale-95 cursor-pointer ${
                isPremium
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
              }`}
            >
              {isPremium ? (
                <>
                  <Crown className="h-3.5 w-3.5 fill-current" />
                  <span>Premium</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Upgrade Membership</span>
                </>
              )}
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="grid h-9 w-9 place-items-center rounded-xl border border-border text-foreground transition hover:bg-muted"
                aria-label="Panel admin"
              >
                <Shield className="h-4 w-4" />
              </Link>
            )}
            <button
              onClick={handleSignOut}
              aria-label="Keluar"
              className="grid h-9 w-9 place-items-center rounded-xl border border-border text-foreground transition hover:bg-muted"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5">
        <p className="sr-only">{profile?.email}</p>
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 backdrop-blur">
        <div className="mx-auto grid max-w-3xl grid-cols-6">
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
    </div>
  );
}
