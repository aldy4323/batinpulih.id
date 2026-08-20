import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle, CheckCircle2, Clock, Filter, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export type MentoringLead = {
  id: string;
  user_id: string;
  note: string | null;
  status: "new" | "contacted" | "completed";
  created_at: string;
  profiles?: {
    full_name: string | null;
    email: string | null;
  } | null;
};

export function MentoringLeadsManager() {
  const qc = useQueryClient();
  const [filterStatus, setFilterStatus] = useState<"all" | "new" | "contacted" | "completed">(
    "all",
  );
  const [selectedLead, setSelectedLead] = useState<MentoringLead | null>(null);

  const leadsQuery = useQuery({
    queryKey: ["admin-mentoring-leads"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mentoring_leads")
        .select("*, profiles:user_id(full_name, email)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as MentoringLead[];
    },
  });

  const updateStatus = async (id: string, newStatus: "new" | "contacted" | "completed") => {
    const { error } = await supabase
      .from("mentoring_leads")
      .update({ status: newStatus })
      .eq("id", id);

    if (error) return toast.error("Gagal memperbarui status pengajuan.");
    toast.success(`Status pengajuan diperbarui menjadi ${newStatus.toUpperCase()}`);
    qc.invalidateQueries({ queryKey: ["admin-mentoring-leads"] });
  };

  const openWhatsAppChat = (lead: MentoringLead) => {
    const userName = lead.profiles?.full_name || "Klien";
    const noteSnippet = lead.note ? lead.note.slice(0, 150) : "";
    const waText = encodeURIComponent(
      `Halo Kak ${userName},\nSaya Pendamping/Coach dari Batin Pulih terkait pengajuan konsultasi privat 1-on-1 Kakak.\n\n` +
        `Rincian Pengajuan: ${noteSnippet}\n\n` +
        `Kapan waktu yang paling nyaman bagi Kakak untuk kita jadwalkan sesinya?`,
    );
    window.open(`https://wa.me/?text=${waText}`, "_blank");
  };

  const filteredLeads = (leadsQuery.data ?? []).filter((l) => {
    if (filterStatus === "all") return true;
    return l.status === filterStatus;
  });

  return (
    <div className="space-y-4">
      {/* Header & Status Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-foreground">
            Reservasi & Leads Konseling Privat 1-on-1
          </h2>
          <p className="text-xs text-muted-foreground">
            Daftar pengguna yang mengajukan bimbingan / pre-consultation screening.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1">
          <Filter className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
          {(["all", "new", "contacted", "completed"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold uppercase transition ${
                filterStatus === st
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <div className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border/70 bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Pemohon</th>
                <th className="px-4 py-3 font-semibold">Tgl Pengajuan</th>
                <th className="px-4 py-3 font-semibold">Catatan Skrining</th>
                <th className="px-4 py-3 font-semibold">Status Processing</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi Follow-Up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {leadsQuery.isLoading && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    Memuat data pengajuan konseling…
                  </td>
                </tr>
              )}

              {!leadsQuery.isLoading && filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    Belum ada pengajuan untuk status ini.
                  </td>
                </tr>
              )}

              {filteredLeads.map((l) => (
                <tr key={l.id} className="transition hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-foreground">
                      {l.profiles?.full_name || "Pengguna"}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{l.profiles?.email || "—"}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(l.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="max-w-[240px] truncate px-4 py-3 text-muted-foreground">
                    {l.note || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={l.status}
                      onChange={(e) =>
                        updateStatus(l.id, e.target.value as "new" | "contacted" | "completed")
                      }
                      className={`rounded-full px-3 py-1 text-[11px] font-bold border transition ${
                        l.status === "new"
                          ? "border-amber-400/50 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
                          : l.status === "contacted"
                            ? "border-blue-400/50 bg-blue-50 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200"
                            : "border-emerald-400/50 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                      }`}
                    >
                      <option value="new">NEW (Baru)</option>
                      <option value="contacted">CONTACTED (Dihubungi)</option>
                      <option value="completed">COMPLETED (Selesai)</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        onClick={() => openWhatsAppChat(l)}
                        className="rounded-full bg-emerald-600 px-3 text-[11px] hover:bg-emerald-700 text-white"
                      >
                        <MessageCircle className="mr-1 h-3.5 w-3.5" /> WhatsApp Chat
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedLead(l)}
                        className="rounded-full p-2"
                        title="Lihat Detail Catatan"
                      >
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Screening Note Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <button
              onClick={() => setSelectedLead(null)}
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              Detail Catatan Skrining
            </span>
            <h3 className="mt-3 font-display text-lg font-bold">
              {selectedLead.profiles?.full_name || "Pengguna"}
            </h3>
            <p className="text-xs text-muted-foreground">{selectedLead.profiles?.email}</p>

            <div className="mt-4 rounded-2xl border border-border/70 bg-muted/40 p-4 text-xs leading-relaxed text-foreground whitespace-pre-wrap">
              {selectedLead.note || "Tidak ada catatan tambahan."}
            </div>

            <div className="mt-5 flex justify-between items-center text-xs text-muted-foreground">
              <span>
                Status: <strong className="uppercase text-primary">{selectedLead.status}</strong>
              </span>
              <span>Tgl: {new Date(selectedLead.created_at).toLocaleDateString("id-ID")}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
