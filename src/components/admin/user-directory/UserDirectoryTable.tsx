import {
  Search,
  Calendar,
  ShieldCheck,
  Eye,
  X,
  Filter,
  Ban,
  Trash2,
  Crown,
  RefreshCw,
} from "lucide-react";
import { getEffectiveTier } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { UserProfile } from "../UserDirectory";

type UserDirectoryTableProps = {
  users: UserProfile[];
  isLoading: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  filterStatus: "all" | "free" | "premium" | "starter" | "basic" | "admin" | "banned";
  onFilterStatusChange: (
    val: "all" | "free" | "premium" | "starter" | "basic" | "admin" | "banned",
  ) => void;
  currentUserId?: string;
  onOpenEditTier: (user: UserProfile) => void;
  onOpenConfirmAdmin: (user: UserProfile) => void;
  onOpenEditExpiry: (user: UserProfile) => void;
  onOpenDetailModal: (user: UserProfile) => void;
  onOpenConfirmBan: (user: UserProfile) => void;
  onOpenConfirmDelete: (user: UserProfile) => void;
};

export function UserDirectoryTable({
  users,
  isLoading,
  search,
  onSearchChange,
  filterStatus,
  onFilterStatusChange,
  currentUserId,
  onOpenEditTier,
  onOpenConfirmAdmin,
  onOpenEditExpiry,
  onOpenDetailModal,
  onOpenConfirmBan,
  onOpenConfirmDelete,
}: UserDirectoryTableProps) {
  return (
    <div className="space-y-4">
      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama, email, atau ID pengguna…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="rounded-2xl pl-10 pr-9 text-xs"
          />
          {search && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-border bg-card p-1">
          <Filter className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
          {(
            [
              { id: "all", label: "Semua" },
              { id: "free", label: "Free" },
              { id: "premium", label: "Premium" },
              { id: "starter", label: "Starter" },
              { id: "basic", label: "Basic" },
              { id: "admin", label: "Admin" },
              { id: "banned", label: "Diblokir" },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              onClick={() => onFilterStatusChange(st.id)}
              className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                filterStatus === st.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* User Directory Table */}
      <div className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border/70 bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Pengguna</th>
                <th className="px-4 py-3.5 font-semibold">Role & Membership Tier</th>
                <th className="px-4 py-3.5 font-semibold">Kadaluarsa Membership</th>
                <th className="px-4 py-3.5 font-semibold">Tgl Terdaftar</th>
                <th className="px-4 py-3.5 font-semibold text-right">Aksi Kelola</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {isLoading && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-muted-foreground">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                      <span>Memuat direktori pengguna…</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && users.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-muted-foreground">
                    Tidak ditemukan pengguna yang sesuai dengan pencarian atau filter.
                  </td>
                </tr>
              )}

              {users.map((u) => {
                const isUserSelf = u.id === currentUserId;
                const avatarInitial = (u.full_name || u.email || "U")[0].toUpperCase();

                return (
                  <tr
                    key={u.id}
                    className={`transition hover:bg-muted/30 ${
                      u.is_banned
                        ? "bg-red-500/5 hover:bg-red-500/10 dark:bg-red-950/20"
                        : "hover:bg-muted/40"
                    }`}
                  >
                    {/* User Info */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-2xl font-display font-bold text-xs ${
                            u.isAdmin
                              ? "bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-md shadow-purple-500/20"
                              : getEffectiveTier(u) === "premium"
                                ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/20"
                                : getEffectiveTier(u) === "starter"
                                  ? "bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-md shadow-blue-500/20"
                                  : getEffectiveTier(u) === "basic"
                                    ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20"
                                    : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {avatarInitial}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="font-semibold text-foreground">
                              {u.full_name || "Tanpa Nama"}
                            </p>
                            {u.isAdmin && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-purple-500/15 px-2 py-0.5 text-[9px] font-bold text-purple-700 dark:text-purple-300">
                                <ShieldCheck className="h-3 w-3" /> ADMIN
                              </span>
                            )}
                            {isUserSelf && (
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                                Anda
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role & Status */}
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={() => onOpenEditTier(u)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase transition hover:opacity-80 ${
                            getEffectiveTier(u) === "premium"
                              ? "bg-amber-500 text-white shadow-sm"
                              : getEffectiveTier(u) === "starter"
                                ? "bg-blue-500 text-white shadow-sm"
                                : getEffectiveTier(u) === "basic"
                                  ? "bg-emerald-500 text-white shadow-sm"
                                  : "bg-muted text-muted-foreground"
                          }`}
                          title="Klik untuk ubah tier pengguna"
                        >
                          {getEffectiveTier(u) === "premium" ? (
                            <>
                              <Crown className="h-2.5 w-2.5" /> PREMIUM VIP
                            </>
                          ) : getEffectiveTier(u) === "starter" ? (
                            "STARTER PLAN"
                          ) : getEffectiveTier(u) === "basic" ? (
                            "BASIC PLAN"
                          ) : (
                            "FREE"
                          )}
                        </button>

                        {u.is_banned && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2.5 py-0.5 text-[10px] font-bold text-destructive">
                            <Ban className="h-3 w-3" /> DIBLOKIR
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Membership Expiry */}
                    <td className="px-4 py-3 text-muted-foreground">
                      {u.membership_expires_at ? (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-primary" />
                          <span>
                            {new Date(u.membership_expires_at).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>

                    {/* Registration Date */}
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(u.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {/* Tier Selector Button */}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onOpenEditTier(u)}
                          className="rounded-full text-[11px] gap-1 hover:bg-amber-500/10 hover:text-amber-600 border-amber-500/30 text-amber-600 dark:text-amber-400"
                        >
                          <Crown className="h-3.5 w-3.5 text-amber-500" />
                          Ubah Tier
                        </Button>

                        {/* Admin Toggle */}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onOpenConfirmAdmin(u)}
                          className={`rounded-full text-[11px] ${
                            u.isAdmin
                              ? "border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-700 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-300"
                              : "hover:bg-purple-50 hover:text-purple-700 dark:hover:bg-purple-950/40 dark:hover:text-purple-300"
                          }`}
                          title={u.isAdmin ? "Cabut Status Admin" : "Jadikan Admin"}
                        >
                          <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                          {u.isAdmin ? "Cabut Admin" : "Jadikan Admin"}
                        </Button>

                        {/* Expiry Date */}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onOpenEditExpiry(u)}
                          className="rounded-full p-2"
                          title="Atur Kadaluarsa Premium"
                        >
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                        </Button>

                        {/* Detail Modal */}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onOpenDetailModal(u)}
                          className="rounded-full p-2"
                          title="Lihat Detail Ringkasan Profil"
                        >
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        </Button>

                        {/* Ban / Unban Toggle */}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onOpenConfirmBan(u)}
                          className={`rounded-full p-2 ${
                            u.is_banned
                              ? "text-destructive hover:bg-destructive/10"
                              : "text-muted-foreground hover:text-destructive"
                          }`}
                          title={u.is_banned ? "Buka Blokir Pengguna" : "Blokir / Banned Pengguna"}
                          disabled={isUserSelf}
                        >
                          <Ban className="h-4 w-4" />
                        </Button>

                        {/* Delete Account */}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onOpenConfirmDelete(u)}
                          className="rounded-full p-2 text-destructive hover:bg-destructive/10"
                          title="Hapus Akun Pengguna"
                          disabled={isUserSelf}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
