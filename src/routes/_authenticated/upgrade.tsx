import { useState, useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  createMayarTransaction,
  formatRupiah,
  validateAndCompleteMayarTransaction,
  notifyPaymentSuccessOnce,
} from "@/lib/mayar";
import { fetchMergedMembershipPlans, useMembershipPlansRealtime } from "@/lib/membershipPlans";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Crown,
  Sparkles,
  Zap,
  Shield,
  Check,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Loader2,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/upgrade")({
  head: () => ({
    meta: [
      { title: "Upgrade Membership Premium — batinpulih.id" },
      {
        name: "description",
        content:
          "Pilih paket pemulihan emosional terbaik untuk akses konsultasi AI 24/7 tanpa batas, modul audio First Aid, dan komunitas privat.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Upgrade Membership Premium — batinpulih.id" },
      {
        property: "og:description",
        content: "Buka akses penuh fitur pemulihan emosional dan pendampingan AI tanpa batas.",
      },
    ],
  }),
  component: UpgradePage,
});

const PLANS = [
  {
    id: "starter",
    name: "Starter (Trial 7 Hari)",
    price: 49000,
    originalPrice: 79000,
    duration: "7 Hari",
    badge: "Trial Life Coach",
    popular: false,
    icon: Zap,
    description: "Cocok untuk mencoba pendampingan AI & modul dasar pemulihan.",
    benefits: [
      "Akses Trial Konsultasi AI 24/7 (7 Hari)",
      "Akses Modul Pemulihan & Jurnal Dasar",
      "Akses Komunitas Dinding Dukungan",
      "Respon AI Psikolog & Life Coach 24/7",
    ],
    notIncluded: [
      "Modul Audio First Aid Relaksasi Eksklusif",
      "Prioritas Konsultasi Tanpa Batas Sesi",
    ],
  },
  {
    id: "basic",
    name: "Basic (14 Hari)",
    price: 79000,
    originalPrice: 129000,
    duration: "14 Hari",
    badge: "Paling Populer",
    popular: true,
    icon: Sparkles,
    description: "Pilihan favorit untuk melatih regulasi emosi harian secara stabil.",
    benefits: [
      "Akses Konsultasi AI Unlimited 14 Hari",
      "Seluruh Modul Audio First Aid Relaksasi",
      "Panduan & Jurnal R.A.S.A Pemulihan",
      "Akses Komunitas Dinding Dukungan Privat",
      "Dukungan Penenangan SOS Darurat 24/7",
    ],
    notIncluded: ["Prioritas Utama Respons AI VIP"],
  },
  {
    id: "premium",
    name: "Premium (1 Bulan)",
    price: 149000,
    originalPrice: 249000,
    duration: "30 Hari",
    badge: "Unlimited Penuh",
    popular: false,
    icon: Shield,
    description: "Paket lengkap pemulihan total tanpa batasan selama 1 bulan penuh.",
    benefits: [
      "Akses Unlimited Penuh Selama 30 Hari",
      "Prioritas Utama Pendampingan Life Coach AI",
      "Seluruh Fitur, Audio & Modul Terbaru",
      "Akses Dinding Dukungan Komunitas Exclusive",
      "Fitur Catatan Progres & Analisis Emosi",
      "Bebas Kuota Reset Sesi AI",
    ],
    notIncluded: [],
  },
];

const FAQS = [
  {
    q: "Bagaimana proses aktivasi setelah pembayaran?",
    a: "Setelah pembayaran berhasil via Mayar.id (QRIS, Transfer Bank, E-Wallet), akun kamu akan langsung ter-upgrade secara otomatis ke status Premium VIP.",
  },
  {
    q: "Apakah Konsultasi AI benar-benar 24/7 tanpa batas?",
    a: "Ya! Member Premium mendapatkan akses percakapan penuh dengan Batin Pulih AI (Life Coach & Psikolog) 24 jam nonstop tanpa batasan kuota reset 5 sesi.",
  },
  {
    q: "Metode pembayaran apa saja yang didukung?",
    a: "Kami mendukung QRIS (Gopay, ShopeePay, OVO, Dana, LinkAja), Transfer Bank (BCA, Mandiri, BRI, BNI), dan Kartu Kredit melalui gerbang aman Mayar.id.",
  },
  {
    q: "Apakah data dan percakapan saya aman & terjamin rahasia?",
    a: "Sangat rahasia. Semua pesan dan data pemulihan kamu terenkripsi secara aman dan hanya dapat diakses oleh kamu sendiri.",
  },
];

function UpgradePage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user, profile, isPremium, refresh } = useAuth();
  useMembershipPlansRealtime();
  const [selectedPlanId, setSelectedPlanId] = useState<string>("basic");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [checkingTxId, setCheckingTxId] = useState<string | null>(null);

  // Fetch pending transactions for user
  const { data: pendingTx } = useQuery({
    queryKey: ["user-pending-upgrade", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user?.id) return null;
      try {
        const { data } = await supabase
          .from("transactions")
          .select("*")
          .eq("user_id", user.id)
          .eq("item_type", "membership")
          .eq("status", "pending")
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (data) return data;

        // Fallback local storage
        const localTxStr = localStorage.getItem("batin_pulih_transactions");
        if (localTxStr) {
          const parsed = JSON.parse(localTxStr);
          const found = parsed.find(
            (t: any) =>
              t.user_id === user.id && t.item_type === "membership" && t.status === "pending",
          );
          if (found) return found;
        }
      } catch (e) {
        console.warn("Failed fetching pending tx:", e);
      }
      return null;
    },
  });

  // Fetch live active plans from database and localStorage merged
  const { data: dbPlans } = useQuery({
    queryKey: ["user-membership-plans"],
    queryFn: () => fetchMergedMembershipPlans(true),
  });

  const displayPlans = Array.isArray(dbPlans)
    ? dbPlans.map((p) => {
        const iconMap: Record<string, any> = {
          starter: Zap,
          basic: Sparkles,
          premium: Shield,
          gold: Crown,
          vip: Crown,
        };

        return {
          id: p.id,
          name: p.name,
          price: p.price,
          originalPrice: p.original_price || (p.price > 0 ? Math.round(p.price * 1.5) : 0),
          duration: `${p.duration_days} Hari`,
          badge:
            p.badge ||
            (p.is_popular ? "Paling Populer" : p.is_free_trial ? "Free Trial" : undefined),
          popular: Boolean(p.is_popular),
          icon: iconMap[p.id.toLowerCase()] || Sparkles,
          description: `Pendampingan penuh Batin Pulih masa aktif ${p.duration_days} hari.`,
          benefits: p.benefits || [],
          notIncluded: [],
        };
      })
    : PLANS;

  const handleCheckout = async (planId: string, amount: number) => {
    if (!user) {
      toast.error("Silakan login terlebih dahulu.");
      return;
    }

    setLoadingPlan(planId);
    try {
      const res = await createMayarTransaction({
        userId: user.id,
        itemType: "membership",
        referenceId: planId,
        amount: amount,
        customerName: profile?.full_name || user.email || "",
        customerEmail: user.email || "",
      });

      toast.success("Mengarahkan ke halaman pembayaran Mayar.id...");
      window.location.href = res.paymentUrl;
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Gagal memproses transaksi. Silakan coba lagi.");
    } finally {
      setLoadingPlan(null);
    }
  };

  const handleCheckPendingStatus = async (txId: string) => {
    setCheckingTxId(txId);
    try {
      const updated = await validateAndCompleteMayarTransaction(txId, { forceCheck: true });
      if (updated && updated.status === "paid") {
        notifyPaymentSuccessOnce(
          updated.id || txId,
          "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.",
        );
        await refresh();
        qc.invalidateQueries({ queryKey: ["user-pending-upgrade", user?.id] });
        qc.invalidateQueries({ queryKey: ["user-combined-history", user?.id] });
      } else {
        toast.info(
          "Pembayaran belum terkonfirmasi Lunas dari Mayar.id. Jika sudah membayar, mohon tunggu beberapa saat.",
        );
      }
    } catch (e) {
      console.error(e);
      toast.error("Gagal mengecek status pembayaran.");
    } finally {
      setCheckingTxId(null);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Top Header / Navigation */}
      <div className="flex items-center justify-between border-b border-border/60 pb-4">
        <button
          onClick={() => navigate({ to: "/app" })}
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition hover:text-foreground cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
        </button>

        {isPremium && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-600">
            <Crown className="h-3.5 w-3.5 fill-current" /> Status VIP Aktif
          </span>
        )}
      </div>

      {/* Active Pending Transaction Alert Banner */}
      {pendingTx && (
        <div className="rounded-3xl border border-amber-500/40 bg-amber-500/10 p-5 sm:p-6 space-y-3 shadow-sm animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300 border border-amber-500/30">
                <AlertCircle className="h-3.5 w-3.5" /> Transaksi Belum Dibayar (Pending)
              </span>
              <h2 className="font-display font-bold text-foreground text-sm sm:text-base">
                Kamu memiliki transaksi upgrade membership yang sedang menunggu pembayaran
              </h2>
              <p className="text-xs text-muted-foreground">
                Paket:{" "}
                <strong className="text-foreground uppercase">{pendingTx.reference_id}</strong> —
                Total: <strong className="text-foreground">{formatRupiah(pendingTx.amount)}</strong>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {pendingTx.mayar_payment_url && (
                <a
                  href={pendingTx.mayar_payment_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  Lanjutkan Pembayaran <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <Button
                size="sm"
                variant="outline"
                disabled={checkingTxId === pendingTx.id}
                onClick={() => void handleCheckPendingStatus(pendingTx.id)}
                className="rounded-xl text-xs font-bold border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 cursor-pointer"
              >
                {checkingTxId === pendingTx.id ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> Mengecek...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 mr-1" /> Cek Status
                  </>
                )}
              </Button>
              <Link
                to="/pengaturan"
                className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground underline ml-1"
              >
                Lihat Riwayat →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section
        className="relative overflow-hidden rounded-3xl p-6 sm:p-10 text-white shadow-2xl border border-emerald-500/40"
        style={{
          backgroundColor: "#064e3b",
          backgroundImage: "linear-gradient(135deg, #064e3b 0%, #042f2e 45%, #0f172a 100%)",
        }}
      >
        <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/25 px-3.5 py-1.5 text-xs font-bold text-emerald-200 border border-emerald-400/40 shadow-xs backdrop-blur-md">
            <Crown className="h-4 w-4 text-amber-300 fill-amber-300 shrink-0" />
            <span className="text-emerald-100 font-bold">Investasi Terbaik Pemulihan Emosimu</span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white drop-shadow-md">
            Pulihkan Diri dengan Akses VIP Batin Pulih
          </h1>

          <p className="text-sm sm:text-base text-emerald-50/95 leading-relaxed font-normal drop-shadow-xs">
            Dapatkan pendampingan Konsultasi AI 24/7 tanpa batas harian, modul audio First Aid
            relaksasi, dan ruang komunitas privat yang aman.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span className="flex items-center gap-2 bg-emerald-900/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-emerald-400/30 text-emerald-100 shadow-xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" /> Akses Langsung Aktif
            </span>
            <span className="flex items-center gap-2 bg-emerald-900/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-emerald-400/30 text-emerald-100 shadow-xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" /> Transaksi Aman via
              Mayar.id
            </span>
            <span className="flex items-center gap-2 bg-emerald-900/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-emerald-400/30 text-emerald-100 shadow-xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" /> Kerahasiaan Terjamin
            </span>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="space-y-4">
        <div className="text-center space-y-1">
          <h2 className="font-display text-xl sm:text-2xl font-bold">Pilih Paket Membership</h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Pilih masa aktif yang sesuai dengan kebutuhan perjalanan pemulihanmu.
          </p>
        </div>

        {(() => {
          const planCount = displayPlans.length;
          if (planCount === 0) {
            return (
              <div className="rounded-3xl border border-dashed border-border/80 bg-card p-10 text-center space-y-2 max-w-md mx-auto my-6">
                <p className="font-bold text-foreground text-base">Belum Ada Paket Aktif</p>
                <p className="text-xs text-muted-foreground">
                  Saat ini belum ada tier membership publik yang tersedia.
                </p>
              </div>
            );
          }

          const gridLayoutClass =
            planCount === 1
              ? "grid grid-cols-1 max-w-md mx-auto gap-6 pt-4"
              : planCount === 2
                ? "grid grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto gap-6 pt-4"
                : planCount === 3
                  ? "grid grid-cols-1 md:grid-cols-3 max-w-5xl mx-auto gap-6 pt-4"
                  : planCount === 4
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto gap-6 pt-4"
                    : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 max-w-7xl mx-auto gap-6 pt-4";

          return (
            <div className={gridLayoutClass}>
              {displayPlans.map((plan) => {
                const Icon = plan.icon;
                const isSelected = selectedPlanId === plan.id;
                const isLoading = loadingPlan === plan.id;

                return (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`relative flex flex-col justify-between rounded-3xl border p-5 sm:p-6 transition-all duration-200 cursor-pointer overflow-hidden ${
                      plan.popular
                        ? "border-emerald-500 bg-gradient-to-b from-emerald-500/10 via-card to-card shadow-xl ring-2 ring-emerald-500/30 scale-[1.01]"
                        : isSelected
                          ? "border-primary bg-card shadow-lg ring-1 ring-primary/40"
                          : "border-border/80 bg-card hover:border-emerald-500/40 hover:shadow-md"
                    }`}
                  >
                    {/* Badge Header */}
                    {plan.badge && (
                      <div className="mb-3 flex justify-end">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider shadow-xs ${
                            plan.popular
                              ? "bg-emerald-600 text-white"
                              : "bg-primary/15 text-primary border border-primary/20"
                          }`}
                        >
                          {plan.badge}
                        </span>
                      </div>
                    )}

                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-600">
                          <Icon className="h-5.5 w-5.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display font-extrabold text-foreground text-base sm:text-lg leading-tight truncate">
                            {plan.name}
                          </h3>
                          <p className="text-[11px] text-muted-foreground leading-snug mt-0.5 line-clamp-2">
                            {plan.description}
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-b border-border/60 py-3.5 space-y-0.5">
                        {plan.originalPrice && plan.originalPrice > plan.price ? (
                          <span className="text-[11px] text-muted-foreground line-through block font-medium">
                            {formatRupiah(plan.originalPrice)}
                          </span>
                        ) : null}
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                          <span className="font-display text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                            {formatRupiah(plan.price)}
                          </span>
                          <span className="text-xs text-muted-foreground font-semibold">
                            / {plan.duration}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <p className="text-xs font-bold text-foreground flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Key Features:
                        </p>
                        <ul className="space-y-2 text-xs text-muted-foreground">
                          {plan.benefits.map((b, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span className="leading-snug text-foreground/90">{b}</span>
                            </li>
                          ))}
                          {plan.notIncluded.map((b, i) => (
                            <li key={i} className="flex items-start gap-2 opacity-40">
                              <XCircle className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                              <span className="leading-snug line-through">{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-6 mt-2">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleCheckout(plan.id, plan.price);
                        }}
                        disabled={Boolean(loadingPlan)}
                        className={`w-full rounded-2xl py-5 text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer ${
                          plan.popular || isSelected
                            ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/20"
                            : "bg-muted text-foreground hover:bg-border"
                        }`}
                      >
                        {isLoading ? (
                          "Memproses..."
                        ) : (
                          <span className="flex items-center justify-center gap-2">
                            <Sparkles className="h-4 w-4 text-amber-300" />
                            Pilih & Upgrade
                          </span>
                        )}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </section>

      {/* Feature Comparison Table */}
      <section className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-bold">Perbandingan Paket</h3>
          <p className="text-xs text-muted-foreground">
            Lihat perbedaan fitur antara paket gratis dan Paket Upgrade Membership Premium.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border/70 text-muted-foreground">
                <th className="py-3 px-2 font-semibold">Fitur & Layanan</th>
                <th className="py-3 px-2 font-semibold text-center w-28">Gratis</th>
                <th className="py-3 px-2 font-semibold text-center w-36 text-primary font-bold">
                  Premium VIP
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              <tr>
                <td className="py-3 px-2 font-medium">Konsultasi AI Life Coach & Psikolog</td>
                <td className="py-3 px-2 text-center text-muted-foreground">
                  1 Sesi / Hari (30 Min)
                </td>
                <td className="py-3 px-2 text-center font-bold text-primary">
                  Hingga 20 Sesi / Hari (60 Min)
                </td>
              </tr>
              <tr>
                <td className="py-3 px-2 font-medium">Modul Audio First Aid Relaksasi</td>
                <td className="py-3 px-2 text-center text-muted-foreground">Terbatas</td>
                <td className="py-3 px-2 text-center font-bold text-primary">Akses Penuh 100+</td>
              </tr>
              <tr>
                <td className="py-3 px-2 font-medium">Jurnal Emosi & Panduan R.A.S.A</td>
                <td className="py-3 px-2 text-center text-muted-foreground">Dasar</td>
                <td className="py-3 px-2 text-center font-bold text-primary">Lengkap + Tracking</td>
              </tr>
              <tr>
                <td className="py-3 px-2 font-medium">Komunitas Dinding Dukungan</td>
                <td className="py-3 px-2 text-center text-muted-foreground">
                  Akses Penuh (Post, Komen & Peluk)
                </td>
                <td className="py-3 px-2 text-center font-bold text-primary">
                  Prioritas Balasan Konselor 🛡️
                </td>
              </tr>
              <tr>
                <td className="py-3 px-2 font-medium">Kecepatan Respons AI Psikolog</td>
                <td className="py-3 px-2 text-center text-muted-foreground">Standar</td>
                <td className="py-3 px-2 text-center font-bold text-primary">Prioritas Utama</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQs */}
      <section className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-primary" />
          <h3 className="font-display text-lg font-bold">Pertanyaan Sering Diajukan (FAQ)</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          {FAQS.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-muted/40 p-4 space-y-1.5 border border-border/40"
            >
              <p className="font-bold text-foreground">{faq.q}</p>
              <p className="text-muted-foreground leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Need Help Footer Banner */}
      <div className="rounded-3xl bg-muted/60 p-6 text-center space-y-2">
        <p className="text-xs text-muted-foreground">
          Butuh bantuan mengenai transaksi atau punya pertanyaan? Hubungi tim support Batin Pulih
          kapan saja.
        </p>
        <Link to="/app" className="inline-block text-xs font-bold text-primary hover:underline">
          Kembali ke Beranda →
        </Link>
      </div>
    </div>
  );
}
