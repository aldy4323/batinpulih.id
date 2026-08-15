import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Bell, PartyPopper, Phone, MessageCircleHeart } from "lucide-react";

export type ActivePaidBooking = {
  id: string;
  user_id: string;
  preferred_date: string;
  preferred_time_slot: string;
  phone_number: string;
  payment_status: string;
  follow_up_status: "new" | "contacted_wa" | "completed" | string;
  created_at: string;
  consultation_programs?: {
    title: string;
  } | null;
};

export function ConsultationBookingNotificationSection() {
  const { user } = useAuth();
  const qc = useQueryClient();

  useEffect(() => {
    if (!user?.id) return;

    const handleRefresh = () => {
      qc.invalidateQueries({ queryKey: ["dashboard-active-paid-bookings", user.id] });
    };

    window.addEventListener("teman_pulih_user_history_updated", handleRefresh);
    window.addEventListener("storage", handleRefresh);

    const channel = supabase
      .channel(`dashboard-bookings-${user.id}`)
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
      window.removeEventListener("batin_pulih_user_history_updated", handleRefresh);
      window.removeEventListener("storage", handleRefresh);
      supabase.removeChannel(channel);
    };
  }, [user?.id, qc]);

  const { data: activeBookings } = useQuery({
    queryKey: ["dashboard-active-paid-bookings", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user?.id) return [];

      try {
        const { data, error } = await supabase
          .from("consultation_bookings")
          .select("*, consultation_programs(title)")
          .eq("user_id", user.id)
          .eq("payment_status", "paid")
          .order("created_at", { ascending: false });

        if (!error && data) {
          // Filter out completed ones (completed = notification disappears)
          return data.filter((b: any) => b.follow_up_status !== "completed") as ActivePaidBooking[];
        }
      } catch (e) {
        console.warn("Supabase active paid bookings error:", e);
      }
      return [];
    },
  });

  if (!activeBookings || activeBookings.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {activeBookings.map((booking) => {
        const programTitle = booking.consultation_programs?.title || "Private Konsultasi 1-on-1";
        const isContactedWa = booking.follow_up_status === "contacted_wa";

        return (
          <div
            key={booking.id}
            className={`relative overflow-hidden rounded-3xl p-5 sm:p-6 transition-all border shadow-xs ${
              isContactedWa
                ? "bg-teal-500/10 border-teal-500/30 text-teal-950 dark:text-teal-100"
                : "bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-100"
            }`}
          >
            {/* Upper Content */}
            <div className="flex items-start gap-3.5">
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${
                  isContactedWa
                    ? "bg-teal-500/20 text-teal-700 dark:text-teal-300"
                    : "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                }`}
              >
                {isContactedWa ? (
                  <Bell className="h-5 w-5" />
                ) : (
                  <PartyPopper className="h-5 w-5" />
                )}
              </span>

              <div className="space-y-1 flex-1 min-w-0">
                <h3 className="font-display font-bold text-sm sm:text-base leading-snug">
                  {isContactedWa ? (
                    <>🗓️ Tim Batin Pulih Sudah Menghubungi Kamu!</>
                  ) : (
                    <>✅ Private Konsultasi "{programTitle}" Sudah Dibayar!</>
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {isContactedWa
                    ? "Pastikan kamu sudah mendapatkan konfirmasi jadwal sesi konsultasinya. Bersiaplah untuk sesi pemulihan yang bermakna! 💚"
                    : "Kami pihak dari Batin Pulih akan menghubungi kamu lewat WhatsApp. Pastikan nomor WhatsApp kamu aktif namun jika ada kendala bisa langsung hubungi WhatsApp: 0878-5808-7062."}
                </p>
              </div>
            </div>

            {/* Bottom WA Contact Card Bar matching screenshot */}
            <div
              className={`mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl p-3 sm:px-4 sm:py-3 border ${
                isContactedWa
                  ? "bg-teal-500/10 border-teal-500/20"
                  : "bg-emerald-500/10 border-emerald-500/20"
              }`}
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
                <MessageCircleHeart className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {isContactedWa
                    ? "Jika ada kendala, hubungi langsung:"
                    : "Jika ada kendala, bisa langsung hubungi WhatsApp:"}
                </span>
              </div>

              <a
                href="https://wa.me/6287858087062"
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-4 py-2 transition shadow-xs active:scale-95 shrink-0"
              >
                <Phone className="h-4 w-4" />
                <span>WA: 0878-5808-7062</span>
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}
