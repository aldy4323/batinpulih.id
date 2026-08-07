import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { MessageCircleHeart, CheckCircle2, ShieldCheck, Sparkles, Phone, Video, Calendar, Clock, Lock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { createMayarTransaction, formatRupiah } from "@/lib/mayar";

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
  {
    id: "p3",
    slug: "mentoring",
    title: "🌿 Mentoring Privat 1-on-1",
    badge_tag: null,
    price: 599000,
    normal_price: 2000000,
    duration_text: "⏱ 45–60 Menit",
    platform_text: "WhatsApp Call",
    benefits: [
      "Membahas masalah luka batin & trauma secara personal",
      "Pendampingan intensif & langkah pemulihan 30 hari",
      "Menjadikan diri Bunda sumber kekuatan & ketenangan",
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

export function MentoringPage() {
  const qc = useQueryClient();
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[0]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Listen for admin program updates
  useEffect(() => {
    const handler = () => {
      qc.invalidateQueries({ queryKey: ["consultation-programs"] });
    };
    window.addEventListener("teman_pulih_programs_updated", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("teman_pulih_programs_updated", handler);
      window.removeEventListener("storage", handler);
    };
  }, [qc]);

  // Fetch active programs from database and localStorage (merged)
  const { data: dbPrograms } = useQuery({
    queryKey: ["consultation-programs"],
    queryFn: async () => {
      let remoteData: Program[] | null = null;
      try {
        const { data, error } = await supabase
          .from("consultation_programs")
          .select("*")
          .order("order_index", { ascending: true });

        if (!error && data && data.length > 0) {
          remoteData = data as Program[];
        }
      } catch (err) {
        console.warn("Supabase consultation-programs error:", err);
      }

      // Check local storage
      let localProgs: Program[] = [];
      const localStr = localStorage.getItem("teman_pulih_consultation_programs");
      if (localStr) {
        try {
          const parsed = JSON.parse(localStr);
          if (Array.isArray(parsed) && parsed.length > 0) {
            localProgs = parsed as Program[];
          }
        } catch (e) {
          console.error(e);
        }
      }

      // Merge remote + local programs
      let mergedList: Program[] = remoteData ? [...remoteData] : [...localProgs];
      if (remoteData && localProgs.length > 0) {
        for (const lp of localProgs) {
          if (!mergedList.some((mp) => mp.slug === lp.slug || mp.id === lp.id)) {
            mergedList.push(lp);
          }
        }
      }

      if (mergedList.length === 0) {
        mergedList = [...DEFAULT_PROGRAMS];
      }

      // Filter active items only for user view
      const activePrograms = mergedList.filter((p: any) => p.is_active !== false);

      // Sort by order_index if present
      activePrograms.sort((a: any, b: any) => (a.order_index || 0) - (b.order_index || 0));

      return activePrograms;
    },
  });

  const programs = dbPrograms || DEFAULT_PROGRAMS;

  // Fetch user bookings history
  const { data: myBookings } = useQuery({
    queryKey: ["my-consultation-bookings"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("consultation_bookings")
          .select("*, consultation_programs(title)")
          .order("created_at", { ascending: false });
        if (!error && data) return data;
      } catch (e) {
        console.warn("Supabase my-consultation-bookings error:", e);
      }

      const localStr = localStorage.getItem("teman_pulih_consultation_bookings");
      if (localStr) {
        try {
          return JSON.parse(localStr);
        } catch (e) {
          console.error(e);
        }
      }
      return [];
    },
  });

  const handleSelectProgram = (program: Program) => {
    setSelectedProgram(program);
    setModalOpen(true);
  };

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
        program_id: selectedProgram.id.startsWith("p") || selectedProgram.id.startsWith("prog_") ? null : selectedProgram.id,
        preferred_date: preferredDate,
        preferred_time_slot: preferredTimeSlot,
        phone_number: phoneNumber.trim(),
        client_notes: notes.trim(),
        payment_status: "pending" as const,
        follow_up_status: "new" as const,
        created_at: new Date().toISOString(),
        profiles: {
          full_name: userData.user.user_metadata?.full_name || userData.user.email?.split("@")[0] || "Client",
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
            program_id: selectedProgram.id.startsWith("p") || selectedProgram.id.startsWith("prog_") ? null : selectedProgram.id,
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
      const localBookingsStr = localStorage.getItem("teman_pulih_consultation_bookings");
      const localBookings = localBookingsStr ? JSON.parse(localBookingsStr) : [];
      localStorage.setItem("teman_pulih_consultation_bookings", JSON.stringify([bookingRecord, ...localBookings]));

      // 2. Generate Transaction & Mayar Payment Link
      const res = await createMayarTransaction({
        userId: userData.user.id,
        itemType: "consultation_1on1",
        referenceId: bookingId,
        amount: selectedProgram.price,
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

      setModalOpen(false);
      setNotes("");
      toast.success("Booking berhasil dibuat! Membuka halaman pembayaran...");
      qc.invalidateQueries({ queryKey: ["my-consultation-bookings"] });
      qc.invalidateQueries({ queryKey: ["admin-consultation-bookings"] });

      // Open payment URL or WA fallback
      window.open(res.paymentUrl || waUrl, "_blank");
    } catch (err) {
      console.error(err);
      toast.error("Gagal memproses booking. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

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

              <Button
                onClick={() => handleSelectProgram(prog)}
                className="mt-8 w-full rounded-full py-6 font-semibold text-sm shadow-md"
              >
                Pilih Program Ini
              </Button>
            </div>
          );
        })}
      </div>

      {/* Trust Banner */}
      <div className="max-w-4xl mx-auto rounded-2xl border border-primary/20 bg-primary-soft/30 p-4 text-center text-xs font-semibold text-primary flex items-center justify-center gap-2">
        <Lock className="h-4 w-4" />
        <span>🔒 Semua sesi bersifat privat, aman, dan rahasia.</span>
      </div>

      {/* User's Consultation Bookings History */}
      {!!myBookings?.length && (
        <section className="max-w-4xl mx-auto space-y-4 pt-6">
          <h2 className="font-display text-lg font-bold">Riwayat Booking Konsultasimu</h2>
          <div className="grid gap-3">
            {myBookings.map((b: any) => (
              <div key={b.id} className="rounded-2xl border border-border/70 bg-card p-4 text-xs sm:text-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">
                    {b.consultation_programs?.title || "Konsultasi 1-on-1"}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      b.payment_status === "paid"
                        ? "bg-emerald-500/15 text-emerald-600"
                        : "bg-amber-500/15 text-amber-600"
                    }`}
                  >
                    {b.payment_status === "paid" ? "Pembayaran Sukses" : "Menunggu Pembayaran"}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground flex flex-wrap gap-4">
                  <span>📅 Tanggal: {b.preferred_date}</span>
                  <span>⏱ Jam: {b.preferred_time_slot}</span>
                  <span>📱 WA: {b.phone_number}</span>
                </div>
                {b.client_notes && <p className="text-xs italic text-muted-foreground">"{b.client_notes}"</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Booking Form Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg rounded-3xl p-6 sm:p-8">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">
              Konfirmasi Booking {selectedProgram?.title}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Isi preferensi jadwal dan nomor WhatsApp aktif kamu untuk memproses konsultasi.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-primary" /> Pilih Preferensi Tanggal:
              </label>
              <Input
                type="date"
                value={preferredDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="rounded-xl text-xs"
              />
            </div>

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

            <div className="pt-2 rounded-2xl bg-muted/40 p-4 text-xs space-y-1">
              <div className="flex justify-between font-semibold">
                <span>Total Pembayaran:</span>
                <span className="text-primary font-bold">{formatRupiah(selectedProgram?.price || 0)}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Pembayaran diproses aman via Gateway Mayar.id / Bank Transfer / QRIS.
              </p>
            </div>

            <Button
              onClick={() => void handleConfirmBooking()}
              disabled={submitting}
              className="w-full rounded-full py-6 font-semibold text-xs sm:text-sm shadow-md"
            >
              {submitting ? "Memproses..." : "Lanjut ke Halaman Pembayaran"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
