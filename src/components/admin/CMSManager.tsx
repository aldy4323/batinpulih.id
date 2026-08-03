import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Edit3, ArrowUp, ArrowDown, Headphones, BookOpen, HelpCircle, X, Check, Youtube, HardDrive, FileAudio } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { parseAudioUrl } from "@/lib/audioUtils";

export function CMSManager() {
  return (
    <div className="space-y-4">
      <Tabs defaultValue="audio">
        <TabsList className="grid w-full grid-cols-3 rounded-full bg-muted/60">
          <TabsTrigger value="audio" className="rounded-full text-xs font-semibold">
            <Headphones className="mr-2 h-3.5 w-3.5" /> Audio First-Aid
          </TabsTrigger>
          <TabsTrigger value="healing" className="rounded-full text-xs font-semibold">
            <BookOpen className="mr-2 h-3.5 w-3.5" /> Healing Modules
          </TabsTrigger>
          <TabsTrigger value="prompts" className="rounded-full text-xs font-semibold">
            <HelpCircle className="mr-2 h-3.5 w-3.5" /> Journal Prompts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="audio" className="mt-4">
          <AudioCMS />
        </TabsContent>

        <TabsContent value="healing" className="mt-4">
          <HealingCMS />
        </TabsContent>

        <TabsContent value="prompts" className="mt-4">
          <PromptsCMS />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* =========================================================================
   1. Audio First-Aid CMS Component
   ========================================================================= */
type AudioItem = {
  id: string;
  title: string;
  category: "Cemas" | "Marah" | "Sedih";
  audio_url: string;
  duration_seconds: number;
};

function AudioCMS() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AudioItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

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
      const { data, error } = await supabase.from("audio_first_aid").select("*").order("created_at", { ascending: true });
      if (error) throw error;
      return data as AudioItem[];
    },
  });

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
      toast.success("Audio berhasil diperbarui.");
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
      toast.success("Audio baru berhasil ditambahkan.");
    }

    setModalOpen(false);
    qc.invalidateQueries({ queryKey: ["admin-cms-audio"] });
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
      qc.invalidateQueries({ queryKey: ["admin-cms-audio"] });
    } catch (err: any) {
      console.error("Error deleting audio:", err);
      toast.error(`Gagal menghapus audio: ${err.message || "Terjadi kesalahan"}`);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground">
          Kelola trek audio pertolongan pertama (SOS First-Aid)
        </p>
        <Button onClick={openAddModal} className="rounded-full text-xs">
          <Plus className="mr-1 h-4 w-4" /> Tambah Audio Baru
        </Button>
      </div>

      <div className="w-full overflow-x-auto rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="border-b border-border/70 bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Judul Audio</th>
              <th className="px-4 py-3 font-semibold">Kategori Emosi</th>
              <th className="px-4 py-3 font-semibold">Durasi</th>
              <th className="px-4 py-3 font-semibold">URL File</th>
              <th className="px-4 py-3 font-semibold text-right min-w-[90px]">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {query.isLoading && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-muted-foreground">Memuat daftar audio…</td>
              </tr>
            )}
            {query.data?.map((a) => {
              const info = parseAudioUrl(a.audio_url);
              return (
                <tr key={a.id} className="transition hover:bg-muted/40">
                  <td className="px-4 py-3 font-semibold text-foreground">{a.title}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold text-primary">
                      {a.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {Math.round((a.duration_seconds || 0) / 60)} menit ({a.duration_seconds}s)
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
                      <span className="truncate text-muted-foreground text-[11px]" title={a.audio_url}>
                        {a.audio_url}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => openEditModal(a)} className="h-8 w-8 rounded-full p-0" title="Edit Audio">
                        <Edit3 className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setDeleteConfirmId(a.id)} className="h-8 w-8 rounded-full p-0 text-destructive hover:bg-destructive/10 hover:text-destructive" title="Hapus Audio">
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
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="font-display font-bold text-foreground">
              {editingItem ? "Edit Audio First-Aid" : "Tambah Audio First-Aid Baru"}
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold">Judul Audio:</label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Contoh: Menenangkan Detak Jantung" className="rounded-xl" />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Kategori Emosi:</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as "Cemas" | "Marah" | "Sedih" })}
                  className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary"
                >
                  <option value="Cemas">Cemas</option>
                  <option value="Marah">Marah</option>
                  <option value="Sedih">Sedih</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Audio URL (MP3, Google Drive, atau YouTube):</label>
                <Input
                  value={form.audio_url}
                  onChange={(e) => setForm({ ...form, audio_url: e.target.value })}
                  placeholder="https://drive.google.com/... atau https://youtube.com/watch?v=..."
                  className="rounded-xl"
                />
                <p className="text-[10px] text-muted-foreground leading-tight">
                  💡 Mendukung link MP3/WAV langsung, share link Google Drive (Public Access), dan link YouTube.
                </p>
              </div>

              {/* Live Preview Player */}
              {form.audio_url.trim() && (
                <div className="rounded-2xl border border-border/80 bg-muted/30 p-3 space-y-1.5">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Preview Player:</span>
                  <AudioPlayer src={form.audio_url} title={form.title || "Preview Audio"} compact />
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold">Durasi (Detik):</label>
                <Input type="number" value={form.duration_seconds} onChange={(e) => setForm({ ...form, duration_seconds: Number(e.target.value) })} className="rounded-xl" />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)} className="rounded-full">Batal</Button>
              <Button onClick={saveAudio} className="rounded-full">Simpan Audio</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl">
            <h3 className="font-display font-bold text-foreground">Hapus Audio Ini?</h3>
            <p className="mt-1 text-xs text-muted-foreground">Tindakan ini tidak dapat dibatalkan.</p>
            <div className="mt-5 flex justify-center gap-2">
              <Button variant="outline" onClick={() => setDeleteConfirmId(null)} className="rounded-full">Batal</Button>
              <Button variant="destructive" onClick={() => deleteAudio(deleteConfirmId)} className="rounded-full">Ya, Hapus</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   2. Healing Path Module CMS Component (With Re-Order functionality)
   ========================================================================= */
type HealingItem = {
  id: string;
  title: string;
  description: string | null;
  media_url: string | null;
  is_premium: boolean;
  order_index: number;
};

function HealingCMS() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<HealingItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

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
      const { data, error } = await supabase.from("healing_modules").select("*").order("order_index", { ascending: true });
      if (error) throw error;
      return data as HealingItem[];
    },
  });

  const openAddModal = () => {
    const nextOrder = (query.data?.length ?? 0) + 1;
    setEditingItem(null);
    setForm({ title: "", description: "", media_url: "", is_premium: true, order_index: nextOrder });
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
      toast.success("Modul berhasil diperbarui.");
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
      toast.success("Modul baru berhasil ditambahkan.");
    }

    setModalOpen(false);
    qc.invalidateQueries({ queryKey: ["admin-cms-healing"] });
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

    toast.success("Urutan modul diperbarui.");
    qc.invalidateQueries({ queryKey: ["admin-cms-healing"] });
  };

  const deleteModule = async (id: string) => {
    const { error } = await supabase.from("healing_modules").delete().eq("id", id);
    if (error) return toast.error("Gagal menghapus modul.");
    toast.success("Modul berhasil dihapus.");
    setDeleteConfirmId(null);
    qc.invalidateQueries({ queryKey: ["admin-cms-healing"] });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground">
          Kelola urutan dan materi 7-Day Healing Path
        </p>
        <Button onClick={openAddModal} className="rounded-full text-xs">
          <Plus className="mr-1 h-4 w-4" /> Tambah Modul Baru
        </Button>
      </div>

      <div className="w-full overflow-x-auto rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="border-b border-border/70 bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Urutan</th>
              <th className="px-4 py-3 font-semibold">Judul Modul</th>
              <th className="px-4 py-3 font-semibold">Akses</th>
              <th className="px-4 py-3 font-semibold">Deskripsi</th>
              <th className="px-4 py-3 font-semibold text-right">Aksi & Urutan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {query.isLoading && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-muted-foreground">Memuat modul pemulihan…</td>
              </tr>
            )}
            {query.data?.map((m, i) => (
              <tr key={m.id} className="transition hover:bg-muted/40">
                <td className="px-4 py-3 font-bold text-primary">Hari {m.order_index}</td>
                <td className="px-4 py-3 font-semibold text-foreground">{m.title}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${m.is_premium ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                    {m.is_premium ? "PREMIUM" : "FREE"}
                  </span>
                </td>
                <td className="max-w-[200px] truncate px-4 py-3 text-muted-foreground">{m.description || "—"}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button size="sm" variant="ghost" disabled={i === 0} onClick={() => moveOrder(m, "up")} className="rounded-full p-1.5" title="Naikkan Urutan">
                      <ArrowUp className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                    <Button size="sm" variant="ghost" disabled={i === (query.data?.length ?? 1) - 1} onClick={() => moveOrder(m, "down")} className="rounded-full p-1.5" title="Turunkan Urutan">
                      <ArrowDown className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => openEditModal(m)} className="rounded-full p-1.5">
                      <Edit3 className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setDeleteConfirmId(m.id)} className="rounded-full p-1.5">
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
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
              {editingItem ? "Edit Modul Pemulihan" : "Tambah Modul Pemulihan Baru"}
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold">Urutan Hari (Order Index):</label>
                <Input type="number" value={form.order_index} onChange={(e) => setForm({ ...form, order_index: Number(e.target.value) })} className="rounded-xl" />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Judul Modul:</label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Contoh: Menerima Perasaanmu" className="rounded-xl" />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Deskripsi Singkat:</label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="rounded-xl" />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Media URL (Opsional MP3, Google Drive, atau YouTube):</label>
                <Input
                  value={form.media_url}
                  onChange={(e) => setForm({ ...form, media_url: e.target.value })}
                  placeholder="https://drive.google.com/... atau https://youtube.com/watch?v=..."
                  className="rounded-xl"
                />
                <p className="text-[10px] text-muted-foreground leading-tight">
                  💡 Mendukung MP3/WAV, Google Drive, dan YouTube.
                </p>
              </div>

              {form.media_url.trim() && (
                <div className="rounded-2xl border border-border/80 bg-muted/30 p-3 space-y-1.5">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Preview Media:</span>
                  <AudioPlayer src={form.media_url} title={form.title || "Preview Media"} compact />
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="is_premium"
                  checked={form.is_premium}
                  onChange={(e) => setForm({ ...form, is_premium: e.target.checked })}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <label htmlFor="is_premium" className="font-semibold">Khusus Anggota Premium</label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)} className="rounded-full">Batal</Button>
              <Button onClick={saveModule} className="rounded-full">Simpan Modul</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl">
            <h3 className="font-display font-bold text-foreground">Hapus Modul Ini?</h3>
            <p className="mt-1 text-xs text-muted-foreground">Tindakan ini tidak dapat dibatalkan.</p>
            <div className="mt-5 flex justify-center gap-2">
              <Button variant="outline" onClick={() => setDeleteConfirmId(null)} className="rounded-full">Batal</Button>
              <Button variant="destructive" onClick={() => deleteModule(deleteConfirmId)} className="rounded-full">Ya, Hapus</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   3. Journal Prompts CMS Component
   ========================================================================= */
type PromptItem = {
  id: string;
  mood_category: string;
  question_text: string;
};

function PromptsCMS() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PromptItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [form, setForm] = useState({
    mood_category: "Cemas",
    question_text: "",
  });

  const query = useQuery({
    queryKey: ["admin-cms-prompts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("journal_prompts").select("*").order("created_at", { ascending: true });
      if (error) throw error;
      return data as PromptItem[];
    },
  });

  const openAddModal = () => {
    setEditingItem(null);
    setForm({ mood_category: "Cemas", question_text: "" });
    setModalOpen(true);
  };

  const openEditModal = (item: PromptItem) => {
    setEditingItem(item);
    setForm({
      mood_category: item.mood_category,
      question_text: item.question_text,
    });
    setModalOpen(true);
  };

  const savePrompt = async () => {
    if (!form.question_text.trim()) {
      toast.error("Kalimat pertanyaan wajib diisi.");
      return;
    }

    if (editingItem) {
      const { error } = await supabase
        .from("journal_prompts")
        .update({
          mood_category: form.mood_category.trim(),
          question_text: form.question_text.trim(),
        })
        .eq("id", editingItem.id);

      if (error) {
        console.error("Gagal update pertanyaan:", error);
        return toast.error(`Gagal memperbarui pertanyaan: ${error.message}`);
      }
      toast.success("Pertanyaan berhasil diperbarui.");
    } else {
      const { error } = await supabase.from("journal_prompts").insert({
        mood_category: form.mood_category.trim(),
        question_text: form.question_text.trim(),
      });

      if (error) {
        console.error("Gagal insert pertanyaan:", error);
        return toast.error(`Gagal menambahkan pertanyaan: ${error.message}`);
      }
      toast.success("Pertanyaan baru berhasil ditambahkan.");
    }

    setModalOpen(false);
    qc.invalidateQueries({ queryKey: ["admin-cms-prompts"] });
  };

  const deletePrompt = async (id: string) => {
    const { error } = await supabase.from("journal_prompts").delete().eq("id", id);
    if (error) return toast.error("Gagal menghapus pertanyaan.");
    toast.success("Pertanyaan berhasil dihapus.");
    setDeleteConfirmId(null);
    qc.invalidateQueries({ queryKey: ["admin-cms-prompts"] });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground">
          Kelola pertanyaan pemandu jurnal R.A.S.A berdasarkan mood
        </p>
        <Button onClick={openAddModal} className="rounded-full text-xs">
          <Plus className="mr-1 h-4 w-4" /> Tambah Pertanyaan Baru
        </Button>
      </div>

      <div className="w-full overflow-x-auto rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[550px] text-left text-xs">
          <thead className="border-b border-border/70 bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Kategori Mood</th>
              <th className="px-4 py-3 font-semibold">Kalimat Pertanyaan Pemandu</th>
              <th className="px-4 py-3 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {query.isLoading && (
              <tr>
                <td colSpan={3} className="py-8 text-center text-muted-foreground">Memuat pertanyaan pemandu…</td>
              </tr>
            )}
            {query.data?.map((p) => (
              <tr key={p.id} className="transition hover:bg-muted/40">
                <td className="px-4 py-3">
                  <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold text-primary">
                    {p.mood_category}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium text-foreground">{p.question_text}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button size="sm" variant="ghost" onClick={() => openEditModal(p)} className="rounded-full p-2">
                      <Edit3 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setDeleteConfirmId(p.id)} className="rounded-full p-2">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Add/Edit Prompt */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="font-display font-bold text-foreground">
              {editingItem ? "Edit Pertanyaan Pemandu" : "Tambah Pertanyaan Pemandu Baru"}
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold">Kategori Mood:</label>
                <Input value={form.mood_category} onChange={(e) => setForm({ ...form, mood_category: e.target.value })} placeholder="Contoh: Cemas, Sedih, Marah, Hampa" className="rounded-xl" />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Kalimat Pertanyaan Pemandu:</label>
                <Textarea value={form.question_text} onChange={(e) => setForm({ ...form, question_text: e.target.value })} rows={4} placeholder="Contoh: Apa sensasi fisik yang terasa di tubuhmu saat ini?" className="rounded-xl" />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)} className="rounded-full">Batal</Button>
              <Button onClick={savePrompt} className="rounded-full">Simpan Pertanyaan</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl">
            <h3 className="font-display font-bold text-foreground">Hapus Pertanyaan Ini?</h3>
            <p className="mt-1 text-xs text-muted-foreground">Tindakan ini tidak dapat dibatalkan.</p>
            <div className="mt-5 flex justify-center gap-2">
              <Button variant="outline" onClick={() => setDeleteConfirmId(null)} className="rounded-full">Batal</Button>
              <Button variant="destructive" onClick={() => deletePrompt(deleteConfirmId)} className="rounded-full">Ya, Hapus</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
