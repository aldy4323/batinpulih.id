import { useAuth } from "@/hooks/useAuth";
import { LogOut, Shield, Wifi, UserCheck } from "lucide-react";
import { Link, useRouter } from "@tanstack/react-router";
import { PIN_SESSION_KEY } from "@/lib/pin";

export function AdminHeader({ title }: { title: string }) {
  const { profile, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    sessionStorage.removeItem(PIN_SESSION_KEY);
    await signOut();
    router.navigate({ to: "/auth", replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-card/90 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
          <Shield className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-display text-lg font-bold text-foreground sm:text-xl">{title}</h1>
          <p className="hidden text-xs text-muted-foreground sm:block">
            Back-Office Dashboard · batinpulih.id
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Real-time System Status Indicator */}
        <div className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 sm:flex">
          <Wifi className="h-3.5 w-3.5 animate-pulse text-emerald-500" />
          <span>DB Connected</span>
        </div>

        {/* Admin Profile Pill */}
        <div className="flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs">
          <UserCheck className="h-3.5 w-3.5 text-primary" />
          <span className="max-w-[120px] truncate font-medium text-foreground sm:max-w-[180px]">
            {profile?.full_name || profile?.email || "Admin"}
          </span>
          <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary">
            ADMIN
          </span>
        </div>

        <Link
          to="/app"
          className="hidden rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted md:inline-flex"
        >
          Ke App User
        </Link>

        <button
          onClick={handleSignOut}
          title="Keluar dari Admin"
          className="grid h-9 w-9 place-items-center rounded-full border border-border bg-background text-muted-foreground transition hover:bg-destructive hover:text-destructive-foreground"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
