import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sparkles, Plus, Edit2, Trash2, BookOpen, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

type KnowledgeItem = {
  id: string;
  title: string;
  category: string;
  content: string;
  is_active: boolean;
  updated_at: string;
};

export function AIKnowledgeBaseManager() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<KnowledgeItem | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Framework");
  const [content, setContent] = useState("");

  const MAX_CONTENT_LENGTH = 50000;

  const resetForm = () => {
    setTitle("");
    setCategory("Framework");
    setContent("");
    setEditingItem(null);
  };

  // Fetch Knowledge Base Items
  const { data: items, isLoading } = useQuery({
    queryKey: ["admin-ai-knowledge-base"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ai_knowledge_base")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data as KnowledgeItem[];
    },
  });

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error("Judul dan isi panduan wajib diisi.");
      return;
    }

    if (content.trim().length > MAX_CONTENT_LENGTH) {
      toast.error(`Isi panduan maksimal ${MAX_CONTENT_LENGTH} karakter.`);
      return;
    }

    const payload = {
      title: title.trim(),
      category: category.trim() || "Framework",
      content: content.trim(),
      is_active: true,
      updated_at: new Date().toISOString(),
    };

    if (editingItem) {
      const { error } = await supabase
        .from("ai_knowledge_base")
        .update(payload)
        .eq("id", editingItem.id);
      if (error) {
        console.error("Gagal memperbarui panduan AI:", error);
        toast.error(`Gagal memperbarui panduan: ${error.message || "Error server"}`);
        return;
      }
      toast.success("Panduan AI berhasil diperbarui!");
    } else {
      const insertPayload = {
        id: crypto.randomUUID(),
        ...payload,
      };
      const { error } = await supabase.from("ai_knowledge_base").insert(insertPayload);
      if (error) {
        console.error("Gagal menambahkan panduan AI:", error);
        toast.error(`Gagal menambahkan panduan: ${error.message || "Error server"}`);
        return;
      }
      toast.success("Panduan AI baru berhasil ditambahkan!");
    }

    setModalOpen(false);
    resetForm();
    qc.invalidateQueries({ queryKey: ["admin-ai-knowledge-base"] });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus panduan AI ini?")) return;
    const { error } = await supabase.from("ai_knowledge_base").delete().eq("id", id);
    if (error) {
      console.error("Gagal menghapus panduan AI:", error);
      toast.error(`Gagal menghapus: ${error.message || "Error server"}`);
      return;
    }
    toast.success("Panduan berhasil dihapus.");
    qc.invalidateQueries({ queryKey: ["admin-ai-knowledge-base"] });
  };

  const handleToggleActive = async (item: KnowledgeItem) => {
    const { error } = await supabase
      .from("ai_knowledge_base")
      .update({ is_active: !item.is_active })
      .eq("id", item.id);
    if (error) {
      console.error("Gagal mengubah status aktif:", error);
      toast.error(`Gagal mengubah status aktif: ${error.message || "Error server"}`);
      return;
    }
    qc.invalidateQueries({ queryKey: ["admin-ai-knowledge-base"] });
  };

  const activeCount = items?.filter((i) => i.is_active).length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-bold text-foreground">
              AI Knowledge Base & Training Center
            </h2>
            {!isLoading && (
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600">
                {activeCount} aktif
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Kelola pedoman R.A.S.A framework, aturan empati, dan batasan instruksi agar AI Agent semakin cerdas.
          </p>
          <p className="text-[11px] text-muted-foreground/70 mt-0.5">
            Panduan aktif akan otomatis di-inject ke setiap sesi Konsultasi AI (maks. 10 panduan terbaru).
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
          className="rounded-full text-xs font-semibold shadow-sm"
        >
          <Plus className="mr-1 h-4 w-4" /> Tambah Panduan Baru
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {isLoading ? (
          <p className="text-xs text-muted-foreground font-semibold">Memuat knowledge base...</p>
        ) : !items?.length ? (
          <p className="text-xs text-muted-foreground col-span-2 text-center p-6">
            Belum ada data panduan AI. Silakan tambahkan panduan pertama.
          </p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="rounded-3xl border border-border/70 bg-card p-6 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-2xl bg-primary/10 text-primary">
                    <BookOpen className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-bold text-muted-foreground">
                      {item.category}
                    </span>
                    <h3 className="font-display font-bold text-base text-foreground mt-0.5">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      setEditingItem(item);
                      setTitle(item.title);
                      setCategory(item.category);
                      setContent(item.content);
                      setModalOpen(true);
                    }}
                  >
                    <Edit2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => void handleDelete(item.id)}
                  >
                    <Trash2 className="h-4 w-4 text-rose-500" />
                  </Button>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-muted/30 border border-border/60 text-xs leading-relaxed text-foreground whitespace-pre-wrap">
                {item.content}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-muted-foreground">
                  Diperbarui: {new Date(item.updated_at).toLocaleDateString("id-ID")}
                </span>
                <button
                  onClick={() => void handleToggleActive(item)}
                  className={`rounded-full px-3 py-1 text-[10px] font-bold transition ${
                    item.is_active
                      ? "bg-emerald-500/15 text-emerald-600"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {item.is_active ? "● Aktif" : "○ Non-Aktif"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={(open) => {
        if (!open) resetForm();
        setModalOpen(open);
      }}>
        <DialogContent className="max-w-lg rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-bold">
              {editingItem ? "Edit Panduan AI" : "Tambah Panduan AI Baru"}
            </DialogTitle>
          </DialogHeader>

          <div className="mt-4 space-y-3 text-xs">
            <div>
              <label className="font-semibold text-muted-foreground">Judul Panduan:</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="misal: R.A.S.A Framework Coaching"
                className="rounded-xl mt-1"
              />
            </div>

            <div>
              <label className="font-semibold text-muted-foreground">Kategori:</label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Framework / Guideline / Directives"
                className="rounded-xl mt-1"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-muted-foreground">Isi Panduan / Prompt System:</label>
                <span className={`text-[10px] font-semibold ${
                  content.length > MAX_CONTENT_LENGTH
                    ? "text-rose-500"
                    : content.length > MAX_CONTENT_LENGTH * 0.8
                    ? "text-amber-500"
                    : "text-muted-foreground/60"
                }`}>
                  {content.length}/{MAX_CONTENT_LENGTH}
                </span>
              </div>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                placeholder="Tuliskan instruksi sistem AI..."
                className="rounded-xl mt-0"
              />
              {content.length > MAX_CONTENT_LENGTH && (
                <p className="text-[10px] text-rose-500 mt-1">Konten melebihi batas maksimal {MAX_CONTENT_LENGTH} karakter.</p>
              )}
            </div>

            <Button onClick={() => void handleSave()} className="w-full rounded-full py-5 font-semibold mt-2">
              Simpan Panduan Knowledge Base
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
