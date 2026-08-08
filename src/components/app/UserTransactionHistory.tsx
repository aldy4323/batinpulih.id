import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { formatRupiah } from "@/lib/mayar";
import {
  CreditCard,
  Sparkles,
  Calendar,
  Clock,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Filter,
  RefreshCw,
  Phone,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export type CombinedHistoryItem = {
  id: string;
  source: "transaction" | "booking";
  userId: string;
  itemType: "membership" | "consultation_1on1";
  title: string;
  subtitle?: string;
  dateStr?: string;
  timeSlot?: string;
  phone?: string;
  amount: number;
  status: "paid" | "pending" | "failed" | "expired";
  paymentUrl?: string | null;
  createdAt: string;
  expiresAt24h?: string;
};

const EXPIRATION_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 Hours

export function UserTransactionHistory() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [filterType, setFilterType] = useState<"all" | "membership" | "booking" | "pending" | "paid">("all");

  // Dispatch helper for custom updates
  useEffect(() => {
    if (!user?.id) return;

    const handleRefresh = () => {
      qc.invalidateQueries({ queryKey: ["user-combined-history", user.id] });
    };

    window.addEventListener("teman_pulih_user_history_updated", handleRefresh);
    window.addEventListener("storage", handleRefresh);

    // Supabase Realtime Subscriptions
    const txChannel = supabase
      .channel(`user-transactions-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "transactions",
          filter: `user_id=eq.${user.id}`,
        },
        () => handleRefresh()
      )
      .subscribe();

    const bkChannel = supabase
      .channel(`user-bookings-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "consultation_bookings",
          filter: `user_id=eq.${user.id}`,
        },
        () => handleRefresh()
      )
      .subscribe();

    return () => {
      window.removeEventListener("teman_pulih_user_history_updated", handleRefresh);
      window.removeEventListener("storage", handleRefresh);
      supabase.removeChannel(txChannel);
      supabase.removeChannel(bkChannel);
    };
  }, [user?.id, qc]);

  const { data: rawHistoryList, isLoading, refetch } = useQuery({
    queryKey: ["user-combined-history", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user?.id) return [];

      const itemsMap = new Map<string, CombinedHistoryItem>();

      // 1. Fetch User Transactions (Membership & Mentoring)
      try {
        const { data: txns, error: txErr } = await supabase
          .from("transactions")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (!txErr && txns) {
          txns.forEach((tx: any) => {
            const isMembership = tx.item_type === "membership";
            let title = isMembership
              ? `Upgrade Membership (${tx.reference_id?.toUpperCase() || "VIP"})`
              : "Konsultasi Privat 1-on-1";

            let rawStatus: "paid" | "pending" | "failed" | "expired" = tx.status || "pending";
            const createdMs = new Date(tx.created_at).getTime();
            const nowMs = Date.now();

            // 24 Hour Expiry check for pending invoices
            if (rawStatus === "pending" && nowMs - createdMs > EXPIRATION_WINDOW_MS) {
              rawStatus = "expired";
              // Auto-update expired in DB asynchronously
              void supabase
                .from("transactions")
                .update({ status: "expired" })
                .eq("id", tx.id);
            }

            itemsMap.set(tx.id, {
              id: tx.id,
              source: "transaction",
              userId: tx.user_id,
              itemType: isMembership ? "membership" : "consultation_1on1",
              title,
              subtitle: isMembership ? `ID Paket: ${tx.reference_id}` : `Ref Booking: ${tx.reference_id}`,
              amount: tx.amount || 0,
              status: rawStatus,
              paymentUrl: tx.mayar_payment_url,
              createdAt: tx.created_at,
            });
          });
        }
      } catch (e) {
        console.warn("Supabase user transactions fetch error:", e);
      }

      // 2. Fetch User Consultation Bookings
      try {
        const { data: bookings, error: bErr } = await supabase
          .from("consultation_bookings")
          .select("*, consultation_programs(title, price)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (!bErr && bookings) {
          bookings.forEach((b: any) => {
            let rawStatus: "paid" | "pending" | "failed" | "expired" = b.payment_status || "pending";
            const createdMs = new Date(b.created_at).getTime();
            const nowMs = Date.now();

            if (rawStatus === "pending" && nowMs - createdMs > EXPIRATION_WINDOW_MS) {
              rawStatus = "expired";
              void supabase
                .from("consultation_bookings")
                .update({ payment_status: "expired" })
                .eq("id", b.id);
            }

            // Check if transaction already linked
            const existingTx = Array.from(itemsMap.values()).find(
              (it) => it.source === "transaction" && it.subtitle?.includes(b.id)
            );

            if (existingTx) {
              // Enhance existing transaction item with booking details
              existingTx.title = b.consultation_programs?.title || existingTx.title;
              existingTx.dateStr = b.preferred_date;
              existingTx.timeSlot = b.preferred_time_slot;
              existingTx.phone = b.phone_number;
              if (rawStatus === "paid") existingTx.status = "paid";
            } else {
              itemsMap.set(`bk_${b.id}`, {
                id: b.id,
                source: "booking",
                userId: b.user_id,
                itemType: "consultation_1on1",
                title: b.consultation_programs?.title || "Konsultasi Privat 1-on-1",
                dateStr: b.preferred_date,
                timeSlot: b.preferred_time_slot,
                phone: b.phone_number,
                amount: b.consultation_programs?.price || 0,
                status: rawStatus,
                createdAt: b.created_at,
              });
            }
          });
        }
      } catch (e) {
        console.warn("Supabase consultation bookings fetch error:", e);
      }

      // 3. Fallback / Merge with Local Storage for offline/cache guarantee (strictly user_id filtered)
      try {
        const localTxStr = localStorage.getItem("teman_pulih_transactions");
        if (localTxStr) {
          const parsed = JSON.parse(localTxStr);
          if (Array.isArray(parsed)) {
            parsed.forEach((tx: any) => {
              if (tx.user_id === user.id && !itemsMap.has(tx.id)) {
                let rawStatus = tx.status || "pending";
                const createdMs = new Date(tx.created_at || Date.now()).getTime();
                if (rawStatus === "pending" && Date.now() - createdMs > EXPIRATION_WINDOW_MS) {
                  rawStatus = "expired";
                }
                itemsMap.set(tx.id, {
                  id: tx.id,
                  source: "transaction",
                  userId: tx.user_id,
                  itemType: tx.item_type || "membership",
                  title: tx.title || "Transaksi Membership",
                  amount: tx.amount || 0,
                  status: rawStatus,
                  paymentUrl: tx.mayar_payment_url,
                  createdAt: tx.created_at || new Date().toISOString(),
                });
              }
            });
          }
        }
      } catch (e) {
        console.error(e);
      }

      // Sort by created_at descending
      const combined = Array.from(itemsMap.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      return combined;
    },
  });

  // Filter history logic:
  // Requirement: "jika invoice belum terbayar selama 24 jam maka riwayat menunggu pembayaran apapun sesuatu hal ynag pending ini akan hilang."
  const historyList = (rawHistoryList || []).filter((item) => {
    const isPending = item.status === "pending";
    const ageMs = Date.now() - new Date(item.createdAt).getTime();

    // If pending and > 24 hours old, HIDE IT COMPLETELY as requested
    if (isPending && ageMs > EXPIRATION_WINDOW_MS) {
      return false;
    }

    if (filterType === "membership") return item.itemType === "membership";
    if (filterType === "booking") return item.itemType === "consultation_1on1";
    if (filterType === "pending") return item.status === "pending";
    if (filterType === "paid") return item.status === "paid";
    return true;
  });

  if (!user) return null;

  return (
    <section className="space-y-4 rounded-3xl border border-border/70 bg-card p-5 sm:p-6 shadow-xs">
      {/* Header & Filter Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Riwayat Transaksi & Booking Kamu
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Daftar transaksi membership & reservasi konsultasi privat 1-on-1 (Realtime).
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-muted/60 p-1 rounded-2xl text-xs">
          <button
            onClick={() => setFilterType("all")}
            className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
              filterType === "all" ? "bg-card text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Semua ({rawHistoryList?.filter((i) => !(i.status === "pending" && Date.now() - new Date(i.createdAt).getTime() > EXPIRATION_WINDOW_MS)).length || 0})
          </button>
          <button
            onClick={() => setFilterType("booking")}
            className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
              filterType === "booking" ? "bg-card text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Booking 1-on-1
          </button>
          <button
            onClick={() => setFilterType("membership")}
            className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
              filterType === "membership" ? "bg-card text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Membership
          </button>
          <button
            onClick={() => setFilterType("pending")}
            className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
              filterType === "pending" ? "bg-amber-500/20 text-amber-600 font-bold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Menunggu Bayar
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="rounded-3xl border border-border/60 bg-card p-6 text-center text-xs text-muted-foreground font-semibold flex items-center justify-center gap-2">
          <RefreshCw className="h-4 w-4 animate-spin text-primary" />
          Memuat riwayat transaksi kamu...
        </div>
      ) : !historyList.length ? (
        <div className="rounded-3xl border border-dashed border-border/70 bg-card/60 p-8 text-center space-y-2">
          <p className="text-sm font-bold text-foreground">Belum Ada Riwayat Transaksi</p>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            {filterType === "all"
              ? "Semua transaksi membership atau booking konsultasi yang kamu buat akan tampil di sini secara real-time."
              : "Tidak ada transaksi yang cocok dengan filter yang kamu pilih."}
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {historyList.map((item) => {
            const isMembership = item.itemType === "membership";
            const isPaid = item.status === "paid";
            const isPending = item.status === "pending";
            const isExpired = item.status === "expired" || item.status === "failed";

            // Calculate remaining hours for pending
            const ageMs = Date.now() - new Date(item.createdAt).getTime();
            const remainingMs = Math.max(0, EXPIRATION_WINDOW_MS - ageMs);
            const remainingHours = Math.floor(remainingMs / (1000 * 60 * 60));
            const remainingMinutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));

            return (
              <div
                key={item.id}
                className={`relative flex flex-col sm:flex-row sm:items-center justify-between rounded-3xl border p-4 sm:p-5 gap-4 transition shadow-2xs hover:shadow-xs ${
                  isPaid
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : isPending
                    ? "border-amber-500/40 bg-amber-500/5"
                    : "border-border/60 bg-card opacity-75"
                }`}
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Category Tag */}
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                        isMembership
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30"
                          : "bg-primary-soft text-primary border border-primary/20"
                      }`}
                    >
                      {isMembership ? (
                        <>
                          <Sparkles className="h-3 w-3 text-amber-500" /> Transaksi Membership
                        </>
                      ) : (
                        <>
                          <Tag className="h-3 w-3 text-primary" /> Booking Konsultasi
                        </>
                      )}
                    </span>

                    {/* Status Pill */}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold inline-flex items-center gap-1 ${
                        isPaid
                          ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                          : isPending
                          ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 animate-pulse"
                          : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {isPaid && <CheckCircle2 className="h-3 w-3" />}
                      {isPending && <AlertCircle className="h-3 w-3" />}
                      {isExpired && <XCircle className="h-3 w-3" />}
                      {isPaid
                        ? "Pembayaran Sukses"
                        : isPending
                        ? "Menunggu Pembayaran"
                        : "Kedaluwarsa / Batali"}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <div>
                    <h3 className="font-display font-bold text-foreground text-sm sm:text-base leading-snug">
                      {item.title}
                    </h3>
                    {item.subtitle && (
                      <p className="text-[11px] text-muted-foreground font-mono mt-0.5">{item.subtitle}</p>
                    )}
                  </div>

                  {/* Booking Metadata if applicable */}
                  {item.itemType === "consultation_1on1" && (item.dateStr || item.phone) && (
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-1">
                      {item.dateStr && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-primary" /> {item.dateStr}
                        </span>
                      )}
                      {item.timeSlot && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-primary" /> {item.timeSlot}
                        </span>
                      )}
                      {item.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-primary" /> WA: {item.phone}
                        </span>
                      )}
                    </div>
                  )}

                  {/* 24-Hour Expiration Warning Banner for Pending Invoices */}
                  {isPending && (
                    <div className="rounded-xl bg-amber-500/10 p-2 text-[11px] font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        Sisa waktu bayar: <strong>{remainingHours} jam {remainingMinutes} menit</strong> (Hapus otomatis setelah 24 jam).
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Side: Nominal & Action */}
                <div className="flex sm:flex-col items-baseline sm:items-end justify-between border-t sm:border-t-0 border-border/40 pt-3 sm:pt-0 shrink-0">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-muted-foreground font-medium block">Total Nominal</span>
                    <span className="font-display font-extrabold text-base sm:text-lg text-foreground">
                      {formatRupiah(item.amount)}
                    </span>
                    <span className="text-[10px] text-muted-foreground block font-mono">
                      {new Date(item.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {/* Pay Link Action Button if Pending */}
                  {isPending && item.paymentUrl && (
                    <Button
                      size="sm"
                      onClick={() => {
                        if (item.paymentUrl) window.open(item.paymentUrl, "_blank");
                      }}
                      className="mt-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm cursor-pointer"
                    >
                      Bayar Sekarang <ExternalLink className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
