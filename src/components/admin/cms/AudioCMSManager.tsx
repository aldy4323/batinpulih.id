import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Edit3, Search, Youtube, HardDrive, FileAudio } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { parseAudioUrl } from "@/lib/audioUtils";

type AudioItem = {
  id: string;
  title: string;
  category: "Cemas" | "Marah" | "Sedih";
  audio_url: string;
  duration_seconds: number;
};

export function AudioCMSManager() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AudioItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("Semua");

  const [form, setForm] = useState<{
    title: string;
    category: "Cemas" | "Marah" | "Sedih";
    audio_url: string;
    duration_seconds: number;
  }>({
    title: "",
    category: "Cemas",
    audio_url: "",
    duration_seconds: 180,
  });

  const query = useQuery({
    queryKey: ["admin-cms-audio"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("audio_first_aid")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as AudioItem[];
    },
  });

  const invalidateAudioQueries = () => {
    qc.invalidateQueries({ queryKey: ["admin-cms-audio"] });
    qc.invalidateQueries({ queryKey: ["audio-first-aid"] });
    qc.invalidateQueries({ queryKey: ["admin-cms-audio-count"] });
  };

  const openAddModal = () => {
    setEditingItem(null);
    setForm({ title: "", category: "Cemas", audio_url: "", duration_seconds: 180 });
    setModalOpen(true);
  };

  const openEditModal = (item: AudioItem) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      category: item.category,
      audio_url: item.audio_url,
      duration_seconds: item.duration_seconds,
    });
    setModalOpen(true);
  };

  const saveAudio = async () => {
    if (!form.title.trim() || !form.audio_url.trim()) {
      toast.error("Judul audio dan URL file wajib diisi.");
      return;
    }

    if (editingItem) {
      const { error } = await supabase
        .from("audio_first_aid")
        .update({
          title: form.title.trim(),
          category: form.category,
          audio_url: form.audio_url.trim(),
          duration_seconds: Number(form.duration_seconds) || 180,
        })
        .eq("id", editingItem.id);

      if (error) {
        console.error("Gagal update audio:", error);
        return toast.error(`Gagal memperbarui audio: ${error.message}`);
      }
      toast.success("Audio SOS berhasil diperbarui.");
    } else {
      const { error } = await supabase.from("audio_first_aid").insert({
        title: form.title.trim(),
        category: form.category,
        audio_url: form.audio_url.trim(),
        duration_seconds: Number(form.duration_seconds) || 180,
      });

      if (error) {
        console.error("Gagal insert audio:", error);
        return toast.error(`Gagal menambahkan audio: ${error.message}`);
      }
      toast.success("Audio SOS baru berhasil ditambahkan.");
    }

    setModalOpen(false);
    invalidateAudioQueries();
  };

  const deleteAudio = async (id: string) => {
    try {
      const { error } = await supabase.from("audio_first_aid").delete().eq("id", id);
      if (error) {
        console.error("Gagal menghapus audio:", error);
        toast.error(`Gagal menghapus audio: ${error.message}`);
        return;
      }
      toast.success("Audio berhasil dihapus.");
      setDeleteConfirmId(null);
      invalidateAudioQueries();
    } catch (err: any) {
      console.error("Error deleting audio:", err);
      toast.error(`Gagal menghapus audio: ${err.message || "Terjadi kesalahan"}`);
    }
  };

  // Filtering
  const filteredData = query.data?.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.audio_url.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat =
      selectedCategoryFilter === "Semua" ||
      item.category.toLowerCase() === selectedCategoryFilter.toLowerCase();
    return matchesSearch && matchesCat;
  });

  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      toast.error("Ukuran file maksimal 50 MB.");
      return;
    }

    setIsUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
      const filePath = `sos-tracks/${fileName}`;

      const { error } = await supabase.storage
        .from("sos_audios")
        .upload(filePath, file, { upsert: true });

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage.from("sos_audios").getPublicUrl(filePath);

      if (publicUrlData?.publicUrl) {
        setForm((prev) => ({ ...prev, audio_url: publicUrlData.publicUrl }));
        toast.success("File audio berhasil diunggah ke Supabase Storage!");
      }
    } catch (err: any) {
      console.error("Upload error:", err);
      toast.error(`Gagal mengunggah file: ${err.message || "Terjadi kesalahan"}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Controls Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search Box */}
          <div className="relative min-w-[200px] flex-1 sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul atau URL audio..."
              className="h-8 pl-8 text-xs rounded-xl"
            />
          </div>
          {/* Category Filter */}
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl text-xs font-semibold">
            {["Semua", "Cemas", "Marah", "Sedih"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategoryFilter(cat)}
                className={`rounded-lg px-2.5 py-1 transition ${
                  selectedCategoryFilter === cat
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <Button onClick={openAddModal} className="rounded-full text-xs shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> Tambah Audio SOS Baru
        </Button>
      </div>

      {/* Table List */}
      <div className="w-full overflow-x-auto rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead className="border-b border-border/70 bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Judul Audio SOS</th>
              <th className="px-4 py-3 font-semibold">Kategori Emosi</th>
              <th className="px-4 py-3 font-semibold">Durasi</th>
              <th className="px-4 py-3 font-semibold">Tipe & URL Audio</th>
              <th className="px-4 py-3 font-semibold">Preview Play</th>
              <th className="px-4 py-3 font-semibold text-right min-w-[90px]">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {query.isLoading && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">
                  Memuat daftar audio SOS…
                </td>
              </tr>
            )}
            {filteredData?.length === 0 && !query.isLoading && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">
                  Tidak ada trek audio SOS yang cocok.
                </td>
              </tr>
            )}
            {filteredData?.map((a) => {
              const info = parseAudioUrl(a.audio_url);
              const minutes = Math.floor((a.duration_seconds || 0) / 60);
              const seconds = (a.duration_seconds || 0) % 60;
              const formattedDuration = `${minutes}m ${seconds < 10 ? "0" : ""}${seconds}s`;

              return (
                <tr key={a.id} className="transition hover:bg-muted/40">
                  <td className="px-4 py-3 font-semibold text-foreground">{a.title}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold text-primary">
                      {a.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground font-medium">
                    {formattedDuration}
                  </td>
                  <td className="max-w-[200px] px-4 py-3">
                    <div className="flex items-center gap-1.5 overflow-hidden">
                      {info.type === "youtube" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300 shrink-0">
                          <Youtube className="h-3 w-3" /> YouTube
                        </span>
                      )}
                      {info.type === "drive" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 shrink-0">
                          <HardDrive className="h-3 w-3" /> Drive
                        </span>
                      )}
                      {info.type === "direct" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground shrink-0">
                          <FileAudio className="h-3 w-3" /> Direct
                        </span>
                      )}
                      <span
                        className="truncate text-muted-foreground text-[11px]"
                        title={a.audio_url}
                      >
                        {a.audio_url}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2 min-w-[200px]">
                    <AudioPlayer src={a.audio_url} title={a.title} compact />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEditModal(a)}
                        className="h-8 w-8 rounded-full p-0"
                        title="Edit Audio"
                      >
                        <Edit3 className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteConfirmId(a.id)}
                        className="h-8 w-8 rounded-full p-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        title="Hapus Audio"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal Add/Edit Audio */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="font-display font-bold text-foreground">
              {editingItem ? "Edit Audio SOS Penenangan" : "Tambah Audio SOS Penenangan Baru"}
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold">Judul Audio SOS:</label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Contoh: Menenangkan Detak Jantung"
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Kategori Emosi:</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as "Cemas" | "Marah" | "Sedih" })
                  }
                  className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary"
                >
                  <option value="Cemas">Cemas (Anxiety / Panic)</option>
                  <option value="Marah">Marah (Anger / Frustration)</option>
                  <option value="Sedih">Sedih (Sadness / Grief)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold">
                  Unggah File MP3 / WAV ke Storage (Rekomendasi):
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="file"
                    accept="audio/*"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                    className="rounded-xl text-xs file:bg-primary file:text-primary-foreground file:border-0 file:rounded-lg file:px-2 file:py-1 file:mr-2 cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold">
                  Atau Audio URL (Direct MP3, Supabase, atau YouTube):
                </label>
                <Input
                  value={form.audio_url}
                  onChange={(e) => setForm({ ...form, audio_url: e.target.value })}
                  placeholder="https://...mp3 atau https://drive.google.com/..."
                  className="rounded-xl"
                />
                <p className="text-[10px] text-muted-foreground leading-tight">
                  💡 Menggunakan file MP3 langsung atau Supabase Storage akan memutar audio 100%
                  native tanpa frame.
                </p>
              </div>

              {/* Live Preview Player */}
              {form.audio_url.trim() && (
                <div className="rounded-2xl border border-border/80 bg-muted/30 p-3 space-y-1.5">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Preview Player:
                  </span>
                  <AudioPlayer src={form.audio_url} title={form.title || "Preview Audio"} compact />
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold">Durasi (Detik):</label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    value={form.duration_seconds}
                    onChange={(e) => setForm({ ...form, duration_seconds: Number(e.target.value) })}
                    className="rounded-xl"
                  />
                  <span className="text-[11px] text-muted-foreground shrink-0 font-medium">
                    = {Math.floor((form.duration_seconds || 0) / 60)}m{" "}
                    {(form.duration_seconds || 0) % 60}s
                  </span>
                </div>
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
              <Button onClick={saveAudio} disabled={isUploading} className="rounded-full">
                Simpan Audio
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl">
            <h3 className="font-display font-bold text-foreground">Hapus Audio SOS Ini?</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Tindakan ini tidak dapat dibatalkan dan audio akan hilang dari halaman SOS pengguna.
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
                onClick={() => deleteAudio(deleteConfirmId)}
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
