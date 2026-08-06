import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MessageCircle, CheckCircle2, Clock, Plus, Trash2, Edit2, Shield, Calendar, Phone } from "lucide-react";
import { toast } from "sonner";
import { formatRupiah } from "@/lib/mayar";

type BookingRow = {
  id: string;
  user_id: string;
  preferred_date: string;
  preferred_time_slot: string;
  phone_number: string;
  client_notes: string | null;
  payment_status: "pending" | "paid" | "failed";
  follow_up_status: "new" | "contacted_wa" | "completed";
  created_at: string;
  profiles?: { full_name: string | null; email: string | null };
  consultation_programs?: { title: string; price: number };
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
};

export function ConsultationBookingManager() {
  const qc = useQueryClient();
  const [activeSubTab, setActiveSubTab] = useState<"bookings" | "cms">("bookings");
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

  // Fetch Bookings
  const { data: bookings, isLoading: loadingBookings } = useQuery({
    queryKey: ["admin-consultation-bookings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("consultation_bookings")
        .select("*, profiles(full_name, email), consultation_programs(title, price)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as BookingRow[];
    },
  });

  // Fetch Programs CMS
  const { data: programs, isLoading: loadingPrograms } = useQuery({
    queryKey: ["admin-consultation-programs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("consultation_programs")
        .select("*")
        .order("order_index", { ascending: true });
      if (error) throw error;
      return data as ProgramRow[];
    },
  });

  const handleUpdateFollowUpStatus = async (bookingId: string, status: "new" | "contacted_wa" | "completed") => {
    const { error } = await supabase
      .from("consultation_bookings")
      .update({ follow_up_status: status })
      .eq("id", bookingId);

    if (error) {
      toast.error("Gagal mengupdate status follow-up.");
      return;
    }
    toast.success("Status follow-up diperbarui.");
    qc.invalidateQueries({ queryKey: ["admin-consultation-bookings"] });
  };

  const handleOpenDirectWhatsApp = (booking: BookingRow) => {
    const clientName = booking.profiles?.full_name || "Kak";
    const programTitle = booking.consultation_programs?.title || "Konsultasi Privat 1-on-1";
    const cleanPhone = booking.phone_number.replace(/\D/g, "");
    const formattedPhone = cleanPhone.startsWith("0") ? "62" + cleanPhone.slice(1) : cleanPhone;

    const message = encodeURIComponent(
      `Halo ${clientName}, salam hangat dari Teman Pulih! 🌿\n\n` +
        `Kami mengonfirmasi pendaftaran sesi 1-on-1 *${programTitle}* yang Kakak ajukan.\n` +
        `• Tanggal Sesi: *${booking.preferred_date}*\n` +
        `• Waktu Sesi: *${booking.preferred_time_slot}*\n\n` +
        `Apakah waktu di atas sudah sesuai? Tim Pendamping kami siap mendampingi sesi konsultasi Kakak. 😊`
    );

    const waUrl = `https://wa.me/${formattedPhone}?text=${message}`;
    window.open(waUrl, "_blank");

    // Auto mark as contacted_wa
    void handleUpdateFollowUpStatus(booking.id, "contacted_wa");
  };

  const handleSaveProgram = async () => {
    if (!progTitle || !progSlug) {
      toast.error("Judul dan slug program wajib diisi.");
      return;
    }

    const benefitsArray = progBenefitsText
      .split("\n")
      .map((b) => b.trim())
      .filter(Boolean);

    const payload = {
      slug: progSlug,
      title: progTitle,
      badge_tag: progBadge.trim() || null,
      price: Number(progPrice),
      normal_price: Number(progNormalPrice),
      duration_text: progDuration,
      platform_text: progPlatform,
      benefits: benefitsArray,
      is_active: true,
    };

    if (editingProgram) {
      const { error } = await supabase
        .from("consultation_programs")
        .update(payload)
        .eq("id", editingProgram.id);
      if (error) {
        toast.error("Gagal mengedit program.");
        return;
      }
      toast.success("Program berhasil diperbarui!");
    } else {
      const { error } = await supabase.from("consultation_programs").insert(payload);
      if (error) {
        toast.error("Gagal menambahkan program.");
        return;
      }
      toast.success("Program baru berhasil ditambahkan!");
    }

    setProgramModalOpen(false);
    setEditingProgram(null);
    qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
  };

  const handleDeleteProgram = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus program ini?")) return;
    const { error } = await supabase.from("consultation_programs").delete().eq("id", id);
    if (error) {
      toast.error("Gagal menghapus program.");
      return;
    }
    toast.success("Program berhasil dihapus.");
    qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
  };

  return (
    <div className="space-y-6">
      {/* Sub Tab Navigation */}
      <div className="flex items-center justify-between border-b border-border/70 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-foreground">
            Tracking Booking & CMS 1-on-1 Konsultasi
          </h2>
          <p className="text-xs text-muted-foreground">
            Kelola data booking client paid, kirim follow-up WhatsApp, serta atur paket program 1-on-1.
          </p>
        </div>
        <div className="flex gap-2 bg-muted p-1 rounded-full text-xs font-semibold">
          <button
            onClick={() => setActiveSubTab("bookings")}
            className={`rounded-full px-4 py-1.5 transition ${
              activeSubTab === "bookings" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            Tracking Client Booking ({bookings?.length || 0})
          </button>
          <button
            onClick={() => setActiveSubTab("cms")}
            className={`rounded-full px-4 py-1.5 transition ${
              activeSubTab === "cms" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            CMS Program 1-on-1 ({programs?.length || 0})
          </button>
        </div>
      </div>

      {/* Bookings Tracking View */}
      {activeSubTab === "bookings" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border/70 bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/50 border-b border-border/70 text-muted-foreground uppercase font-bold">
                  <tr>
                    <th className="p-3.5">Client & Email</th>
                    <th className="p-3.5">Program</th>
                    <th className="p-3.5">Jadwal & Jam</th>
                    <th className="p-3.5">No. WhatsApp</th>
                    <th className="p-3.5">Status Bayar</th>
                    <th className="p-3.5">Status Follow-up</th>
                    <th className="p-3.5 text-right">Aksi Direct WA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {loadingBookings ? (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-muted-foreground font-semibold">
                        Memuat data booking...
                      </td>
                    </tr>
                  ) : !bookings?.length ? (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-muted-foreground">
                        Belum ada data booking 1-on-1.
                      </td>
                    </tr>
                  ) : (
                    bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-muted/30 transition">
                        <td className="p-3.5">
                          <p className="font-bold text-foreground">{b.profiles?.full_name || "Client"}</p>
                          <p className="text-[11px] text-muted-foreground">{b.profiles?.email}</p>
                        </td>
                        <td className="p-3.5 font-semibold text-foreground">
                          {b.consultation_programs?.title || "Konsultasi 1-on-1"}
                        </td>
                        <td className="p-3.5">
                          <p className="font-semibold text-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-primary" /> {b.preferred_date}
                          </p>
                          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {b.preferred_time_slot}
                          </p>
                        </td>
                        <td className="p-3.5 font-medium text-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3 text-emerald-500" /> {b.phone_number || "-"}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              b.payment_status === "paid"
                                ? "bg-emerald-500/15 text-emerald-600"
                                : "bg-amber-500/15 text-amber-600"
                            }`}
                          >
                            {b.payment_status === "paid" ? "PAID" : "PENDING"}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={b.follow_up_status}
                            onChange={(e) =>
                              void handleUpdateFollowUpStatus(
                                b.id,
                                e.target.value as "new" | "contacted_wa" | "completed"
                              )
                            }
                            className="rounded-lg border border-border/70 bg-card text-xs p-1 font-semibold"
                          >
                            <option value="new">🔴 Barus (New)</option>
                            <option value="contacted_wa">🟡 Contacted WA</option>
                            <option value="completed">🟢 Selesai (Completed)</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-right">
                          <Button
                            size="sm"
                            onClick={() => handleOpenDirectWhatsApp(b)}
                            className="rounded-full text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-sm"
                          >
                            <MessageCircle className="mr-1 h-3.5 w-3.5" /> Follow-up WA
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CMS Programs View */}
      {activeSubTab === "cms" && (
        <div className="space-y-4">
          <div className="flex justify-end">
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
                setProgramModalOpen(true);
              }}
              className="rounded-full text-xs font-semibold shadow-sm"
            >
              <Plus className="mr-1 h-4 w-4" /> Tambah Program Baru
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {loadingPrograms ? (
              <p className="text-xs text-muted-foreground font-semibold">Memuat program...</p>
            ) : (
              programs?.map((prog) => (
                <div key={prog.id} className="rounded-2xl border border-border/70 bg-card p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      {prog.badge_tag && (
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
                          {prog.badge_tag}
                        </span>
                      )}
                      <h3 className="font-display font-bold text-base text-foreground mt-1">
                        {prog.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">Slug: {prog.slug}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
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
                          setProgramModalOpen(true);
                        }}
                      >
                        <Edit2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => void handleDeleteProgram(prog.id)}
                      >
                        <Trash2 className="h-4 w-4 text-rose-500" />
                      </Button>
                    </div>
                  </div>

                  <div className="text-xs font-semibold text-foreground">
                    <span>Harga Promo: {formatRupiah(prog.price)}</span> |{" "}
                    <span className="line-through text-muted-foreground">{formatRupiah(prog.normal_price)}</span>
                  </div>

                  <p className="text-xs text-muted-foreground">{prog.duration_text} · {prog.platform_text}</p>

                  <ul className="text-xs space-y-1 text-muted-foreground">
                    {Array.isArray(prog.benefits) &&
                      prog.benefits.map((b, i) => (
                        <li key={i} className="flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-primary shrink-0" /> {b}
                        </li>
                      ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Program Modal Editor */}
      <Dialog open={programModalOpen} onOpenChange={setProgramModalOpen}>
        <DialogContent className="max-w-md rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-bold">
              {editingProgram ? "Edit Program Konsultasi" : "Tambah Program Konsultasi Baru"}
            </DialogTitle>
          </DialogHeader>

          <div className="mt-4 space-y-3 text-xs">
            <div>
              <label className="font-semibold text-muted-foreground">Judul Program:</label>
              <Input
                value={progTitle}
                onChange={(e) => setProgTitle(e.target.value)}
                placeholder="misal: 💛 Konsultasi Kejelasan Pernikahan"
                className="rounded-xl mt-1"
              />
            </div>

            <div>
              <label className="font-semibold text-muted-foreground">Slug Unique:</label>
              <Input
                value={progSlug}
                onChange={(e) => setProgSlug(e.target.value)}
                placeholder="misal: kejelasan-pernikahan"
                className="rounded-xl mt-1"
              />
            </div>

            <div>
              <label className="font-semibold text-muted-foreground">Badge Tag (Opsional):</label>
              <Input
                value={progBadge}
                onChange={(e) => setProgBadge(e.target.value)}
                placeholder="misal: Banyak Dipilih"
                className="rounded-xl mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-muted-foreground">Harga Promo (Rupiah):</label>
                <Input
                  type="number"
                  value={progPrice}
                  onChange={(e) => setProgPrice(Number(e.target.value))}
                  className="rounded-xl mt-1"
                />
              </div>
              <div>
                <label className="font-semibold text-muted-foreground">Harga Normal (Coret):</label>
                <Input
                  type="number"
                  value={progNormalPrice}
                  onChange={(e) => setProgNormalPrice(Number(e.target.value))}
                  className="rounded-xl mt-1"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-muted-foreground">Durasi Text:</label>
              <Input
                value={progDuration}
                onChange={(e) => setProgDuration(e.target.value)}
                placeholder="⏱ 45–60 Menit"
                className="rounded-xl mt-1"
              />
            </div>

            <div>
              <label className="font-semibold text-muted-foreground">Platform Text:</label>
              <Input
                value={progPlatform}
                onChange={(e) => setProgPlatform(e.target.value)}
                placeholder="WhatsApp Call / Zoom"
                className="rounded-xl mt-1"
              />
            </div>

            <div>
              <label className="font-semibold text-muted-foreground">Daftar Benefit (1 per baris):</label>
              <Textarea
                value={progBenefitsText}
                onChange={(e) => setProgBenefitsText(e.target.value)}
                rows={4}
                placeholder="Membahas masalah lebih mendalam&#10;Mendapat kejelasan arah..."
                className="rounded-xl mt-1"
              />
            </div>

            <Button onClick={() => void handleSaveProgram()} className="w-full rounded-full py-5 font-semibold mt-2">
              Simpan Program
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
