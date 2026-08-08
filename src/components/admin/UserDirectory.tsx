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
  Users,
  Crown,
  MessageSquare,
  BookOpen,
  HeartHandshake,
  RefreshCw,
  RotateCcw,
  Activity,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, getEffectiveTier } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type UserProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  membership_status: "free" | "premium";
  membership_expires_at: string | null;
  tier_plan?: "free" | "starter" | "basic" | "premium" | string | null;
  daily_chat_count?: number;
  is_banned: boolean;
  isAdmin?: boolean;
  created_at: string;
  // Activity aggregates
  totalAiSessions?: number;
  totalJournals?: number;
  totalCommunityActivity?: number;
  totalBookings?: number;
};

export function UserDirectory() {
  const qc = useQueryClient();
  const { user: currentAuthUser } = useAuth();

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "free" | "premium" | "starter" | "basic" | "admin" | "banned"
  >("all");

  // Modals state
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [editingTierUser, setEditingTierUser] = useState<UserProfile | null>(null);
  const [editingExpiryUser, setEditingExpiryUser] = useState<UserProfile | null>(null);
  const [expiryDateInput, setExpiryDateInput] = useState("");

  const [confirmAdminUser, setConfirmAdminUser] = useState<UserProfile | null>(null);
  const [confirmBanUser, setConfirmBanUser] = useState<UserProfile | null>(null);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<UserProfile | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  // Main User Query with Aggregated Activity Metrics
  const usersQuery = useQuery({
    queryKey: ["admin-user-directory"],
    queryFn: async () => {
      // 1. Fetch profiles
      const { data: profilesData, error: profError } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (profError) {
        console.error("Error fetching profiles:", profError);
        throw profError;
      }

      // 2. Fetch admin roles
      const { data: rolesData, error: rolesError } = await supabase
        .from("user_roles")
        .select("user_id, role");

      if (rolesError) {
        console.warn("Could not fetch user_roles:", rolesError.message);
      }

      const adminUserIds = new Set(
        rolesData?.filter((r) => r.role === "admin").map((r) => r.user_id) || []
      );

      // 3. Fetch activity counts across feature tables in parallel
      const [
        { data: aiSessions },
        { data: moodEntries },
        { data: posts },
        { data: comments },
        { data: bookings },
        { data: leads },
      ] = await Promise.all([
        supabase.from("ai_chat_sessions").select("user_id"),
        supabase.from("mood_entries").select("user_id, initial_mood"),
        supabase.from("community_posts").select("user_id"),
        supabase.from("community_comments").select("user_id"),
        supabase.from("consultation_bookings").select("user_id"),
        supabase.from("mentoring_leads").select("user_id"),
      ]);

      // Helper map builder
      const aiMap: Record<string, number> = {};
      const journalMap: Record<string, number> = {};
      const communityMap: Record<string, number> = {};
      const bookingMap: Record<string, number> = {};

      (aiSessions || []).forEach((s) => {
        if (s.user_id) aiMap[s.user_id] = (aiMap[s.user_id] || 0) + 1;
      });

      (moodEntries || []).forEach((m) => {
        if (m.user_id) {
          if (m.initial_mood === "AI_CHAT_SESSION") {
            aiMap[m.user_id] = Math.max(aiMap[m.user_id] || 0, (aiMap[m.user_id] || 0) + 1);
          } else if (m.initial_mood !== "COMMUNITY_COMMENT") {
            journalMap[m.user_id] = (journalMap[m.user_id] || 0) + 1;
          }
        }
      });

      (posts || []).forEach((p) => {
        if (p.user_id) communityMap[p.user_id] = (communityMap[p.user_id] || 0) + 1;
      });
      (comments || []).forEach((c) => {
        if (c.user_id) communityMap[c.user_id] = (communityMap[c.user_id] || 0) + 1;
      });

      (bookings || []).forEach((b) => {
        if (b.user_id) bookingMap[b.user_id] = (bookingMap[b.user_id] || 0) + 1;
      });
      (leads || []).forEach((l) => {
        if (l.user_id) bookingMap[l.user_id] = (bookingMap[l.user_id] || 0) + 1;
      });

      return (profilesData || []).map((u: any) => ({
        id: u.id,
        email: u.email,
        full_name: u.full_name,
        membership_status: u.membership_status || "free",
        membership_expires_at: u.membership_expires_at || null,
        tier_plan: u.tier_plan || (u.membership_status === "premium" ? "premium" : "free"),
        daily_chat_count: u.daily_chat_count ?? 0,
        is_banned: Boolean(u.is_banned),
        created_at: u.created_at || new Date().toISOString(),
        isAdmin: adminUserIds.has(u.id) || (u.email && u.email.toLowerCase() === "aldyaksan@gmail.com"),
        totalAiSessions: aiMap[u.id] || 0,
        totalJournals: journalMap[u.id] || 0,
        totalCommunityActivity: communityMap[u.id] || 0,
        totalBookings: bookingMap[u.id] || 0,
      })) as UserProfile[];
    },
  });

  // KPI Summary Calculations
  const allUsers = usersQuery.data ?? [];
  const totalUsers = allUsers.length;
  const premiumUsers = allUsers.filter((u) => getEffectiveTier(u) !== "free").length;
  const adminCount = allUsers.filter((u) => u.isAdmin).length;
  const bannedCount = allUsers.filter((u) => u.is_banned).length;
  const conversionRate = totalUsers > 0 ? ((premiumUsers / totalUsers) * 100).toFixed(1) : "0";

  // Toggle Premium / Tier Membership
  const toggleMembership = async (user: UserProfile, targetTier?: "free" | "starter" | "basic" | "premium") => {
    const currentTier = getEffectiveTier(user);
    const nextTier = targetTier || (currentTier !== "free" ? "free" : "premium");
    const nextStatus = nextTier === "free" ? "free" : "premium";

    // Determine expiry duration per tier
    const durationDays = nextTier === "starter" ? 7 : nextTier === "basic" ? 14 : 30;
    const nextExpiry = nextTier !== "free" ? new Date(Date.now() + durationDays * 864e5).toISOString() : null;

    const { error } = await supabase
      .from("profiles")
      .update({
        membership_status: nextStatus,
        tier_plan: nextTier,
        membership_expires_at: nextExpiry,
        tier_expires_at: nextExpiry,
      })
      .eq("id", user.id);

    if (error) {
      toast.error("Gagal memperbarui status keanggotaan.");
      return;
    }

    toast.success(`Status keanggotaan ${user.email || user.full_name || "pengguna"} diubah ke ${nextTier.toUpperCase()}${nextExpiry ? ` (aktif ${durationDays} hari)` : ""}`);
    qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
  };

  // Reset User Daily AI Chat Limits
  const handleResetAICount = async (user: UserProfile) => {
    const { error } = await supabase
      .from("profiles")
      .update({ daily_chat_count: 0, last_chat_reset: new Date().toISOString() })
      .eq("id", user.id);

    if (error) {
      toast.error("Gagal mereset limit chat AI pengguna.");
      return;
    }

    toast.success(`Limit sesi AI untuk ${user.email || "pengguna"} berhasil direset.`);
    qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
  };

  // Save Membership Expiry Date
  const saveExpiryDate = async () => {
    if (!editingExpiryUser) return;
    const newDate = expiryDateInput ? new Date(expiryDateInput).toISOString() : null;
    const isNowPremium = Boolean(newDate && new Date(newDate) > new Date());

    const { error } = await supabase
      .from("profiles")
      .update({
        membership_status: isNowPremium ? "premium" : "free",
        tier_plan: isNowPremium ? (editingExpiryUser.tier_plan || "premium") : "free",
        membership_expires_at: newDate,
        tier_expires_at: newDate,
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

  // Delete User Account Permanently
  const handleDeleteUser = async () => {
    if (!confirmDeleteUser) return;
    if (confirmDeleteUser.id === currentAuthUser?.id) {
      toast.error("Anda tidak dapat menghapus akun Anda sendiri.");
      setConfirmDeleteUser(null);
      return;
    }

    setIsProcessingAction(true);

    try {
      // 1. Try calling the SECURITY DEFINER RPC function
      const { error: rpcError } = await supabase.rpc("admin_delete_user", {
        target_user_id: confirmDeleteUser.id,
      });

      if (rpcError) {
        console.warn("RPC admin_delete_user failed, executing client-side fallback deletion:", rpcError.message);

        // Fallback multi-table delete
        await supabase.from("user_roles").delete().eq("user_id", confirmDeleteUser.id);
        await supabase.from("community_comments").delete().eq("user_id", confirmDeleteUser.id);
        await supabase.from("community_likes").delete().eq("user_id", confirmDeleteUser.id);
        await supabase.from("community_posts").delete().eq("user_id", confirmDeleteUser.id);
        await supabase.from("mood_entries").delete().eq("user_id", confirmDeleteUser.id);
        await supabase.from("mentoring_leads").delete().eq("user_id", confirmDeleteUser.id);
        await supabase.from("consultation_bookings").delete().eq("user_id", confirmDeleteUser.id);
        await supabase.from("ai_chat_sessions").delete().eq("user_id", confirmDeleteUser.id);

        const { data: deletedRows, error: deleteProfileErr } = await supabase
          .from("profiles")
          .delete()
          .eq("id", confirmDeleteUser.id)
          .select();

        if (deleteProfileErr) {
          throw new Error(deleteProfileErr.message);
        }

        if (!deletedRows || deletedRows.length === 0) {
          throw new Error(
            "Gagal menghapus profil pengguna. Pastikan fungsi admin_delete_user sudah terpasang."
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

  // Filter Users
  const filteredUsers = allUsers.filter((u) => {
    const matchesSearch =
      (u.email?.toLowerCase() ?? "").includes(search.toLowerCase()) ||
      (u.full_name?.toLowerCase() ?? "").includes(search.toLowerCase()) ||
      u.id.toLowerCase().includes(search.toLowerCase());

    const effTier = getEffectiveTier(u);
    let matchesStatus = true;
    if (filterStatus === "free") matchesStatus = effTier === "free";
    if (filterStatus === "premium") matchesStatus = effTier === "premium";
    if (filterStatus === "starter") matchesStatus = effTier === "starter";
    if (filterStatus === "basic") matchesStatus = effTier === "basic";
    if (filterStatus === "admin") matchesStatus = Boolean(u.isAdmin);
    if (filterStatus === "banned") matchesStatus = Boolean(u.is_banned);

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {/* Total Users */}
        <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card p-4 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Total Pengguna</span>
            <div className="grid h-8 w-8 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-extrabold text-foreground">
              {usersQuery.isLoading ? "…" : totalUsers}
            </span>
            <span className="text-[11px] text-muted-foreground">terdaftar</span>
          </div>
        </div>

        {/* Premium & Paid Tier Users */}
        <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card p-4 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Member Premium / Paid</span>
            <div className="grid h-8 w-8 place-items-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Crown className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-extrabold text-foreground">
              {usersQuery.isLoading ? "…" : premiumUsers}
            </span>
            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
              {conversionRate}% konversi
            </span>
          </div>
        </div>

        {/* Admin Staff */}
        <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card p-4 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Pengelola (Admin)</span>
            <div className="grid h-8 w-8 place-items-center rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-extrabold text-foreground">
              {usersQuery.isLoading ? "…" : adminCount}
            </span>
            <span className="text-[11px] text-muted-foreground">hak akses admin</span>
          </div>
        </div>

        {/* Banned Accounts */}
        <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card p-4 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Akun Diblokir</span>
            <div className="grid h-8 w-8 place-items-center rounded-2xl bg-destructive/10 text-destructive">
              <Ban className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-extrabold text-foreground">
              {usersQuery.isLoading ? "…" : bannedCount}
            </span>
            <span className="text-[11px] text-destructive font-medium">banned</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama, email, atau ID pengguna…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-2xl pl-10 pr-9 text-xs"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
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
              onClick={() => setFilterStatus(st.id)}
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
              {usersQuery.isLoading && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-muted-foreground">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                      <span>Memuat direktori pengguna…</span>
                    </div>
                  </td>
                </tr>
              )}

              {!usersQuery.isLoading && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-muted-foreground">
                    Tidak ditemukan pengguna yang sesuai dengan pencarian atau filter.
                  </td>
                </tr>
              )}

              {filteredUsers.map((u) => {
                const isUserSelf = u.id === currentAuthUser?.id;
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
                            <p className="font-semibold text-foreground">{u.full_name || "Tanpa Nama"}</p>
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
                          onClick={() => setEditingTierUser(u)}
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
                          onClick={() => setEditingTierUser(u)}
                          className="rounded-full text-[11px] gap-1 hover:bg-amber-500/10 hover:text-amber-600 border-amber-500/30 text-amber-600 dark:text-amber-400"
                        >
                          <Crown className="h-3.5 w-3.5 text-amber-500" />
                          Ubah Tier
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

                        {/* Expiry Date */}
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
                          title="Lihat Detail Ringkasan Profil"
                        >
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        </Button>

                        {/* Ban / Unban Toggle */}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmBanUser(u)}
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
                          onClick={() => setConfirmDeleteUser(u)}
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

      {/* User Activity Profile Detail Modal */}
      {selectedUser && (
        <UserProfileModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          onResetAI={() => handleResetAICount(selectedUser)}
          onOpenTierModal={() => {
            const u = selectedUser;
            setSelectedUser(null);
            setEditingTierUser(u);
          }}
        />
      )}

      {/* Tier Selector Modal */}
      {editingTierUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-foreground">Ubah Tier Keanggotaan</h3>
                  <p className="text-xs text-muted-foreground">{editingTierUser.email || editingTierUser.full_name}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingTierUser(null)}
                className="grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-muted/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              Pilih tingkat keanggotaan (Tier Plan) untuk pengguna ini:
            </p>

            <div className="mt-4 space-y-2.5">
              {[
                {
                  id: "free",
                  name: "Free (Gratis)",
                  desc: "Akses fitur gratis & 5 sesi AI konsultasi gratis",
                  badgeClass: "bg-muted text-muted-foreground font-semibold",
                },
                {
                  id: "starter",
                  name: "Starter Plan",
                  desc: "Akses materi pemula & kuota sesi tambahan",
                  badgeClass: "bg-blue-500 text-white font-bold",
                },
                {
                  id: "basic",
                  name: "Basic Plan",
                  desc: "Akses materi standar & fitur lengkap",
                  badgeClass: "bg-emerald-500 text-white font-bold",
                },
                {
                  id: "premium",
                  name: "Premium VIP",
                  desc: "Akses penuh seluruh fitur & prioritas mentoring",
                  badgeClass: "bg-amber-500 text-white font-bold shadow-xs",
                },
              ].map((t) => {
                const currentTier = getEffectiveTier(editingTierUser);
                const isSelected = currentTier === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      toggleMembership(editingTierUser, t.id as any);
                      setEditingTierUser(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                        : "border-border/70 hover:border-border hover:bg-muted/40"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase ${t.badgeClass}`}>
                        {t.id}
                      </span>
                      <div>
                        <p className="font-semibold text-xs text-foreground">{t.name}</p>
                        <p className="text-[11px] text-muted-foreground">{t.desc}</p>
                      </div>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-primary shrink-0 ml-2" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="outline" onClick={() => setEditingTierUser(null)} className="rounded-full text-xs">
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Expiry Date Picker Modal */}
      {editingExpiryUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="font-display font-bold text-foreground">Atur Kadaluarsa Premium</h3>
            <p className="mt-1 text-xs text-muted-foreground">{editingExpiryUser.email || editingExpiryUser.full_name}</p>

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
                <p className="text-xs text-muted-foreground">{confirmAdminUser.email || confirmAdminUser.full_name}</p>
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
                <p className="text-xs text-muted-foreground">{confirmBanUser.email || confirmBanUser.full_name}</p>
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
                <p className="text-xs text-muted-foreground">{confirmDeleteUser.email || confirmDeleteUser.full_name}</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-destructive/10 p-3 text-xs text-destructive leading-relaxed">
              ⚠️ <strong>Peringatan Tindakan Permanen:</strong> Menghapus akun ini akan menghapus seluruh data profil, catatan jurnal emosi, postingan komunitas, sesi konsultasi AI, dan riwayat pengguna dari sistem secara permanen.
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

function UserProfileModal({
  user,
  onClose,
  onResetAI,
  onOpenTierModal,
}: {
  user: UserProfile;
  onClose: () => void;
  onResetAI: () => void;
  onOpenTierModal: () => void;
}) {
  const avatarInitial = (user.full_name || user.email || "U")[0].toUpperCase();

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-muted/80"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl font-display text-lg font-bold ${
              user.isAdmin
                ? "bg-gradient-to-br from-purple-500 to-indigo-600 text-white"
                : user.membership_status === "premium"
                ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {avatarInitial}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-lg font-bold">{user.full_name || "Tanpa Nama"}</h2>
              {user.isAdmin && (
                <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-bold text-purple-700 dark:text-purple-300">
                  Admin
                </span>
              )}
              {user.is_banned && (
                <span className="rounded-full bg-destructive/15 px-2.5 py-0.5 text-[10px] font-bold text-destructive">
                  Diblokir
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>

        {/* Activity Breakdown Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          <div className="rounded-2xl border border-border/70 bg-primary/5 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">Sesi Konsultasi AI</p>
            <p className="mt-1 font-display text-xl font-bold text-primary">{user.totalAiSessions ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-indigo-500/5 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">Jurnal Emosi</p>
            <p className="mt-1 font-display text-xl font-bold text-indigo-600 dark:text-indigo-400">
              {user.totalJournals ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-teal-500/5 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">Post/Komentar</p>
            <p className="mt-1 font-display text-xl font-bold text-teal-600 dark:text-teal-400">
              {user.totalCommunityActivity ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-amber-500/5 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">Mentoring 1-on-1</p>
            <p className="mt-1 font-display text-xl font-bold text-amber-600 dark:text-amber-400">
              {user.totalBookings ?? 0}
            </p>
          </div>
        </div>

        {/* Account Details Box */}
        <div className="mt-4 space-y-2.5 rounded-2xl border border-border/70 bg-muted/30 p-4 text-xs">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Membership & Tier:</span>
            <div className="flex items-center gap-2">
              <span className={`font-bold uppercase ${
                getEffectiveTier(user) === "premium"
                  ? "text-amber-600 dark:text-amber-400"
                  : getEffectiveTier(user) === "starter"
                  ? "text-blue-600 dark:text-blue-400"
                  : getEffectiveTier(user) === "basic"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-muted-foreground"
              }`}>
                {getEffectiveTier(user) === "premium"
                  ? "Premium VIP"
                  : getEffectiveTier(user) === "starter"
                  ? "Starter Plan"
                  : getEffectiveTier(user) === "basic"
                  ? "Basic Plan"
                  : "Free"}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={onOpenTierModal}
                className="h-6 rounded-full px-2 text-[10px] text-amber-600 border-amber-500/30 hover:bg-amber-500/10"
              >
                <Crown className="h-3 w-3 mr-1" /> Ubah Tier
              </Button>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Status Akun:</span>
            <span className={`font-bold ${user.is_banned ? "text-destructive" : "text-emerald-600"}`}>
              {user.is_banned ? "DIBLOKIR" : "AKTIF"}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Pemakaian Chat AI Hari Ini:</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{user.daily_chat_count ?? 0} kali</span>
              {(user.daily_chat_count ?? 0) > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onResetAI}
                  className="h-6 rounded-full px-2 text-[10px]"
                >
                  <RotateCcw className="h-3 w-3 mr-1" /> Reset Limit
                </Button>
              )}
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Kadaluarsa Premium:</span>
            <span>
              {user.membership_expires_at
                ? new Date(user.membership_expires_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "—"}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Tanggal Registrasi:</span>
            <span>
              {new Date(user.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex justify-between items-center border-t border-border/50 pt-2 text-[11px]">
            <span className="text-muted-foreground">User ID:</span>
            <span className="font-mono text-[10px] text-muted-foreground select-all">{user.id}</span>
          </div>
        </div>

        <div className="mt-4 flex justify-between items-center">
          <p className="text-[10px] text-muted-foreground italic">
            🔒 Catatan jurnal emosi privat pengguna dirahasiakan demi etika privasi.
          </p>
          <Button variant="outline" onClick={onClose} className="rounded-full text-xs">
            Tutup
          </Button>
        </div>
      </div>
    </div>
  );
}

