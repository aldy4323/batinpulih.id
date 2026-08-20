import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, getEffectiveTier } from "@/hooks/useAuth";
import { UserDirectoryKPIs } from "./user-directory/UserDirectoryKPIs";
import { UserDirectoryTable } from "./user-directory/UserDirectoryTable";
import { UserActionModals } from "./user-directory/UserActionModals";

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
      const { data: profilesData, error: profError } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (profError) throw profError;

      const { data: rolesData } = await supabase.from("user_roles").select("user_id, role");

      const adminUserIds = new Set(
        rolesData?.filter((r) => r.role === "admin").map((r) => r.user_id) || [],
      );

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
        isAdmin: adminUserIds.has(u.id),
        totalAiSessions: aiMap[u.id] || 0,
        totalJournals: journalMap[u.id] || 0,
        totalCommunityActivity: communityMap[u.id] || 0,
        totalBookings: bookingMap[u.id] || 0,
      })) as UserProfile[];
    },
  });

  const allUsers = usersQuery.data ?? [];
  const totalUsers = allUsers.length;
  const premiumUsers = allUsers.filter((u) => getEffectiveTier(u) !== "free").length;
  const adminCount = allUsers.filter((u) => u.isAdmin).length;
  const bannedCount = allUsers.filter((u) => u.is_banned).length;
  const conversionRate = totalUsers > 0 ? ((premiumUsers / totalUsers) * 100).toFixed(1) : "0";

  const toggleMembership = async (
    user: UserProfile,
    targetTier?: "free" | "starter" | "basic" | "premium",
  ) => {
    const currentTier = getEffectiveTier(user);
    const nextTier = targetTier || (currentTier !== "free" ? "free" : "premium");
    const nextStatus = nextTier === "free" ? "free" : "premium";
    const durationDays = nextTier === "starter" ? 7 : nextTier === "basic" ? 14 : 30;
    const nextExpiry =
      nextTier !== "free" ? new Date(Date.now() + durationDays * 864e5).toISOString() : null;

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

    // Sync transaction status to paid if upgraded
    if (nextTier !== "free") {
      const paidAt = new Date().toISOString();
      const priceMap: Record<string, number> = { starter: 49000, basic: 79000, premium: 149000 };

      // Update existing pending transaction if found
      const { data: pendingTx } = await supabase
        .from("transactions")
        .select("id")
        .eq("user_id", user.id)
        .eq("item_type", "membership")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (pendingTx) {
        await supabase
          .from("transactions")
          .update({ status: "paid", paid_at: paidAt, reference_id: nextTier })
          .eq("id", pendingTx.id);
      } else {
        await supabase.from("transactions").insert({
          user_id: user.id,
          item_type: "membership",
          reference_id: nextTier,
          amount: priceMap[nextTier] || 1000,
          payment_gateway: "admin_manual",
          status: "paid",
          paid_at: paidAt,
        });
      }
    }

    toast.success(
      `Status keanggotaan ${user.email || user.full_name || "pengguna"} diubah ke ${nextTier.toUpperCase()}${nextExpiry ? ` (aktif ${durationDays} hari)` : ""}`,
    );
    window.dispatchEvent(new Event("batin_pulih_user_history_updated"));
    window.dispatchEvent(new Event("batin_pulih_membership_updated"));
    qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
    qc.invalidateQueries({ queryKey: ["admin-transactions"] });
    qc.invalidateQueries({ queryKey: ["user-combined-history"] });
  };

  const handleResetAICount = async (user: UserProfile) => {
    const { error } = await supabase
      .from("profiles")
      .update({
        daily_chat_count: 0,
        last_chat_reset: new Date().toISOString(),
        session_started_at: null,
      })
      .eq("id", user.id);

    if (error) {
      toast.error("Gagal mereset limit chat AI pengguna.");
      return;
    }

    toast.success(`Limit sesi AI untuk ${user.email || "pengguna"} berhasil direset.`);
    qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
  };

  const saveExpiryDate = async () => {
    if (!editingExpiryUser) return;

    let nextExpiryIso: string | null = null;
    if (expiryDateInput.trim()) {
      const selected = new Date(expiryDateInput);
      selected.setHours(23, 59, 59, 999);
      nextExpiryIso = selected.toISOString();
    }

    const { error } = await supabase
      .from("profiles")
      .update({ membership_expires_at: nextExpiryIso, tier_expires_at: nextExpiryIso })
      .eq("id", editingExpiryUser.id);

    if (error) {
      toast.error("Gagal memperbarui tanggal kadaluarsa.");
      return;
    }

    toast.success("Tanggal kadaluarsa membership diperbarui.");
    setEditingExpiryUser(null);
    qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
  };

  const handleToggleAdmin = async () => {
    if (!confirmAdminUser) return;
    setIsProcessingAction(true);

    try {
      if (confirmAdminUser.isAdmin) {
        const { error } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", confirmAdminUser.id)
          .eq("role", "admin");

        if (error) throw error;
        toast.success(`Akses Admin untuk ${confirmAdminUser.email || "pengguna"} telah dicabut.`);
      } else {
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
          : `Blokir akun ${confirmBanUser.email || "pengguna"} telah dibuka.`,
      );
      setConfirmBanUser(null);
      qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
    } catch (err: any) {
      toast.error(`Gagal mengubah status pemblokiran: ${err.message || "Terjadi kesalahan"}`);
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!confirmDeleteUser) return;
    if (confirmDeleteUser.id === currentAuthUser?.id) {
      toast.error("Anda tidak dapat menghapus akun Anda sendiri.");
      setConfirmDeleteUser(null);
      return;
    }

    setIsProcessingAction(true);

    try {
      const { error: rpcError } = await supabase.rpc("admin_delete_user", {
        target_user_id: confirmDeleteUser.id,
      });

      if (rpcError) {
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

        if (deleteProfileErr) throw new Error(deleteProfileErr.message);
        if (!deletedRows || deletedRows.length === 0) {
          throw new Error("Gagal menghapus profil pengguna.");
        }
      }

      toast.success(
        `Akun ${confirmDeleteUser.email || confirmDeleteUser.full_name || "pengguna"} berhasil dihapus permanen.`,
      );
      setConfirmDeleteUser(null);
      qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
    } catch (err: any) {
      console.error("Gagal menghapus pengguna:", err);
      toast.error(`Gagal menghapus pengguna: ${err.message || "Terjadi kesalahan"}`);
    } finally {
      setIsProcessingAction(false);
    }
  };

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
      <UserDirectoryKPIs
        totalUsers={totalUsers}
        premiumUsers={premiumUsers}
        adminCount={adminCount}
        bannedCount={bannedCount}
        conversionRate={conversionRate}
      />

      {/* User Directory Table */}
      <UserDirectoryTable
        users={filteredUsers}
        isLoading={usersQuery.isLoading}
        search={search}
        onSearchChange={setSearch}
        filterStatus={filterStatus}
        onFilterStatusChange={setFilterStatus}
        currentUserId={currentAuthUser?.id}
        onOpenEditTier={setEditingTierUser}
        onOpenConfirmAdmin={setConfirmAdminUser}
        onOpenEditExpiry={(u) => {
          setEditingExpiryUser(u);
          setExpiryDateInput(
            u.membership_expires_at
              ? new Date(u.membership_expires_at).toISOString().split("T")[0]
              : "",
          );
        }}
        onOpenDetailModal={setSelectedUser}
        onOpenConfirmBan={setConfirmBanUser}
        onOpenConfirmDelete={setConfirmDeleteUser}
      />

      {/* Action Modals */}
      <UserActionModals
        selectedUser={selectedUser}
        onCloseDetailModal={() => setSelectedUser(null)}
        onResetAICount={handleResetAICount}
        editingTierUser={editingTierUser}
        onCloseTierModal={() => setEditingTierUser(null)}
        onSelectTier={toggleMembership}
        editingExpiryUser={editingExpiryUser}
        expiryDateInput={expiryDateInput}
        onExpiryDateChange={setExpiryDateInput}
        onCloseExpiryModal={() => setEditingExpiryUser(null)}
        onSaveExpiryDate={saveExpiryDate}
        confirmAdminUser={confirmAdminUser}
        onCloseConfirmAdmin={() => setConfirmAdminUser(null)}
        onToggleAdmin={handleToggleAdmin}
        confirmBanUser={confirmBanUser}
        onCloseConfirmBan={() => setConfirmBanUser(null)}
        onToggleBan={handleToggleBan}
        confirmDeleteUser={confirmDeleteUser}
        onCloseConfirmDelete={() => setConfirmDeleteUser(null)}
        onDeleteUser={handleDeleteUser}
        isProcessingAction={isProcessingAction}
      />
    </div>
  );
}
