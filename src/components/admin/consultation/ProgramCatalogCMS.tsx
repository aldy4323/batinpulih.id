import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Plus, Trash2, Edit2, Clock, Video, Crown, Sparkles, Layers } from "lucide-react";
import { toast } from "sonner";
import { formatRupiah } from "@/lib/mayar";

export type ProgramRow = {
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
      "Menhadapi Narsistic",
      "Mendapatkan keputusan terbaik dalam pernikahan",
    ],
    is_active: true,
    order_index: 2,
  },
];

export function ProgramCatalogCMS() {
  const qc = useQueryClient();

  const [programModalOpen, setProgramModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<ProgramRow | null>(null);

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

  // Fetch Programs CMS
  const { data: dbPrograms, refetch: refetchPrograms } = useQuery({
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
      const localStr = localStorage.getItem("batin_pulih_consultation_programs");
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
        localStorage.setItem("batin_pulih_consultation_programs", JSON.stringify(finalProgs));
      } else if (localProgs !== null) {
        finalProgs = localProgs;
      } else {
        finalProgs = [...DEFAULT_SEED_PROGRAMS];
        localStorage.setItem("batin_pulih_consultation_programs", JSON.stringify(finalProgs));
      }

      finalProgs.sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
      return finalProgs;
    },
  });

  const programs = dbPrograms;

  const handleOpenAddProgram = () => {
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
  };

  const handleOpenEditProgram = (p: ProgramRow) => {
    setEditingProgram(p);
    setProgTitle(p.title);
    setProgSlug(p.slug);
    setProgBadge(p.badge_tag || "");
    setProgPrice(p.price);
    setProgNormalPrice(p.normal_price || p.price * 3);
    setProgDuration(p.duration_text || "⏱ 45–60 Menit");
    setProgPlatform(p.platform_text || "WhatsApp Call");
    setProgBenefitsText(Array.isArray(p.benefits) ? p.benefits.join("\n") : "");
    setProgOrderIndex(p.order_index || 1);
    setProgIsActive(p.is_active ?? true);
    setProgramModalOpen(true);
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

      if (
        editingProgram &&
        !editingProgram.id.startsWith("p") &&
        !editingProgram.id.startsWith("prog_")
      ) {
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

    const currentProgs = dbPrograms || DEFAULT_SEED_PROGRAMS;
    let updatedProgs: ProgramRow[] = [];
    if (editingProgram) {
      updatedProgs = currentProgs.map((p) =>
        p.id === editingProgram.id || p.slug === programObj.slug ? programObj : p,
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
    localStorage.setItem("batin_pulih_consultation_programs", JSON.stringify(updatedProgs));

    setProgramModalOpen(false);
    setEditingProgram(null);
    toast.success(
      editingProgram ? "Program berhasil diperbarui!" : "Program baru berhasil ditambahkan!",
    );
    qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
    qc.invalidateQueries({ queryKey: ["consultation-programs"] });
    window.dispatchEvent(new Event("batin_pulih_programs_updated"));
  };

  const handleToggleProgramActive = async (program: ProgramRow) => {
    const currentProgs = dbPrograms || DEFAULT_SEED_PROGRAMS;
    const updatedProgs = currentProgs.map((p) =>
      p.id === program.id || p.slug === program.slug ? { ...p, is_active: !p.is_active } : p,
    );
    localStorage.setItem("batin_pulih_consultation_programs", JSON.stringify(updatedProgs));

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
    window.dispatchEvent(new Event("batin_pulih_programs_updated"));
  };

  const handleDeleteProgram = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus program ini dari CMS?")) return;

    const currentProgs = dbPrograms || DEFAULT_SEED_PROGRAMS;
    const targetProg = currentProgs.find((p) => p.id === id);
    const targetSlug = targetProg?.slug;

    const updatedProgs = currentProgs.filter(
      (p) => p.id !== id && (targetSlug ? p.slug !== targetSlug : true),
    );
    localStorage.setItem("batin_pulih_consultation_programs", JSON.stringify(updatedProgs));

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
    window.dispatchEvent(new Event("batin_pulih_programs_updated"));
  };

  const handleSeedDefaultPrograms = async () => {
    try {
      localStorage.setItem(
        "batin_pulih_consultation_programs",
        JSON.stringify(DEFAULT_SEED_PROGRAMS),
      );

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
        console.warn("Supabase auto-seed warning:", dbErr);
      }

      toast.success("Berhasil memuat paket program standar!");
      qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
      qc.invalidateQueries({ queryKey: ["consultation-programs"] });
      window.dispatchEvent(new Event("teman_pulih_programs_updated"));
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error
          ? err.message
          : (err as { message?: string })?.message || "Terjadi kesalahan";
      console.error(err);
      toast.error(`Gagal melakukan seed: ${errMsg}`);
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border border-border/70 p-4 rounded-2xl">
        <div>
          <h2 className="font-display font-bold text-foreground text-sm flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" /> Katalog Paket Konsultasi 1-on-1 (Client
            Dashboard Sync)
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Setiap perubahan harga, benefit, dan status aktif akan langsung ter-update di katalog
            bimbingan privat pengguna.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(!programs || programs.length === 0) && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleSeedDefaultPrograms}
              className="rounded-full text-xs"
            >
              Seed Program Standar
            </Button>
          )}
          <Button onClick={handleOpenAddProgram} className="rounded-full text-xs shrink-0">
            <Plus className="h-4 w-4 mr-1" /> Tambah Paket Baru
          </Button>
        </div>
      </div>

      {/* Program Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {programs?.map((p) => (
          <div
            key={p.id}
            className={`rounded-3xl border p-5 transition flex flex-col justify-between ${
              p.is_active
                ? "border-border/80 bg-card shadow-sm hover:border-primary/40"
                : "border-border/40 bg-muted/30 opacity-60"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-bold text-foreground text-base">{p.title}</h3>
                    {p.badge_tag && (
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                        {p.badge_tag}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                    Slug: /{p.slug}
                  </p>
                </div>

                <button
                  onClick={() => handleToggleProgramActive(p)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                    p.is_active
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {p.is_active ? "ACTIVE" : "OFFLINE"}
                </button>
              </div>

              {/* Price & Specs */}
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-2xl font-bold text-primary">
                  {formatRupiah(p.price)}
                </span>
                {p.normal_price > p.price && (
                  <span className="text-xs text-muted-foreground line-through">
                    {formatRupiah(p.normal_price)}
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 font-medium">
                  <Clock className="h-3 w-3 text-primary" /> {p.duration_text}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 font-medium">
                  <Video className="h-3 w-3 text-primary" /> {p.platform_text}
                </span>
              </div>

              {/* Benefits */}
              <div className="mt-4 space-y-1.5 border-t border-border/50 pt-3 text-xs">
                <span className="font-semibold text-foreground text-[11px] uppercase tracking-wider">
                  Poin Pendampingan:
                </span>
                <ul className="space-y-1 text-muted-foreground">
                  {p.benefits?.map((b, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <Sparkles className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Card Actions */}
            <div className="mt-5 flex items-center justify-end gap-2 border-t border-border/50 pt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOpenEditProgram(p)}
                className="rounded-full text-xs h-8"
              >
                <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit Paket
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeleteProgram(p.id)}
                className="rounded-full text-xs h-8 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Program Add/Edit Modal */}
      <Dialog open={programModalOpen} onOpenChange={setProgramModalOpen}>
        <DialogContent className="max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-display font-bold text-foreground flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" />
              {editingProgram ? "Edit Paket Konsultasi 1-on-1" : "Tambah Paket Konsultasi Baru"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Atur detail nama, harga promo, durasi, dan fasilitas pendampingan privat.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-xs mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Nama Program / Paket:</label>
                <Input
                  value={progTitle}
                  onChange={(e) => setProgTitle(e.target.value)}
                  placeholder="Contoh: 🌸 Deep Healing Session"
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Slug URL (Unik):</label>
                <Input
                  value={progSlug}
                  onChange={(e) => setProgSlug(e.target.value)}
                  placeholder="deep-healing-session"
                  className="rounded-xl font-mono text-[11px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Harga Promo (Rp):</label>
                <Input
                  type="number"
                  value={progPrice}
                  onChange={(e) => setProgPrice(Number(e.target.value))}
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Harga Coret (Rp):</label>
                <Input
                  type="number"
                  value={progNormalPrice}
                  onChange={(e) => setProgNormalPrice(Number(e.target.value))}
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Badge Tag (Opsional):</label>
                <Input
                  value={progBadge}
                  onChange={(e) => setProgBadge(e.target.value)}
                  placeholder="Banyak Dipilih"
                  className="rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Durasi Sesi:</label>
                <Input
                  value={progDuration}
                  onChange={(e) => setProgDuration(e.target.value)}
                  placeholder="⏱ 90 Menit"
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Platform Media Sesi:</label>
                <Input
                  value={progPlatform}
                  onChange={(e) => setProgPlatform(e.target.value)}
                  placeholder="Zoom / WhatsApp Call"
                  className="rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">
                Fasilitas & Poin Pendampingan (1 baris per poin):
              </label>
              <Textarea
                value={progBenefitsText}
                onChange={(e) => setProgBenefitsText(e.target.value)}
                rows={4}
                placeholder="Menggali akar luka batin&#10;Sesi emotional healing mendalam&#10;Menyusun langkah pemulihan"
                className="rounded-xl"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="progIsActive"
                  checked={progIsActive}
                  onChange={(e) => setProgIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                />
                <label
                  htmlFor="progIsActive"
                  className="font-semibold text-foreground cursor-pointer select-none"
                >
                  Tampilkan Aktif di Dashboard Client
                </label>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setProgramModalOpen(false)}
                  className="rounded-full text-xs"
                >
                  Batal
                </Button>
                <Button onClick={handleSaveProgram} className="rounded-full text-xs">
                  Simpan Paket
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
