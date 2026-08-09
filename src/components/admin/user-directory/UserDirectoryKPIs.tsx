import { Users, Crown, ShieldAlert, ShieldCheck } from "lucide-react";

type UserDirectoryKPIsProps = {
  totalUsers: number;
  premiumUsers: number;
  adminCount: number;
  bannedCount: number;
  conversionRate: string;
};

export function UserDirectoryKPIs({
  totalUsers,
  premiumUsers,
  adminCount,
  bannedCount,
  conversionRate,
}: UserDirectoryKPIsProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-semibold">Total Pengguna</span>
          <Users className="h-4 w-4 text-primary" />
        </div>
        <p className="font-display text-2xl font-bold text-foreground mt-2">{totalUsers}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">Terdaftar di Supabase Auth</p>
      </div>

      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 shadow-sm">
        <div className="flex items-center justify-between text-primary">
          <span className="text-xs font-semibold">Anggota Premium</span>
          <Crown className="h-4 w-4" />
        </div>
        <p className="font-display text-2xl font-bold text-primary mt-2">{premiumUsers}</p>
        <p className="text-[11px] text-primary/80 mt-0.5">Konversi: {conversionRate}% dari total</p>
      </div>

      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 shadow-sm">
        <div className="flex items-center justify-between text-emerald-600">
          <span className="text-xs font-semibold">Role Admin</span>
          <ShieldCheck className="h-4 w-4" />
        </div>
        <p className="font-display text-2xl font-bold text-emerald-600 mt-2">{adminCount}</p>
        <p className="text-[11px] text-emerald-600/80 mt-0.5">Akses Back-Office Admin</p>
      </div>

      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 shadow-sm">
        <div className="flex items-center justify-between text-destructive">
          <span className="text-xs font-semibold">Akun Dibanned</span>
          <ShieldAlert className="h-4 w-4" />
        </div>
        <p className="font-display text-2xl font-bold text-destructive mt-2">{bannedCount}</p>
        <p className="text-[11px] text-destructive/80 mt-0.5">Akses login dinonaktifkan</p>
      </div>
    </div>
  );
}
