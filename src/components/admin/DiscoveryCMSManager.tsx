import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Trash2,
  Edit3,
  Compass,
  BookOpen,
  Sparkles,
  HelpCircle,
  X,
  Check,
  Search,
  Lock,
  Play,
  FileText,
  Link2,
  Layers,
  CheckSquare,
  Square,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  fetchUserConditions,
  fetchMaterialCategories,
  fetchDiscoveryQuestions,
  type UserCondition,
  type MaterialCategory,
  type DiscoveryQuestion,
  type MaterialItem,
  type MaterialMapping,
} from "@/lib/discovery";

export function DiscoveryCMSManager() {
  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-primary/20 bg-gradient-to-r from-primary/10 via-card to-accent/10 p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Compass className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              Discovery & Healing Materials CMS
            </h2>
            <p className="text-xs text-muted-foreground">
              Kelola materi pembelajaran, kategorisasi topik, opsi kondisi emosional, pertanyaan
              populer, serta relasi rekomendasi (Multi-Mapping).
            </p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="materials">
        <TabsList className="grid w-full grid-cols-3 rounded-full bg-muted/60 p-1">
          <TabsTrigger value="materials" className="rounded-full text-xs font-semibold">
            <FileText className="mr-2 h-3.5 w-3.5" /> Pengelola Materi & Media
          </TabsTrigger>
          <TabsTrigger value="conditions" className="rounded-full text-xs font-semibold">
            <Sparkles className="mr-2 h-3.5 w-3.5" /> Master Kondisi (Metode 1)
          </TabsTrigger>
          <TabsTrigger value="questions" className="rounded-full text-xs font-semibold">
            <HelpCircle className="mr-2 h-3.5 w-3.5" /> Master Pertanyaan (Metode 3)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="materials" className="mt-4">
          <MaterialsTabManager />
        </TabsContent>

        <TabsContent value="conditions" className="mt-4">
          <ConditionsTabManager />
        </TabsContent>

        <TabsContent value="questions" className="mt-4">
          <QuestionsTabManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* =========================================================================
   1. Materials Manager Tab Component (with Multi-Mapping Assignment)
   ========================================================================= */
function MaterialsTabManager() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MaterialItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState("");

  // Form State
  const [form, setForm] = useState<{
    title: string;
    slug: string;
    content_body: string;
    media_url: string;
    is_premium: boolean;
    category_id: string;
    selectedConditionIds: string[];
    selectedQuestionIds: string[];
  }>({
    title: "",
    slug: "",
    content_body: "",
    media_url: "",
    is_premium: true,
    category_id: "",
    selectedConditionIds: [],
    selectedQuestionIds: [],
  });

  // Data Queries
  const materialsQuery = useQuery({
    queryKey: ["admin-materials-list"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("materials")
        .select("*, category:material_categories(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as MaterialItem[];
    },
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin-material-categories"],
    queryFn: fetchMaterialCategories,
  });

  const conditionsQuery = useQuery({
    queryKey: ["admin-user-conditions"],
    queryFn: fetchUserConditions,
  });

  const questionsQuery = useQuery({
    queryKey: ["admin-discovery-questions"],
    queryFn: fetchDiscoveryQuestions,
  });

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      title: "",
      slug: "",
      content_body: "",
      media_url: "",
      is_premium: true,
      category_id: categoriesQuery.data?.[0]?.id || "",
      selectedConditionIds: [],
      selectedQuestionIds: [],
    });
    setModalOpen(true);
  };

  const openEditModal = async (item: MaterialItem) => {
    setEditingItem(item);

    // Fetch existing mappings for this material
    const { data: mappings } = await supabase
      .from("material_mappings")
      .select("*")
      .eq("material_id", item.id);

    const conditionIds = (mappings || [])
      .filter((m) => m.condition_id)
      .map((m) => m.condition_id as string);
    const questionIds = (mappings || [])
      .filter((m) => m.question_id)
      .map((m) => m.question_id as string);

    setForm({
      title: item.title,
      slug: item.slug,
      content_body: item.content_body,
      media_url: item.media_url || "",
      is_premium: item.is_premium,
      category_id: item.category_id || categoriesQuery.data?.[0]?.id || "",
      selectedConditionIds: conditionIds,
      selectedQuestionIds: questionIds,
    });
    setModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    const slugified = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    setForm((prev) => ({
      ...prev,
      title: val,
      slug: editingItem ? prev.slug : slugified,
    }));
  };

  const toggleConditionId = (id: string) => {
    setForm((prev) => ({
      ...prev,
      selectedConditionIds: prev.selectedConditionIds.includes(id)
        ? prev.selectedConditionIds.filter((item) => item !== id)
        : [...prev.selectedConditionIds, id],
    }));
  };

  const toggleQuestionId = (id: string) => {
    setForm((prev) => ({
      ...prev,
      selectedQuestionIds: prev.selectedQuestionIds.includes(id)
        ? prev.selectedQuestionIds.filter((item) => item !== id)
        : [...prev.selectedQuestionIds, id],
    }));
  };

  const saveMaterial = async () => {
    if (!form.title.trim() || !form.content_body.trim()) {
      toast.error("Judul dan isi materi tidak boleh kosong.");
      return;
    }

    try {
      const slugToUse =
        form.slug.trim() ||
        form.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "");

      let materialId = editingItem?.id;

      if (editingItem) {
        const { error } = await supabase
          .from("materials")
          .update({
            title: form.title,
            slug: slugToUse,
            content_body: form.content_body,
            media_url: form.media_url || null,
            is_premium: form.is_premium,
            category_id: form.category_id || null,
          })
          .eq("id", editingItem.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("materials")
          .insert({
            title: form.title,
            slug: slugToUse,
            content_body: form.content_body,
            media_url: form.media_url || null,
            is_premium: form.is_premium,
            category_id: form.category_id || null,
          })
          .select("id")
          .single();
        if (error) throw error;
        materialId = data.id;
      }

      // Sync Multi-Mapping Assignment
      if (materialId) {
        // Delete existing mappings
        await supabase.from("material_mappings").delete().eq("material_id", materialId);

        // Build new mapping records
        const newMappings: {
          material_id: string;
          condition_id: string | null;
          question_id: string | null;
        }[] = [];

        form.selectedConditionIds.forEach((condId) => {
          newMappings.push({ material_id: materialId!, condition_id: condId, question_id: null });
        });

        form.selectedQuestionIds.forEach((qId) => {
          newMappings.push({ material_id: materialId!, condition_id: null, question_id: qId });
        });

        if (newMappings.length > 0) {
          const { error: mapErr } = await supabase.from("material_mappings").insert(newMappings);
          if (mapErr) console.warn("Warning inserting mappings:", mapErr);
        }
      }

      toast.success(
        editingItem ? "Materi berhasil diperbarui." : "Materi baru berhasil ditambahkan.",
      );
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ["admin-materials-list"] });
      qc.invalidateQueries({ queryKey: ["discovery-materials-condition"] });
      qc.invalidateQueries({ queryKey: ["discovery-materials-category"] });
      qc.invalidateQueries({ queryKey: ["discovery-materials-question"] });
    } catch (err: any) {
      toast.error(err.message || "Gagal menyimpan materi.");
    }
  };

  const deleteMaterial = async (id: string) => {
    try {
      const { error } = await supabase.from("materials").delete().eq("id", id);
      if (error) throw error;
      toast.success("Materi berhasil dihapus.");
      setDeleteConfirmId(null);
      qc.invalidateQueries({ queryKey: ["admin-materials-list"] });
    } catch (err: any) {
      toast.error(err.message || "Gagal menghapus materi.");
    }
  };

  const filteredMaterials = (materialsQuery.data || []).filter((m) =>
    m.title.toLowerCase().includes(searchFilter.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-card p-4 border border-border/70">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Cari materi..."
            className="pl-9 text-xs rounded-xl"
          />
        </div>
        <Button
          onClick={openAddModal}
          className="w-full sm:w-auto rounded-xl text-xs font-bold gap-2"
        >
          <Plus className="h-4 w-4" /> Tambah Materi Baru
        </Button>
      </div>

      {materialsQuery.isLoading ? (
        <div className="py-12 text-center text-xs text-muted-foreground font-semibold flex items-center justify-center gap-2">
          <RefreshCw className="h-4 w-4 animate-spin text-primary" /> Memuat daftar materi...
        </div>
      ) : !filteredMaterials.length ? (
        <div className="rounded-3xl border border-dashed border-border/80 bg-card p-8 text-center text-xs text-muted-foreground">
          Belum ada materi pembelajaran yang dibuat.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredMaterials.map((mat) => (
            <div
              key={mat.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                    {mat.category?.name || "Uncategorized"}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      mat.is_premium
                        ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        : "bg-emerald-500/15 text-emerald-600"
                    }`}
                  >
                    {mat.is_premium ? "Premium Only" : "Free Access"}
                  </span>
                </div>
                <h3 className="font-display text-sm font-bold text-foreground">{mat.title}</h3>
                <p className="text-xs text-muted-foreground line-clamp-1">{mat.content_body}</p>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditModal(mat)}
                  className="rounded-xl text-xs font-semibold gap-1.5"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit & Mapping
                </Button>
                {deleteConfirmId === mat.id ? (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteMaterial(mat.id)}
                      className="rounded-xl text-xs font-bold px-2 py-1"
                    >
                      <Check className="h-3.5 w-3.5" /> Ya
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirmId(null)}
                      className="rounded-xl text-xs px-2 py-1"
                    >
                      <X className="h-3.5 w-3.5" /> Batal
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteConfirmId(mat.id)}
                    className="rounded-xl text-xs text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form Tambah/Edit Materi & Multi-Mapping */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border/80 bg-card p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="font-display text-base font-bold">
                {editingItem ? "Edit Materi & Discovery Mapping" : "Tambah Materi Baru"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-full bg-muted p-2 text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-foreground">Judul Materi</label>
                  <Input
                    type="text"
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Contoh: Pertolongan Pertama 24 Jam Usai Dikhianati"
                    className="rounded-xl text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-foreground">Slug URL (Unik)</label>
                  <Input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                    placeholder="pertolongan-pertama-24-jam"
                    className="rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-foreground">Kategori Topik (Metode 2)</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
                    className="w-full rounded-xl border border-input bg-background p-2.5 text-xs font-semibold"
                  >
                    {(categoriesQuery.data || []).map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.emoji} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-foreground">Status Akses (Paywall)</label>
                  <select
                    value={form.is_premium ? "premium" : "free"}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, is_premium: e.target.value === "premium" }))
                    }
                    className="w-full rounded-xl border border-input bg-background p-2.5 text-xs font-semibold"
                  >
                    <option value="premium">🔒 Khusus Premium (Locked for Free)</option>
                    <option value="free">🌐 Gratis untuk Semua User</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-foreground">
                  Media URL Pendamping (YouTube / Google Drive / MP3)
                </label>
                <Input
                  type="text"
                  value={form.media_url}
                  onChange={(e) => setForm((p) => ({ ...p, media_url: e.target.value }))}
                  placeholder="https://www.youtube.com/watch?v=... atau link mp3"
                  className="rounded-xl text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-foreground">
                  Isi Artikel / Panduan Pemulihan (Markdown / Text)
                </label>
                <Textarea
                  rows={6}
                  value={form.content_body}
                  onChange={(e) => setForm((p) => ({ ...p, content_body: e.target.value }))}
                  placeholder="Tuliskan panduan pemulihan lengkap..."
                  className="rounded-xl text-xs font-mono"
                />
              </div>

              {/* MULTI-MAPPING ASSIGNMENT SECTION */}
              <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                <h4 className="font-display text-xs font-bold text-primary flex items-center gap-1.5">
                  <Link2 className="h-4 w-4" /> Multi-Mapping Assignment (Discovery Recommendation
                  Engine)
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Petakan materi ini agar otomatis direkomendasikan saat pengguna memilih kondisi
                  emosional tertentu (Metode 1) atau mengeklik pertanyaan populer (Metode 3).
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {/* Conditions Multi-Select */}
                  <div className="space-y-2">
                    <p className="font-bold text-foreground text-[11px] uppercase tracking-wider">
                      Hubungkan ke Kondisi saat Ini (Metode 1):
                    </p>
                    <div className="max-h-48 overflow-y-auto space-y-1.5 rounded-xl border border-border/70 bg-card p-2">
                      {(conditionsQuery.data || []).map((cond) => {
                        const checked = form.selectedConditionIds.includes(cond.id);
                        return (
                          <div
                            key={cond.id}
                            onClick={() => toggleConditionId(cond.id)}
                            className={`flex items-center gap-2 rounded-lg p-1.5 cursor-pointer text-[11px] font-semibold transition ${
                              checked ? "bg-primary/10 text-primary" : "hover:bg-muted"
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="h-3.5 w-3.5" />
                            ) : (
                              <Square className="h-3.5 w-3.5 text-muted-foreground" />
                            )}
                            <span>
                              {cond.emoji} {cond.label_text}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Questions Multi-Select */}
                  <div className="space-y-2">
                    <p className="font-bold text-foreground text-[11px] uppercase tracking-wider">
                      Hubungkan ke Pertanyaan Populer (Metode 3):
                    </p>
                    <div className="max-h-48 overflow-y-auto space-y-1.5 rounded-xl border border-border/70 bg-card p-2">
                      {(questionsQuery.data || []).map((q) => {
                        const checked = form.selectedQuestionIds.includes(q.id);
                        return (
                          <div
                            key={q.id}
                            onClick={() => toggleQuestionId(q.id)}
                            className={`flex items-center gap-2 rounded-lg p-1.5 cursor-pointer text-[11px] font-semibold transition ${
                              checked ? "bg-primary/10 text-primary" : "hover:bg-muted"
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="h-3.5 w-3.5" />
                            ) : (
                              <Square className="h-3.5 w-3.5 text-muted-foreground" />
                            )}
                            <span>"{q.question_text}"</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border/60 pt-4">
              <Button
                variant="ghost"
                onClick={() => setModalOpen(false)}
                className="rounded-xl text-xs"
              >
                Batal
              </Button>
              <Button onClick={saveMaterial} className="rounded-xl text-xs font-bold">
                Simpan & Update Discovery
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   2. Conditions Manager Tab Component (Metode 1 Master Data)
   ========================================================================= */
function ConditionsTabManager() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ emoji: "💔", label_text: "", order_index: 0 });
  const [editingId, setEditingId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["admin-user-conditions"],
    queryFn: fetchUserConditions,
  });

  const saveCondition = async () => {
    if (!form.label_text.trim()) return;
    try {
      if (editingId) {
        await supabase
          .from("user_conditions")
          .update({ emoji: form.emoji, label_text: form.label_text, order_index: form.order_index })
          .eq("id", editingId);
        toast.success("Opsi kondisi berhasil diperbarui.");
      } else {
        await supabase
          .from("user_conditions")
          .insert({
            emoji: form.emoji,
            label_text: form.label_text,
            order_index: form.order_index,
          });
        toast.success("Opsi kondisi baru berhasil ditambahkan.");
      }
      setForm({ emoji: "💔", label_text: "", order_index: 0 });
      setEditingId(null);
      qc.invalidateQueries({ queryKey: ["admin-user-conditions"] });
      qc.invalidateQueries({ queryKey: ["discovery-conditions"] });
    } catch (err: any) {
      toast.error(err.message || "Gagal menyimpan kondisi.");
    }
  };

  const deleteCondition = async (id: string) => {
    try {
      await supabase.from("user_conditions").delete().eq("id", id);
      toast.success("Kondisi berhasil dihapus.");
      qc.invalidateQueries({ queryKey: ["admin-user-conditions"] });
      qc.invalidateQueries({ queryKey: ["discovery-conditions"] });
    } catch (err: any) {
      toast.error(err.message || "Gagal menghapus.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-3">
        <h3 className="font-display text-sm font-bold">
          {editingId ? "Edit Opsi Kondisi" : "Tambah Opsi Kondisi Baru"}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
          <Input
            type="text"
            value={form.emoji}
            onChange={(e) => setForm((p) => ({ ...p, emoji: e.target.value }))}
            placeholder="Emoji (misal 💔)"
            className="rounded-xl text-xs sm:col-span-1"
          />
          <Input
            type="text"
            value={form.label_text}
            onChange={(e) => setForm((p) => ({ ...p, label_text: e.target.value }))}
            placeholder="Label Kondisi (misal: Baru mengetahui perselingkuhan)"
            className="rounded-xl text-xs sm:col-span-2"
          />
          <Button onClick={saveCondition} className="rounded-xl text-xs font-bold sm:col-span-1">
            {editingId ? "Update" : "Tambah"}
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-2">
        <h4 className="font-display text-xs font-bold text-muted-foreground uppercase tracking-wider">
          Daftar Kondisi Emosional Terdaftar (Metode 1)
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(query.data || []).map((cond) => (
            <div
              key={cond.id}
              className="flex items-center justify-between rounded-xl bg-muted/50 p-3 text-xs border border-border/60"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{cond.emoji}</span>
                <span className="font-semibold text-foreground">{cond.label_text}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditingId(cond.id);
                    setForm({
                      emoji: cond.emoji,
                      label_text: cond.label_text,
                      order_index: cond.order_index,
                    });
                  }}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => deleteCondition(cond.id)}
                  className="rounded-lg p-1 text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   3. Questions Manager Tab Component (Metode 3 Master Data)
   ========================================================================= */
function QuestionsTabManager() {
  const qc = useQueryClient();
  const [questionText, setQuestionText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["admin-discovery-questions"],
    queryFn: fetchDiscoveryQuestions,
  });

  const saveQuestion = async () => {
    if (!questionText.trim()) return;
    try {
      if (editingId) {
        await supabase
          .from("questions_discovery")
          .update({ question_text: questionText })
          .eq("id", editingId);
        toast.success("Pertanyaan berhasil diperbarui.");
      } else {
        await supabase.from("questions_discovery").insert({ question_text: questionText });
        toast.success("Pertanyaan baru berhasil ditambahkan.");
      }
      setQuestionText("");
      setEditingId(null);
      qc.invalidateQueries({ queryKey: ["admin-discovery-questions"] });
      qc.invalidateQueries({ queryKey: ["discovery-questions"] });
    } catch (err: any) {
      toast.error(err.message || "Gagal menyimpan pertanyaan.");
    }
  };

  const deleteQuestion = async (id: string) => {
    try {
      await supabase.from("questions_discovery").delete().eq("id", id);
      toast.success("Pertanyaan berhasil dihapus.");
      qc.invalidateQueries({ queryKey: ["admin-discovery-questions"] });
      qc.invalidateQueries({ queryKey: ["discovery-questions"] });
    } catch (err: any) {
      toast.error(err.message || "Gagal menghapus.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-3">
        <h3 className="font-display text-sm font-bold">
          {editingId ? "Edit Pertanyaan Populer" : "Tambah Pertanyaan Populer Baru"}
        </h3>
        <div className="flex gap-2 text-xs">
          <Input
            type="text"
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Contoh: Kenapa saya masih menangis setiap hari?"
            className="rounded-xl text-xs flex-1"
          />
          <Button onClick={saveQuestion} className="rounded-xl text-xs font-bold shrink-0">
            {editingId ? "Update" : "Tambah"}
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-2">
        <h4 className="font-display text-xs font-bold text-muted-foreground uppercase tracking-wider">
          Daftar Pertanyaan Populer (Metode 3)
        </h4>

        <div className="space-y-2">
          {(query.data || []).map((q) => (
            <div
              key={q.id}
              className="flex items-center justify-between rounded-xl bg-muted/50 p-3 text-xs border border-border/60"
            >
              <span className="font-bold text-foreground">"{q.question_text}"</span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => {
                    setEditingId(q.id);
                    setQuestionText(q.question_text);
                  }}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => deleteQuestion(q.id)}
                  className="rounded-lg p-1 text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
