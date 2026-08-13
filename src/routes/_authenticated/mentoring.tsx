import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { MessageCircleHeart, CheckCircle2, Phone, Video, Clock, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { formatRupiah, validateAndCompleteMayarTransaction, syncLatestUserMembership, notifyPaymentSuccessOnce } from "@/lib/mayar";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/mentoring")({
  head: () => ({
    meta: [
      { title: "Private 1-on-1 Konsultasi — Teman Pulih" },
      { name: "description", content: "Pendampingan privat 1-on-1 bersama Certified Coach & Clinical Hypnotherapist Teman Pulih." },
      { property: "og:title", content: "Private 1-on-1 Konsultasi — Teman Pulih" },
      { property: "og:description", content: "Pendampingan privat untuk pemulihan yang lebih dalam." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MentoringPage,
});

type Program = {
  id: string;
  slug: string;
  title: string;
  badge_tag: string | null;
  price: number;
  normal_price: number;
  duration_text: string;
  platform_text: string;
  benefits: string[];
  is_active?: boolean;
};

const DEFAULT_PROGRAMS: Program[] = [
  {
    id: "p1",
    slug: "kejelasan-pernikahan",
    title: "💛 Konsultasi Kejelasan Pernikahan",
    badge_tag: null,
    price: 299000,
    normal_price: 1000000,
    duration_text: "⏱ 45–60 Menit",
    platform_text: "WhatsApp Call",
    benefits: [
      "Membahas masalah lebih mendalam",
      "Mendapat kejelasan arah dan langkah selanjutnya",
      "Membantu melepaskan beban emosi agar hati lebih tenang",
    ],
    is_active: true,
  },
  {
    id: "p2",
    slug: "deep-healing-session",
    title: "🌸 Deep Healing Session",
    badge_tag: "Banyak Dipilih",
    price: 349000,
    normal_price: 1500000,
    duration_text: "⏱ 90 Menit",
    platform_text: "Zoom / WhatsApp Call",
    benefits: [
      "Menggali akar luka batin",
      "Sesi emotional healing yang lebih mendalam",
      "Menyusun langkah pemulihan yang tepat",
      "Memutus pola perselingkuhan",
      "Menghadapi Narsistic",
      "Mendapatkan keputusan terbaik dalam pernikahan",
    ],
    is_active: true,
  },
];

export function MentoringPage() {
  const { user } = useAuth();
  const qc = useQueryClient();

  // Auto-validate payment redirect & sync consultation booking status from Mayar gateway
  useEffect(() => {
    if (!user?.id) return;

    const urlParams = new URLSearchParams(window.location.search);
    const paymentStatus = urlParams.get("payment");
    const txId = urlParams.get("txId");

    void (async () => {
      if (txId && (paymentStatus === "success" || paymentStatus === "paid")) {
        const updatedTx = await validateAndCompleteMayarTransaction(txId, { forceCheck: true });
        if (updatedTx) {
          notifyPaymentSuccessOnce(
            updatedTx.id || txId,
            "✅ Pembayaran Konsultasi Privat Berhasil! Status otomatis terverifikasi PAID / LUNAS. Tim Teman Pulih akan segera menghubungi kamu via WhatsApp."
          );
          qc.invalidateQueries({ queryKey: ["my-consultation-bookings"] });
          qc.invalidateQueries({ queryKey: ["user-combined-history", user.id] });
          qc.invalidateQueries({ queryKey: ["admin-consultation-bookings"] });
        }
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      // Automatically sync all pending consultation transactions with Mayar API
      const updated = await syncLatestUserMembership(user.id);
      if (updated) {
        qc.invalidateQueries({ queryKey: ["my-consultation-bookings"] });
        qc.invalidateQueries({ queryKey: ["user-combined-history", user.id] });
      }
    })();
  }, [user?.id, qc]);

  // Listen for admin program updates (Realtime Supabase + Local Events)
  useEffect(() => {
    const handler = () => {
      qc.invalidateQueries({ queryKey: ["consultation-programs"] });
    };
    window.addEventListener("teman_pulih_programs_updated", handler);
    window.addEventListener("storage", handler);

    // Supabase Realtime subscription
    const channel = supabase
      .channel("public:consultation_programs_mentoring")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "consultation_programs" },
        () => {
          qc.invalidateQueries({ queryKey: ["consultation-programs"] });
        }
      )
      .subscribe();

    return () => {
      window.removeEventListener("teman_pulih_programs_updated", handler);
      window.removeEventListener("storage", handler);
      supabase.removeChannel(channel);
    };
  }, [qc]);

  // Fetch active programs from database and localStorage
  const { data: dbPrograms } = useQuery({
    queryKey: ["consultation-programs"],
    queryFn: async () => {
      let remoteData: Program[] | null = null;
      try {
        const { data, error } = await supabase
          .from("consultation_programs")
          .select("*")
          .order("order_index", { ascending: true });

        if (!error && data) {
          remoteData = data as Program[];
        }
      } catch (err) {
        console.warn("Supabase consultation-programs error:", err);
      }

      // Check local storage
      let localProgs: Program[] | null = null;
      const localStr = localStorage.getItem("teman_pulih_consultation_programs");
      if (localStr !== null) {
        try {
          const parsed = JSON.parse(localStr);
          if (Array.isArray(parsed)) {
            localProgs = parsed as Program[];
          }
        } catch (e) {
          console.error(e);
        }
      }

      let finalProgs: Program[];

      if (remoteData && remoteData.length > 0) {
        finalProgs = remoteData;
        localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(finalProgs));
      } else if (localProgs !== null) {
        finalProgs = localProgs;
      } else {
        finalProgs = [...DEFAULT_PROGRAMS];
        localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(finalProgs));
      }

      // Filter active items only for user view
      const activePrograms = finalProgs.filter((p: any) => p.is_active !== false);

      // Sort by order_index if present
      activePrograms.sort((a: any, b: any) => (a.order_index || 0) - (b.order_index || 0));

      return activePrograms;
    },
  });

  const programs = dbPrograms || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3.5 py-1 text-xs font-semibold text-primary">
          <MessageCircleHeart className="h-4 w-4" /> Mentoring Gateway 1-on-1
        </span>
        <h1 className="font-display text-2xl font-bold sm:text-4xl text-foreground">
          Sesi Pendampingan Privat 1-on-1
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Temukan kembali ketenangan hati, kejelasan arah, dan pemulihan luka emosional secara mendalam bersama Professional Certified Hypnotherapist & Life Coach.
        </p>
      </header>

      {/* Program Selection Grid */}
      <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
        {programs.map((prog) => {
          const isPopular = prog.badge_tag === "Banyak Dipilih";

          return (
            <div
              key={prog.id}
              className={`relative flex flex-col justify-between rounded-3xl border p-6 sm:p-8 transition shadow-sm hover:shadow-md ${
                isPopular
                  ? "border-primary bg-primary-soft/20 ring-2 ring-primary/20"
                  : "border-border/70 bg-card"
              }`}
            >
              {prog.badge_tag && (
                <span className="absolute -top-3.5 right-6 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow-sm">
                  {prog.badge_tag}
                </span>
              )}

              <div>
                <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
                  {prog.title}
                </h2>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold text-foreground">
                    {formatRupiah(prog.price)}
                  </span>
                  {prog.normal_price > prog.price && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatRupiah(prog.normal_price)}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-muted-foreground">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1">
                    <Clock className="h-3.5 w-3.5 text-primary" /> {prog.duration_text}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1">
                    {prog.platform_text.includes("Zoom") ? <Video className="h-3.5 w-3.5 text-primary" /> : <Phone className="h-3.5 w-3.5 text-primary" />}
                    {prog.platform_text}
                  </span>
                </div>

                <hr className="my-6 border-border/60" />

                <ul className="space-y-3 text-xs sm:text-sm text-foreground">
                  {Array.isArray(prog.benefits) &&
                    prog.benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                </ul>
              </div>

              <Link
                to="/booking-konsultasi"
                search={{ program: prog.slug }}
              >
                <Button
                  className="mt-8 w-full rounded-full py-6 font-semibold text-sm shadow-md"
                >
                  Pilih Program Ini
                </Button>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Trust Banner */}
      <div className="max-w-4xl mx-auto rounded-2xl border border-primary/20 bg-primary-soft/30 p-4 text-center text-xs font-semibold text-primary flex items-center justify-center gap-2">
        <Lock className="h-4 w-4" />
        <span>🔒 Semua sesi bersifat privat, aman, dan rahasia.</span>
      </div>
    </div>
  );
}
