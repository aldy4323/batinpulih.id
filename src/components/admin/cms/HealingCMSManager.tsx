import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Edit3, ArrowUp, ArrowDown, Search } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AudioPlayer } from "@/components/common/AudioPlayer";

type HealingItem = {
  id: string;
  title: string;
  description: string | null;
  media_url: string | null;
  is_premium: boolean;
  order_index: number;
};

export function HealingCMSManager() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<HealingItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    media_url: "",
    is_premium: true,
    order_index: 1,
  });

  const query = useQuery({
    queryKey: ["admin-cms-healing"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("healing_modules")
        .select("*")
        .order("order_index", { ascending: true });
      if (error) throw error;
      return data as HealingItem[];
    },
  });

  const invalidateHealingQueries = () => {
    qc.invalidateQueries({ queryKey: ["admin-cms-healing"] });
    qc.invalidateQueries({ queryKey: ["healing-modules"] });
    qc.invalidateQueries({ queryKey: ["admin-cms-healing-count"] });
  };

  const openAddModal = () => {
    const nextOrder = (query.data?.length ?? 0) + 1;
    setEditingItem(null);
    setForm({
      title: "",
      description: "",
      media_url: "",
      is_premium: true,
      order_index: nextOrder,
    });
    setModalOpen(true);
  };

  const openEditModal = (item: HealingItem) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      description: item.description || "",
      media_url: item.media_url || "",
      is_premium: item.is_premium,
      order_index: item.order_index,
    });
    setModalOpen(true);
  };

  const saveModule = async () => {
    if (!form.title.trim()) {
      toast.error("Judul modul wajib diisi.");
      return;
    }

    if (editingItem) {
      const { error } = await supabase
        .from("healing_modules")
        .update({
          title: form.title.trim(),
          description: form.description.trim() || null,
          media_url: form.media_url.trim() || null,
          is_premium: form.is_premium,
          order_index: Number(form.order_index),
        })
        .eq("id", editingItem.id);

      if (error) {
        console.error("Gagal update modul:", error);
        return toast.error(`Gagal memperbarui modul: ${error.message}`);
      }
      toast.success("Modul pemulihan berhasil diperbarui.");
    } else {
      const { error } = await supabase.from("healing_modules").insert({
        title: form.title.trim(),
        description: form.description.trim() || null,
        media_url: form.media_url.trim() || null,
        is_premium: form.is_premium,
        order_index: Number(form.order_index),
      });

      if (error) {
        console.error("Gagal insert modul:", error);
        return toast.error(`Gagal menambahkan modul: ${error.message}`);
      }
      toast.success("Modul pemulihan baru berhasil ditambahkan.");
    }

    setModalOpen(false);
    invalidateHealingQueries();
  };

  const moveOrder = async (item: HealingItem, direction: "up" | "down") => {
    const list = query.data ?? [];
    const idx = list.findIndex((m) => m.id === item.id);
    if (idx < 0) return;
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;

    const other = list[targetIdx];
    // Swap order_index
    await Promise.all([
      supabase.from("healing_modules").update({ order_index: other.order_index }).eq("id", item.id),
      supabase.from("healing_modules").update({ order_index: item.order_index }).eq("id", other.id),
    ]);

    toast.success("Urutan modul 7-Day Healing Path diperbarui.");
    invalidateHealingQueries();
  };

  const deleteModule = async (id: string) => {
    const { error } = await supabase.from("healing_modules").delete().eq("id", id);
    if (error) return toast.error("Gagal menghapus modul.");
    toast.success("Modul berhasil dihapus.");
    setDeleteConfirmId(null);
    invalidateHealingQueries();
  };

  const filteredData = query.data?.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  return (
    <div className="space-y-3">
      {/* Controls Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-[200px] flex-1 sm:w-64">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau deskripsi modul..."
            className="h-8 pl-8 text-xs rounded-xl"
          />
        </div>

        <Button onClick={openAddModal} className="rounded-full text-xs shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> Tambah Modul Pemulihan Baru
        </Button>
      </div>

      {/* Table List */}
      <div className="w-full overflow-x-auto rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="border-b border-border/70 bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Urutan Hari</th>
              <th className="px-4 py-3 font-semibold">Judul Modul</th>
              <th className="px-4 py-3 font-semibold">Akses Keanggotaan</th>
              <th className="px-4 py-3 font-semibold">Deskripsi Singkat</th>
              <th className="px-4 py-3 font-semibold">Media Audio/Video</th>
              <th className="px-4 py-3 font-semibold text-right">Aksi & Reorder</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {query.isLoading && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">
                  Memuat modul pemulihan 7-Day Healing…
                </td>
              </tr>
            )}
            {filteredData?.length === 0 && !query.isLoading && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">
                  Tidak ada modul yang cocok.
                </td>
              </tr>
            )}
            {filteredData?.map((m, i) => (
              <tr key={m.id} className="transition hover:bg-muted/40">
                <td className="px-4 py-3 font-bold text-primary">Hari {m.order_index}</td>
                <td className="px-4 py-3 font-semibold text-foreground">{m.title}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${m.is_premium ? "bg-primary text-primary-foreground shadow-xs" : "bg-muted text-muted-foreground"}`}
                  >
                    {m.is_premium ? "PREMIUM" : "FREE"}
                  </span>
                </td>
                <td className="max-w-[220px] truncate px-4 py-3 text-muted-foreground">
                  {m.description || "—"}
                </td>
                <td className="px-4 py-2 min-w-[180px]">
                  {m.media_url ? (
                    <AudioPlayer src={m.media_url} title={m.title} compact />
                  ) : (
                    <span className="text-[11px] italic text-muted-foreground">Tanpa media</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={i === 0}
                      onClick={() => moveOrder(m, "up")}
                      className="h-8 w-8 rounded-full p-0"
                      title="Naikkan Urutan"
                    >
                      <ArrowUp className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={i === (query.data?.length ?? 1) - 1}
                      onClick={() => moveOrder(m, "down")}
                      className="h-8 w-8 rounded-full p-0"
                      title="Turunkan Urutan"
                    >
                      <ArrowDown className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEditModal(m)}
                      className="h-8 w-8 rounded-full p-0"
                      title="Edit Modul"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteConfirmId(m.id)}
                      className="h-8 w-8 rounded-full p-0 text-destructive hover:bg-destructive/10"
                      title="Hapus Modul"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Add/Edit Healing Module */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="font-display font-bold text-foreground">
              {editingItem ? "Edit Modul Pemulihan (7-Day)" : "Tambah Modul Pemulihan Baru"}
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold">Urutan Hari (Hari ke-N):</label>
                <Input
                  type="number"
                  value={form.order_index}
                  onChange={(e) => setForm({ ...form, order_index: Number(e.target.value) })}
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Judul Modul:</label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Contoh: Menerima Perasaanmu"
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Deskripsi Singkat:</label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  placeholder="Tuliskan gambaran singkat modul..."
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">
                  Media Audio/Video URL (Opsional MP3, Google Drive, YouTube):
                </label>
                <Input
                  value={form.media_url}
                  onChange={(e) => setForm({ ...form, media_url: e.target.value })}
                  placeholder="https://drive.google.com/... atau https://youtube.com/watch?v=..."
                  className="rounded-xl"
                />
              </div>

              {form.media_url.trim() && (
                <div className="rounded-2xl border border-border/80 bg-muted/30 p-3 space-y-1.5">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Preview Media:
                  </span>
                  <AudioPlayer src={form.media_url} title={form.title || "Preview Media"} compact />
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="is_premium"
                  checked={form.is_premium}
                  onChange={(e) => setForm({ ...form, is_premium: e.target.checked })}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                />
                <label htmlFor="is_premium" className="font-semibold cursor-pointer select-none">
                  Khusus Anggota Premium (Berlangganan)
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setModalOpen(false)}
                className="rounded-full"
              >
                Batal
              </Button>
              <Button onClick={saveModule} className="rounded-full">
                Simpan Modul
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl">
            <h3 className="font-display font-bold text-foreground">Hapus Modul Ini?</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => setDeleteConfirmId(null)}
                className="rounded-full"
              >
                Batal
              </Button>
              <Button
                variant="destructive"
                onClick={() => deleteModule(deleteConfirmId)}
                className="rounded-full"
              >
                Ya, Hapus
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
