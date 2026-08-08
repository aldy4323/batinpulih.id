import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  MessageCircle,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  Phone,
  Search,
  Filter,
  Eye,
  RefreshCw,
  Sparkles,
  Video,
  Crown,
  DollarSign,
  UserCheck,
  FileText,
  MessageCircleHeart,
  ArrowUpRight,
  Shield,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { formatRupiah } from "@/lib/mayar";

type BookingRow = {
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

type ProgramRow = {
  id: string;
  slug: string;
  title: string;
  badge_tag: string | null;
  price: number;
  normal_price: number;
  duration_text: string;
  platform_text: string;
  benefits: string[];
  is_active: boolean;
  order_index: number;
  created_at?: string;
};

const DEFAULT_SEED_PROGRAMS: ProgramRow[] = [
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
    order_index: 1,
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
    order_index: 2,
  },
];

export function ConsultationBookingManager() {
  const qc = useQueryClient();
  const [activeSubTab, setActiveSubTab] = useState<"bookings" | "cms">("bookings");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterFollowUp, setFilterFollowUp] = useState<"all" | "new" | "contacted_wa" | "completed">("all");
  const [filterPayment, setFilterPayment] = useState<"all" | "paid" | "pending" | "failed">("all");

  // Selected Booking for Detail View Modal
  const [selectedBooking, setSelectedBooking] = useState<BookingRow | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // CMS Program Modal states
  const [programModalOpen, setProgramModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<ProgramRow | null>(null);

  // Form states for CMS Program
  const [progTitle, setProgTitle] = useState("");
  const [progSlug, setProgSlug] = useState("");
  const [progBadge, setProgBadge] = useState("");
  const [progPrice, setProgPrice] = useState(299000);
  const [progNormalPrice, setProgNormalPrice] = useState(1000000);
  const [progDuration, setProgDuration] = useState("⏱ 45–60 Menit");
  const [progPlatform, setProgPlatform] = useState("WhatsApp Call");
  const [progBenefitsText, setProgBenefitsText] = useState("");
  const [progOrderIndex, setProgOrderIndex] = useState(1);
  const [progIsActive, setProgIsActive] = useState(true);

  // 1. Fetch Bookings (Supabase + localStorage fallback)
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
          .select("*, profiles(full_name, email), consultation_programs(title, price, normal_price, duration_text, platform_text)")
          .order("created_at", { ascending: false });

        if (!error && data) {
          localStorage.setItem("teman_pulih_consultation_bookings", JSON.stringify(data));
          return data as unknown as BookingRow[];
        }
      } catch (err) {
        console.warn("Supabase bookings fetch failed:", err);
      }

      // Local storage fallback
      const localStr = localStorage.getItem("teman_pulih_consultation_bookings");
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

  // Realtime subscription for Consultation Programs
  useEffect(() => {
    const handler = () => {
      qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
    };
    window.addEventListener("teman_pulih_programs_updated", handler);
    window.addEventListener("storage", handler);

    const channel = supabase
      .channel("public:consultation_programs_admin")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "consultation_programs" },
        () => {
          qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
        }
      )
      .subscribe();

    return () => {
      window.removeEventListener("teman_pulih_programs_updated", handler);
      window.removeEventListener("storage", handler);
      supabase.removeChannel(channel);
    };
  }, [qc]);

  // 2. Fetch Programs CMS (Supabase + localStorage fallback)
  const {
    data: dbPrograms,
    isLoading: loadingPrograms,
    refetch: refetchPrograms,
  } = useQuery({
    queryKey: ["admin-consultation-programs"],
    queryFn: async () => {
      let remoteData: ProgramRow[] | null = null;
      try {
        const { data, error } = await supabase
          .from("consultation_programs")
          .select("*")
          .order("order_index", { ascending: true });

        if (!error && data) {
          remoteData = data as ProgramRow[];
        }
      } catch (err) {
        console.warn("Supabase consultation_programs fetch failed:", err);
      }

      let localProgs: ProgramRow[] | null = null;
      const localStr = localStorage.getItem("teman_pulih_consultation_programs");
      if (localStr !== null) {
        try {
          const parsed = JSON.parse(localStr);
          if (Array.isArray(parsed)) {
            localProgs = parsed as ProgramRow[];
          }
        } catch (e) {
          console.error("Parse local programs error:", e);
        }
      }

      let finalProgs: ProgramRow[];

      if (remoteData && remoteData.length > 0) {
        finalProgs = remoteData;
        localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(finalProgs));
      } else if (localProgs !== null) {
        finalProgs = localProgs;
      } else {
        finalProgs = [...DEFAULT_SEED_PROGRAMS];
        localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(finalProgs));
      }

      finalProgs.sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
      return finalProgs;
    },
  });

  const programs = dbPrograms;

  // KPI Calculations
  const totalBookingsCount = bookings?.length || 0;
  const newFollowUpCount = bookings?.filter((b) => b.follow_up_status === "new").length || 0;
  const paidBookingsCount = bookings?.filter((b) => b.payment_status === "paid").length || 0;
  const activeProgramsCount = programs?.filter((p) => p.is_active).length || 0;
  const estimatedPaidRevenue =
    bookings
      ?.filter((b) => b.payment_status === "paid")
      .reduce((sum, b) => sum + (b.consultation_programs?.price || 0), 0) || 0;

  // Filtered Bookings Logic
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

  // Update Follow-up Status
  const handleUpdateFollowUpStatus = async (bookingId: string, status: "new" | "contacted_wa" | "completed") => {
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

  // Toggle Payment Status (Paid / Pending)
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

  // Open Direct WhatsApp Chat
  const handleOpenDirectWhatsApp = (booking: BookingRow) => {
    const clientName = booking.profiles?.full_name || "Kak";
    const programTitle = booking.consultation_programs?.title || "Konsultasi Privat 1-on-1";
    const cleanPhone = booking.phone_number.replace(/\D/g, "");
    const formattedPhone = cleanPhone.startsWith("0") ? "62" + cleanPhone.slice(1) : cleanPhone;

    const message = encodeURIComponent(
      `Halo Kak ${clientName}, salam hangat dari Tim Pendamping Teman Pulih 🌿\n\n` +
        `Kami menerima konfirmasi booking untuk sesi *${programTitle}*.\n` +
        `• Tanggal Sesi: *${booking.preferred_date}*\n` +
        `• Jam Sesi: *${booking.preferred_time_slot}*\n` +
        `• Status Bayar: *${booking.payment_status.toUpperCase()}*\n\n` +
        `Apakah waktu di atas sudah sesuai? Tim Certified Coach & Hypnotherapist kami siap mendampingi sesi pemulihan Kakak. 😊`
    );

    const waUrl = `https://wa.me/${formattedPhone}?text=${message}`;
    window.open(waUrl, "_blank");

    // Auto update status to contacted_wa if currently 'new'
    if (booking.follow_up_status === "new") {
      void handleUpdateFollowUpStatus(booking.id, "contacted_wa");
    }
  };

  // Save / Edit Program CMS
  const handleSaveProgram = async () => {
    if (!progTitle || !progSlug) {
      toast.error("Judul dan slug program wajib diisi.");
      return;
    }

    const benefitsArray = progBenefitsText
      .split("\n")
      .map((b) => b.trim())
      .filter(Boolean);

    const slug = progSlug.toLowerCase().replace(/\s+/g, "-");
    const newId = editingProgram ? editingProgram.id : `prog_${Date.now()}`;

    let programObj: ProgramRow = {
      id: newId,
      slug,
      title: progTitle,
      badge_tag: progBadge.trim() || null,
      price: Number(progPrice),
      normal_price: Number(progNormalPrice),
      duration_text: progDuration,
      platform_text: progPlatform,
      benefits: benefitsArray,
      is_active: progIsActive,
      order_index: Number(progOrderIndex),
      created_at: editingProgram?.created_at || new Date().toISOString(),
    };

    // Try Supabase sync
    try {
      const payload = {
        slug: programObj.slug,
        title: programObj.title,
        badge_tag: programObj.badge_tag,
        price: programObj.price,
        normal_price: programObj.normal_price,
        duration_text: programObj.duration_text,
        platform_text: programObj.platform_text,
        benefits: programObj.benefits,
        is_active: programObj.is_active,
        order_index: programObj.order_index,
      };

      if (editingProgram && !editingProgram.id.startsWith("p") && !editingProgram.id.startsWith("prog_")) {
        const { data, error } = await supabase
          .from("consultation_programs")
          .update(payload)
          .eq("id", editingProgram.id)
          .select()
          .single();
        if (!error && data) programObj = data as ProgramRow;
      } else {
        const { data, error } = await supabase
          .from("consultation_programs")
          .upsert(payload, { onConflict: "slug" })
          .select()
          .single();
        if (!error && data) programObj = data as ProgramRow;
      }
    } catch (e) {
      console.warn("Supabase program save sync warning:", e);
    }

    // Update Local Storage
    const currentProgs = dbPrograms || DEFAULT_SEED_PROGRAMS;
    let updatedProgs: ProgramRow[] = [];
    if (editingProgram) {
      updatedProgs = currentProgs.map((p) =>
        p.id === editingProgram.id || p.slug === programObj.slug ? programObj : p
      );
    } else {
      const existingIdx = currentProgs.findIndex((p) => p.slug === programObj.slug);
      if (existingIdx >= 0) {
        updatedProgs = [...currentProgs];
        updatedProgs[existingIdx] = programObj;
      } else {
        updatedProgs = [...currentProgs, programObj];
      }
    }
    localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(updatedProgs));

    setProgramModalOpen(false);
    setEditingProgram(null);
    toast.success(editingProgram ? "Program berhasil diperbarui!" : "Program baru berhasil ditambahkan!");
    qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
    qc.invalidateQueries({ queryKey: ["consultation-programs"] });
    window.dispatchEvent(new Event("teman_pulih_programs_updated"));
  };

  // Toggle Program Active State directly from card
  const handleToggleProgramActive = async (program: ProgramRow) => {
    const currentProgs = dbPrograms || DEFAULT_SEED_PROGRAMS;
    const updatedProgs = currentProgs.map((p) =>
      p.id === program.id || p.slug === program.slug ? { ...p, is_active: !p.is_active } : p
    );
    localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(updatedProgs));

    try {
      if (program.id && !program.id.startsWith("p")) {
        await supabase
          .from("consultation_programs")
          .update({ is_active: !program.is_active })
          .eq("id", program.id);
      }
      if (program.slug) {
        await supabase
          .from("consultation_programs")
          .update({ is_active: !program.is_active })
          .eq("slug", program.slug);
      }
    } catch (e) {
      console.warn("Supabase toggle program warning:", e);
    }

    toast.success(`Program ${!program.is_active ? "diaktifkan" : "dinonaktifkan"}`);
    qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
    qc.invalidateQueries({ queryKey: ["consultation-programs"] });
    window.dispatchEvent(new Event("teman_pulih_programs_updated"));
  };

  // Delete Program
  const handleDeleteProgram = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus program ini dari CMS?")) return;

    const currentProgs = dbPrograms || DEFAULT_SEED_PROGRAMS;
    const targetProg = currentProgs.find((p) => p.id === id);
    const targetSlug = targetProg?.slug;

    const updatedProgs = currentProgs.filter(
      (p) => p.id !== id && (targetSlug ? p.slug !== targetSlug : true)
    );
    localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(updatedProgs));

    try {
      if (id && !id.startsWith("p")) {
        await supabase.from("consultation_programs").delete().eq("id", id);
      }
      if (targetSlug) {
        await supabase.from("consultation_programs").delete().eq("slug", targetSlug);
      }
    } catch (e) {
      console.warn("Supabase delete program warning:", e);
    }

    toast.success("Program berhasil dihapus.");
    qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
    qc.invalidateQueries({ queryKey: ["consultation-programs"] });
    window.dispatchEvent(new Event("teman_pulih_programs_updated"));
  };

  // Seed Default Programs if CMS is empty
  const handleSeedDefaultPrograms = async () => {
    try {
      // 1. Update localStorage first so UI populates immediately without errors!
      localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(DEFAULT_SEED_PROGRAMS));

      // 2. Try seeding into Supabase if database table exists
      try {
        const payload = DEFAULT_SEED_PROGRAMS.map((p) => ({
          slug: p.slug,
          title: p.title,
          badge_tag: p.badge_tag,
          price: p.price,
          normal_price: p.normal_price,
          duration_text: p.duration_text,
          platform_text: p.platform_text,
          benefits: p.benefits,
          is_active: p.is_active,
          order_index: p.order_index,
        }));
        await supabase.from("consultation_programs").upsert(payload, { onConflict: "slug" });
      } catch (dbErr) {
        console.warn("Supabase auto-seed warning (remote DB table missing or error):", dbErr);
      }

      toast.success("Berhasil memuat paket program standar!");
      qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
      qc.invalidateQueries({ queryKey: ["consultation-programs"] });
      window.dispatchEvent(new Event("teman_pulih_programs_updated"));
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : (err as { message?: string })?.message || "Terjadi kesalahan";
      console.error(err);
      toast.error(`Gagal melakukan seed: ${errMsg}`);
    }
  };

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
            Kelola data reservasi bimbingan privat 1-on-1 client, kirim follow-up WA, serta kelola paket program yang tampil pada dashboard users.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-1.5 bg-muted p-1 rounded-full text-xs font-semibold">
            <button
              onClick={() => setActiveSubTab("bookings")}
              className={`rounded-full px-4 py-1.5 transition flex items-center gap-1.5 ${
                activeSubTab === "bookings" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Tracking Booking ({totalBookingsCount})</span>
            </button>
            <button
              onClick={() => setActiveSubTab("cms")}
              className={`rounded-full px-4 py-1.5 transition flex items-center gap-1.5 ${
                activeSubTab === "cms" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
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
          <p className="font-display text-2xl font-bold text-foreground mt-2">{totalBookingsCount}</p>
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
          <p className="font-display text-2xl font-bold text-emerald-600 mt-2">{paidBookingsCount}</p>
          <p className="text-[11px] text-emerald-600/80 mt-0.5">Est. {formatRupiah(estimatedPaidRevenue)}</p>
        </div>

        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 shadow-sm">
          <div className="flex items-center justify-between text-primary">
            <span className="text-xs font-semibold">Program Live CMS</span>
            <Sparkles className="h-4 w-4" />
          </div>
          <p className="font-display text-2xl font-bold text-primary mt-2">{activeProgramsCount}</p>
          <p className="text-[11px] text-primary/80 mt-0.5">Tampil di User App (`/mentoring`)</p>
        </div>
      </div>

      {/* SUB-TAB 1: TRACKING CLIENT BOOKING */}
      {activeSubTab === "bookings" && (
        <div className="space-y-4">
          {/* Controls: Search, Filters, Refresh */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between bg-card p-3 rounded-2xl border border-border/70">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari client, email, WA, atau catatan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 text-xs rounded-xl"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Follow up status filter */}
              <div className="flex items-center gap-1 bg-muted p-1 rounded-xl text-[11px] font-semibold">
                <span className="text-muted-foreground px-2 text-[10px]">Follow-up:</span>
                {(["all", "new", "contacted_wa", "completed"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setFilterFollowUp(st)}
                    className={`rounded-lg px-2.5 py-1 capitalize transition ${
                      filterFollowUp === st ? "bg-card text-foreground shadow-sm font-bold" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {st === "all" ? "Semua" : st === "new" ? "Baru" : st === "contacted_wa" ? "WA" : "Selesai"}
                  </button>
                ))}
              </div>

              {/* Payment status filter */}
              <div className="flex items-center gap-1 bg-muted p-1 rounded-xl text-[11px] font-semibold">
                <span className="text-muted-foreground px-2 text-[10px]">Bayar:</span>
                {(["all", "paid", "pending", "failed"] as const).map((pst) => (
                  <button
                    key={pst}
                    onClick={() => setFilterPayment(pst)}
                    className={`rounded-lg px-2.5 py-1 capitalize transition ${
                      filterPayment === pst ? "bg-card text-foreground shadow-sm font-bold" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {pst === "all" ? "Semua" : pst}
                  </button>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => void refetchBookings()}
                className="rounded-xl text-xs flex items-center gap-1"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refetchingBookings ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </Button>
            </div>
          </div>

          {/* Bookings Table */}
          <div className="rounded-2xl border border-border/70 bg-card overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/60 border-b border-border/70 text-muted-foreground uppercase font-bold tracking-wider">
                  <tr>
                    <th className="p-3.5">Client & Email</th>
                    <th className="p-3.5">Program Konsultasi</th>
                    <th className="p-3.5">Preferensi Jadwal</th>
                    <th className="p-3.5">No. WhatsApp</th>
                    <th className="p-3.5">Status Bayar</th>
                    <th className="p-3.5">Status Follow-up</th>
                    <th className="p-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {loadingBookings ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-muted-foreground font-semibold">
                        <div className="flex items-center justify-center gap-2">
                          <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                          <span>Memuat data booking bimbingan privat...</span>
                        </div>
                      </td>
                    </tr>
                  ) : !filteredBookings.length ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-muted-foreground">
                        <p className="font-semibold text-foreground">Tidak ada data booking ditemukan.</p>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Coba sesuaikan kata kunci pencarian atau filter status kamu.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => {
                      const clientName = b.profiles?.full_name || "Client";
                      const clientEmail = b.profiles?.email || "-";
                      const programTitle = b.consultation_programs?.title || "Konsultasi 1-on-1";
                      const programPrice = b.consultation_programs?.price;

                      return (
                        <tr key={b.id} className="hover:bg-muted/40 transition">
                          {/* Client */}
                          <td className="p-3.5">
                            <div className="flex items-center gap-2.5">
                              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 font-bold text-primary text-xs">
                                {clientName.charAt(0).toUpperCase()}
                              </span>
                              <div>
                                <p className="font-bold text-foreground">{clientName}</p>
                                <p className="text-[11px] text-muted-foreground">{clientEmail}</p>
                              </div>
                            </div>
                          </td>

                          {/* Program */}
                          <td className="p-3.5">
                            <p className="font-semibold text-foreground">{programTitle}</p>
                            {programPrice ? (
                              <p className="text-[11px] font-bold text-primary">{formatRupiah(programPrice)}</p>
                            ) : null}
                          </td>

                          {/* Schedule */}
                          <td className="p-3.5">
                            <div className="space-y-0.5">
                              <p className="font-semibold text-foreground flex items-center gap-1">
                                <Calendar className="h-3 w-3 text-primary" /> {b.preferred_date}
                              </p>
                              <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3 text-muted-foreground" /> {b.preferred_time_slot}
                              </p>
                            </div>
                          </td>

                          {/* WhatsApp */}
                          <td className="p-3.5 font-medium text-foreground">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-1 text-[11px] text-emerald-700 font-semibold">
                              <Phone className="h-3 w-3" /> {b.phone_number || "-"}
                            </span>
                          </td>

                          {/* Payment Status */}
                          <td className="p-3.5">
                            <button
                              onClick={() => void handleTogglePaymentStatus(b)}
                              title="Klik untuk ubah status pembayaran"
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition hover:scale-105 cursor-pointer ${
                                b.payment_status === "paid"
                                  ? "bg-emerald-500/15 text-emerald-600 border border-emerald-500/30"
                                  : b.payment_status === "failed"
                                  ? "bg-rose-500/15 text-rose-600 border border-rose-500/30"
                                  : "bg-amber-500/15 text-amber-600 border border-amber-500/30"
                              }`}
                            >
                              {b.payment_status === "paid" ? "PAID (LUNAS)" : b.payment_status === "failed" ? "FAILED" : "PENDING"}
                            </button>
                          </td>

                          {/* Follow-up Status */}
                          <td className="p-3.5">
                            <select
                              value={b.follow_up_status}
                              onChange={(e) =>
                                void handleUpdateFollowUpStatus(
                                  b.id,
                                  e.target.value as "new" | "contacted_wa" | "completed"
                                )
                              }
                              className="rounded-xl border border-border/70 bg-card text-xs p-1.5 font-semibold text-foreground focus:ring-1 focus:ring-primary outline-none"
                            >
                              <option value="new">🔴 Barus (New)</option>
                              <option value="contacted_wa">🟡 Contacted WA</option>
                              <option value="completed">🟢 Selesai (Completed)</option>
                            </select>
                          </td>

                          {/* Actions */}
                          <td className="p-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedBooking(b);
                                  setDetailModalOpen(true);
                                }}
                                className="rounded-full text-[11px] h-8 px-2.5 flex items-center gap-1"
                              >
                                <Eye className="h-3.5 w-3.5" /> Detail
                              </Button>

                              <Button
                                size="sm"
                                onClick={() => handleOpenDirectWhatsApp(b)}
                                className="rounded-full text-[11px] h-8 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-sm flex items-center gap-1"
                              >
                                <MessageCircle className="h-3.5 w-3.5" /> WA Direct
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CMS PROGRAM 1-ON-1 */}
      {activeSubTab === "cms" && (
        <div className="space-y-6">
          {/* Banner Explanation */}
          <div className="rounded-2xl border border-primary/20 bg-primary-soft/30 p-4 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-foreground">Pengaturan Paket Program Konsultasi Privat Live</p>
                <p className="text-muted-foreground mt-0.5">
                  Daftar program di bawah ini secara otomatis tampil pada halaman dashboard pengguna (<code className="font-semibold text-primary">/mentoring</code>).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {(!programs || programs.length === 0) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void handleSeedDefaultPrograms()}
                  className="rounded-full text-xs font-semibold border-primary/30 text-primary"
                >
                  <RefreshCw className="mr-1 h-3.5 w-3.5" /> Seed Default Programs
                </Button>
              )}
              <Button
                onClick={() => {
                  setEditingProgram(null);
                  setProgTitle("");
                  setProgSlug("");
                  setProgBadge("");
                  setProgPrice(299000);
                  setProgNormalPrice(1000000);
                  setProgDuration("⏱ 45–60 Menit");
                  setProgPlatform("WhatsApp Call");
                  setProgBenefitsText("");
                  setProgOrderIndex((programs?.length || 0) + 1);
                  setProgIsActive(true);
                  setProgramModalOpen(true);
                }}
                className="rounded-full text-xs font-semibold shadow-md"
              >
                <Plus className="mr-1.5 h-4 w-4" /> Tambah Program Baru
              </Button>
            </div>
          </div>

          {/* Program Cards Grid (Mirrors User Dashboard /mentoring design) */}
          <div className="grid gap-6 md:grid-cols-2">
            {loadingPrograms ? (
              <div className="col-span-2 text-center p-8 text-xs text-muted-foreground font-semibold">
                Memuat data program CMS...
              </div>
            ) : !programs?.length ? (
              <div className="col-span-2 text-center p-12 rounded-3xl border border-dashed border-border bg-card">
                <Layers className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-50" />
                <h3 className="font-display font-bold text-base text-foreground">Belum Ada Program Konsultasi</h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                  Tambahkan program konsultasi privat baru atau klik tombol "Seed Default Programs" untuk memuat paket standar.
                </p>
                <Button
                  onClick={() => void handleSeedDefaultPrograms()}
                  className="mt-4 rounded-full text-xs font-semibold"
                >
                  Memuat Paket Standar Teman Pulih
                </Button>
              </div>
            ) : (
              programs.map((prog) => {
                const isPopular = prog.badge_tag === "Banyak Dipilih";

                return (
                  <div
                    key={prog.id}
                    className={`relative flex flex-col justify-between rounded-3xl border p-6 transition shadow-sm ${
                      isPopular
                        ? "border-primary bg-primary-soft/20 ring-2 ring-primary/20"
                        : "border-border/70 bg-card"
                    } ${!prog.is_active ? "opacity-60" : ""}`}
                  >
                    {/* Badge tag */}
                    {prog.badge_tag && (
                      <span className="absolute -top-3 right-6 rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-primary-foreground shadow-sm">
                        {prog.badge_tag}
                      </span>
                    )}

                    <div>
                      {/* Status Active / Inactive & Urutan */}
                      <div className="flex items-center justify-between text-[11px] mb-3 font-semibold">
                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-muted-foreground">
                          Urutan #{prog.order_index}
                        </span>
                        <button
                          onClick={() => void handleToggleProgramActive(prog)}
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                            prog.is_active
                              ? "bg-emerald-500/15 text-emerald-600 border border-emerald-500/30"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {prog.is_active ? "● LIVE (AKTIF)" : "○ NONAKTIF"}
                        </button>
                      </div>

                      <h3 className="font-display text-xl font-bold text-foreground">
                        {prog.title}
                      </h3>

                      <p className="text-[11px] text-muted-foreground mt-0.5">Slug: {prog.slug}</p>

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
                          {prog.platform_text.includes("Zoom") ? (
                            <Video className="h-3.5 w-3.5 text-primary" />
                          ) : (
                            <Phone className="h-3.5 w-3.5 text-primary" />
                          )}
                          {prog.platform_text}
                        </span>
                      </div>

                      <hr className="my-5 border-border/60" />

                      <ul className="space-y-2 text-xs text-foreground">
                        {Array.isArray(prog.benefits) &&
                          prog.benefits.map((b, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                              <span>{b}</span>
                            </li>
                          ))}
                      </ul>
                    </div>

                    {/* Action buttons */}
                    <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between">
                      <span className="text-[11px] text-muted-foreground">Tampilan Kartu User</span>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingProgram(prog);
                            setProgTitle(prog.title);
                            setProgSlug(prog.slug);
                            setProgBadge(prog.badge_tag || "");
                            setProgPrice(prog.price);
                            setProgNormalPrice(prog.normal_price);
                            setProgDuration(prog.duration_text);
                            setProgPlatform(prog.platform_text);
                            setProgBenefitsText(Array.isArray(prog.benefits) ? prog.benefits.join("\n") : "");
                            setProgOrderIndex(prog.order_index || 1);
                            setProgIsActive(prog.is_active);
                            setProgramModalOpen(true);
                          }}
                          className="rounded-full text-xs flex items-center gap-1"
                        >
                          <Edit2 className="h-3.5 w-3.5" /> Edit Program
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => void handleDeleteProgram(prog.id)}
                          className="rounded-full text-xs text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* MODAL 1: BOOKING DETAIL SHEET */}
      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="max-w-lg rounded-3xl p-6 sm:p-8">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-primary" />
              Detail Booking Konsultasi Privat
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Rincian reservasi client untuk koordinasi sesi bimbingan.
            </DialogDescription>
          </DialogHeader>

          {selectedBooking && (
            <div className="mt-4 space-y-4 text-xs">
              <div className="rounded-2xl bg-muted/50 p-4 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-sm text-foreground">
                      {selectedBooking.profiles?.full_name || "Client"}
                    </h4>
                    <p className="text-muted-foreground">{selectedBooking.profiles?.email}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                      selectedBooking.payment_status === "paid"
                        ? "bg-emerald-500/15 text-emerald-600"
                        : "bg-amber-500/15 text-amber-600"
                    }`}
                  >
                    {selectedBooking.payment_status.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-border/70 p-3 space-y-1">
                  <p className="text-[11px] text-muted-foreground">Program Dipilih</p>
                  <p className="font-bold text-foreground">{selectedBooking.consultation_programs?.title || "Konsultasi 1-on-1"}</p>
                  {selectedBooking.consultation_programs?.price && (
                    <p className="text-primary font-semibold">{formatRupiah(selectedBooking.consultation_programs.price)}</p>
                  )}
                </div>

                <div className="rounded-2xl border border-border/70 p-3 space-y-1">
                  <p className="text-[11px] text-muted-foreground">Jadwal Sesi</p>
                  <p className="font-bold text-foreground">📅 {selectedBooking.preferred_date}</p>
                  <p className="text-muted-foreground">⏱ {selectedBooking.preferred_time_slot}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-border/70 p-3 space-y-1">
                <p className="text-[11px] text-muted-foreground">Nomor WhatsApp Client</p>
                <p className="font-bold text-emerald-600 flex items-center gap-1.5 text-sm">
                  <Phone className="h-4 w-4" /> {selectedBooking.phone_number || "-"}
                </p>
              </div>

              {selectedBooking.client_notes && (
                <div className="rounded-2xl border border-border/70 p-3 space-y-1">
                  <p className="text-[11px] font-semibold text-muted-foreground">Catatan Masalah Client:</p>
                  <p className="text-foreground italic bg-muted/40 p-2.5 rounded-xl leading-relaxed">
                    "{selectedBooking.client_notes}"
                  </p>
                </div>
              )}

              <div className="pt-2 flex items-center gap-2">
                <Button
                  onClick={() => {
                    setDetailModalOpen(false);
                    handleOpenDirectWhatsApp(selectedBooking);
                  }}
                  className="w-full rounded-full py-5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md flex items-center justify-center gap-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  Kirim Pesan WhatsApp Sekarang
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* MODAL 2: CMS PROGRAM EDITOR */}
      <Dialog open={programModalOpen} onOpenChange={setProgramModalOpen}>
        <DialogContent className="max-w-md rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-bold">
              {editingProgram ? "Edit Program Konsultasi Privat" : "Tambah Program Konsultasi Baru"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Atur rincian paket konsultasi yang tampil secara publik di dashboard user.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-3.5 text-xs">
            <div>
              <label className="font-semibold text-muted-foreground">Judul Program:</label>
              <Input
                value={progTitle}
                onChange={(e) => {
                  setProgTitle(e.target.value);
                  if (!editingProgram) {
                    setProgSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^\w\s-]/g, "")
                        .trim()
                        .replace(/\s+/g, "-")
                    );
                  }
                }}
                placeholder="misal: 💛 Konsultasi Kejelasan Pernikahan"
                className="rounded-xl mt-1 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-muted-foreground">Slug URL (Unique):</label>
                <Input
                  value={progSlug}
                  onChange={(e) => setProgSlug(e.target.value)}
                  placeholder="kejelasan-pernikahan"
                  className="rounded-xl mt-1 text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-muted-foreground">Badge Tag (Opsional):</label>
                <Input
                  value={progBadge}
                  onChange={(e) => setProgBadge(e.target.value)}
                  placeholder="Banyak Dipilih"
                  className="rounded-xl mt-1 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-muted-foreground">Harga Promo (Rupiah):</label>
                <Input
                  type="number"
                  value={progPrice}
                  onChange={(e) => setProgPrice(Number(e.target.value))}
                  className="rounded-xl mt-1 text-xs"
                />
              </div>
              <div>
                <label className="font-semibold text-muted-foreground">Harga Normal (Coret):</label>
                <Input
                  type="number"
                  value={progNormalPrice}
                  onChange={(e) => setProgNormalPrice(Number(e.target.value))}
                  className="rounded-xl mt-1 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-muted-foreground">Durasi Sesi:</label>
                <Input
                  value={progDuration}
                  onChange={(e) => setProgDuration(e.target.value)}
                  placeholder="⏱ 45–60 Menit"
                  className="rounded-xl mt-1 text-xs"
                />
              </div>
              <div>
                <label className="font-semibold text-muted-foreground">Platform Media:</label>
                <Input
                  value={progPlatform}
                  onChange={(e) => setProgPlatform(e.target.value)}
                  placeholder="WhatsApp Call / Zoom"
                  className="rounded-xl mt-1 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-muted-foreground">
                Daftar Benefit (Tulis 1 poin per baris):
              </label>
              <Textarea
                value={progBenefitsText}
                onChange={(e) => setProgBenefitsText(e.target.value)}
                rows={4}
                placeholder="Membahas masalah lebih mendalam&#10;Mendapat kejelasan arah dan langkah selanjutnya&#10;Membantu melepaskan beban emosi..."
                className="rounded-xl mt-1 text-xs leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 items-center">
              <div>
                <label className="font-semibold text-muted-foreground">Urutan Tampil:</label>
                <Input
                  type="number"
                  value={progOrderIndex}
                  onChange={(e) => setProgOrderIndex(Number(e.target.value))}
                  className="rounded-xl mt-1 text-xs"
                />
              </div>
              <div className="flex items-center gap-2 pt-4">
                <input
                  type="checkbox"
                  id="progIsActive"
                  checked={progIsActive}
                  onChange={(e) => setProgIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <label htmlFor="progIsActive" className="font-bold text-foreground cursor-pointer">
                  Tampilkan Live (Aktif)
                </label>
              </div>
            </div>

            <Button
              onClick={() => void handleSaveProgram()}
              className="w-full rounded-full py-5 font-semibold text-xs shadow-md mt-2"
            >
              Simpan Program CMS
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
