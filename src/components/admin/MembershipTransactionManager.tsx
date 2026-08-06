import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Shield, Sparkles, Edit2, CreditCard, Filter, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { formatRupiah } from "@/lib/mayar";

type PlanRow = {
  id: string;
  name: string;
  price: number;
  duration_days: number;
  is_free_trial: boolean;
  benefits: string[];
  is_active: boolean;
};

type TransactionRow = {
  id: string;
  user_id: string;
  item_type: string;
  reference_id: string;
  amount: number;
  payment_gateway: string;
  mayar_payment_url: string | null;
  status: "pending" | "paid" | "failed" | "expired";
  created_at: string;
  paid_at: string | null;
  profiles?: { full_name: string | null; email: string | null };
};

export function MembershipTransactionManager() {
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<"transactions" | "plans">("transactions");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const [editPlanModal, setEditPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlanRow | null>(null);
  const [planName, setPlanName] = useState("");
  const [planPrice, setPlanPrice] = useState(49000);
  const [planDays, setPlanDays] = useState(7);
  const [planBenefitsText, setPlanBenefitsText] = useState("");

  // Fetch Transactions
  const { data: transactions, isLoading: loadingTxns } = useQuery({
    queryKey: ["admin-transactions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select("*, profiles(full_name, email)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as TransactionRow[];
    },
  });

  // Fetch Plans
  const { data: plans, isLoading: loadingPlans } = useQuery({
    queryKey: ["admin-membership-plans"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("membership_plans")
        .select("*")
        .order("price", { ascending: true });
      if (error) throw error;
      return data as PlanRow[];
    },
  });

  const filteredTransactions = transactions?.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (typeFilter !== "all" && t.item_type !== typeFilter) return false;
    return true;
  });

  const handleSavePlan = async () => {
    if (!editingPlan) return;

    const benefitsArray = planBenefitsText
      .split("\n")
      .map((b) => b.trim())
      .filter(Boolean);

    const { error } = await supabase
      .from("membership_plans")
      .update({
        name: planName,
        price: Number(planPrice),
        duration_days: Number(planDays),
        benefits: benefitsArray,
      })
      .eq("id", editingPlan.id);

    if (error) {
      toast.error("Gagal mengedit paket.");
      return;
    }

    toast.success("Paket Membership berhasil diperbarui!");
    setEditPlanModal(false);
    qc.invalidateQueries({ queryKey: ["admin-membership-plans"] });
  };

  return (
    <div className="space-y-6">
      {/* Tab Switch */}
      <div className="flex items-center justify-between border-b border-border/70 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-foreground">
            Manajemen Membership & Log Transaksi Finansial
          </h2>
          <p className="text-xs text-muted-foreground">
            Pantau arus transaksi gateway Mayar.id dan atur harga serta benefit paket subscription.
          </p>
        </div>
        <div className="flex gap-2 bg-muted p-1 rounded-full text-xs font-semibold">
          <button
            onClick={() => setActiveTab("transactions")}
            className={`rounded-full px-4 py-1.5 transition ${
              activeTab === "transactions" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            Log Transaksi ({transactions?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("plans")}
            className={`rounded-full px-4 py-1.5 transition ${
              activeTab === "plans" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            Paket Pricing Tier ({plans?.length || 0})
          </button>
        </div>
      </div>

      {/* Transactions Log View */}
      {activeTab === "transactions" && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/40 p-3 rounded-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <Filter className="h-4 w-4 text-primary" /> Filter Transaksi:
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-border/70 bg-card px-3 py-1.5 font-semibold"
              >
                <option value="all">Semua Status</option>
                <option value="paid">Paid (Sukses)</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed / Expired</option>
              </select>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="rounded-xl border border-border/70 bg-card px-3 py-1.5 font-semibold"
              >
                <option value="all">Semua Tipe Transaksi</option>
                <option value="membership">Membership Subscription</option>
                <option value="consultation_1on1">Konsultasi Privat 1-on-1</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/50 border-b border-border/70 text-muted-foreground uppercase font-bold">
                  <tr>
                    <th className="p-3.5">User & Email</th>
                    <th className="p-3.5">Item & Tipe</th>
                    <th className="p-3.5">Nominal</th>
                    <th className="p-3.5">Gateway</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Tanggal Dibuat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {loadingTxns ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-muted-foreground font-semibold">
                        Memuat data transaksi...
                      </td>
                    </tr>
                  ) : !filteredTransactions?.length ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-muted-foreground">
                        Belum ada riwayat transaksi.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((t) => (
                      <tr key={t.id} className="hover:bg-muted/30 transition">
                        <td className="p-3.5">
                          <p className="font-bold text-foreground">{t.profiles?.full_name || "User"}</p>
                          <p className="text-[11px] text-muted-foreground">{t.profiles?.email}</p>
                        </td>
                        <td className="p-3.5 font-semibold text-foreground">
                          {t.item_type === "membership" ? "Paket Membership" : "1-on-1 Mentoring"}
                          <span className="block text-[11px] text-muted-foreground">Ref: {t.reference_id}</span>
                        </td>
                        <td className="p-3.5 font-bold text-primary">{formatRupiah(t.amount)}</td>
                        <td className="p-3.5 uppercase font-semibold text-muted-foreground">
                          {t.payment_gateway}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              t.status === "paid"
                                ? "bg-emerald-500/15 text-emerald-600"
                                : t.status === "pending"
                                ? "bg-amber-500/15 text-amber-600"
                                : "bg-rose-500/15 text-rose-600"
                            }`}
                          >
                            {t.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-3.5 text-muted-foreground">
                          {new Date(t.created_at).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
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
        <div className="grid gap-4 sm:grid-cols-3">
          {loadingPlans ? (
            <p className="text-xs text-muted-foreground font-semibold">Memuat paket pricing...</p>
          ) : (
            plans?.map((plan) => (
              <div key={plan.id} className="rounded-2xl border border-border/70 bg-card p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display font-bold text-base text-foreground">{plan.name}</h3>
                    <span className="text-xs text-muted-foreground">ID: {plan.id}</span>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      setEditingPlan(plan);
                      setPlanName(plan.name);
                      setPlanPrice(plan.price);
                      setPlanDays(plan.duration_days);
                      setPlanBenefitsText(Array.isArray(plan.benefits) ? plan.benefits.join("\n") : "");
                      setEditPlanModal(true);
                    }}
                  >
                    <Edit2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>

                <div className="font-display text-xl font-bold text-foreground">
                  {formatRupiah(plan.price)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">/ {plan.duration_days} Hari</span>
                </div>

                <ul className="text-xs space-y-1.5 text-muted-foreground pt-2">
                  {Array.isArray(plan.benefits) &&
                    plan.benefits.map((b, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> {b}
                      </li>
                    ))}
                </ul>
              </div>
            ))
          )}
        </div>
      )}

      {/* Edit Plan Modal */}
      <Dialog open={editPlanModal} onOpenChange={setEditPlanModal}>
        <DialogContent className="max-w-md rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-bold">
              Edit Paket Membership ({editingPlan?.id})
            </DialogTitle>
          </DialogHeader>

          <div className="mt-4 space-y-3 text-xs">
            <div>
              <label className="font-semibold text-muted-foreground">Nama Paket:</label>
              <Input
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                className="rounded-xl mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-muted-foreground">Harga (Rupiah):</label>
                <Input
                  type="number"
                  value={planPrice}
                  onChange={(e) => setPlanPrice(Number(e.target.value))}
                  className="rounded-xl mt-1"
                />
              </div>
              <div>
                <label className="font-semibold text-muted-foreground">Durasi (Hari):</label>
                <Input
                  type="number"
                  value={planDays}
                  onChange={(e) => setPlanDays(Number(e.target.value))}
                  className="rounded-xl mt-1"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-muted-foreground">Daftar Benefit (1 per baris):</label>
              <Textarea
                value={planBenefitsText}
                onChange={(e) => setPlanBenefitsText(e.target.value)}
                rows={4}
                className="rounded-xl mt-1"
              />
            </div>

            <Button onClick={() => void handleSavePlan()} className="w-full rounded-full py-5 font-semibold mt-2">
              Simpan Perubahan Paket
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
