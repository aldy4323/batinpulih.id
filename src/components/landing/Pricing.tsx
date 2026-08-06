import { useState } from "react";
import { Check, Sparkles, Zap, Shield, ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { createMayarTransaction, formatRupiah } from "@/lib/mayar";
import { toast } from "sonner";

interface PlanItem {
  id: string;
  name: string;
  price: number;
  duration_days: number;
  badge?: string;
  is_popular?: boolean;
  benefits: string[];
}

const DEFAULT_PLANS: PlanItem[] = [
  {
    id: "starter",
    name: "Starter (Free Trial 7 Hari)",
    price: 49000,
    duration_days: 7,
    badge: "Trial 7 Hari",
    is_popular: false,
    benefits: [
      "Akses Trial Live Chat AI Unlimited 7 Hari",
      "Akses Modul Pemulihan Dasar",
      "SOS Breathing 4-7-8 & Jurnal Mood Tracker",
      "Akses Komunitas Teman Pulih",
    ],
  },
  {
    id: "basic",
    name: "Basic (14 Hari)",
    price: 79000,
    duration_days: 14,
    badge: "Paling Populer",
    is_popular: true,
    benefits: [
      "Akses Live Chat AI Unlimited 14 Hari",
      "Semua Modul Audio First Aid",
      "Modul Pemulihan & Jurnal R.A.S.A",
      "Komunitas Privat Teman Pulih",
    ],
  },
  {
    id: "premium",
    name: "Premium (1 Bulan)",
    price: 149000,
    duration_days: 30,
    badge: "Best Value",
    is_popular: false,
    benefits: [
      "Akses Unlimited Penuh Selama 1 Bulan",
      "Prioritas Pendampingan Life Coach AI",
      "Seluruh Fitur & Modul Audio Premium",
      "Komunitas Exclusive Teman Pulih",
    ],
  },
];

export function Pricing() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  // Fetch live plans from Supabase if available
  const { data: dbPlans } = useQuery({
    queryKey: ["landing-membership-plans"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("membership_plans" as any)
        .select("*")
        .eq("is_active", true)
        .order("price", { ascending: true });
      if (error) throw error;
      return data as any[];
    },
    staleTime: 1000 * 60 * 5,
  });

  // Combine DB data with defaults if available
  const plans: PlanItem[] = dbPlans && dbPlans.length > 0
    ? dbPlans.map((p: any) => {
        let benefitsArr: string[] = [];
        if (Array.isArray(p.benefits)) {
          benefitsArr = p.benefits.map(String);
        } else if (typeof p.benefits === "string") {
          try {
            benefitsArr = JSON.parse(p.benefits);
          } catch {
            benefitsArr = [p.benefits];
          }
        }
        return {
          id: p.id,
          name: p.name,
          price: p.price,
          duration_days: p.duration_days,
          badge: p.id === "basic" ? "Paling Populer" : p.id === "premium" ? "Best Value" : "Trial 7 Hari",
          is_popular: p.id === "basic",
          benefits: benefitsArr.length > 0 ? benefitsArr : (DEFAULT_PLANS.find(dp => dp.id === p.id)?.benefits || []),
        };
      })
    : DEFAULT_PLANS;

  const handleSelectPlan = async (plan: PlanItem) => {
    if (!user) {
      toast.info("Silakan login atau daftar akun untuk melanjutkan subscription.", {
        action: {
          label: "Login / Daftar",
          onClick: () => navigate({ to: "/auth" }),
        },
      });
      navigate({ to: "/auth" });
      return;
    }

    setLoadingPlan(plan.id);
    try {
      const res = await createMayarTransaction({
        userId: user.id,
        itemType: "membership",
        referenceId: plan.id,
        amount: plan.price,
        customerName: profile?.full_name || user.email || "",
        customerEmail: user.email || "",
      });

      toast.success("Memproses pembayaran via Mayar.id...");
      window.open(res.paymentUrl, "_blank");
    } catch (err) {
      console.error(err);
      toast.error("Gagal memproses transaksi. Coba lagi nanti.");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => {
          const isPopular = plan.is_popular;
          const isLoading = loadingPlan === plan.id;
          const IconComponent = plan.id === "starter" ? Zap : plan.id === "basic" ? Sparkles : Shield;

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-3xl p-8 transition duration-300 ${
                isPopular
                  ? "border-2 border-primary bg-gradient-to-b from-primary-soft/60 via-card to-lavender/30 shadow-[var(--shadow-lav)] ring-2 ring-primary/20 scale-[1.02] md:scale-105"
                  : "border border-border/80 bg-card hover:border-primary/40 hover:shadow-md"
              }`}
            >
              {plan.badge && (
                <div
                  className={`absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-bold shadow-sm ${
                    isPopular
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary-soft text-primary border border-primary/20"
                  }`}
                >
                  <IconComponent className="h-3.5 w-3.5" />
                  {plan.badge}
                </div>
              )}

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary/80">
                  {plan.id === "starter" ? "Membership Starter" : plan.id === "basic" ? "Membership Basic" : "Membership Premium"}
                </p>

                <h3 className="mt-2 font-display text-2xl font-bold text-foreground">
                  {plan.name}
                </h3>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-black tracking-tight text-foreground">
                    {formatRupiah(plan.price)}
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">
                    / {plan.duration_days} Hari
                  </span>
                </div>

                <ul className="mt-6 space-y-3.5 text-sm text-foreground/90">
                  {plan.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <div className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                      </div>
                      <span className="leading-snug">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => handleSelectPlan(plan)}
                disabled={Boolean(loadingPlan)}
                className={`mt-8 w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-5 text-sm font-bold transition shadow-sm ${
                  isPopular
                    ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)] hover:brightness-110"
                    : "border border-border bg-background text-foreground hover:bg-muted hover:border-primary/40"
                }`}
              >
                {isLoading ? (
                  "Memproses Transaksi..."
                ) : (
                  <>
                    {user ? "Pilih Paket Ini" : "Mulai Pemulihan"}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

