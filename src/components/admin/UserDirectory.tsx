import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Calendar,
  ShieldCheck,
  ShieldAlert,
  Eye,
  X,
  Filter,
  Ban,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type UserProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  membership_status: "free" | "premium";
  membership_expires_at: string | null;
  is_banned: boolean;
  isAdmin?: boolean;
  created_at: string;
};

export function UserDirectory() {
  const qc = useQueryClient();
  const { user: currentAuthUser } = useAuth();

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "free" | "premium" | "admin" | "banned">("all");
  
  // Modals state
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [editingExpiryUser, setEditingExpiryUser] = useState<UserProfile | null>(null);
  const [expiryDateInput, setExpiryDateInput] = useState("");

  const [confirmAdminUser, setConfirmAdminUser] = useState<UserProfile | null>(null);
  const [confirmBanUser, setConfirmBanUser] = useState<UserProfile | null>(null);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<UserProfile | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  const usersQuery = useQuery({
    queryKey: ["admin-user-directory"],
    queryFn: async () => {
      const { data: profilesData, error: profError } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (profError) {
        console.error("Error fetching profiles:", profError);
        throw profError;
      }

      const { data: rolesData, error: rolesError } = await supabase
        .from("user_roles")
        .select("user_id, role");

      if (rolesError) {
        console.warn("Could not fetch user_roles:", rolesError.message);
      }

      const adminUserIds = new Set(
        rolesData?.filter((r) => r.role === "admin").map((r) => r.user_id) || []
      );

      return (profilesData || []).map((u: any) => ({
        id: u.id,
        email: u.email,
        full_name: u.full_name,
        membership_status: u.membership_status || "free",
        membership_expires_at: u.membership_expires_at || null,
        is_banned: Boolean(u.is_banned),
        created_at: u.created_at || new Date().toISOString(),
        isAdmin: adminUserIds.has(u.id) || (u.email && u.email.toLowerCase() === "aldyaksan@gmail.com"),
      })) as UserProfile[];
    },
  });

  // Toggle Premium Membership
  const toggleMembership = async (user: UserProfile) => {
    const nextStatus = user.membership_status === "premium" ? "free" : "premium";
    const nextExpiry = nextStatus === "premium" ? new Date(Date.now() + 30 * 864e5).toISOString() : null;

    const { error } = await supabase
      .from("profiles")
      .update({ membership_status: nextStatus, membership_expires_at: nextExpiry })
      .eq("id", user.id);

    if (error) {
      toast.error("Gagal memperbarui status keanggotaan.");
      return;
    }
    toast.success(`Status ${user.email || "pengguna"} diubah menjadi ${nextStatus.toUpperCase()}`);
    qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
  };

  // Save Membership Expiry Date
  const saveExpiryDate = async () => {
    if (!editingExpiryUser) return;
    const newDate = expiryDateInput ? new Date(expiryDateInput).toISOString() : null;

    const { error } = await supabase
      .from("profiles")
      .update({
        membership_status: newDate ? "premium" : editingExpiryUser.membership_status,
        membership_expires_at: newDate,
      })
      .eq("id", editingExpiryUser.id);

    if (error) {
      toast.error("Gagal menyimpan tanggal kadaluarsa.");
      return;
    }

    toast.success("Tanggal kadaluarsa keanggotaan berhasil diperbarui.");
    setEditingExpiryUser(null);
    qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
  };

  // Toggle Admin Role
  const handleToggleAdmin = async () => {
    if (!confirmAdminUser) return;
    setIsProcessingAction(true);

    try {
      if (confirmAdminUser.isAdmin) {
        // Revoke admin role
        const { error } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", confirmAdminUser.id)
          .eq("role", "admin");

        if (error) throw error;
        toast.success(`Akses Admin untuk ${confirmAdminUser.email || "pengguna"} telah dicabut.`);
      } else {
        // Grant admin role
        const { error } = await supabase
          .from("user_roles")
          .upsert({ user_id: confirmAdminUser.id, role: "admin" }, { onConflict: "user_id,role" });

        if (error) throw error;
        toast.success(`${confirmAdminUser.email || "Pengguna"} berhasil dijadikan Admin!`);
      }

      setConfirmAdminUser(null);
      qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
    } catch (err: any) {
      toast.error(`Gagal mengubah role admin: ${err.message || "Terjadi kesalahan"}`);
    } finally {
      setIsProcessingAction(false);
    }
  };

  // Toggle Ban / Unban User
  const handleToggleBan = async () => {
    if (!confirmBanUser) return;
    if (confirmBanUser.id === currentAuthUser?.id) {
      toast.error("Anda tidak dapat memblokir akun Anda sendiri.");
      setConfirmBanUser(null);
      return;
    }

    setIsProcessingAction(true);
    const nextBanned = !confirmBanUser.is_banned;

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ is_banned: nextBanned })
        .eq("id", confirmBanUser.id);

      if (error) throw error;

      toast.success(
        nextBanned
          ? `Akun ${confirmBanUser.email || "pengguna"} berhasil diblokir (banned).`
          : `Blokir akun ${confirmBanUser.email || "pengguna"} telah dibuka.`
      );
      setConfirmBanUser(null);
      qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
    } catch (err: any) {
      toast.error(`Gagal mengubah status pemblokiran: ${err.message || "Terjadi kesalahan"}`);
    } finally {
      setIsProcessingAction(false);
    }
  };

  // Delete User Account
  const handleDeleteUser = async () => {
    if (!confirmDeleteUser) return;
    if (confirmDeleteUser.id === currentAuthUser?.id) {
      toast.error("Anda tidak dapat menghapus akun Anda sendiri.");
      setConfirmDeleteUser(null);
      return;
    }

    setIsProcessingAction(true);

    try {
      // 1. Try calling the SECURITY DEFINER RPC function for complete permanent deletion
      const { error: rpcError } = await supabase.rpc("admin_delete_user", {
        target_user_id: confirmDeleteUser.id,
      });

      if (rpcError) {
        console.warn("RPC admin_delete_user failed, executing client-side fallback deletion:", rpcError.message);
        
        // Manual fallback: Delete user data across all tables where admin has DELETE permissions
        await supabase.from("user_roles").delete().eq("user_id", confirmDeleteUser.id);
        await supabase.from("community_comments").delete().eq("user_id", confirmDeleteUser.id);
        await supabase.from("community_posts").delete().eq("user_id", confirmDeleteUser.id);
        await supabase.from("mood_entries").delete().eq("user_id", confirmDeleteUser.id);
        await supabase.from("mentoring_leads").delete().eq("user_id", confirmDeleteUser.id);

        const { data: deletedRows, error: deleteProfileErr } = await supabase
          .from("profiles")
          .delete()
          .eq("id", confirmDeleteUser.id)
          .select();

        if (deleteProfileErr) {
          throw new Error(deleteProfileErr.message);
        }

        // Verify that at least 1 profile row was actually deleted by RLS/PostgREST
        if (!deletedRows || deletedRows.length === 0) {
          throw new Error(
            "Fungsi RPC 'admin_delete_user' belum terpasang di Supabase Database. Silakan jalankan script SQL Migration di Supabase SQL Editor."
          );
        }
      }

      toast.success(`Akun ${confirmDeleteUser.email || confirmDeleteUser.full_name || "pengguna"} berhasil dihapus permanen.`);
      setConfirmDeleteUser(null);
      qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
    } catch (err: any) {
      console.error("Gagal menghapus pengguna:", err);
      toast.error(`Gagal menghapus pengguna: ${err.message || "Terjadi kesalahan"}`);
    } finally {
      setIsProcessingAction(false);
    }
  };

  const filteredUsers = (usersQuery.data ?? []).filter((u) => {
    const matchesSearch =
      (u.email?.toLowerCase() ?? "").includes(search.toLowerCase()) ||
      (u.full_name?.toLowerCase() ?? "").includes(search.toLowerCase());
    
    let matchesStatus = true;
    if (filterStatus === "free") matchesStatus = u.membership_status === "free";
    if (filterStatus === "premium") matchesStatus = u.membership_status === "premium";
    if (filterStatus === "admin") matchesStatus = Boolean(u.isAdmin);
    if (filterStatus === "banned") matchesStatus = Boolean(u.is_banned);

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari berdasarkan nama atau email pengguna…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-2xl pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-border bg-card p-1">
          <Filter className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
          {(["all", "free", "premium", "admin", "banned"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold uppercase transition ${
                filterStatus === st
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {st === "all" ? "Semua" : st}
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
                <th className="px-4 py-3 font-semibold">Pengguna</th>
                <th className="px-4 py-3 font-semibold">Role & Status</th>
                <th className="px-4 py-3 font-semibold">Kadaluarsa Membership</th>
                <th className="px-4 py-3 font-semibold">Tgl Terdaftar</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi Kelola</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {usersQuery.isLoading && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    Memuat direktori pengguna…
                  </td>
                </tr>
              )}

              {!usersQuery.isLoading && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    Tidak ditemukan pengguna yang sesuai.
                  </td>
                </tr>
              )}

              {filteredUsers.map((u) => (
                <tr key={u.id} className={`transition ${u.is_banned ? "bg-red-500/5 hover:bg-red-500/10" : "hover:bg-muted/40"}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-foreground">{u.full_name || "Tanpa Nama"}</p>
                          {u.isAdmin && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-purple-500/15 px-2 py-0.5 text-[9px] font-bold text-purple-700 dark:text-purple-300">
                              <ShieldCheck className="h-3 w-3" /> ADMIN
                            </span>
                          )}
                          {u.id === currentAuthUser?.id && (
                            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                              Anda
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          u.membership_status === "premium"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {u.membership_status === "premium" ? "★ PREMIUM" : "FREE"}
                      </span>

                      {u.is_banned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2.5 py-0.5 text-[10px] font-bold text-destructive">
                          <Ban className="h-3 w-3" /> DIBLOKIR
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {u.membership_expires_at
                      ? new Date(u.membership_expires_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(u.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5 flex-wrap">
                      {/* Premium Toggle */}
                      <Button
                        size="sm"
                        variant={u.membership_status === "premium" ? "outline" : "default"}
                        onClick={() => toggleMembership(u)}
                        className="rounded-full text-[11px]"
                      >
                        {u.membership_status === "premium" ? "Turunkan Ke Gratis" : "Jadikan Premium"}
                      </Button>

                      {/* Admin Toggle */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setConfirmAdminUser(u)}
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

                      {/* Ban/Unban Toggle */}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setConfirmBanUser(u)}
                        className={`rounded-full p-2 ${
                          u.is_banned ? "text-destructive hover:bg-destructive/10" : "text-muted-foreground hover:text-destructive"
                        }`}
                        title={u.is_banned ? "Buka Blokir Pengguna" : "Blokir / Banned Pengguna"}
                        disabled={u.id === currentAuthUser?.id}
                      >
                        <Ban className="h-4 w-4" />
                      </Button>

                      {/* Expiry Calendar */}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingExpiryUser(u);
                          setExpiryDateInput(
                            u.membership_expires_at
                              ? new Date(u.membership_expires_at).toISOString().split("T")[0]
                              : ""
                          );
                        }}
                        className="rounded-full p-2"
                        title="Atur Kadaluarsa Premium"
                      >
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                      </Button>

                      {/* Detail Modal */}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedUser(u)}
                        className="rounded-full p-2"
                        title="Lihat Detail Ringkasan"
                      >
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      </Button>

                      {/* Delete Account */}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setConfirmDeleteUser(u)}
                        className="rounded-full p-2 text-destructive hover:bg-destructive/10"
                        title="Hapus Akun Pengguna"
                        disabled={u.id === currentAuthUser?.id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Activity Profile Detail Modal */}
      {selectedUser && (
        <UserProfileModal user={selectedUser} onClose={() => setSelectedUser(null)} />
      )}

      {/* Expiry Date Picker Modal */}
      {editingExpiryUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="font-display font-bold text-foreground">Atur Kadaluarsa Premium</h3>
            <p className="mt-1 text-xs text-muted-foreground">{editingExpiryUser.email}</p>

            <div className="mt-4 space-y-2">
              <label className="text-xs font-semibold">Pilih Tanggal Kadaluarsa:</label>
              <Input
                type="date"
                value={expiryDateInput}
                onChange={(e) => setExpiryDateInput(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditingExpiryUser(null)} className="rounded-full">
                Batal
              </Button>
              <Button onClick={saveExpiryDate} className="rounded-full">
                Simpan Tanggal
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Toggle Admin Modal */}
      {confirmAdminUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-purple-500/15 text-purple-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-foreground">
                  {confirmAdminUser.isAdmin ? "Cabut Role Admin" : "Jadikan Admin"}
                </h3>
                <p className="text-xs text-muted-foreground">{confirmAdminUser.email}</p>
              </div>
            </div>

            <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
              {confirmAdminUser.isAdmin
                ? `Apakah Anda yakin ingin mencabut hak akses Admin dari ${confirmAdminUser.full_name || confirmAdminUser.email}? Pengguna tidak akan bisa lagi mengakses Back-Office Dashboard.`
                : `Apakah Anda yakin ingin menjadikan ${confirmAdminUser.full_name || confirmAdminUser.email} sebagai Admin? Pengguna ini akan memiliki akses penuh ke seluruh fitur Back-Office Admin Portal.`}
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setConfirmAdminUser(null)}
                className="rounded-full"
                disabled={isProcessingAction}
              >
                Batal
              </Button>
              <Button
                onClick={handleToggleAdmin}
                className="rounded-full bg-purple-600 text-white hover:bg-purple-700"
                disabled={isProcessingAction}
              >
                {isProcessingAction ? "Memproses…" : confirmAdminUser.isAdmin ? "Ya, Cabut Admin" : "Ya, Jadikan Admin"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Ban / Unban Modal */}
      {confirmBanUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className={`grid h-10 w-10 place-items-center rounded-2xl ${confirmBanUser.is_banned ? "bg-emerald-500/15 text-emerald-600" : "bg-red-500/15 text-red-600"}`}>
                {confirmBanUser.is_banned ? <CheckCircle2 className="h-5 w-5" /> : <Ban className="h-5 w-5" />}
              </div>
              <div>
                <h3 className="font-display font-bold text-foreground">
                  {confirmBanUser.is_banned ? "Buka Pemblokiran Akun" : "Blokir (Banned) Akun"}
                </h3>
                <p className="text-xs text-muted-foreground">{confirmBanUser.email}</p>
              </div>
            </div>

            <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
              {confirmBanUser.is_banned
                ? `Apakah Anda yakin ingin membuka blokir akun ${confirmBanUser.full_name || confirmBanUser.email}? Pengguna akan dapat masuk dan menggunakan aplikasi kembali.`
                : `Apakah Anda yakin ingin memblokir akun ${confirmBanUser.full_name || confirmBanUser.email}? Pengguna tidak akan dapat mengakses fitur aplikasi saat diblokir.`}
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setConfirmBanUser(null)}
                className="rounded-full"
                disabled={isProcessingAction}
              >
                Batal
              </Button>
              <Button
                onClick={handleToggleBan}
                variant={confirmBanUser.is_banned ? "default" : "destructive"}
                className="rounded-full"
                disabled={isProcessingAction}
              >
                {isProcessingAction
                  ? "Memproses…"
                  : confirmBanUser.is_banned
                  ? "Ya, Buka Blokir"
                  : "Ya, Blokir Pengguna"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Account Modal */}
      {confirmDeleteUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-destructive/40 bg-card p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-destructive/15 text-destructive">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-destructive">Hapus Akun Pengguna</h3>
                <p className="text-xs text-muted-foreground">{confirmDeleteUser.email}</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-destructive/10 p-3 text-xs text-destructive leading-relaxed">
              ⚠️ <strong>Peringatan Tindakan Permanen:</strong> Menghapus akun ini akan menghapus seluruh data profil, catatan jurnal emosi, postingan komunitas, dan riwayat pengguna dari sistem secara permanen.
            </div>

            <p className="mt-3 text-xs text-muted-foreground">
              Apakah Anda benar-benar yakin ingin menghapus akun <strong>{confirmDeleteUser.full_name || confirmDeleteUser.email}</strong>?
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setConfirmDeleteUser(null)}
                className="rounded-full"
                disabled={isProcessingAction}
              >
                Batal
              </Button>
              <Button
                onClick={handleDeleteUser}
                variant="destructive"
                className="rounded-full"
                disabled={isProcessingAction}
              >
                {isProcessingAction ? "Menghapus…" : "Ya, Hapus Permanen"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UserProfileModal({ user, onClose }: { user: UserProfile; onClose: () => void }) {
  const statsQuery = useQuery({
    queryKey: ["admin-user-modal-stats", user.id],
    queryFn: async () => {
      const [{ data: journals }, { data: leads }] = await Promise.all([
        supabase
          .from("mood_entries")
          .select("id")
          .eq("user_id", user.id)
          .neq("initial_mood", "COMMUNITY_COMMENT"),
        supabase.from("mentoring_leads").select("id").eq("user_id", user.id),
      ]);
      return {
        totalJournals: journals?.length ?? 0,
        totalLeads: leads?.length ?? 0,
      };
    },
  });

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-muted/80"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            Ringkasan Profil Pengguna
          </span>
          {user.isAdmin && (
            <span className="rounded-full bg-purple-500/15 px-3 py-1 text-xs font-bold text-purple-700 dark:text-purple-300">
              Admin
            </span>
          )}
          {user.is_banned && (
            <span className="rounded-full bg-destructive/15 px-3 py-1 text-xs font-bold text-destructive">
              Diblokir
            </span>
          )}
        </div>

        <h2 className="mt-3 font-display text-xl font-bold">{user.full_name || "Tanpa Nama"}</h2>
        <p className="text-xs text-muted-foreground">{user.email}</p>

        <div className="mt-4 grid grid-cols-2 gap-3 text-center text-xs">
          <div className="rounded-2xl border border-border/70 bg-muted/40 p-3">
            <p className="text-muted-foreground">Total Jurnal Emosi</p>
            <p className="mt-1 font-display text-xl font-bold text-primary">
              {statsQuery.isLoading ? "…" : statsQuery.data?.totalJournals}
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-muted/40 p-3">
            <p className="text-muted-foreground">Total Leads Mentoring</p>
            <p className="mt-1 font-display text-xl font-bold text-primary">
              {statsQuery.isLoading ? "…" : statsQuery.data?.totalLeads}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2 rounded-2xl border border-border/70 bg-card p-4 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Status Keanggotaan:</span>
            <span className="font-bold text-primary uppercase">{user.membership_status}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Status Akun:</span>
            <span className={`font-bold ${user.is_banned ? "text-destructive" : "text-emerald-600"}`}>
              {user.is_banned ? "DIBLOKIR" : "AKTIF"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Kadaluarsa Premium:</span>
            <span>
              {user.membership_expires_at
                ? new Date(user.membership_expires_at).toLocaleDateString("id-ID")
                : "—"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tanggal Registrasi:</span>
            <span>{new Date(user.created_at).toLocaleDateString("id-ID")}</span>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] text-muted-foreground">
          🔒 Isi catatan jurnal privat pengguna tidak ditampilkan demi menjaga kerahasiaan & etika privasi.
        </p>
      </div>
    </div>
  );
}
