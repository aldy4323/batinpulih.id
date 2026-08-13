import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Phone,
  Video,
  QrCode,
  Building2,
  Wallet,
  ShieldCheck,
  Lock,
  MessageCircleHeart,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  createMayarTransaction,
  formatRupiah,
  validateAndCompleteMayarTransaction,
  syncLatestUserMembership,
  notifyPaymentSuccessOnce,
} from "@/lib/mayar";
import { useAuth } from "@/hooks/useAuth";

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

const TIME_SLOTS = [
  "09:00 - 10:00 WIB",
  "11:00 - 12:00 WIB",
  "14:00 - 15:00 WIB",
  "16:00 - 17:00 WIB",
  "19:30 - 20:30 WIB",
];

export const Route = createFileRoute("/_authenticated/booking-konsultasi")({
  validateSearch: (search: Record<string, unknown>) => ({
    program: (search.program as string) || "",
  }),
  head: () => ({
    meta: [
      { title: "Booking Konsultasi — Teman Pulih" },
      {
        name: "description",
        content:
          "Isi formulir booking konsultasi privat 1-on-1 bersama Teman Pulih.",
      },
      {
        property: "og:title",
        content: "Booking Konsultasi — Teman Pulih",
      },
      {
        property: "og:description",
        content:
          "Formulir booking pendampingan privat untuk pemulihan yang lebih dalam.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BookingKonsultasiPage,
});

function BookingKonsultasiPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { program: programSlug } = Route.useSearch();

  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[0]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Auto-validate payment redirect & sync consultation booking status from Mayar gateway
  useEffect(() => {
    if (!user?.id) return;

    const urlParams = new URLSearchParams(window.location.search);
    const paymentStatus = urlParams.get("payment");
    const txId = urlParams.get("txId");

    void (async () => {
      if (txId && (paymentStatus === "success" || paymentStatus === "paid")) {
        const updatedTx = await validateAndCompleteMayarTransaction(txId, {
          forceCheck: true,
        });
        if (updatedTx) {
          notifyPaymentSuccessOnce(
            updatedTx.id || txId,
            "✅ Pembayaran Konsultasi Privat Berhasil! Status otomatis terverifikasi PAID / LUNAS. Tim Teman Pulih akan segera menghubungi kamu via WhatsApp."
          );
          qc.invalidateQueries({ queryKey: ["my-consultation-bookings"] });
          qc.invalidateQueries({
            queryKey: ["user-combined-history", user.id],
          });
          qc.invalidateQueries({ queryKey: ["admin-consultation-bookings"] });
        }
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname
        );
      }

      // Automatically sync all pending consultation transactions with Mayar API
      const updated = await syncLatestUserMembership(user.id);
      if (updated) {
        qc.invalidateQueries({ queryKey: ["my-consultation-bookings"] });
        qc.invalidateQueries({
          queryKey: ["user-combined-history", user.id],
        });
      }
    })();
  }, [user?.id, qc]);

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

      let localProgs: Program[] | null = null;
      const localStr = localStorage.getItem(
        "teman_pulih_consultation_programs"
      );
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
        localStorage.setItem(
          "teman_pulih_consultation_programs",
          JSON.stringify(finalProgs)
        );
      } else if (localProgs !== null) {
        finalProgs = localProgs;
      } else {
        finalProgs = [...DEFAULT_PROGRAMS];
        localStorage.setItem(
          "teman_pulih_consultation_programs",
          JSON.stringify(finalProgs)
        );
      }

      const activePrograms = finalProgs.filter(
        (p: any) => p.is_active !== false
      );
      activePrograms.sort(
        (a: any, b: any) => (a.order_index || 0) - (b.order_index || 0)
      );

      return activePrograms;
    },
  });

  const programs = dbPrograms || [];

  // Find the selected program by slug
  const selectedProgram =
    programs.find((p) => p.slug === programSlug) || programs[0] || null;

  const handleConfirmBooking = async () => {
    if (!selectedProgram) return;
    if (!preferredDate) {
      toast.error("Pilih preferensi tanggal konsultasi terlebih dahulu.");
      return;
    }
    if (!phoneNumber || phoneNumber.trim().length < 9) {
      toast.error("Masukkan nomor WhatsApp aktif untuk koordinasi sesi.");
      return;
    }

    setSubmitting(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      toast.error("Sesi telah berakhir. Silakan login kembali.");
      setSubmitting(false);
      return;
    }

    try {
      let bookingId = `book_${Date.now()}`;
      const bookingRecord = {
        id: bookingId,
        user_id: userData.user.id,
        program_id:
          selectedProgram.id.startsWith("p") ||
          selectedProgram.id.startsWith("prog_")
            ? null
            : selectedProgram.id,
        preferred_date: preferredDate,
        preferred_time_slot: preferredTimeSlot,
        phone_number: phoneNumber.trim(),
        client_notes: notes.trim(),
        payment_status: "pending" as const,
        follow_up_status: "new" as const,
        created_at: new Date().toISOString(),
        profiles: {
          full_name:
            userData.user.user_metadata?.full_name ||
            userData.user.email?.split("@")[0] ||
            "Client",
          email: userData.user.email,
        },
        consultation_programs: {
          title: selectedProgram.title,
          price: selectedProgram.price,
          normal_price: selectedProgram.normal_price,
          duration_text: selectedProgram.duration_text,
          platform_text: selectedProgram.platform_text,
        },
      };

      // 1. Create Consultation Booking Record in Supabase
      try {
        const { data: booking, error: bErr } = await supabase
          .from("consultation_bookings")
          .insert({
            user_id: userData.user.id,
            program_id:
              selectedProgram.id.startsWith("p") ||
              selectedProgram.id.startsWith("prog_")
                ? null
                : selectedProgram.id,
            preferred_date: preferredDate,
            preferred_time_slot: preferredTimeSlot,
            phone_number: phoneNumber.trim(),
            client_notes: notes.trim(),
            payment_status: "pending",
            follow_up_status: "new",
          })
          .select("*")
          .single();

        if (!bErr && booking) {
          bookingId = booking.id;
          bookingRecord.id = bookingId;
        }
      } catch (dbErr) {
        console.warn("Supabase booking insert warning:", dbErr);
      }

      // Save to local storage cache
      const localBookingsStr = localStorage.getItem(
        "teman_pulih_consultation_bookings"
      );
      const localBookings = localBookingsStr
        ? JSON.parse(localBookingsStr)
        : [];
      localStorage.setItem(
        "teman_pulih_consultation_bookings",
        JSON.stringify([bookingRecord, ...localBookings])
      );

      // 2. Generate Transaction & Mayar Payment Link
      const res = await createMayarTransaction({
        userId: userData.user.id,
        itemType: "consultation_1on1",
        referenceId: bookingId,
        amount: selectedProgram.price,
        customerName:
          userData.user.user_metadata?.full_name ||
          userData.user.email?.split("@")[0] ||
          "Client",
        customerEmail: userData.user.email || "",
        customerPhone: phoneNumber.trim(),
      });

      // 3. Format WhatsApp direct link as backup
      const waText = encodeURIComponent(
        `Halo Tim Teman Pulih, saya telah mengajukan reservasi Konsultasi Privat 1-on-1.\n\n` +
          `• Program: ${selectedProgram.title}\n` +
          `• Tanggal: ${preferredDate}\n` +
          `• Jam: ${preferredTimeSlot}\n` +
          `• No. WA: ${phoneNumber}\n` +
          `• Catatan: ${notes.trim() || "-"}`
      );
      const waUrl = `https://wa.me/6281234567890?text=${waText}`;

      setNotes("");
      toast.success(
        "Booking berhasil dibuat! Membuka halaman pembayaran..."
      );
      window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
      qc.invalidateQueries({ queryKey: ["my-consultation-bookings"] });
      qc.invalidateQueries({ queryKey: ["admin-consultation-bookings"] });

      // Redirect to payment URL
      window.location.href = res.paymentUrl || waUrl;
    } catch (err: any) {
      console.error(err);
      toast.error(
        err?.message || "Gagal memproses booking. Silakan coba lagi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!selectedProgram) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <p className="text-muted-foreground text-sm">
          Program tidak ditemukan.
        </p>
        <Button
          variant="outline"
          onClick={() => navigate({ to: "/mentoring" })}
          className="rounded-full"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali ke Mentoring
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-8">
      {/* Back Navigation */}
      <button
        onClick={() => navigate({ to: "/mentoring" })}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
        Kembali ke Pilihan Program
      </button>

      {/* Page Header */}
      <div className="space-y-2">
        <h1 className="font-display text-xl sm:text-2xl font-bold text-foreground">
          Konfirmasi Booking {selectedProgram.title}
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          Isi preferensi jadwal dan nomor WhatsApp aktif kamu untuk memproses
          konsultasi.
        </p>
      </div>

      {/* Selected Program Summary Card */}
      <div className="rounded-2xl border border-primary/20 bg-primary-soft/10 p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-foreground">
              {selectedProgram.title}
            </h2>
            <div className="mt-1 flex flex-wrap gap-2 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1 rounded-lg bg-muted px-2 py-0.5">
                <Clock className="h-3 w-3 text-primary" />{" "}
                {selectedProgram.duration_text}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-muted px-2 py-0.5">
                {selectedProgram.platform_text.includes("Zoom") ? (
                  <Video className="h-3 w-3 text-primary" />
                ) : (
                  <Phone className="h-3 w-3 text-primary" />
                )}
                {selectedProgram.platform_text}
              </span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="font-display text-xl font-bold text-primary">
              {formatRupiah(selectedProgram.price)}
            </span>
            {selectedProgram.normal_price > selectedProgram.price && (
              <p className="text-xs text-muted-foreground line-through">
                {formatRupiah(selectedProgram.normal_price)}
              </p>
            )}
          </div>
        </div>

        <ul className="space-y-1.5 text-xs text-foreground">
          {Array.isArray(selectedProgram.benefits) &&
            selectedProgram.benefits.map((b, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
        </ul>
      </div>

      {/* Booking Form */}
      <div className="space-y-5">
        {/* Date picker */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-primary" /> Pilih Preferensi
            Tanggal:
          </label>
          <Input
            type="date"
            value={preferredDate}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="rounded-xl text-xs"
          />
        </div>

        {/* Time slot selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-primary" /> Pilih Waktu Sesi:
          </label>
          <div className="flex flex-wrap gap-2">
            {TIME_SLOTS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPreferredTimeSlot(t)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  preferredTimeSlot === t
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-border/60"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Phone number */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            Nomor WhatsApp Aktif:
          </label>
          <Input
            type="tel"
            placeholder="Contoh: 081234567890"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="rounded-xl text-xs"
          />
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            Catatan Singkat Masalah (Opsional):
          </label>
          <Textarea
            placeholder="Ceritakan sedikit tentang situasi yang sedang kamu hadapi..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="rounded-xl text-xs"
          />
        </div>

        {/* Payment summary card */}
        <div className="rounded-2xl border border-primary/20 bg-primary-soft/20 p-4 text-xs space-y-3">
          <div className="flex items-center justify-between font-semibold border-b border-primary/10 pb-2">
            <span className="text-foreground">Total Nominal Konsultasi:</span>
            <span className="text-primary font-bold text-base">
              {formatRupiah(selectedProgram.price)}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold text-foreground flex items-center gap-1">
              <span>Metode Pembayaran Resmi (Mayar Gateway):</span>
            </p>

            <div className="grid grid-cols-3 gap-2">
              <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border/80 text-center space-y-1">
                <QrCode className="h-4 w-4 text-primary" />
                <span className="font-bold text-[10px] text-foreground">
                  QRIS
                </span>
                <span className="text-[9px] text-muted-foreground leading-tight">
                  All E-Wallet & Bank App
                </span>
              </div>

              <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border/80 text-center space-y-1">
                <Building2 className="h-4 w-4 text-primary" />
                <span className="font-bold text-[10px] text-foreground">
                  Transfer Bank
                </span>
                <span className="text-[9px] text-muted-foreground leading-tight">
                  BCA, Mandiri, BRI, BNI
                </span>
              </div>

              <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border/80 text-center space-y-1">
                <Wallet className="h-4 w-4 text-primary" />
                <span className="font-bold text-[10px] text-foreground">
                  E-Wallet
                </span>
                <span className="text-[9px] text-muted-foreground leading-tight">
                  Dana, GoPay, ShopeePay
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-emerald-500/10 p-2 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 border border-emerald-500/20 mt-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>
                Status otomatis terverifikasi{" "}
                <strong>PAID / Lunas</strong> setelah pembayaran selesai.
              </span>
            </div>
          </div>
        </div>

        {/* Submit button */}
        <Button
          onClick={() => void handleConfirmBooking()}
          disabled={submitting}
          className="w-full rounded-full py-6 font-semibold text-xs sm:text-sm shadow-md"
        >
          {submitting ? "Memproses..." : "Lanjut ke Halaman Pembayaran"}
        </Button>

        {/* Trust badge */}
        <div className="rounded-2xl border border-primary/20 bg-primary-soft/30 p-3 text-center text-xs font-semibold text-primary flex items-center justify-center gap-2">
          <Lock className="h-4 w-4" />
          <span>🔒 Semua sesi bersifat privat, aman, dan rahasia.</span>
        </div>
      </div>
    </div>
  );
}
