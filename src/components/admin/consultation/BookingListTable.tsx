import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  MessageCircle,
  CheckCircle2,
  Clock,
  Phone,
  Search,
  Filter,
  Eye,
  RefreshCw,
  Video,
  FileText,
  Shield,
} from "lucide-react";
import { toast } from "sonner";
import { formatRupiah } from "@/lib/mayar";

export type BookingRow = {
  id: string;
  user_id: string;
  program_id: string | null;
  preferred_date: string;
  preferred_time_slot: string;
  phone_number: string;
  client_notes: string | null;
  payment_status: "pending" | "paid" | "failed";
  follow_up_status: "new" | "contacted_wa" | "completed";
  created_at: string;
  profiles?: { full_name: string | null; email: string | null } | null;
  consultation_programs?: {
    title: string;
    price: number;
    normal_price?: number;
    duration_text?: string;
    platform_text?: string;
  } | null;
};

export function BookingListTable() {
  const qc = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterFollowUp, setFilterFollowUp] = useState<
    "all" | "new" | "contacted_wa" | "completed"
  >("all");
  const [filterPayment, setFilterPayment] = useState<"all" | "paid" | "pending" | "failed">("all");

  const [selectedBooking, setSelectedBooking] = useState<BookingRow | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Fetch Bookings
  const {
    data: bookings,
    isLoading: loadingBookings,
    isRefetching: refetchingBookings,
    refetch: refetchBookings,
  } = useQuery({
    queryKey: ["admin-consultation-bookings"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("consultation_bookings")
          .select(
            "*, profiles(full_name, email), consultation_programs(title, price, normal_price, duration_text, platform_text)",
          )
          .order("created_at", { ascending: false });

        if (!error && data) {
          localStorage.setItem("batin_pulih_consultation_bookings", JSON.stringify(data));
          return data as unknown as BookingRow[];
        }
      } catch (err) {
        console.warn("Supabase bookings fetch failed:", err);
      }

      const localStr = localStorage.getItem("batin_pulih_consultation_bookings");
      if (localStr) {
        try {
          return JSON.parse(localStr) as BookingRow[];
        } catch (e) {
          console.error("Parse local bookings error:", e);
        }
      }
      return [] as BookingRow[];
    },
  });

  const filteredBookings = (bookings || []).filter((b) => {
    const matchesSearch =
      !searchQuery ||
      (b.profiles?.full_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.profiles?.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.phone_number || "").includes(searchQuery) ||
      (b.consultation_programs?.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.client_notes || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFollowUp = filterFollowUp === "all" || b.follow_up_status === filterFollowUp;
    const matchesPayment = filterPayment === "all" || b.payment_status === filterPayment;

    return matchesSearch && matchesFollowUp && matchesPayment;
  });

  const handleUpdateFollowUpStatus = async (
    bookingId: string,
    status: "new" | "contacted_wa" | "completed",
  ) => {
    const { error } = await supabase
      .from("consultation_bookings")
      .update({ follow_up_status: status })
      .eq("id", bookingId);

    if (error) {
      toast.error("Gagal mengupdate status follow-up.");
      return;
    }
    toast.success(`Status follow-up diperbarui ke ${status.toUpperCase()}`);
    qc.invalidateQueries({ queryKey: ["admin-consultation-bookings"] });
    qc.invalidateQueries({ queryKey: ["admin-badge-leads"] });
  };

  const handleTogglePaymentStatus = async (booking: BookingRow) => {
    const newStatus = booking.payment_status === "paid" ? "pending" : "paid";
    const { error } = await supabase
      .from("consultation_bookings")
      .update({ payment_status: newStatus })
      .eq("id", booking.id);

    if (error) {
      toast.error("Gagal mengubah status pembayaran.");
      return;
    }
    toast.success(`Status pembayaran diperbarui ke ${newStatus.toUpperCase()}`);
    qc.invalidateQueries({ queryKey: ["admin-consultation-bookings"] });
  };

  const handleOpenDirectWhatsApp = (booking: BookingRow) => {
    const clientName = booking.profiles?.full_name || "Kak";
    const programTitle = booking.consultation_programs?.title || "Konsultasi Privat 1-on-1";
    const cleanPhone = booking.phone_number.replace(/\D/g, "");
    const formattedPhone = cleanPhone.startsWith("0") ? "62" + cleanPhone.slice(1) : cleanPhone;

    const message = encodeURIComponent(
      `Halo Kak ${clientName}, salam hangat dari Tim Pendamping Batin Pulih 🌿\n\n` +
        `Kami menerima konfirmasi booking untuk sesi *${programTitle}*.\n` +
        `• Tanggal Sesi: *${booking.preferred_date}*\n` +
        `• Jam Sesi: *${booking.preferred_time_slot}*\n` +
        `• Status Bayar: *${booking.payment_status.toUpperCase()}*\n\n` +
        `Apakah waktu di atas sudah sesuai? Tim Certified Coach & Hypnotherapist kami siap mendampingi sesi pemulihan Kakak. 😊`,
    );

    const waUrl = `https://wa.me/${formattedPhone}?text=${message}`;
    window.open(waUrl, "_blank");

    if (booking.follow_up_status === "new") {
      void handleUpdateFollowUpStatus(booking.id, "contacted_wa");
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl border border-border/70 bg-card p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama client, email, WA, atau paket..."
              className="pl-9 h-9 text-xs rounded-xl"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-muted/60 p-1 rounded-xl text-xs">
            <Filter className="h-3.5 w-3.5 text-muted-foreground ml-1.5" />
            <select
              value={filterFollowUp}
              onChange={(e) => setFilterFollowUp(e.target.value as any)}
              className="bg-transparent text-xs font-semibold text-foreground focus:outline-none cursor-pointer pr-2"
            >
              <option value="all">Semua Status WA</option>
              <option value="new">🆕 BARU (Perlu WA)</option>
              <option value="contacted_wa">💬 Sudah di-WA</option>
              <option value="completed">✅ Selesai Konsultasi</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-muted/60 p-1 rounded-xl text-xs">
            <select
              value={filterPayment}
              onChange={(e) => setFilterPayment(e.target.value as any)}
              className="bg-transparent text-xs font-semibold text-foreground focus:outline-none cursor-pointer pr-2"
            >
              <option value="all">Semua Bayar</option>
              <option value="paid">💚 LUNAS (Paid)</option>
              <option value="pending">⏳ Menunggu (Pending)</option>
            </select>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetchBookings()}
          disabled={refetchingBookings}
          className="rounded-full text-xs shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${refetchingBookings ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Bookings Table */}
      <div className="w-full overflow-x-auto rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[850px] text-left text-xs">
          <thead className="border-b border-border/70 bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Client / Pengguna</th>
              <th className="px-4 py-3 font-semibold">Paket Program</th>
              <th className="px-4 py-3 font-semibold">Jadwal Sesi</th>
              <th className="px-4 py-3 font-semibold">Kontak WA</th>
              <th className="px-4 py-3 font-semibold">Status Bayar</th>
              <th className="px-4 py-3 font-semibold">Status Follow-up</th>
              <th className="px-4 py-3 font-semibold text-right">Aksi direct</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {loadingBookings && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-muted-foreground">
                  Memuat data booking bimbingan privat…
                </td>
              </tr>
            )}
            {filteredBookings.length === 0 && !loadingBookings && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-muted-foreground">
                  Tidak ada data booking yang sesuai filter.
                </td>
              </tr>
            )}
            {filteredBookings.map((b) => (
              <tr key={b.id} className="transition hover:bg-muted/40">
                <td className="px-4 py-3 font-semibold text-foreground">
                  <div className="flex flex-col">
                    <span className="text-foreground">
                      {b.profiles?.full_name || "Client Anonim"}
                    </span>
                    <span className="text-[11px] text-muted-foreground font-normal">
                      {b.profiles?.email || "—"}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col">
                    <span className="font-semibold text-primary">
                      {b.consultation_programs?.title || "Konsultasi Privat 1-on-1"}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {b.consultation_programs?.price
                        ? formatRupiah(b.consultation_programs.price)
                        : "Sesuai Paket"}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 font-medium">
                  <div className="flex flex-col text-foreground">
                    <span>📅 {b.preferred_date}</span>
                    <span className="text-[11px] text-muted-foreground">
                      ⏰ Slot: {b.preferred_time_slot}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 font-medium">
                  <a
                    href={`tel:${b.phone_number}`}
                    className="inline-flex items-center gap-1 text-emerald-600 hover:underline font-mono"
                  >
                    <Phone className="h-3 w-3" /> {b.phone_number}
                  </a>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleTogglePaymentStatus(b)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition flex items-center gap-1 ${
                      b.payment_status === "paid"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    }`}
                    title="Klik untuk ubah status bayar"
                  >
                    {b.payment_status === "paid" ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {b.payment_status.toUpperCase()}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={b.follow_up_status}
                    onChange={(e) => handleUpdateFollowUpStatus(b.id, e.target.value as any)}
                    className={`rounded-xl border p-1 text-[11px] font-bold focus:outline-none cursor-pointer ${
                      b.follow_up_status === "new"
                        ? "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                        : b.follow_up_status === "contacted_wa"
                          ? "bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                          : "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                    }`}
                  >
                    <option value="new">🆕 BARU (Follow up)</option>
                    <option value="contacted_wa">💬 WhatsApp Dikirim</option>
                    <option value="completed">✅ Sesi Selesai</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      size="sm"
                      onClick={() => handleOpenDirectWhatsApp(b)}
                      className="rounded-full text-[11px] h-7 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-1 px-2.5"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> WA Client
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setSelectedBooking(b);
                        setDetailModalOpen(true);
                      }}
                      className="rounded-full h-7 w-7 p-0"
                      title="Lihat Detail Intake Client"
                    >
                      <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Booking Intake Detail Modal */}
      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-display font-bold text-foreground flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" /> Detail Intake Booking Client
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Rincian reservasi jadwal dan catatan kebutuhan konsultasi 1-on-1.
            </DialogDescription>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-4 text-xs mt-2">
              <div className="rounded-2xl border border-border/80 bg-muted/40 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground text-sm">
                    {selectedBooking.profiles?.full_name || "Client Anonim"}
                  </span>
                  <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary">
                    {selectedBooking.payment_status.toUpperCase()}
                  </span>
                </div>
                <p className="text-muted-foreground">
                  📧 Email: {selectedBooking.profiles?.email || "—"}
                </p>
                <p className="text-muted-foreground">📱 WhatsApp: {selectedBooking.phone_number}</p>
              </div>

              <div className="rounded-2xl border border-border/80 bg-card p-3.5 space-y-1.5">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase">
                  Program & Jadwal:
                </span>
                <p className="font-bold text-primary text-sm">
                  {selectedBooking.consultation_programs?.title || "Konsultasi Privat 1-on-1"}
                </p>
                <div className="flex items-center gap-3 text-muted-foreground font-medium pt-1">
                  <span>📅 {selectedBooking.preferred_date}</span>
                  <span>⏰ Slot: {selectedBooking.preferred_time_slot}</span>
                </div>
                {selectedBooking.consultation_programs?.platform_text && (
                  <p className="text-muted-foreground flex items-center gap-1 pt-0.5">
                    <Video className="h-3 w-3 text-primary" />{" "}
                    {selectedBooking.consultation_programs.platform_text}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-border/80 bg-card p-3.5 space-y-1">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase flex items-center gap-1">
                  <Shield className="h-3 w-3 text-primary" /> Catatan Keluhan & Kebutuhan Client:
                </span>
                <p className="text-foreground leading-relaxed italic bg-muted/30 p-2.5 rounded-xl border border-border/40 mt-1">
                  "
                  {selectedBooking.client_notes ||
                    "Tidak ada catatan khusus yang diisi client saat booking."}
                  "
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setDetailModalOpen(false)}
                  className="rounded-full text-xs"
                >
                  Tutup
                </Button>
                <Button
                  onClick={() => {
                    setDetailModalOpen(false);
                    handleOpenDirectWhatsApp(selectedBooking);
                  }}
                  className="rounded-full text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Buka WhatsApp Client
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
