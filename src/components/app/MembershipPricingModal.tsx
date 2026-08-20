import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Shield, Zap, Crown } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { createMayarTransaction, formatRupiah } from "@/lib/mayar";
import { fetchMergedMembershipPlans, useMembershipPlansRealtime } from "@/lib/membershipPlans";

interface MembershipPricingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultPlanId?: string;
}

const PLANS = [
  {
    id: "starter",
    name: "Starter (Free Trial 7 Hari)",
    price: 49000,
    duration: "7 Hari",
    badge: "Trial Life Coach AI",
    icon: Zap,
    benefits: ["Akses Komunitas Batin Pulih", "Respon AI Psikolog & Life Coach 24/7"],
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
      "Komunitas Privat Batin Pulih",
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
      "Komunitas Exclusive Batin Pulih",
    ],
  },
];

export function MembershipPricingModal({
  open,
  onOpenChange,
  defaultPlanId = "starter",
}: MembershipPricingModalProps) {
  const { user, profile } = useAuth();
  useMembershipPlansRealtime();

  const [selectedPlan, setSelectedPlan] = useState(defaultPlanId);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  // Fetch live active membership plans from database and localStorage merged
  const { data: dbPlans } = useQuery({
    queryKey: ["modal-membership-plans"],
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
          duration: `${p.duration_days} Hari`,
          badge:
            p.badge ||
            (p.is_popular ? "Paling Populer" : p.is_free_trial ? "Free Trial" : undefined),
          icon: iconMap[p.id.toLowerCase()] || Sparkles,
          benefits: p.benefits || [],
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

      toast.success("Memproses pembayaran via Mayar.id...");
      onOpenChange(false);
      window.location.href = res.paymentUrl;
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Gagal memproses transaksi. Coba lagi ya.");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl rounded-3xl p-6 sm:p-8">
        <DialogHeader className="text-center sm:text-left">
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Upgrade Paket Membership
          </span>
          <DialogTitle className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            Pilih Paket Pemulihan Emosimu
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Akses Konsultasi Life Coach AI tanpa batasan harian, modul pemulihan mendalam, dan
            komunitas privat.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {displayPlans.map((plan) => {
            const Icon = plan.icon;
            const isSelected = selectedPlan === plan.id;
            const isLoading = loadingPlan === plan.id;

            return (
              <div
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={`relative flex flex-col justify-between rounded-2xl border p-5 transition cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary-soft/30 shadow-md ring-2 ring-primary/20"
                    : "border-border/70 bg-card hover:border-border"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 right-4 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                    {plan.badge}
                  </span>
                )}

                <div>
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="font-display font-bold text-foreground text-sm">{plan.name}</h3>
                  </div>

                  <div className="mt-4">
                    <span className="font-display text-2xl font-bold text-foreground">
                      {formatRupiah(plan.price)}
                    </span>
                    <span className="text-xs text-muted-foreground"> / {plan.duration}</span>
                  </div>

                  <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                    {plan.benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleCheckout(plan.id, plan.price);
                  }}
                  disabled={Boolean(loadingPlan)}
                  className={`mt-6 w-full rounded-full py-5 text-xs font-semibold ${
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground hover:bg-border"
                  }`}
                >
                  {isLoading ? "Memproses..." : "Pilih Paket Ini"}
                </Button>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
