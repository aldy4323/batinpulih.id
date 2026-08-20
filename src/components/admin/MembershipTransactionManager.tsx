import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Shield,
  Sparkles,
  Edit2,
  CreditCard,
  Filter,
  CheckCircle2,
  Plus,
  Trash2,
  Search,
  RefreshCw,
  TrendingUp,
  Clock,
  ExternalLink,
  Zap,
  Tag,
  Star,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  formatRupiah,
  activateUserTierAndMembership,
  syncAndRepairAllUsersMembership,
} from "@/lib/mayar";
import {
  fetchMergedMembershipPlans,
  useMembershipPlansRealtime,
  dispatchMembershipPlansUpdated,
} from "@/lib/membershipPlans";

export type PlanRow = {
  id: string;
  name: string;
  price: number;
  original_price?: number | null;
  duration_days: number;
  is_free_trial: boolean;
  benefits: string[];
  is_active: boolean;
  badge?: string | null;
  is_popular?: boolean;
  order_index?: number;
  created_at?: string;
};

export type TransactionRow = {
  id: string;
  user_id: string;
  item_type: string;
  reference_id: string;
  amount: number;
  payment_gateway: string;
  mayar_payment_url: string | null;
  mayar_payment_id?: string | null;
  status: "pending" | "paid" | "failed" | "expired";
  created_at: string;
  paid_at: string | null;
  profiles?: {
    full_name: string | null;
    email: string | null;
    tier_plan?: string | null;
    tier_expires_at?: string | null;
  };
};

const DEFAULT_SEED_PLANS: PlanRow[] = [
  {
    id: "starter",
    name: "Starter (Trial 7 Hari)",
    price: 49000,
    original_price: 79000,
    duration_days: 7,
    is_free_trial: true,
    badge: "Trial Life Coach",
    is_popular: false,
    is_active: true,
    order_index: 1,
    benefits: [
      "Akses Trial Konsultasi AI 24/7 (7 Hari)",
      "Akses Modul Pemulihan & Jurnal Dasar",
      "Akses Komunitas Dinding Dukungan",
      "Respon AI Psikolog & Life Coach 24/7",
    ],
  },
  {
    id: "basic",
    name: "Basic (14 Hari)",
    price: 79000,
    original_price: 129000,
    duration_days: 14,
    is_free_trial: false,
    badge: "Paling Populer",
    is_popular: true,
    is_active: true,
    order_index: 2,
    benefits: [
      "Akses Konsultasi AI Unlimited 14 Hari",
      "Seluruh Modul Audio First Aid Relaksasi",
      "Panduan & Jurnal R.A.S.A Pemulihan",
      "Akses Komunitas Dinding Dukungan Privat",
      "Dukungan Penenangan SOS Darurat 24/7",
    ],
  },
  {
    id: "premium",
    name: "Premium (1 Bulan)",
    price: 149000,
    original_price: 249000,
    duration_days: 30,
    is_free_trial: false,
    badge: "Unlimited Penuh",
    is_popular: false,
    is_active: true,
    order_index: 3,
    benefits: [
      "Akses Unlimited Penuh Selama 30 Hari",
      "Prioritas Utama Pendampingan Life Coach AI",
      "Seluruh Fitur, Audio & Modul Terbaru",
      "Akses Dinding Dukungan Komunitas Exclusive",
      "Fitur Catatan Progres & Analisis Emosi",
      "Bebas Kuota Reset Sesi AI",
    ],
  },
];

export function MembershipTransactionManager() {
  const qc = useQueryClient();
  useMembershipPlansRealtime();

  const [activeTab, setActiveTab] = useState<"transactions" | "plans">("transactions");

  // Transaction Filters & Search
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Plan Modal State
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");

  // Form fields
  const [planId, setPlanId] = useState("");
  const [planName, setPlanName] = useState("");
  const [planPrice, setPlanPrice] = useState<number>(49000);
  const [planOriginalPrice, setPlanOriginalPrice] = useState<number>(79000);
  const [planDays, setPlanDays] = useState<number>(7);
  const [planBadge, setPlanBadge] = useState<string>("");
  const [planIsPopular, setPlanIsPopular] = useState<boolean>(false);
  const [planIsFreeTrial, setPlanIsFreeTrial] = useState<boolean>(false);
  const [planIsActive, setPlanIsActive] = useState<boolean>(true);
  const [planBenefitsText, setPlanBenefitsText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [verifyingTxId, setVerifyingTxId] = useState<string | null>(null);

  // Fetch Transactions
  const { data: transactions, isLoading: loadingTxns } = useQuery({
    queryKey: ["admin-transactions"],
    queryFn: async () => {
      try {
        // Auto-run global audit & sync for all users
        await syncAndRepairAllUsersMembership();

        const { data, error } = await supabase
          .from("transactions")
          .select("*, profiles(full_name, email, tier_plan, tier_expires_at)")
          .order("created_at", { ascending: false });
        if (!error && data) return data as TransactionRow[];
      } catch (e) {
        console.warn("Transactions fetch error:", e);
      }
      return [] as TransactionRow[];
    },
  });

  // Fetch Plans (Supabase + localStorage merged)
  const { data: plans, isLoading: loadingPlans } = useQuery({
    queryKey: ["admin-membership-plans"],
    queryFn: () => fetchMergedMembershipPlans(false),
  });

  // Metrics calculation
  const totalPaidRevenue =
    transactions?.filter((t) => t.status === "paid").reduce((sum, t) => sum + (t.amount || 0), 0) ||
    0;
  const totalPaidCount = transactions?.filter((t) => t.status === "paid").length || 0;
  const pendingCount = transactions?.filter((t) => t.status === "pending").length || 0;

  // Filtered Transactions
  const filteredTransactions = transactions?.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (typeFilter !== "all" && t.item_type !== typeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const userName = (t.profiles?.full_name || "").toLowerCase();
      const userEmail = (t.profiles?.email || "").toLowerCase();
      const refId = (t.reference_id || "").toLowerCase();
      const txnId = (t.id || "").toLowerCase();
      return (
        userName.includes(q) || userEmail.includes(q) || refId.includes(q) || txnId.includes(q)
      );
    }
    return true;
  });

  // Admin Verify Transaction as Paid (manual override)
  const handleAdminVerifyPaid = async (t: TransactionRow) => {
    if (
      !confirm(
        `Konfirmasi tandai transaksi ini sebagai LUNAS dan aktifkan tier ${t.reference_id?.toUpperCase()} untuk user ${t.profiles?.full_name || t.user_id}?`,
      )
    )
      return;

    setVerifyingTxId(t.id);
    try {
      const paidAt = new Date().toISOString();

      // 1. Mark transaction as paid in DB
      const { error: txErr } = await supabase
        .from("transactions")
        .update({ status: "paid", paid_at: paidAt })
        .eq("id", t.id);

      if (txErr) {
        toast.error("Gagal memperbarui status transaksi: " + txErr.message);
        return;
      }

      // 2. Activate user tier with correct expiration date
      await activateUserTierAndMembership(
        { ...t, paid_at: paidAt },
        { isNewPayment: true, forceRecalculate: true },
      );

      toast.success(
        `✅ Transaksi LUNAS! Tier ${t.reference_id?.toUpperCase()} telah diaktifkan untuk user ${t.profiles?.full_name || t.user_id}.`,
      );
      window.dispatchEvent(new Event("batin_pulih_user_history_updated"));
      qc.invalidateQueries({ queryKey: ["admin-transactions"] });
      qc.invalidateQueries({ queryKey: ["user-combined-history"] });
      qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
    } catch (err: any) {
      console.error("Admin verify paid error:", err);
      toast.error("Gagal memverifikasi transaksi sebagai lunas.");
    } finally {
      setVerifyingTxId(null);
    }
  };

  // Admin Cancel Transaction Action
  const handleAdminCancelTransaction = async (t: TransactionRow) => {
    if (
      !confirm(
        `Apakah Anda yakin ingin membatalkan transaksi (${t.item_type}) sebesar ${formatRupiah(t.amount)} ini?`,
      )
    )
      return;

    try {
      if (t.item_type === "consultation_1on1" && t.reference_id) {
        await supabase
          .from("consultation_bookings")
          .update({ payment_status: "expired" })
          .eq("id", t.reference_id);
      }

      await supabase.from("transactions").update({ status: "expired" }).eq("id", t.id);

      try {
        const localTxStr = localStorage.getItem("batin_pulih_transactions");
        if (localTxStr) {
          const parsed = JSON.parse(localTxStr);
          if (Array.isArray(parsed)) {
            const updated = parsed.map((item: any) =>
              item.id === t.id ? { ...item, status: "expired" } : item,
            );
            localStorage.setItem("batin_pulih_transactions", JSON.stringify(updated));
          }
        }
      } catch (e) {
        console.error(e);
      }

      toast.success("Status transaksi berhasil diubah menjadi DIBATALKAN.");
      window.dispatchEvent(new Event("batin_pulih_user_history_updated"));
      qc.invalidateQueries({ queryKey: ["admin-transactions"] });
      qc.invalidateQueries({ queryKey: ["user-combined-history"] });
    } catch (err: any) {
      console.error("Admin cancel transaction error:", err);
      toast.error("Gagal membatalkan transaksi.");
    }
  };

  // Admin Delete Transaction Action
  const handleAdminDeleteTransaction = async (t: TransactionRow) => {
    if (
      !confirm(`HAPUS PERMANEN transaksi ID '${t.id}'? Data di database akan terhapus sepenuhnya.`)
    )
      return;

    try {
      if (t.item_type === "consultation_1on1" && t.reference_id) {
        await supabase.from("consultation_bookings").delete().eq("id", t.reference_id);
      }

      const { error } = await supabase.from("transactions").delete().eq("id", t.id);

      if (error) {
        console.warn("Supabase delete transaction error:", error);
      }

      try {
        const localTxStr = localStorage.getItem("teman_pulih_transactions");
        if (localTxStr) {
          const parsed = JSON.parse(localTxStr);
          if (Array.isArray(parsed)) {
            const updated = parsed.filter((item: any) => item.id !== t.id);
            localStorage.setItem("teman_pulih_transactions", JSON.stringify(updated));
          }
        }
      } catch (e) {
        console.error(e);
      }

      toast.success("Transaksi berhasil dihapus dari database.");
      window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
      qc.invalidateQueries({ queryKey: ["admin-transactions"] });
      qc.invalidateQueries({ queryKey: ["user-combined-history"] });
    } catch (err: any) {
      console.error("Admin delete transaction error:", err);
      toast.error("Gagal menghapus transaksi.");
    }
  };

  // Open modal for creating new plan
  const handleOpenCreateModal = () => {
    setModalMode("create");
    setPlanId("");
    setPlanName("");
    setPlanPrice(99000);
    setPlanOriginalPrice(149000);
    setPlanDays(30);
    setPlanBadge("Best Value");
    setPlanIsPopular(false);
    setPlanIsFreeTrial(false);
    setPlanIsActive(true);
    setPlanBenefitsText(
      "Akses Live Chat AI Unlimited 24/7\nAkses Seluruh Modul Pemulihan & Audio\nAkses Komunitas Exclusive",
    );
    setPlanModalOpen(true);
  };

  // Open modal for editing plan
  const handleOpenEditModal = (plan: PlanRow) => {
    setModalMode("edit");
    setPlanId(plan.id);
    setPlanName(plan.name);
    setPlanPrice(plan.price);
    setPlanOriginalPrice(plan.original_price || 0);
    setPlanDays(plan.duration_days);
    setPlanBadge(plan.badge || "");
    setPlanIsPopular(plan.is_popular || false);
    setPlanIsFreeTrial(plan.is_free_trial || false);
    setPlanIsActive(plan.is_active ?? true);
    setPlanBenefitsText(Array.isArray(plan.benefits) ? plan.benefits.join("\n") : "");
    setPlanModalOpen(true);
  };

  // Helper to save current plans array to localStorage
  const updateLocalPlansStorage = (updatedPlans: PlanRow[]) => {
    try {
      localStorage.setItem("batin_pulih_membership_plans", JSON.stringify(updatedPlans));
    } catch (e) {
      console.error("Failed saving to localStorage:", e);
    }
  };

  // Save or Update Plan
  const handleSavePlan = async () => {
    const cleanSlug = planId
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_-]/g, "-");

    if (!cleanSlug) {
      toast.error("ID / Slug paket tidak boleh kosong.");
      return;
    }

    if (!planName.trim()) {
      toast.error("Nama paket tidak boleh kosong.");
      return;
    }

    const benefitsArray = planBenefitsText
      .split("\n")
      .map((b) => b.trim())
      .filter(Boolean);

    const newPlanObj: PlanRow = {
      id: cleanSlug,
      name: planName.trim(),
      price: Number(planPrice),
      original_price: Number(planOriginalPrice) || 0,
      duration_days: Number(planDays),
      badge: planBadge.trim() || null,
      is_popular: planIsPopular,
      is_free_trial: planIsFreeTrial,
      is_active: planIsActive,
      benefits: benefitsArray,
      order_index: modalMode === "create" ? (plans?.length || 0) + 1 : undefined,
    };

    setIsSaving(true);
    try {
      // 1. Try Supabase update
      try {
        if (modalMode === "create") {
          await supabase.from("membership_plans").insert(newPlanObj as any);
        } else {
          await supabase
            .from("membership_plans")
            .update({
              name: planName.trim(),
              price: Number(planPrice),
              original_price: Number(planOriginalPrice) || 0,
              duration_days: Number(planDays),
              badge: planBadge.trim() || null,
              is_popular: planIsPopular,
              is_free_trial: planIsFreeTrial,
              is_active: planIsActive,
              benefits: benefitsArray,
            })
            .eq("id", planId);
        }
      } catch (sbErr) {
        console.warn("Supabase plan save fallback to localStorage:", sbErr);
      }

      // 2. Sync to localStorage
      const currentList = plans ? [...plans] : [];
      let updatedList: PlanRow[];
      if (modalMode === "create") {
        updatedList = [...currentList.filter((p) => p.id !== cleanSlug), newPlanObj];
      } else {
        updatedList = currentList.map((p) => (p.id === planId ? { ...p, ...newPlanObj } : p));
      }
      updateLocalPlansStorage(updatedList);

      toast.success(
        modalMode === "create"
          ? `Tier paket baru '${planName}' berhasil ditambahkan!`
          : `Paket '${planName}' berhasil diperbarui!`,
      );

      setPlanModalOpen(false);
      dispatchMembershipPlansUpdated();
      qc.invalidateQueries({ queryKey: ["admin-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["user-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["landing-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["modal-membership-plans"] });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Gagal menyimpan paket membership.");
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle Plan Active State Quick Action
  const handleTogglePlanActive = async (plan: PlanRow) => {
    const nextState = !plan.is_active;
    try {
      try {
        await supabase.from("membership_plans").update({ is_active: nextState }).eq("id", plan.id);
      } catch (e) {
        console.warn("Supabase toggle plan fallback:", e);
      }

      const currentList = plans ? [...plans] : [];
      const updatedList = currentList.map((p) =>
        p.id === plan.id ? { ...p, is_active: nextState } : p,
      );
      updateLocalPlansStorage(updatedList);

      toast.success(
        `Paket ${plan.name} sekarang ${nextState ? "Aktif (Tampil di User)" : "Non-Aktif (Tersembunyi)"}`,
      );
      dispatchMembershipPlansUpdated();
      qc.invalidateQueries({ queryKey: ["admin-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["user-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["landing-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["modal-membership-plans"] });
    } catch (err: any) {
      toast.error("Gagal mengubah status aktif paket.");
    }
  };

  // Delete Plan
  const handleDeletePlan = async (plan: PlanRow) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus tier paket '${plan.name}'?`)) return;

    try {
      try {
        await supabase.from("membership_plans").delete().eq("id", plan.id);
      } catch (e) {
        console.warn("Supabase delete plan fallback:", e);
      }

      const currentList = plans ? [...plans] : [];
      const updatedList = currentList.filter((p) => p.id !== plan.id);
      updateLocalPlansStorage(updatedList);

      toast.success(`Tier paket '${plan.name}' berhasil dihapus.`);
      dispatchMembershipPlansUpdated();
      qc.invalidateQueries({ queryKey: ["admin-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["user-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["landing-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["modal-membership-plans"] });
    } catch (err: any) {
      toast.error("Gagal menghapus paket.");
    }
  };

  // Seed Default Plans
  const handleSeedDefaultPlans = async () => {
    try {
      const defaultPlans = [...DEFAULT_SEED_PLANS];

      // 1. Try Supabase upsert silently
      try {
        for (const p of defaultPlans) {
          await supabase.from("membership_plans").upsert(p as any, { onConflict: "id" });
        }
      } catch (sbErr) {
        console.warn("Supabase membership_plans upsert notice:", sbErr);
      }

      // 2. Save to localStorage to guarantee 100% availability immediately
      updateLocalPlansStorage(defaultPlans);

      toast.success("Berhasil memuat 3 paket standar Batin Pulih!");
      setActiveTab("plans");
      dispatchMembershipPlansUpdated();
      qc.invalidateQueries({ queryKey: ["admin-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["user-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["landing-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["modal-membership-plans"] });
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal memuat paket standar: " + (err.message || err.toString()));
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Title & Header Navigation */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/70 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Manajemen Membership & Log Transaksi Finansial
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Kelola tier paket subscription yang tampil di dashboard user dan pantau arus pembayaran
            via Mayar.id.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex gap-2 bg-muted p-1 rounded-full text-xs font-semibold self-start sm:self-auto">
          <button
            onClick={() => setActiveTab("transactions")}
            className={`rounded-full px-4 py-1.5 transition flex items-center gap-1.5 ${
              activeTab === "transactions"
                ? "bg-card text-foreground shadow-sm font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" /> Log Transaksi ({transactions?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("plans")}
            className={`rounded-full px-4 py-1.5 transition flex items-center gap-1.5 ${
              activeTab === "plans"
                ? "bg-card text-foreground shadow-sm font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Paket Pricing Tier (
            {plans?.length || 0})
          </button>
        </div>
      </div>

      {/* Summary Metrics Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-1">
          <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" /> Total Omset Sukses
          </span>
          <p className="font-display text-lg sm:text-xl font-bold text-emerald-600">
            {formatRupiah(totalPaidRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-1">
          <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Transaksi Paid
          </span>
          <p className="font-display text-lg sm:text-xl font-bold text-foreground">
            {totalPaidCount} Transaksi
          </p>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-1">
          <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-amber-500" /> Pending Payment
          </span>
          <p className="font-display text-lg sm:text-xl font-bold text-amber-600">
            {pendingCount} Transaksi
          </p>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-1">
          <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <Shield className="h-3.5 w-3.5 text-purple-500" /> Tier Paket Aktif
          </span>
          <p className="font-display text-lg sm:text-xl font-bold text-foreground">
            {plans?.filter((p) => p.is_active).length || 0} Tier Publik
          </p>
        </div>
      </div>

      {/* Transactions Tab */}
      {activeTab === "transactions" && (
        <div className="space-y-4">
          {/* Filters & Search */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-muted/40 p-3 rounded-2xl border border-border/60">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari user, email, atau ID transaksi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-card rounded-xl text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted-foreground font-semibold flex items-center gap-1">
                <Filter className="h-3.5 w-3.5 text-primary" /> Filter:
              </span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-border/70 bg-card px-3 py-1.5 font-semibold text-xs text-foreground outline-none"
              >
                <option value="all">Semua Status</option>
                <option value="paid">Paid (Sukses)</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed / Expired</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="rounded-xl border border-border/70 bg-card px-3 py-1.5 font-semibold text-xs text-foreground outline-none"
              >
                <option value="all">Semua Tipe Transaksi</option>
                <option value="membership">Membership Subscription</option>
                <option value="consultation_1on1">Konsultasi Privat 1-on-1</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="rounded-2xl border border-border/70 bg-card overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/50 border-b border-border/70 text-muted-foreground uppercase font-bold">
                  <tr>
                    <th className="p-3.5">User & Email</th>
                    <th className="p-3.5">Item & Reference ID</th>
                    <th className="p-3.5">Nominal</th>
                    <th className="p-3.5">Gateway</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Tgl Dibuat / Expired Tier</th>
                    <th className="p-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {loadingTxns ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-8 text-center text-muted-foreground font-semibold"
                      >
                        Memuat data riwayat transaksi...
                      </td>
                    </tr>
                  ) : !filteredTransactions?.length ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-muted-foreground">
                        Belum ada riwayat transaksi yang sesuai.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((t) => (
                      <tr key={t.id} className="hover:bg-muted/30 transition">
                        <td className="p-3.5">
                          <p className="font-bold text-foreground">
                            {t.profiles?.full_name || "User Batin Pulih"}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {t.profiles?.email || "-"}
                          </p>
                          {t.profiles?.tier_plan && t.profiles.tier_plan !== "free" && (
                            <p className="text-[10px] font-semibold mt-0.5">
                              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-1.5 py-0.5">
                                Tier: {t.profiles.tier_plan.toUpperCase()}
                                {t.profiles.tier_expires_at && (
                                  <>
                                    {" "}
                                    · Exp:{" "}
                                    {new Date(t.profiles.tier_expires_at).toLocaleDateString(
                                      "id-ID",
                                      { day: "numeric", month: "short", year: "numeric" },
                                    )}
                                  </>
                                )}
                              </span>
                            </p>
                          )}
                        </td>
                        <td className="p-3.5 font-semibold text-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            {t.item_type === "membership" ? (
                              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                            ) : (
                              <Shield className="h-3.5 w-3.5 text-primary" />
                            )}
                            {t.item_type === "membership" ? "Paket Membership" : "1-on-1 Mentoring"}
                          </span>
                          <span className="block text-[11px] text-muted-foreground font-mono">
                            Ref: {t.reference_id}
                          </span>
                        </td>
                        <td className="p-3.5 font-bold text-primary">{formatRupiah(t.amount)}</td>
                        <td className="p-3.5 uppercase font-semibold text-muted-foreground">
                          {t.payment_gateway}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold inline-flex items-center gap-1 ${
                              t.status === "paid"
                                ? "bg-emerald-500/15 text-emerald-600"
                                : t.status === "pending"
                                  ? "bg-amber-500/15 text-amber-600"
                                  : "bg-rose-500/15 text-rose-600"
                            }`}
                          >
                            {t.status === "paid" && <CheckCircle2 className="h-3 w-3" />}
                            {t.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-3.5 text-muted-foreground text-[11px]">
                          <span className="block">
                            {new Date(t.created_at).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          {t.status === "paid" && t.paid_at && (
                            <span className="block text-emerald-600 font-semibold mt-0.5">
                              Lunas:{" "}
                              {new Date(t.paid_at).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {t.mayar_payment_url && (
                              <a
                                href={t.mayar_payment_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20 hover:bg-amber-500/20"
                                title="Buka Link Pembayaran"
                              >
                                Pay Link <ExternalLink className="h-3 w-3" />
                              </a>
                            )}

                            {t.status === "pending" && t.item_type === "membership" && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={verifyingTxId === t.id}
                                onClick={() => void handleAdminVerifyPaid(t)}
                                className="h-7 text-[10px] px-2 rounded-lg border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 cursor-pointer"
                                title="Verifikasi sebagai Lunas & Aktifkan Tier"
                              >
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                {verifyingTxId === t.id ? "Memproses..." : "Verifikasi Lunas"}
                              </Button>
                            )}

                            {t.status === "pending" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => void handleAdminCancelTransaction(t)}
                                className="h-7 text-[10px] px-2 rounded-lg border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/15 cursor-pointer"
                                title="Batalkan Transaksi"
                              >
                                <XCircle className="h-3 w-3 mr-1" /> Batalkan
                              </Button>
                            )}

                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => void handleAdminDeleteTransaction(t)}
                              className="h-7 text-[10px] px-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 hover:text-rose-700 cursor-pointer"
                              title="Hapus Transaksi Permanen dari DB"
                            >
                              <Trash2 className="h-3 w-3 mr-1" /> Hapus
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Plans View */}
      {activeTab === "plans" && (
        <div className="space-y-6">
          {/* Top Actions for Plans */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-muted/30 p-4 rounded-2xl border border-border/60">
            <div>
              <h3 className="font-display text-sm font-bold text-foreground">
                Daftar Pricing Tier Membership
              </h3>
              <p className="text-xs text-muted-foreground">
                Setiap tier yang bertanda Aktif akan otomatis dirender di halaman Upgrade & Modal
                Pembayaran User.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSeedDefaultPlans}
                className="rounded-full text-xs font-semibold"
              >
                <RefreshCw className="h-3.5 w-3.5 mr-1 text-primary" /> Reset / Muat Standar
              </Button>

              <Button
                onClick={handleOpenCreateModal}
                size="sm"
                className="rounded-full text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
              >
                <Plus className="h-4 w-4 mr-1" /> Tambah Tier Baru
              </Button>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid gap-5 sm:grid-cols-3">
            {loadingPlans ? (
              <p className="text-xs text-muted-foreground font-semibold col-span-3">
                Memuat paket pricing...
              </p>
            ) : !plans?.length ? (
              <div className="col-span-3 rounded-2xl border border-dashed p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-muted-foreground">
                  Belum ada paket membership di database.
                </p>
                <Button onClick={handleSeedDefaultPlans} size="sm" className="rounded-full">
                  Muat Paket Standar Batin Pulih
                </Button>
              </div>
            ) : (
              plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative flex flex-col justify-between rounded-3xl border p-6 transition-all duration-200 ${
                    plan.is_popular
                      ? "border-primary bg-gradient-to-b from-primary/10 via-card to-card shadow-lg ring-1 ring-primary/40"
                      : plan.is_active
                        ? "border-border/80 bg-card shadow-xs"
                        : "border-border/40 bg-muted/30 opacity-75"
                  }`}
                >
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    {plan.badge ? (
                      <span className="rounded-full bg-primary/15 text-primary px-3 py-0.5 text-[10px] font-bold inline-flex items-center gap-1">
                        <Tag className="h-3 w-3" /> {plan.badge}
                      </span>
                    ) : (
                      <span className="text-[10px] text-muted-foreground font-mono uppercase">
                        ID: {plan.id}
                      </span>
                    )}

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          plan.is_active
                            ? "bg-emerald-500/15 text-emerald-600"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {plan.is_active ? "Aktif" : "Draft"}
                      </span>
                    </div>
                  </div>

                  {/* Plan Details */}
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-display font-bold text-lg text-foreground flex items-center justify-between">
                        <span>{plan.name}</span>
                        {plan.is_popular && (
                          <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                        )}
                      </h3>
                      <p className="text-[11px] text-muted-foreground font-mono">Slug: {plan.id}</p>
                    </div>

                    <div className="space-y-0.5">
                      {plan.original_price && plan.original_price > plan.price ? (
                        <span className="text-xs text-muted-foreground line-through block">
                          {formatRupiah(plan.original_price)}
                        </span>
                      ) : null}
                      <div className="font-display text-2xl font-extrabold text-foreground">
                        {formatRupiah(plan.price)}{" "}
                        <span className="text-xs font-normal text-muted-foreground">
                          / {plan.duration_days} Hari
                        </span>
                      </div>
                    </div>

                    {plan.is_free_trial && (
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-500/10 px-2.5 py-0.5 rounded-full">
                        <Zap className="h-3 w-3" /> Trial Mode Available
                      </div>
                    )}

                    {/* Benefits List */}
                    <div className="border-t border-border/60 pt-3 space-y-2">
                      <p className="text-[11px] font-semibold text-muted-foreground">
                        Keuntungan / Benefit:
                      </p>
                      <ul className="text-xs space-y-1.5 text-muted-foreground">
                        {Array.isArray(plan.benefits) &&
                          plan.benefits.map((b, i) => (
                            <li key={i} className="flex items-start gap-1.5 leading-snug">
                              <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                              <span>{b}</span>
                            </li>
                          ))}
                      </ul>
                    </div>
                  </div>

                  {/* Plan Footer Actions */}
                  <div className="pt-5 border-t border-border/60 mt-4 flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleTogglePlanActive(plan)}
                      className="text-[11px] rounded-full px-3 py-1 font-semibold"
                    >
                      {plan.is_active ? "Sembunyikan" : "Publiskan"}
                    </Button>

                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleOpenEditModal(plan)}
                        className="h-8 w-8 rounded-full"
                        title="Edit Tier"
                      >
                        <Edit2 className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                      </Button>

                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDeletePlan(plan)}
                        className="h-8 w-8 rounded-full hover:bg-rose-500/10 hover:text-rose-600"
                        title="Hapus Tier"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Plan Add / Edit Dialog */}
      <Dialog open={planModalOpen} onOpenChange={setPlanModalOpen}>
        <DialogContent className="max-w-md rounded-3xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              {modalMode === "create" ? "Tambah Pricing Tier Baru" : `Edit Tier (${planId})`}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Atur detail harga, durasi, dan keuntungan paket membership agar tampil selaras di
              dashboard user.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-3.5 text-xs">
            {/* Slug / ID */}
            <div>
              <label className="font-semibold text-foreground">
                ID Slug Tier <span className="text-rose-500">*</span>:
              </label>
              <Input
                placeholder="contoh: starter, basic, premium, vip-gold"
                value={planId}
                onChange={(e) => setPlanId(e.target.value)}
                disabled={modalMode === "edit"}
                className="rounded-xl mt-1 font-mono text-xs"
              />
              {modalMode === "create" && (
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  ID unik identifier paket (huruf kecil, tanpa spasi).
                </p>
              )}
            </div>

            {/* Plan Name */}
            <div>
              <label className="font-semibold text-foreground">
                Nama Paket <span className="text-rose-500">*</span>:
              </label>
              <Input
                placeholder="contoh: Premium VIP (1 Bulan)"
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                className="rounded-xl mt-1"
              />
            </div>

            {/* Price & Original Price */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-foreground">Harga Aktif (Rp):</label>
                <Input
                  type="number"
                  value={planPrice}
                  onChange={(e) => setPlanPrice(Number(e.target.value))}
                  className="rounded-xl mt-1 font-semibold text-primary"
                />
              </div>
              <div>
                <label className="font-semibold text-foreground">Harga Coret (Rp):</label>
                <Input
                  type="number"
                  placeholder="0 jika tidak ada"
                  value={planOriginalPrice}
                  onChange={(e) => setPlanOriginalPrice(Number(e.target.value))}
                  className="rounded-xl mt-1"
                />
              </div>
            </div>

            {/* Duration & Badge */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-foreground">Durasi (Hari):</label>
                <Input
                  type="number"
                  value={planDays}
                  onChange={(e) => setPlanDays(Number(e.target.value))}
                  className="rounded-xl mt-1"
                />
              </div>
              <div>
                <label className="font-semibold text-foreground">Tag Badge (opsional):</label>
                <Input
                  placeholder="e.g. Paling Populer"
                  value={planBadge}
                  onChange={(e) => setPlanBadge(e.target.value)}
                  className="rounded-xl mt-1"
                />
              </div>
            </div>

            {/* Toggles */}
            <div className="grid grid-cols-3 gap-2 bg-muted/40 p-3 rounded-2xl border border-border/60">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={planIsActive}
                  onChange={(e) => setPlanIsActive(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
                />
                <span className="font-semibold text-[11px]">Aktif / Publis</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={planIsPopular}
                  onChange={(e) => setPlanIsPopular(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
                />
                <span className="font-semibold text-[11px]">Highlight</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={planIsFreeTrial}
                  onChange={(e) => setPlanIsFreeTrial(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
                />
                <span className="font-semibold text-[11px]">Free Trial</span>
              </label>
            </div>

            {/* Benefits Textarea */}
            <div>
              <label className="font-semibold text-foreground">
                Daftar Benefit / Keuntungan (1 per baris):
              </label>
              <Textarea
                placeholder="Akses Live Chat AI 24/7&#10;Seluruh Modul Audio Premium&#10;Akses Komunitas Exclusive"
                value={planBenefitsText}
                onChange={(e) => setPlanBenefitsText(e.target.value)}
                rows={4}
                className="rounded-xl mt-1 text-xs"
              />
            </div>

            {/* Save Button */}
            <Button
              onClick={() => void handleSavePlan()}
              disabled={isSaving}
              className="w-full rounded-full py-5 font-semibold text-xs mt-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md"
            >
              {isSaving
                ? "Menyimpan Tier Paket..."
                : modalMode === "create"
                  ? "Simpan & Publiskan Tier Baru"
                  : "Simpan Perubahan Paket"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
