import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Edit3, Search } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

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

export function JournalCMSManager() {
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
      const { data, error } = await supabase
        .from("journal_prompts")
        .select("*")
        .order("created_at", { ascending: true });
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
                selectedMoodFilter === "Semua"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Semua Mood
            </button>
            {PRESET_MOODS.map((m) => (
              <button
                key={m.name}
                onClick={() => setSelectedMoodFilter(m.name)}
                className={`rounded-lg px-2 py-1 transition flex items-center gap-1 ${
                  selectedMoodFilter === m.name
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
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
              <th className="px-4 py-3 font-semibold">
                Kalimat Pertanyaan Pemandu (Step S: Selami)
              </th>
              <th className="px-4 py-3 font-semibold text-right min-w-[90px]">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {query.isLoading && (
              <tr>
                <td colSpan={3} className="py-8 text-center text-muted-foreground">
                  Memuat pertanyaan pemandu Jurnal R.A.S.A…
                </td>
              </tr>
            )}
            {filteredData?.length === 0 && !query.isLoading && (
              <tr>
                <td colSpan={3} className="py-8 text-center text-muted-foreground">
                  Tidak ada pertanyaan yang cocok.
                </td>
              </tr>
            )}
            {filteredData?.map((p) => {
              const matchedPreset = PRESET_MOODS.find(
                (m) => m.name.toLowerCase() === p.mood_category.toLowerCase(),
              );
              return (
                <tr key={p.id} className="transition hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold text-primary">
                      {matchedPreset?.emoji && <span>{matchedPreset.emoji}</span>}
                      {p.mood_category}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground leading-relaxed">
                    {p.question_text}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEditModal(p)}
                        className="h-8 w-8 rounded-full p-0"
                        title="Edit Pertanyaan"
                      >
                        <Edit3 className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteConfirmId(p.id)}
                        className="h-8 w-8 rounded-full p-0 text-destructive hover:bg-destructive/10"
                        title="Hapus Pertanyaan"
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
              <Button
                variant="outline"
                onClick={() => setModalOpen(false)}
                className="rounded-full"
              >
                Batal
              </Button>
              <Button onClick={savePrompt} className="rounded-full">
                Simpan Pertanyaan
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl">
            <h3 className="font-display font-bold text-foreground">Hapus Pertanyaan Ini?</h3>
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
                onClick={() => deletePrompt(deleteConfirmId)}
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
