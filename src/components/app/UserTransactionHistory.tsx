import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  formatRupiah,
  validateAndCompleteMayarTransaction,
  syncLatestUserMembership,
  createMayarTransaction,
  notifyPaymentSuccessOnce,
} from "@/lib/mayar";
import { toast } from "sonner";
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
  Loader2,
  MessageCircleHeart,
  Bell,
  PartyPopper,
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
  followUpStatus?: "new" | "contacted_wa" | "completed" | string | null;
};

const PAYMENT_LIMIT_MS = 24 * 60 * 60 * 1000; // 24 Hours Payment Window
const HARD_CANCEL_LIMIT_MS = 24 * 60 * 60 * 1000; // 24 Hours Hard Cancel Cutoff

export function UserTransactionHistory() {
  const { user, profile, refresh } = useAuth();
  const qc = useQueryClient();
  const [filterType, setFilterType] = useState<
    "all" | "membership" | "booking" | "pending" | "paid" | "expired"
  >("all");
  const [now, setNow] = useState<number>(Date.now());
  const [checkingTxId, setCheckingTxId] = useState<string | null>(null);
  const [continuingTxId, setContinuingTxId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // Realtime ticker for countdown timers
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Dispatch helper for custom updates
  useEffect(() => {
    if (!user?.id) return;

    const handleRefresh = () => {
      qc.invalidateQueries({ queryKey: ["user-combined-history", user.id] });
    };

    window.addEventListener("batin_pulih_user_history_updated", handleRefresh);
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
        () => handleRefresh(),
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
        () => handleRefresh(),
      )
      .subscribe();

    return () => {
      window.removeEventListener("batin_pulih_user_history_updated", handleRefresh);
      window.removeEventListener("storage", handleRefresh);
      supabase.removeChannel(txChannel);
      supabase.removeChannel(bkChannel);
    };
  }, [user?.id, qc]);

  const { data: rawHistoryList, isLoading } = useQuery({
    queryKey: ["user-combined-history", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user?.id) return [];

      // Auto-sync profile membership tier with latest paid transaction
      await syncLatestUserMembership(user.id);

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

            // If unpaid and not manually cancelled, enforce pending if created < 24h ago
            if (rawStatus !== "paid" && (rawStatus as string) !== "cancelled") {
              if (nowMs - createdMs < HARD_CANCEL_LIMIT_MS) {
                rawStatus = "pending";
                if (tx.status !== "pending") {
                  void supabase.from("transactions").update({ status: "pending" }).eq("id", tx.id);
                }
              } else {
                rawStatus = "expired";
                if (tx.status !== "expired") {
                  void supabase.from("transactions").update({ status: "expired" }).eq("id", tx.id);
                }
              }
            }

            itemsMap.set(tx.id, {
              id: tx.id,
              source: "transaction",
              userId: tx.user_id,
              itemType: isMembership ? "membership" : "consultation_1on1",
              title,
              subtitle: isMembership
                ? `ID Paket: ${tx.reference_id}`
                : `Ref Booking: ${tx.reference_id}`,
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
          .select("*, consultation_programs(title, price), follow_up_status")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (!bErr && bookings) {
          bookings.forEach((b: any) => {
            let rawStatus: "paid" | "pending" | "failed" | "expired" =
              b.payment_status || "pending";
            const createdMs = new Date(b.created_at).getTime();
            const nowMs = Date.now();

            if (rawStatus !== "paid" && (rawStatus as string) !== "cancelled") {
              if (nowMs - createdMs < HARD_CANCEL_LIMIT_MS) {
                rawStatus = "pending";
                if (b.payment_status !== "pending") {
                  void supabase
                    .from("consultation_bookings")
                    .update({ payment_status: "pending" })
                    .eq("id", b.id);
                }
              } else {
                rawStatus = "expired";
                if (b.payment_status !== "expired") {
                  void supabase
                    .from("consultation_bookings")
                    .update({ payment_status: "expired" })
                    .eq("id", b.id);
                }
              }
            }

            // Check if transaction already linked
            const existingTx = Array.from(itemsMap.values()).find(
              (it) => it.source === "transaction" && it.subtitle?.includes(b.id),
            );

            if (existingTx) {
              existingTx.title = b.consultation_programs?.title || existingTx.title;
              existingTx.dateStr = b.preferred_date;
              existingTx.timeSlot = b.preferred_time_slot;
              existingTx.phone = b.phone_number;
              existingTx.followUpStatus = b.follow_up_status || "new";
              if (rawStatus === "paid") existingTx.status = "paid";
              else if (rawStatus === "expired") existingTx.status = "expired";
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
                paymentUrl: b.mayar_payment_url || null,
                createdAt: b.created_at,
                followUpStatus: b.follow_up_status || "new",
              });
            }
          });
        }
      } catch (e) {
        console.warn("Supabase consultation bookings fetch error:", e);
      }

      // 3. Fallback / Merge with Local Storage
      try {
        const localTxStr = localStorage.getItem("batin_pulih_transactions");
        if (localTxStr) {
          const parsed = JSON.parse(localTxStr);
          if (Array.isArray(parsed)) {
            parsed.forEach((tx: any) => {
              if (tx.user_id === user.id && !itemsMap.has(tx.id)) {
                let rawStatus = tx.status || "pending";
                const createdMs = new Date(tx.created_at || Date.now()).getTime();
                if (rawStatus !== "paid" && (rawStatus as string) !== "cancelled") {
                  if (Date.now() - createdMs < HARD_CANCEL_LIMIT_MS) {
                    rawStatus = "pending";
                  } else {
                    rawStatus = "expired";
                  }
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
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

      return combined;
    },
  });

  const handleCheckStatus = async (txId: string, itemType?: string) => {
    setCheckingTxId(txId);
    try {
      const updated = await validateAndCompleteMayarTransaction(txId, { forceCheck: true });
      if (updated && updated.status === "paid") {
        if (itemType === "consultation_1on1") {
          notifyPaymentSuccessOnce(
            updated.id || txId,
            "✅ Pembayaran Konsultasi LUNAS! Tim Batin Pulih akan segera menghubungi kamu via WhatsApp.",
          );
        } else {
          notifyPaymentSuccessOnce(
            updated.id || txId,
            "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.",
          );
        }
        await refresh();
        qc.invalidateQueries({ queryKey: ["user-combined-history", user?.id] });
      } else {
        toast.info(
          "Pembayaran belum terkonfirmasi Lunas dari Mayar.id. Jika sudah membayar via QRIS/Transfer Bank/E-Wallet, mohon tunggu beberapa saat lalu cek kembali.",
        );
      }
    } catch (e) {
      console.error(e);
      toast.error("Gagal mengecek status pembayaran.");
    } finally {
      setCheckingTxId(null);
    }
  };

  const handleContinuePayment = async (item: CombinedHistoryItem) => {
    // 1. Direct redirect if paymentUrl already present
    if (item.paymentUrl) {
      window.location.href = item.paymentUrl;
      return;
    }

    if (!user) return;
    setContinuingTxId(item.id);

    try {
      // 2. Check database directly if paymentUrl was saved in transactions row
      if (item.source === "transaction") {
        const { data: dbTx } = await supabase
          .from("transactions")
          .select("mayar_payment_url")
          .eq("id", item.id)
          .maybeSingle();

        if (dbTx?.mayar_payment_url) {
          window.location.href = dbTx.mayar_payment_url;
          return;
        }
      }

      // 3. Fallback: Generate fresh Mayar payment link with retry flag to avoid 429 duplicates
      toast.info("Menyiapkan link pembayaran Mayar.id...");
      let refId = "premium";
      if (item.subtitle) {
        refId =
          item.subtitle
            .replace(/^ID Paket:\s*/i, "")
            .replace(/^Ref Booking:\s*/i, "")
            .trim() || "premium";
      }

      const res = await createMayarTransaction({
        userId: user.id,
        itemType: item.itemType,
        referenceId: refId,
        amount: item.amount,
        customerName: profile?.full_name || user.email || "Pelanggan Batin Pulih",
        customerEmail: user.email || "",
        customerPhone: item.phone || "081234567890",
        isRetry: true,
      });

      if (res.paymentUrl) {
        toast.success("Link pembayaran berhasil disiapkan! Mengarahkan...");
        qc.invalidateQueries({ queryKey: ["user-combined-history", user.id] });
        window.location.href = res.paymentUrl;
      } else {
        toast.error("Gagal mendapatkan link pembayaran Mayar.id.");
      }
    } catch (err: any) {
      console.error("Gagal melanjutkan pembayaran:", err);
      toast.error(err?.message || "Gagal melanjutkan pembayaran. Silakan coba lagi.");
    } finally {
      setContinuingTxId(null);
    }
  };

  const handleCancelTransaction = async (item: CombinedHistoryItem) => {
    if (!confirm(`Apakah Anda yakin ingin membatalkan pesanan '${item.title}' ini?`)) return;

    setCancellingId(item.id);
    try {
      if (item.source === "transaction") {
        const { error } = await supabase
          .from("transactions")
          .update({ status: "cancelled" })
          .eq("id", item.id);

        if (error) {
          console.warn("Supabase update transaction error:", error);
        }

        try {
          const localTxStr = localStorage.getItem("batin_pulih_transactions");
          if (localTxStr) {
            const parsed = JSON.parse(localTxStr);
            if (Array.isArray(parsed)) {
              const updated = parsed.map((t: any) =>
                t.id === item.id ? { ...t, status: "cancelled" } : t,
              );
              localStorage.setItem("batin_pulih_transactions", JSON.stringify(updated));
            }
          }
        } catch (e) {
          console.error(e);
        }
      } else if (item.source === "booking") {
        const rawBookingId = item.id.replace(/^bk_/, "");
        const { error } = await supabase
          .from("consultation_bookings")
          .update({ payment_status: "cancelled" })
          .eq("id", rawBookingId);

        if (error) {
          console.warn("Supabase update booking error:", error);
        }
      }

      toast.success("Pesanan berhasil dibatalkan.");
      window.dispatchEvent(new Event("batin_pulih_user_history_updated"));
      qc.invalidateQueries({ queryKey: ["user-combined-history", user?.id] });
      qc.invalidateQueries({ queryKey: ["admin-transactions"] });
    } catch (err: any) {
      console.error("Gagal membatalkan pesanan:", err);
      toast.error("Gagal membatalkan pesanan.");
    } finally {
      setCancellingId(null);
    }
  };

  // Filter history logic
  const historyList = (rawHistoryList || [])
    .map((item) => {
      const isPending = item.status === "pending";
      const ageMs = now - new Date(item.createdAt).getTime();

      // Auto-update status to expired if age >= 1 Hour (60 mins)
      if (isPending && ageMs >= HARD_CANCEL_LIMIT_MS) {
        return { ...item, status: "expired" as const };
      }
      return item;
    })
    .filter((item) => {
      if (filterType === "membership") return item.itemType === "membership";
      if (filterType === "booking") return item.itemType === "consultation_1on1";
      if (filterType === "pending") return item.status === "pending";
      if (filterType === "paid") return item.status === "paid";
      if (filterType === "expired") return item.status === "expired" || item.status === "failed";
      return true;
    });

  if (!user) return null;

  return (
    <section
      id="riwayat-transaksi-section"
      className="space-y-4 rounded-3xl border border-border/70 bg-card p-5 sm:p-6 shadow-xs"
    >
      {/* Header & Filter Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Riwayat Transaksi & Booking Kamu
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Daftar transaksi membership & reservasi konsultasi privat 1-on-1 (Realtime Mayar.id).
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-muted/60 p-1 rounded-2xl text-xs">
          <button
            onClick={() => setFilterType("all")}
            className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
              filterType === "all"
                ? "bg-card text-foreground shadow-xs font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Semua ({historyList.length})
          </button>
          <button
            onClick={() => setFilterType("booking")}
            className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
              filterType === "booking"
                ? "bg-card text-foreground shadow-xs font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Booking 1-on-1
          </button>
          <button
            onClick={() => setFilterType("membership")}
            className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
              filterType === "membership"
                ? "bg-card text-foreground shadow-xs font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Membership
          </button>
          <button
            onClick={() => setFilterType("pending")}
            className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
              filterType === "pending"
                ? "bg-amber-500/20 text-amber-600 font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Menunggu Bayar
          </button>
          <button
            onClick={() => setFilterType("expired")}
            className={`rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${
              filterType === "expired"
                ? "bg-rose-500/20 text-rose-600 font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Dibatalkan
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
            const ageMs = Math.max(0, now - new Date(item.createdAt).getTime());
            const isCancelledByTime = ageMs >= HARD_CANCEL_LIMIT_MS;
            const isPending = item.status === "pending" && !isCancelledByTime;
            const isExpired =
              item.status === "expired" || item.status === "failed" || isCancelledByTime;

            // Calculate 24-hour countdown
            const remaining24hMs = Math.max(0, HARD_CANCEL_LIMIT_MS - ageMs);
            const remainingSecs = Math.floor(remaining24hMs / 1000);
            const hours24 = Math.floor(remainingSecs / 3600);
            const mins24 = Math.floor((remainingSecs % 3600) / 60);
            const secs24 = remainingSecs % 60;
            const timer24Str = `${hours24}j ${mins24}m ${secs24}s`;

            const isChecking = checkingTxId === item.id;

            return (
              <div
                key={item.id}
                className={`relative flex flex-col sm:flex-row sm:items-center justify-between rounded-3xl border p-4 sm:p-5 gap-4 transition shadow-2xs hover:shadow-xs ${
                  isPaid
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : isPending
                      ? "border-amber-500/40 bg-amber-500/5"
                      : "border-rose-500/30 bg-rose-500/5 opacity-80"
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
                            : "bg-rose-500/20 text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {isPaid && <CheckCircle2 className="h-3 w-3" />}
                      {isPending && <AlertCircle className="h-3 w-3" />}
                      {isExpired && <XCircle className="h-3 w-3" />}
                      {isPaid
                        ? "PAID / Lunas"
                        : isPending
                          ? "PENDING / Belum Dibayar"
                          : "DIBATALKAN / Kedaluwarsa"}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <div>
                    <h3 className="font-display font-bold text-foreground text-sm sm:text-base leading-snug">
                      {item.title}
                    </h3>
                    {item.subtitle && (
                      <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                        {item.subtitle}
                      </p>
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

                  {/* 24-Hour Countdown Warning Banner */}
                  {isPending && (
                    <div className="rounded-xl bg-amber-500/10 p-2.5 sm:p-3 text-[11px] font-semibold text-amber-800 dark:text-amber-300 space-y-1.5 border border-amber-500/20">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-amber-600 animate-spin" />
                          <span>
                            Batas Waktu Pembayaran (24 Jam):{" "}
                            <strong className="font-mono text-amber-700 dark:text-amber-200 text-xs font-bold">
                              {timer24Str}
                            </strong>
                          </span>
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">
                        *Jika melebihi 24 jam, pembayaran otomatis dibatalkan dan tidak dapat
                        dilanjutkan.
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Metode pembayaran: QRIS, Transfer Bank (BCA/Mandiri/BRI), E-Wallet
                        (Dana/GoPay/ShopeePay).
                      </p>

                      {item.paymentUrl && (
                        <div className="pt-1.5 border-t border-amber-500/20 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[10px] text-amber-700 dark:text-amber-300 font-medium">
                            Link Pembayaran Mayar:
                          </span>
                          <a
                            href={item.paymentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] font-bold text-amber-900 dark:text-amber-100 hover:underline inline-flex items-center gap-1 bg-amber-500/20 px-2.5 py-1 rounded-lg border border-amber-500/30 transition hover:bg-amber-500/30"
                          >
                            Buka Halaman Pembayaran <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ✅ PAID Consultation Notification Banner — persists until admin sets follow_up_status = 'completed' */}
                  {isPaid &&
                    item.itemType === "consultation_1on1" &&
                    item.followUpStatus !== "completed" &&
                    (() => {
                      const isContactedWa = item.followUpStatus === "contacted_wa";
                      return (
                        <div
                          className={`rounded-2xl p-3 sm:p-4 space-y-2.5 border ${
                            isContactedWa
                              ? "bg-teal-500/10 border-teal-500/30"
                              : "bg-emerald-500/10 border-emerald-500/30"
                          }`}
                        >
                          {/* Header */}
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
                                isContactedWa ? "bg-teal-500/20" : "bg-emerald-500/20"
                              }`}
                            >
                              {isContactedWa ? (
                                <Bell className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                              ) : (
                                <PartyPopper className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              )}
                            </span>
                            <div className="space-y-0.5 flex-1">
                              <p
                                className={`text-[11px] font-extrabold ${
                                  isContactedWa
                                    ? "text-teal-800 dark:text-teal-300"
                                    : "text-emerald-800 dark:text-emerald-300"
                                }`}
                              >
                                {isContactedWa
                                  ? `🗓️ Tim Batin Pulih Sudah Menghubungi Kamu!`
                                  : `✅ Pembayaran "${item.title}" Sudah Diterima!`}
                              </p>
                              <p
                                className={`text-[10px] leading-relaxed ${
                                  isContactedWa
                                    ? "text-teal-700 dark:text-teal-400"
                                    : "text-emerald-700 dark:text-emerald-400"
                                }`}
                              >
                                {isContactedWa
                                  ? "Pastikan kamu sudah mendapatkan konfirmasi jadwal sesi konsultasinya. Bersiaplah untuk sesi pemulihan yang bermakna! 💚"
                                  : "Kami pihak dari Batin Pulih akan menghubungi kamu lewat WhatsApp. Pastikan nomor WhatsApp kamu aktif dan dapat dihubungi."}
                              </p>
                            </div>
                          </div>

                          {/* WA Contact Info */}
                          <div
                            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2.5 border ${
                              isContactedWa
                                ? "bg-teal-500/10 border-teal-500/20"
                                : "bg-emerald-500/10 border-emerald-500/20"
                            }`}
                          >
                            <span
                              className={`text-[10px] font-semibold flex items-center gap-1.5 ${
                                isContactedWa
                                  ? "text-teal-700 dark:text-teal-300"
                                  : "text-emerald-700 dark:text-emerald-300"
                              }`}
                            >
                              <MessageCircleHeart className="h-3.5 w-3.5" />
                              {isContactedWa
                                ? "Jika ada kendala, hubungi langsung:"
                                : "Jika ada kendala, bisa hubungi kami:"}
                            </span>
                            <a
                              href="https://wa.me/6208785808706"
                              target="_blank"
                              rel="noreferrer"
                              className={`text-[11px] font-bold hover:underline inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition ${
                                isContactedWa
                                  ? "bg-teal-500/20 border-teal-500/30 text-teal-900 dark:text-teal-100 hover:bg-teal-500/30"
                                  : "bg-emerald-500/20 border-emerald-500/30 text-emerald-900 dark:text-emerald-100 hover:bg-emerald-500/30"
                              }`}
                            >
                              <Phone className="h-3 w-3" />
                              WA: 0878-5808-7062
                            </a>
                          </div>
                        </div>
                      );
                    })()}

                  {/* Expired / Cancelled Banner */}
                  {isExpired && (
                    <div className="rounded-xl bg-rose-500/10 p-2.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1.5 border border-rose-500/20">
                      <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      <span>
                        Pembayaran dibatalkan otomatis karena melebihi batas waktu 24 jam. Silakan
                        buat pesanan checkout baru jika ingin melanjutkan.
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Side: Nominal & Action */}
                <div className="flex sm:flex-col items-baseline sm:items-end justify-between border-t sm:border-t-0 border-border/40 pt-3 sm:pt-0 shrink-0">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-muted-foreground font-medium block">
                      Total Nominal
                    </span>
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

                  {/* Pay Button & Cek Status Button / Cancelled State */}
                  {isPending ? (
                    <div className="flex flex-wrap items-center justify-start sm:justify-end gap-2 mt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={
                          isChecking || continuingTxId === item.id || cancellingId === item.id
                        }
                        onClick={() => void handleCheckStatus(item.id, item.itemType)}
                        className="rounded-xl text-xs font-bold border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 shadow-2xs cursor-pointer"
                      >
                        {isChecking ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> Mengecek...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="h-3.5 w-3.5 mr-1" /> Cek Status
                          </>
                        )}
                      </Button>

                      <Button
                        size="sm"
                        disabled={continuingTxId === item.id || cancellingId === item.id}
                        onClick={() => void handleContinuePayment(item)}
                        className="rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md cursor-pointer transition transform hover:scale-[1.02]"
                      >
                        {continuingTxId === item.id ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> Memproses...
                          </>
                        ) : (
                          <>
                            Lanjutkan Pembayaran <ExternalLink className="h-3.5 w-3.5 ml-1" />
                          </>
                        )}
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        disabled={cancellingId === item.id || continuingTxId === item.id}
                        onClick={() => void handleCancelTransaction(item)}
                        className="rounded-xl text-xs font-bold border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 hover:border-rose-500/50 shadow-2xs cursor-pointer"
                      >
                        {cancellingId === item.id ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> Membatalkan...
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5 mr-1" /> Batalkan
                          </>
                        )}
                      </Button>
                    </div>
                  ) : isExpired ? (
                    <Button
                      size="sm"
                      disabled
                      className="mt-2 rounded-xl text-xs font-bold bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                    >
                      Dibatalkan (Waktu Habis)
                    </Button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
