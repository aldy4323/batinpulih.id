import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import {
  Compass,
  Search,
  Sparkles,
  Lock,
  BookOpen,
  HelpCircle,
  HeartHandshake,
  CheckCircle2,
  X,
  Play,
  FileText,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  RefreshCw,
  Zap,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseAudioUrl } from "@/lib/audioUtils";
import {
  fetchUserConditions,
  fetchMaterialCategories,
  fetchDiscoveryQuestions,
  fetchMaterialsByCondition,
  fetchMaterialsByCategory,
  fetchMaterialsByQuestion,
  searchMaterials,
  DEFAULT_CATEGORIES,
  type UserCondition,
  type MaterialCategory,
  type DiscoveryQuestion,
  type MaterialItem,
} from "@/lib/discovery";

export const Route = createFileRoute("/_authenticated/discovery")({
  head: () => ({
    meta: [
      { title: "Penemuan Materi & Panduan Healing — batinpulih.id" },
      {
        name: "description",
        content: "Pilih dari 3 cara praktis menemukan artikel & panduan emosional.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Penemuan Materi & Panduan Healing — batinpulih.id" },
      {
        property: "og:description",
        content: "Temukan jawaban & langkah pemulihan emosional Anda secara intuitif.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContentDiscoveryPage,
});

type TabMode = "condition" | "topic" | "question";

function ContentDiscoveryPage() {
  const { isPremium } = useAuth();
  const [activeTab, setActiveTab] = useState<TabMode>("condition");

  // State for Method 1 (Condition)
  const [selectedConditionId, setSelectedConditionId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return (
        sessionStorage.getItem("tp_selected_condition") || "11111111-1111-1111-1111-111111111101"
      );
    }
    return "11111111-1111-1111-1111-111111111101";
  });

  // State for Method 2 (Topic)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  // State for Method 3 (Question / Search)
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State for Reading Material
  const [activeMaterial, setActiveMaterial] = useState<MaterialItem | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPremiumTitle, setSelectedPremiumTitle] = useState("");

  // Persist condition selection
  const handleSelectCondition = (id: string) => {
    setSelectedConditionId(id);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("tp_selected_condition", id);
    }
  };

  // Queries
  const conditionsQuery = useQuery({
    queryKey: ["discovery-conditions"],
    queryFn: fetchUserConditions,
  });

  const categoriesQuery = useQuery({
    queryKey: ["discovery-categories"],
    queryFn: fetchMaterialCategories,
  });

  const questionsQuery = useQuery({
    queryKey: ["discovery-questions"],
    queryFn: fetchDiscoveryQuestions,
  });

  // Materials by Condition (Metode 1)
  const conditionMaterialsQuery = useQuery({
    queryKey: ["discovery-materials-condition", selectedConditionId],
    enabled: activeTab === "condition" && !!selectedConditionId,
    queryFn: () => fetchMaterialsByCondition(selectedConditionId),
  });

  // Materials by Category (Metode 2)
  const categoryMaterialsQuery = useQuery({
    queryKey: ["discovery-materials-category", selectedCategoryId],
    enabled: activeTab === "topic" && !!selectedCategoryId,
    queryFn: () => fetchMaterialsByCategory(selectedCategoryId!),
  });

  // Materials by Question (Metode 3)
  const questionMaterialsQuery = useQuery({
    queryKey: ["discovery-materials-question", selectedQuestionId],
    enabled: activeTab === "question" && !!selectedQuestionId,
    queryFn: () => fetchMaterialsByQuestion(selectedQuestionId!),
  });

  // Freeform Search Materials
  const searchResultsQuery = useQuery({
    queryKey: ["discovery-search", searchQuery],
    enabled: activeTab === "question" && searchQuery.trim().length > 1,
    queryFn: () => searchMaterials(searchQuery),
  });

  const handleOpenMaterial = (mat: MaterialItem) => {
    if (mat.is_premium && !isPremium) {
      setSelectedPremiumTitle(mat.title);
      setShowUpgradeModal(true);
      return;
    }
    setActiveMaterial(mat);
  };

  const selectedCondition = conditionsQuery.data?.find((c) => c.id === selectedConditionId);
  const selectedCategory = (categoriesQuery.data || DEFAULT_CATEGORIES).find(
    (c) => c.id === selectedCategoryId,
  );
  const selectedQuestion = questionsQuery.data?.find((q) => q.id === selectedQuestionId);

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <section className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-accent/20 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <Compass className="h-6 w-6" />
          </span>
          <div>
            <span className="rounded-full bg-primary/15 px-3 py-1 text-[11px] font-bold text-primary">
              Content Discovery & Healing Modules
            </span>
            <h1 className="mt-1 font-display text-xl font-extrabold sm:text-2xl">
              Cari & Temukan Materi Pemulihan
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              3 Cara cepat menemukan artikel panduan, audio relaksasi, dan solusi krisis rumah
              tangga.
            </p>
          </div>
        </div>

        {/* 3 Tab Navigation Selector */}
        <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-muted/80 p-1.5">
          <button
            onClick={() => setActiveTab("condition")}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition ${
              activeTab === "condition"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="truncate">1. Kondisi Saat Ini</span>
          </button>

          <button
            onClick={() => setActiveTab("topic")}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition ${
              activeTab === "topic"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-primary" />
            <span className="truncate">2. Berdasarkan Topik</span>
          </button>

          <button
            onClick={() => setActiveTab("question")}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition ${
              activeTab === "question"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5 text-primary" />
            <span className="truncate">3. Berdasarkan Pertanyaan</span>
          </button>
        </div>
      </section>

      {/* =========================================================================
          METODE 1: BERDASARKAN KONDISI SAAT INI (DEFAULT)
         ========================================================================= */}
      {activeTab === "condition" && (
        <div className="space-y-6 animate-fade-in">
          {/* Header / Onboarding Widget */}
          <div className="rounded-3xl border border-border/70 bg-card p-5">
            <h2 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-primary/10 text-xs text-primary font-extrabold">
                1
              </span>
              Saat ini yang paling menggambarkan kondisi Anda adalah...
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Pilih salah satu kondisi di bawah ini untuk mendapatkan rekomendasi panduan & langkah
              pemulihan khusus.
            </p>

            {/* Interactive Chip Grid */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(conditionsQuery.data || []).map((cond) => {
                const isSelected = selectedConditionId === cond.id;
                return (
                  <button
                    key={cond.id}
                    onClick={() => handleSelectCondition(cond.id)}
                    className={`flex items-center gap-3 rounded-2xl border p-3 text-left text-xs font-semibold transition ${
                      isSelected
                        ? "border-primary bg-primary/10 text-foreground shadow-sm ring-1 ring-primary/40"
                        : "border-border/70 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <span className="text-xl shrink-0">{cond.emoji}</span>
                    <span className="flex-1 leading-snug">{cond.label_text}</span>
                    {isSelected && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Behavior & Recommendation Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold flex items-center gap-2">
                  <span>Rekomendasi Materi & Langkah Pemulihan Untuk Anda</span>
                </h3>
                {selectedCondition && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Disesuaikan dengan kondisi:{" "}
                    <span className="font-bold text-primary">
                      {selectedCondition.emoji} {selectedCondition.label_text}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {conditionMaterialsQuery.isLoading ? (
              <div className="flex items-center justify-center py-12 text-xs font-semibold text-muted-foreground gap-2">
                <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                Memuat rekomendasi materi pemulihan...
              </div>
            ) : !conditionMaterialsQuery.data?.length ? (
              <EmptyState message="Belum ada materi spesifik yang dipetakan untuk kondisi ini. Tim kami sedang menyiapkan panduan tambahan." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {conditionMaterialsQuery.data.map((mat) => (
                  <MaterialCard
                    key={mat.id}
                    material={mat}
                    isPremiumUser={isPremium}
                    onClick={() => handleOpenMaterial(mat)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* =========================================================================
          METODE 2: BERDASARKAN TOPIK (EKSPLORASI MANDIRI)
         ========================================================================= */}
      {activeTab === "topic" && (
        <div className="space-y-6 animate-fade-in">
          {/* Header */}
          <div className="rounded-3xl border border-border/70 bg-card p-5">
            <h2 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-primary/10 text-xs text-primary font-extrabold">
                2
              </span>
              10 Kategori Utama Pembelajaran & Pemulihan
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Eksplorasi topik pilihan secara mandiri sesuai dengan fokus pembelajaran yang Anda
              butuhkan saat ini.
            </p>
          </div>

          {/* If a category is selected, show category filter header & items */}
          {selectedCategoryId ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl bg-muted/60 p-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{selectedCategory?.emoji || "🌿"}</span>
                  <div>
                    <h3 className="font-display text-sm font-bold">{selectedCategory?.name}</h3>
                    <p className="text-[11px] text-muted-foreground">
                      {selectedCategory?.description}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCategoryId(null)}
                  className="rounded-full text-xs"
                >
                  Lihat Semua Kategori
                </Button>
              </div>

              {categoryMaterialsQuery.isLoading ? (
                <div className="flex items-center justify-center py-12 text-xs font-semibold text-muted-foreground gap-2">
                  <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                  Memuat materi kategori...
                </div>
              ) : !categoryMaterialsQuery.data?.length ? (
                <EmptyState message="Belum ada materi publikasi di kategori ini. Materi baru sedang diproduksi." />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {categoryMaterialsQuery.data.map((mat) => (
                    <MaterialCard
                      key={mat.id}
                      material={mat}
                      isPremiumUser={isPremium}
                      onClick={() => handleOpenMaterial(mat)}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* 10 Main Categories Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {DEFAULT_CATEGORIES.map((cat) => {
                const isHighlight = cat.name.includes("Bertahan atau Melepaskan");
                return (
                  <div
                    key={cat.id}
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`group cursor-pointer rounded-3xl border p-5 shadow-[var(--shadow-soft)] transition hover:-translate-y-1 ${
                      isHighlight
                        ? "border-primary/50 bg-gradient-to-br from-primary/10 via-card to-accent/30 ring-1 ring-primary/30"
                        : "border-border/70 bg-card hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-2xl">
                        {cat.emoji}
                      </span>
                      {isHighlight ? (
                        <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-extrabold text-primary-foreground shadow-sm animate-pulse">
                          Highlight Category
                        </span>
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
                      )}
                    </div>

                    <h3 className="mt-3 font-display text-base font-bold text-foreground group-hover:text-primary transition">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {cat.description}
                    </p>

                    {/* Subtopics Badges */}
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {cat.subtopics.map((sub, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg bg-muted/80 px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                        >
                          • {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          METODE 3: BERDASARKAN PERTANYAAN (INTERACTIVE QUESTION CARDS)
         ========================================================================= */}
      {activeTab === "question" && (
        <div className="space-y-6 animate-fade-in">
          {/* Header & Search Bar */}
          <div className="rounded-3xl border border-border/70 bg-card p-5 space-y-4">
            <div>
              <h2 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-primary/10 text-xs text-primary font-extrabold">
                  3
                </span>
                Apa yang ingin Anda ketahui hari ini?
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Ketik pertanyaan bebas atau pilih kartu pertanyaan populer yang mencerminkan rasa
                ingin tahu & isi hati Anda.
              </p>
            </div>

            {/* Interactive Search Bar */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ketik kata kunci (contoh: overthinking, pelakor, maafkan, selingkuh)..."
                className="rounded-2xl pl-10 pr-4 py-2.5 text-xs border-border/70 focus:ring-primary"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Search Query Mode */}
          {searchQuery.trim().length > 1 ? (
            <section className="space-y-4">
              <h3 className="font-display text-sm font-bold text-foreground">
                Hasil Pencarian Kata Kunci: "{searchQuery}"
              </h3>

              {searchResultsQuery.isLoading ? (
                <div className="flex items-center justify-center py-12 text-xs font-semibold text-muted-foreground gap-2">
                  <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                  Mencari materi terkait...
                </div>
              ) : !searchResultsQuery.data?.length ? (
                <EmptyState
                  message={`Tidak ditemukan materi dengan kata kunci "${searchQuery}". Coba kata kunci lain atau pilih pertanyaan populer di bawah.`}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {searchResultsQuery.data.map((mat) => (
                    <MaterialCard
                      key={mat.id}
                      material={mat}
                      isPremiumUser={isPremium}
                      onClick={() => handleOpenMaterial(mat)}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              {/* Popular Question Cards */}
              <div className="space-y-3">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Pertanyaan Populer Pengguna Batin Pulih
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(questionsQuery.data || []).map((q) => {
                    const isSelected = selectedQuestionId === q.id;
                    return (
                      <button
                        key={q.id}
                        onClick={() => setSelectedQuestionId(isSelected ? null : q.id)}
                        className={`flex items-center justify-between rounded-2xl border p-4 text-left text-xs font-bold transition ${
                          isSelected
                            ? "border-primary bg-primary/10 text-primary shadow-sm"
                            : "border-border/70 bg-card text-foreground hover:border-primary/40 hover:bg-muted/50"
                        }`}
                      >
                        <span className="leading-snug">"{q.question_text}"</span>
                        <ChevronRight
                          className={`h-4 w-4 shrink-0 transition ${
                            isSelected ? "rotate-90 text-primary" : "text-muted-foreground"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mapped Answers / Materials for Selected Question */}
              {selectedQuestionId && (
                <section className="space-y-4 pt-2 border-t border-border/70 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-sm font-bold text-foreground">
                        Jawaban & Artikel Panduan Terkait:
                      </h3>
                      <p className="text-xs text-primary font-semibold">
                        "{selectedQuestion?.question_text}"
                      </p>
                    </div>
                  </div>

                  {questionMaterialsQuery.isLoading ? (
                    <div className="flex items-center justify-center py-10 text-xs font-semibold text-muted-foreground gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                      Memuat materi jawaban...
                    </div>
                  ) : !questionMaterialsQuery.data?.length ? (
                    <EmptyState message="Belum ada jawaban artikel khusus untuk pertanyaan ini. Anda dapat berkonsultasi langsung dengan Konselor AI Batin Pulih." />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {questionMaterialsQuery.data.map((mat) => (
                        <MaterialCard
                          key={mat.id}
                          material={mat}
                          isPremiumUser={isPremium}
                          onClick={() => handleOpenMaterial(mat)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      )}

      {/* =========================================================================
          MATERIAL READER MODAL
         ========================================================================= */}
      {activeMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border/80 bg-card p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-border/60 pb-4">
              <div>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
                  {activeMaterial.category?.name || "Modul Pemulihan"}
                </span>
                <h2 className="mt-2 font-display text-lg font-bold text-foreground">
                  {activeMaterial.title}
                </h2>
              </div>
              <button
                onClick={() => setActiveMaterial(null)}
                className="rounded-full bg-muted p-2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Media Player Section if media_url exists */}
            {activeMaterial.media_url && (
              <div className="rounded-2xl border border-border/70 bg-muted/50 p-4">
                <p className="text-xs font-bold text-foreground flex items-center gap-1.5 mb-2">
                  <Play className="h-4 w-4 text-primary" /> Audio / Media Pendamping
                </p>

                {activeMaterial.media_url.includes("youtube.com") ||
                activeMaterial.media_url.includes("youtu.be") ? (
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                    <iframe
                      src={
                        activeMaterial.media_url.includes("watch?v=")
                          ? activeMaterial.media_url.replace("watch?v=", "embed/")
                          : activeMaterial.media_url
                      }
                      title={activeMaterial.title}
                      className="h-full w-full"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <audio controls className="w-full rounded-xl" src={activeMaterial.media_url}>
                    Browser Anda tidak mendukung pemutar audio.
                  </audio>
                )}
              </div>
            )}

            {/* Material Body Content */}
            <div className="prose prose-sm max-w-none text-xs leading-relaxed text-foreground/90 space-y-3 whitespace-pre-line">
              {activeMaterial.content_body}
            </div>

            <div className="pt-4 border-t border-border/60 flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Terenkripsi & Didukung oleh
                batinpulih.id
              </span>
              <Button
                size="sm"
                onClick={() => setActiveMaterial(null)}
                className="rounded-2xl text-xs font-bold"
              >
                Tutup Panduan
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          PREMIUM PAYWALL UPGRADE MODAL
         ========================================================================= */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-3xl border border-primary/30 bg-card p-6 shadow-2xl text-center space-y-4">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">
              <Lock className="h-7 w-7" />
            </div>

            <div>
              <span className="rounded-full bg-primary/15 px-3 py-1 text-[10px] font-bold text-primary">
                Akses Khusus Premium
              </span>
              <h2 className="mt-2 font-display text-lg font-bold text-foreground">
                Materi Terkunci
              </h2>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Modul <strong>"{selectedPremiumTitle}"</strong> berisi panduan eksklusif, analisis
                trauma mendalam, dan audio relaksasi khusus member Premium.
              </p>
            </div>

            <div className="rounded-2xl bg-muted/60 p-4 text-left space-y-2 text-xs">
              <p className="font-bold text-foreground">Keuntungan Membership Premium:</p>
              <ul className="space-y-1.5 text-muted-foreground text-[11px]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Akses 100+ Modul
                  Pembelajaran & Discovery tanpa batas
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Chat Konsultasi AI
                  Psikolog 24/7 tanpa batas harian
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Akses Komunitas
                  Dinding Dukungan Privat
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <Link to="/upgrade">
                <Button className="w-full rounded-2xl bg-primary py-3 text-xs font-bold text-primary-foreground shadow-md hover:bg-primary/90">
                  Upgrade Membership Sekarang →
                </Button>
              </Link>
              <Button
                variant="ghost"
                onClick={() => setShowUpgradeModal(false)}
                className="w-full rounded-2xl text-xs font-semibold text-muted-foreground"
              >
                Nanti Saja
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MaterialCard({
  material,
  isPremiumUser,
  onClick,
}: {
  material: MaterialItem;
  isPremiumUser: boolean;
  onClick: () => void;
}) {
  const isLocked = material.is_premium && !isPremiumUser;

  return (
    <div
      onClick={onClick}
      className={`group cursor-pointer rounded-3xl border p-4 transition shadow-[var(--shadow-soft)] hover:-translate-y-0.5 flex flex-col justify-between ${
        isLocked
          ? "border-border/80 bg-muted/30 hover:border-primary/40"
          : "border-border/70 bg-card hover:border-primary/50"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
            {material.category?.name || "Modul Pemulihan"}
          </span>
          {material.is_premium ? (
            <span
              className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                isPremiumUser
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
              }`}
            >
              {isLocked ? <Lock className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
              {isLocked ? "Terkunci (Premium)" : "Premium Unlocked"}
            </span>
          ) : (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
              Gratis (Free)
            </span>
          )}
        </div>

        <h3 className="mt-3 font-display text-sm font-bold text-foreground group-hover:text-primary transition line-clamp-2">
          {material.title}
        </h3>

        <p className="mt-1.5 text-xs text-muted-foreground line-clamp-3 leading-relaxed">
          {material.content_body}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3 text-xs font-bold text-primary">
        <span className="flex items-center gap-1 text-[11px]">
          {material.media_url ? (
            <Play className="h-3.5 w-3.5" />
          ) : (
            <FileText className="h-3.5 w-3.5" />
          )}
          {material.media_url ? "Video/Audio Panduan" : "Artikel Panduan"}
        </span>
        <span className="flex items-center gap-0.5 text-[11px] group-hover:translate-x-1 transition">
          {isLocked ? "Buka Kunci →" : "Baca Selengkapnya →"}
        </span>
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-border/80 bg-card p-8 text-center space-y-3">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <BookOpen className="h-6 w-6" />
      </div>
      <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">{message}</p>
    </div>
  );
}
