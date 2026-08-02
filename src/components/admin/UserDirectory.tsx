import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Calendar, ShieldCheck, Eye, X, Filter } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type UserProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  membership_status: "free" | "premium";
  membership_expires_at: string | null;
  created_at: string;
};

export function UserDirectory() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "free" | "premium">("all");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [editingExpiryUser, setEditingExpiryUser] = useState<UserProfile | null>(null);
  const [expiryDateInput, setExpiryDateInput] = useState("");

  const usersQuery = useQuery({
    queryKey: ["admin-user-directory"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, full_name, membership_status, membership_expires_at, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as UserProfile[];
    },
  });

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

  const filteredUsers = (usersQuery.data ?? []).filter((u) => {
    const matchesSearch =
      (u.email?.toLowerCase() ?? "").includes(search.toLowerCase()) ||
      (u.full_name?.toLowerCase() ?? "").includes(search.toLowerCase());
    const matchesStatus = filterStatus === "all" ? true : u.membership_status === filterStatus;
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

        <div className="flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1">
          <Filter className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
          {(["all", "free", "premium"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold uppercase transition ${
                filterStatus === st
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {st}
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
                <th className="px-4 py-3 font-semibold">Status Keanggotaan</th>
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
                <tr key={u.id} className="transition hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-foreground">{u.full_name || "Tanpa Nama"}</p>
                    <p className="text-[11px] text-muted-foreground">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        u.membership_status === "premium"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {u.membership_status === "premium" ? "★ PREMIUM" : "FREE"}
                    </span>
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
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant={u.membership_status === "premium" ? "outline" : "default"}
                        onClick={() => toggleMembership(u)}
                        className="rounded-full text-[11px]"
                      >
                        {u.membership_status === "premium" ? "Turunkan Ke Gratis" : "Jadikan Premium"}
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingExpiryUser(u);
                          setExpiryDateInput(
                            u.membership_expires_at
                              ? new Date(u.membership_expires_at).toISOString().split("T")[0]
                              : "",
                          );
                        }}
                        className="rounded-full p-2"
                        title="Atur Kadaluarsa"
                      >
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedUser(u)}
                        className="rounded-full p-2"
                        title="Lihat Detail Ringkasan"
                      >
                        <Eye className="h-4 w-4 text-muted-foreground" />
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
    </div>
  );
}

function UserProfileModal({ user, onClose }: { user: UserProfile; onClose: () => void }) {
  const statsQuery = useQuery({
    queryKey: ["admin-user-modal-stats", user.id],
    queryFn: async () => {
      const [{ data: journals }, { data: leads }] = await Promise.all([
        supabase.from("mood_entries").select("id").eq("user_id", user.id),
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
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          Ringkasan Profil Pengguna
        </span>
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
            <span className="text-muted-foreground">Kadaluarsa:</span>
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
