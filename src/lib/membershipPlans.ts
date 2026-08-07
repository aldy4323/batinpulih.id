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

export async function fetchMergedMembershipPlans(onlyActive = true): Promise<PlanRow[]> {
  let remotePlans: PlanRow[] | null = null;

  try {
    const { data, error } = await supabase
      .from("membership_plans")
      .select("*")
      .order("price", { ascending: true });

    if (!error && data && data.length > 0) {
      remotePlans = data.map((p: any) => {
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
          ...p,
          benefits: benefitsArr,
        } as PlanRow;
      });
    }
  } catch (err) {
    console.warn("Supabase fetch membership_plans failed:", err);
  }

  let localPlans: PlanRow[] | null = null;
  const localStr = typeof window !== "undefined" ? localStorage.getItem("teman_pulih_membership_plans") : null;
  if (localStr) {
    try {
      const parsed = JSON.parse(localStr);
      if (Array.isArray(parsed)) {
        localPlans = parsed;
      }
    } catch (e) {
      console.error("Parse local membership plans error:", e);
    }
  }

  let merged: PlanRow[];

  if (localPlans !== null) {
    merged = [...localPlans];
  } else if (remotePlans && remotePlans.length > 0) {
    merged = [...remotePlans];
  } else {
    merged = [...DEFAULT_PLANS];
  }

  if (onlyActive) {
    merged = merged.filter((p) => p.is_active);
  }

  merged.sort((a, b) => (a.order_index || a.price || 0) - (b.order_index || b.price || 0));
  return merged;
}
