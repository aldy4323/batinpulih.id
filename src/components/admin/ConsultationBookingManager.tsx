import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  UserCheck,
  Sparkles,
  Layers,
  FileText,
  Clock,
  CheckCircle2,
  MessageCircleHeart,
} from "lucide-react";
import { formatRupiah } from "@/lib/mayar";
import { BookingListTable, type BookingRow } from "./consultation/BookingListTable";
import { ProgramCatalogCMS, type ProgramRow } from "./consultation/ProgramCatalogCMS";

export function ConsultationBookingManager() {
  const [activeSubTab, setActiveSubTab] = useState<"bookings" | "cms">("bookings");

  // Quick stats query for header summary KPI
  const { data: bookings } = useQuery({
    queryKey: ["admin-consultation-bookings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("consultation_bookings")
        .select(
          "*, profiles(full_name, email), consultation_programs(title, price, normal_price, duration_text, platform_text)",
        )
        .order("created_at", { ascending: false });
      if (!error && data) return data as unknown as BookingRow[];
      return [] as BookingRow[];
    },
  });

  const { data: programs } = useQuery({
    queryKey: ["admin-consultation-programs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("consultation_programs")
        .select("*")
        .order("order_index", { ascending: true });
      if (!error && data) return data as ProgramRow[];
      return [] as ProgramRow[];
    },
  });

  const totalBookingsCount = bookings?.length || 0;
  const newFollowUpCount = bookings?.filter((b) => b.follow_up_status === "new").length || 0;
  const paidBookingsCount = bookings?.filter((b) => b.payment_status === "paid").length || 0;
  const estimatedPaidRevenue =
    bookings
      ?.filter((b) => b.payment_status === "paid")
      .reduce((sum, b) => sum + (b.consultation_programs?.price || 0), 0) || 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header & Sub-Tab Navigation */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/70 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-soft text-primary">
              <MessageCircleHeart className="h-4 w-4" />
            </span>
            <h1 className="font-display text-xl font-bold text-foreground">
              Konsultasi Privat 1-on-1 & CMS Program
            </h1>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Kelola data reservasi bimbingan privat 1-on-1 client, kirim follow-up WA, serta kelola
            paket program yang tampil pada dashboard users.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-1.5 bg-muted p-1 rounded-full text-xs font-semibold">
            <button
              onClick={() => setActiveSubTab("bookings")}
              className={`rounded-full px-4 py-1.5 transition flex items-center gap-1.5 ${
                activeSubTab === "bookings"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Tracking Booking ({totalBookingsCount})</span>
            </button>
            <button
              onClick={() => setActiveSubTab("cms")}
              className={`rounded-full px-4 py-1.5 transition flex items-center gap-1.5 ${
                activeSubTab === "cms"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>CMS Program 1-on-1 ({programs?.length || 0})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summary Metrics KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Total Booking</span>
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <p className="font-display text-2xl font-bold text-foreground mt-2">
            {totalBookingsCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Reservasi masuk all-time</p>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 shadow-sm">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-xs font-semibold">Perlu Follow-up</span>
            <Clock className="h-4 w-4" />
          </div>
          <p className="font-display text-2xl font-bold text-amber-600 mt-2">{newFollowUpCount}</p>
          <p className="text-[11px] text-amber-600/80 mt-0.5">Status: BARU (New)</p>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 shadow-sm">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-xs font-semibold">Booking Lunas (Paid)</span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="font-display text-2xl font-bold text-emerald-600 mt-2">
            {paidBookingsCount}
          </p>
          <p className="text-[11px] text-emerald-600/80 mt-0.5">
            Est. {formatRupiah(estimatedPaidRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 shadow-sm">
          <div className="flex items-center justify-between text-primary">
            <span className="text-xs font-semibold">Program Live CMS</span>
            <Sparkles className="h-4 w-4" />
          </div>
          <p className="font-display text-2xl font-bold text-primary mt-2">
            {programs?.filter((p) => p.is_active).length || 0}
          </p>
          <p className="text-[11px] text-primary/80 mt-0.5">Paket aktif di client side</p>
        </div>
      </div>

      {/* Main Active Sub-Tab View */}
      {activeSubTab === "bookings" ? <BookingListTable /> : <ProgramCatalogCMS />}
    </div>
  );
}
