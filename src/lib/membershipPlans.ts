import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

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

/**
 * Returns expiration notification threshold (days remaining) for membership renewal/upgrade banner:
 * - Starter: H-1 (<= 1 day)
 * - Basic: H-3 (<= 3 days)
 * - Premium / VIP: H-7 (<= 7 days)
 */
export function getNotifyThresholdDays(tier: string): number {
  switch ((tier || "").toLowerCase()) {
    case "starter":
      return 1;
    case "basic":
      return 3;
    case "premium":
    case "vip":
      return 7;
    default:
      return 0;
  }
}

export const DEFAULT_PLANS: PlanRow[] = [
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

export function dispatchMembershipPlansUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("teman_pulih_plans_updated"));
  }
}

export async function fetchMergedMembershipPlans(onlyActive = true): Promise<PlanRow[]> {
  try {
    const { data, error } = await supabase
      .from("membership_plans")
      .select("*")
      .order("order_index", { ascending: true });

    if (!error && data) {
      const parsedPlans: PlanRow[] = data.map((p: any) => {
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
          price: Number(p.price || 0),
          original_price: p.original_price ? Number(p.original_price) : 0,
          duration_days: Number(p.duration_days || 30),
          is_free_trial: Boolean(p.is_free_trial),
          benefits: benefitsArr,
          is_active: p.is_active ?? true,
          badge: p.badge || null,
          is_popular: Boolean(p.is_popular),
          order_index: p.order_index ?? 0,
          created_at: p.created_at,
        } as PlanRow;
      });

      // Sync latest DB data to localStorage for offline cache fallback
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("teman_pulih_membership_plans", JSON.stringify(parsedPlans));
        } catch (e) {
          console.warn("Could not cache plans to localStorage:", e);
        }
      }

      let result = parsedPlans;
      if (onlyActive) {
        result = result.filter((p) => p.is_active);
      }
      result.sort((a, b) => (a.order_index || a.price || 0) - (b.order_index || b.price || 0));
      return result;
    }
  } catch (err) {
    console.warn("Supabase fetch membership_plans error, attempting local cache fallback:", err);
  }

  // Fallback to localStorage ONLY if network request fails completely
  if (typeof window !== "undefined") {
    const localStr = localStorage.getItem("teman_pulih_membership_plans");
    if (localStr) {
      try {
        const parsed = JSON.parse(localStr);
        if (Array.isArray(parsed)) {
          let result = parsed as PlanRow[];
          if (onlyActive) {
            result = result.filter((p) => p.is_active);
          }
          result.sort((a, b) => (a.order_index || a.price || 0) - (b.order_index || b.price || 0));
          return result;
        }
      } catch (e) {
        console.error("Parse local membership plans error:", e);
      }
    }
  }

  // Fallback to default static plans if table doesn't exist yet or is offline
  let result = [...DEFAULT_PLANS];
  if (onlyActive) {
    result = result.filter((p) => p.is_active);
  }
  return result;
}

/**
 * Custom Hook to listen for Supabase Realtime postgres_changes on `membership_plans`
 * and invalidate all React Query caches instantly.
 */
export function useMembershipPlansRealtime() {
  const qc = useQueryClient();

  useEffect(() => {
    const handleUpdate = () => {
      qc.invalidateQueries({ queryKey: ["user-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["admin-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["landing-membership-plans"] });
      qc.invalidateQueries({ queryKey: ["modal-membership-plans"] });
    };

    window.addEventListener("teman_pulih_plans_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    const channel = supabase
      .channel("public:membership_plans_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "membership_plans" },
        (payload) => {
          console.log("[Realtime] membership_plans update received:", payload);
          handleUpdate();
        },
      )
      .subscribe();

    return () => {
      window.removeEventListener("teman_pulih_plans_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
      supabase.removeChannel(channel);
    };
  }, [qc]);
}
