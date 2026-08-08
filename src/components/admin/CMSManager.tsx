import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Trash2,
  Edit3,
  ArrowUp,
  ArrowDown,
  Headphones,
  BookOpen,
  HelpCircle,
  Search,
  Sparkles,
  ExternalLink,
  Youtube,
  HardDrive,
  FileAudio,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { parseAudioUrl } from "@/lib/audioUtils";

export function CMSManager() {
  // Query quick stats count for header banner
  const audioCountQuery = useQuery({
    queryKey: ["admin-cms-audio-count"],
    queryFn: async () => {
      const { count, error } = await supabase.from("audio_first_aid").select("id", { count: "exact", head: true });
      if (error) return 0;
      return count ?? 0;
    },
  });

  const healingCountQuery = useQuery({
    queryKey: ["admin-cms-healing-count"],
    queryFn: async () => {
      const { count, error } = await supabase.from("healing_modules").select("id", { count: "exact", head: true });
      if (error) return 0;
      return count ?? 0;
    },
  });

  const promptsCountQuery = useQuery({
    queryKey: ["admin-cms-prompts-count"],
    queryFn: async () => {
      const { count, error } = await supabase.from("journal_prompts").select("id", { count: "exact", head: true });
      if (error) return 0;
      return count ?? 0;
    },
  });

  return (
    <div className="space-y-5">
      {/* Top Banner Header & User Sync Links */}
      <div className="rounded-3xl border border-primary/20 bg-gradient-to-r from-primary/10 via-card to-emerald-500/10 p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <Headphones className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-foreground">
                  CMS Program & Content Pemulihan
                </h2>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  Realtime Synced
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                Kelola trek Audio Penenang (SOS 24/7), Modul Terstruktur 7-Day Healing Path, dan Pertanyaan Pemandu Jurnal R.A.S.A yang tampil langsung di dashboard pengguna.
              </p>
            </div>
          </div>

          {/* Quick Metrics & Links */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to="/sos"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted hover:text-primary"
            >
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              SOS Audio ({audioCountQuery.data ?? 0})
              <ExternalLink className="h-3 w-3 opacity-60" />
            </Link>
            <Link
              to="/healing"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted hover:text-primary"
            >
              <BookOpen className="h-3.5 w-3.5 text-primary" />
              Modul ({healingCountQuery.data ?? 0})
              <ExternalLink className="h-3 w-3 opacity-60" />
            </Link>
            <Link
              to="/jurnal"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted hover:text-primary"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              Jurnal ({promptsCountQuery.data ?? 0})
              <ExternalLink className="h-3 w-3 opacity-60" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main CMS Sub-Tabs */}
      <Tabs defaultValue="audio" className="w-full">
        <TabsList className="grid w-full grid-cols-3 rounded-full bg-muted/70 p-1 shadow-inner">
          <TabsTrigger value="audio" className="rounded-full text-xs font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Headphones className="mr-2 h-3.5 w-3.5" /> SOS Audio Penenang
          </TabsTrigger>
          <TabsTrigger value="healing" className="rounded-full text-xs font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <BookOpen className="mr-2 h-3.5 w-3.5" /> 7-Day Healing Path
          </TabsTrigger>
          <TabsTrigger value="prompts" className="rounded-full text-xs font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <HelpCircle className="mr-2 h-3.5 w-3.5" /> Jurnal R.A.S.A Prompts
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
   1. Audio First-Aid CMS Component (SOS Penenangan 24/7)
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
      const { data, error } = await supabase.from("audio_first_aid").select("*").order("created_at", { ascending: true });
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
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.audio_url.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategoryFilter === "Semua" || item.category.toLowerCase() === selectedCategoryFilter.toLowerCase();
    return matchesSearch && matchesCat;
  });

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
                  selectedCategoryFilter === cat ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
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
                <td colSpan={6} className="py-8 text-center text-muted-foreground">Memuat daftar audio SOS…</td>
              </tr>
            )}
            {filteredData?.length === 0 && !query.isLoading && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">Tidak ada trek audio SOS yang cocok.</td>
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
                      <span className="truncate text-muted-foreground text-[11px]" title={a.audio_url}>
                        {a.audio_url}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2 min-w-[200px]">
                    <AudioPlayer src={a.audio_url} title={a.title} compact />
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
              {editingItem ? "Edit Audio SOS Penenangan" : "Tambah Audio SOS Penenangan Baru"}
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold">Judul Audio SOS:</label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Contoh: Menenangkan Detak Jantung" className="rounded-xl" />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Kategori Emosi:</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as "Cemas" | "Marah" | "Sedih" })}
                  className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary"
                >
                  <option value="Cemas">Cemas (Anxiety / Panic)</option>
                  <option value="Marah">Marah (Anger / Frustration)</option>
                  <option value="Sedih">Sedih (Sadness / Grief)</option>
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
                  💡 Mendukung link MP3/WAV langsung, share link Google Drive (Public), dan link YouTube.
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
                <div className="flex items-center gap-2">
                  <Input type="number" value={form.duration_seconds} onChange={(e) => setForm({ ...form, duration_seconds: Number(e.target.value) })} className="rounded-xl" />
                  <span className="text-[11px] text-muted-foreground shrink-0 font-medium">
                    = {Math.floor((form.duration_seconds || 0) / 60)}m {(form.duration_seconds || 0) % 60}s
                  </span>
                </div>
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
            <h3 className="font-display font-bold text-foreground">Hapus Audio SOS Ini?</h3>
            <p className="mt-1 text-xs text-muted-foreground">Tindakan ini tidak dapat dibatalkan dan audio akan hilang dari halaman SOS pengguna.</p>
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
   2. 7-Day Healing Path Module CMS Component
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
      const { data, error } = await supabase.from("healing_modules").select("*").order("order_index", { ascending: true });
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

  const filteredData = query.data?.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()))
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
                <td colSpan={6} className="py-8 text-center text-muted-foreground">Memuat modul pemulihan 7-Day Healing…</td>
              </tr>
            )}
            {filteredData?.length === 0 && !query.isLoading && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">Tidak ada modul yang cocok.</td>
              </tr>
            )}
            {filteredData?.map((m, i) => (
              <tr key={m.id} className="transition hover:bg-muted/40">
                <td className="px-4 py-3 font-bold text-primary">Hari {m.order_index}</td>
                <td className="px-4 py-3 font-semibold text-foreground">{m.title}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${m.is_premium ? "bg-primary text-primary-foreground shadow-xs" : "bg-muted text-muted-foreground"}`}>
                    {m.is_premium ? "PREMIUM" : "FREE"}
                  </span>
                </td>
                <td className="max-w-[220px] truncate px-4 py-3 text-muted-foreground">{m.description || "—"}</td>
                <td className="px-4 py-2 min-w-[180px]">
                  {m.media_url ? (
                    <AudioPlayer src={m.media_url} title={m.title} compact />
                  ) : (
                    <span className="text-[11px] italic text-muted-foreground">Tanpa media</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button size="sm" variant="ghost" disabled={i === 0} onClick={() => moveOrder(m, "up")} className="h-8 w-8 rounded-full p-0" title="Naikkan Urutan">
                      <ArrowUp className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                    <Button size="sm" variant="ghost" disabled={i === (query.data?.length ?? 1) - 1} onClick={() => moveOrder(m, "down")} className="h-8 w-8 rounded-full p-0" title="Turunkan Urutan">
                      <ArrowDown className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => openEditModal(m)} className="h-8 w-8 rounded-full p-0" title="Edit Modul">
                      <Edit3 className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setDeleteConfirmId(m.id)} className="h-8 w-8 rounded-full p-0 text-destructive hover:bg-destructive/10" title="Hapus Modul">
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
                <Input type="number" value={form.order_index} onChange={(e) => setForm({ ...form, order_index: Number(e.target.value) })} className="rounded-xl" />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Judul Modul:</label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Contoh: Menerima Perasaanmu" className="rounded-xl" />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Deskripsi Singkat:</label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Tuliskan gambaran singkat modul..." className="rounded-xl" />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Media Audio/Video URL (Opsional MP3, Google Drive, YouTube):</label>
                <Input
                  value={form.media_url}
                  onChange={(e) => setForm({ ...form, media_url: e.target.value })}
                  placeholder="https://drive.google.com/... atau https://youtube.com/watch?v=..."
                  className="rounded-xl"
                />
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
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                />
                <label htmlFor="is_premium" className="font-semibold cursor-pointer select-none">
                  Khusus Anggota Premium (Berlangganan)
                </label>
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
   3. Journal Prompts (Jurnal R.A.S.A) CMS Component
   ========================================================================= */
type PromptItem = {
  id: string;
  mood_category: string;
  question_text: string;
};

const PRESET_MOODS = [
  { name: "Cemas", emoji: "😰" },
  { name: "Sedih", emoji: "🥺" },
  { name: "Marah", emoji: "😡" },
  { name: "Kesepian", emoji: "🌌" },
  { name: "Lelah", emoji: "😮‍💨" },
  { name: "Tenang", emoji: "🌿" },
];

function PromptsCMS() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PromptItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMoodFilter, setSelectedMoodFilter] = useState<string>("Semua");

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

  const invalidatePromptsQueries = () => {
    qc.invalidateQueries({ queryKey: ["admin-cms-prompts"] });
    qc.invalidateQueries({ queryKey: ["journal-prompts"] });
    qc.invalidateQueries({ queryKey: ["admin-cms-prompts-count"] });
  };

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
      toast.error("Kalimat pertanyaan pemandu wajib diisi.");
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
      toast.success("Pertanyaan pemandu berhasil diperbarui.");
    } else {
      const { error } = await supabase.from("journal_prompts").insert({
        mood_category: form.mood_category.trim(),
        question_text: form.question_text.trim(),
      });

      if (error) {
        console.error("Gagal insert pertanyaan:", error);
        return toast.error(`Gagal menambahkan pertanyaan: ${error.message}`);
      }
      toast.success("Pertanyaan pemandu baru berhasil ditambahkan.");
    }

    setModalOpen(false);
    invalidatePromptsQueries();
  };

  const deletePrompt = async (id: string) => {
    const { error } = await supabase.from("journal_prompts").delete().eq("id", id);
    if (error) return toast.error("Gagal menghapus pertanyaan.");
    toast.success("Pertanyaan pemandu berhasil dihapus.");
    setDeleteConfirmId(null);
    invalidatePromptsQueries();
  };

  const filteredData = query.data?.filter((item) => {
    const matchesSearch =
      item.question_text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.mood_category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMood =
      selectedMoodFilter === "Semua" ||
      item.mood_category.toLowerCase() === selectedMoodFilter.toLowerCase();
    return matchesSearch && matchesMood;
  });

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
              placeholder="Cari pertanyaan atau mood..."
              className="h-8 pl-8 text-xs rounded-xl"
            />
          </div>
          {/* Mood Filter Pills */}
          <div className="flex flex-wrap items-center gap-1 bg-muted/60 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setSelectedMoodFilter("Semua")}
              className={`rounded-lg px-2.5 py-1 transition ${
                selectedMoodFilter === "Semua" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Semua Mood
            </button>
            {PRESET_MOODS.map((m) => (
              <button
                key={m.name}
                onClick={() => setSelectedMoodFilter(m.name)}
                className={`rounded-lg px-2 py-1 transition flex items-center gap-1 ${
                  selectedMoodFilter === m.name ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{m.emoji}</span> {m.name}
              </button>
            ))}
          </div>
        </div>

        <Button onClick={openAddModal} className="rounded-full text-xs shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> Tambah Pertanyaan Baru
        </Button>
      </div>

      {/* Table List */}
      <div className="w-full overflow-x-auto rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead className="border-b border-border/70 bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold min-w-[140px]">Kategori Mood</th>
              <th className="px-4 py-3 font-semibold">Kalimat Pertanyaan Pemandu (Step S: Selami)</th>
              <th className="px-4 py-3 font-semibold text-right min-w-[90px]">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {query.isLoading && (
              <tr>
                <td colSpan={3} className="py-8 text-center text-muted-foreground">Memuat pertanyaan pemandu Jurnal R.A.S.A…</td>
              </tr>
            )}
            {filteredData?.length === 0 && !query.isLoading && (
              <tr>
                <td colSpan={3} className="py-8 text-center text-muted-foreground">Tidak ada pertanyaan yang cocok.</td>
              </tr>
            )}
            {filteredData?.map((p) => {
              const matchedPreset = PRESET_MOODS.find((m) => m.name.toLowerCase() === p.mood_category.toLowerCase());
              return (
                <tr key={p.id} className="transition hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold text-primary">
                      {matchedPreset?.emoji && <span>{matchedPreset.emoji}</span>}
                      {p.mood_category}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground leading-relaxed">{p.question_text}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => openEditModal(p)} className="h-8 w-8 rounded-full p-0" title="Edit Pertanyaan">
                        <Edit3 className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setDeleteConfirmId(p.id)} className="h-8 w-8 rounded-full p-0 text-destructive hover:bg-destructive/10" title="Hapus Pertanyaan">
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

      {/* Modal Add/Edit Prompt */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="font-display font-bold text-foreground">
              {editingItem ? "Edit Pertanyaan Pemandu Jurnal" : "Tambah Pertanyaan Pemandu Baru"}
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold">Kategori Mood:</label>
                {/* Preset Mood Selector Buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_MOODS.map((m) => (
                    <button
                      type="button"
                      key={m.name}
                      onClick={() => setForm({ ...form, mood_category: m.name })}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border transition flex items-center gap-1 ${
                        form.mood_category.toLowerCase() === m.name.toLowerCase()
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted/40 border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span>{m.emoji}</span> {m.name}
                    </button>
                  ))}
                </div>
                <Input
                  value={form.mood_category}
                  onChange={(e) => setForm({ ...form, mood_category: e.target.value })}
                  placeholder="Atau ketik mood kustom..."
                  className="rounded-xl mt-1"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Kalimat Pertanyaan Pemandu (Tahap Selami):</label>
                <Textarea
                  value={form.question_text}
                  onChange={(e) => setForm({ ...form, question_text: e.target.value })}
                  rows={4}
                  placeholder="Contoh: Apa sensasi fisik yang terasa paling dominan di tubuhmu saat ini?"
                  className="rounded-xl"
                />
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
