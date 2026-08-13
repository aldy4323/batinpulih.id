import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useAuth } from "./useAuth-Bx-5AsVL.mjs";
import { t as Button } from "./button-DRsC1qZi.mjs";
import { t as Input } from "./input-DicJzR9-.mjs";
import { At as ChevronRight, C as Sparkles, Ct as Compass, Et as CircleQuestionMark, L as Play, Lt as BookOpen, M as RefreshCw, Ot as CircleCheck, Q as Lock, T as ShieldCheck, ht as FileText, k as Search, r as X } from "../_libs/lucide-react.mjs";
import { a as fetchMaterialsByCondition, c as searchMaterials, i as fetchMaterialsByCategory, n as fetchDiscoveryQuestions, o as fetchMaterialsByQuestion, r as fetchMaterialCategories, s as fetchUserConditions, t as DEFAULT_CATEGORIES } from "./discovery-DJ0o3PSo.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/discovery-DKNNGOKL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ContentDiscoveryPage() {
	const { isPremium } = useAuth();
	const [activeTab, setActiveTab] = (0, import_react.useState)("condition");
	const [selectedConditionId, setSelectedConditionId] = (0, import_react.useState)(() => {
		if (typeof window !== "undefined") return sessionStorage.getItem("tp_selected_condition") || "11111111-1111-1111-1111-111111111101";
		return "11111111-1111-1111-1111-111111111101";
	});
	const [selectedCategoryId, setSelectedCategoryId] = (0, import_react.useState)(null);
	const [selectedQuestionId, setSelectedQuestionId] = (0, import_react.useState)(null);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [activeMaterial, setActiveMaterial] = (0, import_react.useState)(null);
	const [showUpgradeModal, setShowUpgradeModal] = (0, import_react.useState)(false);
	const [selectedPremiumTitle, setSelectedPremiumTitle] = (0, import_react.useState)("");
	const handleSelectCondition = (id) => {
		setSelectedConditionId(id);
		if (typeof window !== "undefined") sessionStorage.setItem("tp_selected_condition", id);
	};
	const conditionsQuery = useQuery({
		queryKey: ["discovery-conditions"],
		queryFn: fetchUserConditions
	});
	const categoriesQuery = useQuery({
		queryKey: ["discovery-categories"],
		queryFn: fetchMaterialCategories
	});
	const questionsQuery = useQuery({
		queryKey: ["discovery-questions"],
		queryFn: fetchDiscoveryQuestions
	});
	const conditionMaterialsQuery = useQuery({
		queryKey: ["discovery-materials-condition", selectedConditionId],
		enabled: activeTab === "condition" && !!selectedConditionId,
		queryFn: () => fetchMaterialsByCondition(selectedConditionId)
	});
	const categoryMaterialsQuery = useQuery({
		queryKey: ["discovery-materials-category", selectedCategoryId],
		enabled: activeTab === "topic" && !!selectedCategoryId,
		queryFn: () => fetchMaterialsByCategory(selectedCategoryId)
	});
	const questionMaterialsQuery = useQuery({
		queryKey: ["discovery-materials-question", selectedQuestionId],
		enabled: activeTab === "question" && !!selectedQuestionId,
		queryFn: () => fetchMaterialsByQuestion(selectedQuestionId)
	});
	const searchResultsQuery = useQuery({
		queryKey: ["discovery-search", searchQuery],
		enabled: activeTab === "question" && searchQuery.trim().length > 1,
		queryFn: () => searchMaterials(searchQuery)
	});
	const handleOpenMaterial = (mat) => {
		if (mat.is_premium && !isPremium) {
			setSelectedPremiumTitle(mat.title);
			setShowUpgradeModal(true);
			return;
		}
		setActiveMaterial(mat);
	};
	const selectedCondition = conditionsQuery.data?.find((c) => c.id === selectedConditionId);
	const selectedCategory = (categoriesQuery.data || DEFAULT_CATEGORIES).find((c) => c.id === selectedCategoryId);
	const selectedQuestion = questionsQuery.data?.find((q) => q.id === selectedQuestionId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-accent/20 p-6 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-6 w-6" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-primary/15 px-3 py-1 text-[11px] font-bold text-primary",
							children: "Content Discovery & Healing Modules"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-1 font-display text-xl font-extrabold sm:text-2xl",
							children: "Cari & Temukan Materi Pemulihan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-0.5 text-xs text-muted-foreground",
							children: "3 Cara cepat menemukan artikel panduan, audio relaksasi, dan solusi krisis rumah tangga."
						})
					] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-muted/80 p-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setActiveTab("condition"),
							className: `flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition ${activeTab === "condition" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: "1. Kondisi Saat Ini"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setActiveTab("topic"),
							className: `flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition ${activeTab === "topic" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-3.5 w-3.5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: "2. Berdasarkan Topik"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setActiveTab("question"),
							className: `flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition ${activeTab === "question" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "h-3.5 w-3.5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: "3. Berdasarkan Pertanyaan"
							})]
						})
					]
				})]
			}),
			activeTab === "condition" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6 animate-fade-in",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl border border-border/70 bg-card p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-sm font-bold text-foreground flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid h-6 w-6 place-items-center rounded-full bg-primary/10 text-xs text-primary font-extrabold",
								children: "1"
							}), "Saat ini yang paling menggambarkan kondisi Anda adalah..."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: "Pilih salah satu kondisi di bawah ini untuk mendapatkan rekomendasi panduan & langkah pemulihan khusus."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5",
							children: (conditionsQuery.data || []).map((cond) => {
								const isSelected = selectedConditionId === cond.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => handleSelectCondition(cond.id),
									className: `flex items-center gap-3 rounded-2xl border p-3 text-left text-xs font-semibold transition ${isSelected ? "border-primary bg-primary/10 text-foreground shadow-sm ring-1 ring-primary/40" : "border-border/70 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xl shrink-0",
											children: cond.emoji
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex-1 leading-snug",
											children: cond.label_text
										}),
										isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary shrink-0" })
									]
								}, cond.id);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center justify-between",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-base font-bold flex items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rekomendasi Materi & Langkah Pemulihan Untuk Anda" })
						}), selectedCondition && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground mt-0.5",
							children: [
								"Disesuaikan dengan kondisi:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold text-primary",
									children: [
										selectedCondition.emoji,
										" ",
										selectedCondition.label_text
									]
								})
							]
						})] })
					}), conditionMaterialsQuery.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-center py-12 text-xs font-semibold text-muted-foreground gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 animate-spin text-primary" }), "Memuat rekomendasi materi pemulihan..."]
					}) : !conditionMaterialsQuery.data?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, { message: "Belum ada materi spesifik yang dipetakan untuk kondisi ini. Tim kami sedang menyiapkan panduan tambahan." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3.5",
						children: conditionMaterialsQuery.data.map((mat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaterialCard, {
							material: mat,
							isPremiumUser: isPremium,
							onClick: () => handleOpenMaterial(mat)
						}, mat.id))
					})]
				})]
			}),
			activeTab === "topic" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6 animate-fade-in",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl border border-border/70 bg-card p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display text-sm font-bold text-foreground flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-6 w-6 place-items-center rounded-full bg-primary/10 text-xs text-primary font-extrabold",
							children: "2"
						}), "10 Kategori Utama Pembelajaran & Pemulihan"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: "Eksplorasi topik pilihan secara mandiri sesuai dengan fokus pembelajaran yang Anda butuhkan saat ini."
					})]
				}), selectedCategoryId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between rounded-2xl bg-muted/60 p-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-2xl",
								children: selectedCategory?.emoji || "🌿"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-sm font-bold",
								children: selectedCategory?.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: selectedCategory?.description
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => setSelectedCategoryId(null),
							className: "rounded-full text-xs",
							children: "Lihat Semua Kategori"
						})]
					}), categoryMaterialsQuery.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-center py-12 text-xs font-semibold text-muted-foreground gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 animate-spin text-primary" }), "Memuat materi kategori..."]
					}) : !categoryMaterialsQuery.data?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, { message: "Belum ada materi publikasi di kategori ini. Materi baru sedang diproduksi." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3.5",
						children: categoryMaterialsQuery.data.map((mat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaterialCard, {
							material: mat,
							isPremiumUser: isPremium,
							onClick: () => handleOpenMaterial(mat)
						}, mat.id))
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3.5",
					children: DEFAULT_CATEGORIES.map((cat) => {
						const isHighlight = cat.name.includes("Bertahan atau Melepaskan");
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: () => setSelectedCategoryId(cat.id),
							className: `group cursor-pointer rounded-3xl border p-5 shadow-[var(--shadow-soft)] transition hover:-translate-y-1 ${isHighlight ? "border-primary/50 bg-gradient-to-br from-primary/10 via-card to-accent/30 ring-1 ring-primary/30" : "border-border/70 bg-card hover:border-primary/40"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-2xl",
										children: cat.emoji
									}), isHighlight ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-extrabold text-primary-foreground shadow-sm animate-pulse",
										children: "Highlight Category"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-3 font-display text-base font-bold text-foreground group-hover:text-primary transition",
									children: cat.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-muted-foreground leading-relaxed line-clamp-2",
									children: cat.description
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3.5 flex flex-wrap gap-1.5",
									children: cat.subtopics.map((sub, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "rounded-lg bg-muted/80 px-2 py-0.5 text-[10px] font-medium text-muted-foreground",
										children: ["• ", sub]
									}, idx))
								})
							]
						}, cat.id);
					})
				})]
			}),
			activeTab === "question" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6 animate-fade-in",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl border border-border/70 bg-card p-5 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display text-sm font-bold text-foreground flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-6 w-6 place-items-center rounded-full bg-primary/10 text-xs text-primary font-extrabold",
							children: "3"
						}), "Apa yang ingin Anda ketahui hari ini?"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: "Ketik pertanyaan bebas atau pilih kartu pertanyaan populer yang mencerminkan rasa ingin tahu & isi hati Anda."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "text",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Ketik kata kunci (contoh: overthinking, pelakor, maafkan, selingkuh)...",
								className: "rounded-2xl pl-10 pr-4 py-2.5 text-xs border-border/70 focus:ring-primary"
							}),
							searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSearchQuery(""),
								className: "absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
							})
						]
					})]
				}), searchQuery.trim().length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-display text-sm font-bold text-foreground",
						children: [
							"Hasil Pencarian Kata Kunci: \"",
							searchQuery,
							"\""
						]
					}), searchResultsQuery.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-center py-12 text-xs font-semibold text-muted-foreground gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 animate-spin text-primary" }), "Mencari materi terkait..."]
					}) : !searchResultsQuery.data?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, { message: `Tidak ditemukan materi dengan kata kunci "${searchQuery}". Coba kata kunci lain atau pilih pertanyaan populer di bawah.` }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3.5",
						children: searchResultsQuery.data.map((mat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaterialCard, {
							material: mat,
							isPremiumUser: isPremium,
							onClick: () => handleOpenMaterial(mat)
						}, mat.id))
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-xs font-bold uppercase tracking-wider text-muted-foreground",
						children: "Pertanyaan Populer Pengguna Teman Pulih"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
						children: (questionsQuery.data || []).map((q) => {
							const isSelected = selectedQuestionId === q.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setSelectedQuestionId(isSelected ? null : q.id),
								className: `flex items-center justify-between rounded-2xl border p-4 text-left text-xs font-bold transition ${isSelected ? "border-primary bg-primary/10 text-primary shadow-sm" : "border-border/70 bg-card text-foreground hover:border-primary/40 hover:bg-muted/50"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "leading-snug",
									children: [
										"\"",
										q.question_text,
										"\""
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: `h-4 w-4 shrink-0 transition ${isSelected ? "rotate-90 text-primary" : "text-muted-foreground"}` })]
							}, q.id);
						})
					})]
				}), selectedQuestionId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-4 pt-2 border-t border-border/70 animate-fade-in",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center justify-between",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-sm font-bold text-foreground",
							children: "Jawaban & Artikel Panduan Terkait:"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-primary font-semibold",
							children: [
								"\"",
								selectedQuestion?.question_text,
								"\""
							]
						})] })
					}), questionMaterialsQuery.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-center py-10 text-xs font-semibold text-muted-foreground gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 animate-spin text-primary" }), "Memuat materi jawaban..."]
					}) : !questionMaterialsQuery.data?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, { message: "Belum ada jawaban artikel khusus untuk pertanyaan ini. Anda dapat berkonsultasi langsung dengan Konselor AI Teman Pulih." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3.5",
						children: questionMaterialsQuery.data.map((mat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaterialCard, {
							material: mat,
							isPremiumUser: isPremium,
							onClick: () => handleOpenMaterial(mat)
						}, mat.id))
					})]
				})] })]
			}),
			activeMaterial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border/80 bg-card p-6 shadow-2xl space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between border-b border-border/60 pb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary",
								children: activeMaterial.category?.name || "Modul Pemulihan"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 font-display text-lg font-bold text-foreground",
								children: activeMaterial.title
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setActiveMaterial(null),
								className: "rounded-full bg-muted p-2 text-muted-foreground hover:text-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
							})]
						}),
						activeMaterial.media_url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border/70 bg-muted/50 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-bold text-foreground flex items-center gap-1.5 mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-4 w-4 text-primary" }), " Audio / Media Pendamping"]
							}), activeMaterial.media_url.includes("youtube.com") || activeMaterial.media_url.includes("youtu.be") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "aspect-video w-full rounded-xl overflow-hidden bg-black",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
									src: activeMaterial.media_url.includes("watch?v=") ? activeMaterial.media_url.replace("watch?v=", "embed/") : activeMaterial.media_url,
									title: activeMaterial.title,
									className: "h-full w-full",
									allowFullScreen: true
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
								controls: true,
								className: "w-full rounded-xl",
								src: activeMaterial.media_url,
								children: "Browser Anda tidak mendukung pemutar audio."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "prose prose-sm max-w-none text-xs leading-relaxed text-foreground/90 space-y-3 whitespace-pre-line",
							children: activeMaterial.content_body
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-4 border-t border-border/60 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] text-muted-foreground flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3.5 w-3.5 text-primary" }), " Terenkripsi & Didukung oleh Teman Pulih"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								onClick: () => setActiveMaterial(null),
								className: "rounded-2xl text-xs font-bold",
								children: "Tutup Panduan"
							})]
						})
					]
				})
			}),
			showUpgradeModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-3xl border border-primary/30 bg-card p-6 shadow-2xl text-center space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-7 w-7" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-primary/15 px-3 py-1 text-[10px] font-bold text-primary",
								children: "Akses Khusus Premium"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 font-display text-lg font-bold text-foreground",
								children: "Materi Terkunci"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground leading-relaxed",
								children: [
									"Modul ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
										"\"",
										selectedPremiumTitle,
										"\""
									] }),
									" berisi panduan eksklusif, analisis trauma mendalam, dan audio relaksasi khusus member Premium."
								]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-muted/60 p-4 text-left space-y-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold text-foreground",
								children: "Keuntungan Membership Premium:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "space-y-1.5 text-muted-foreground text-[11px]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-primary shrink-0" }), " Akses 100+ Modul Pembelajaran & Discovery tanpa batas"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-primary shrink-0" }), " Chat Konsultasi AI Psikolog 24/7 tanpa batas harian"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-primary shrink-0" }), " Akses Komunitas Dinding Dukungan Privat"]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/upgrade",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									className: "w-full rounded-2xl bg-primary py-3 text-xs font-bold text-primary-foreground shadow-md hover:bg-primary/90",
									children: "Upgrade Membership Sekarang →"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => setShowUpgradeModal(false),
								className: "w-full rounded-2xl text-xs font-semibold text-muted-foreground",
								children: "Nanti Saja"
							})]
						})
					]
				})
			})
		]
	});
}
function MaterialCard({ material, isPremiumUser, onClick }) {
	const isLocked = material.is_premium && !isPremiumUser;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		onClick,
		className: `group cursor-pointer rounded-3xl border p-4 transition shadow-[var(--shadow-soft)] hover:-translate-y-0.5 flex flex-col justify-between ${isLocked ? "border-border/80 bg-muted/30 hover:border-primary/40" : "border-border/70 bg-card hover:border-primary/50"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary",
					children: material.category?.name || "Modul Pemulihan"
				}), material.is_premium ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: `flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${isPremiumUser ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/15 text-amber-600 dark:text-amber-400"}`,
					children: [isLocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3 w-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3" }), isLocked ? "Terkunci (Premium)" : "Premium Unlocked"]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground",
					children: "Gratis (Free)"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-3 font-display text-sm font-bold text-foreground group-hover:text-primary transition line-clamp-2",
				children: material.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 text-xs text-muted-foreground line-clamp-3 leading-relaxed",
				children: material.content_body
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 flex items-center justify-between border-t border-border/50 pt-3 text-xs font-bold text-primary",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center gap-1 text-[11px]",
				children: [material.media_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-3.5 w-3.5" }), material.media_url ? "Video/Audio Panduan" : "Artikel Panduan"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "flex items-center gap-0.5 text-[11px] group-hover:translate-x-1 transition",
				children: isLocked ? "Buka Kunci →" : "Baca Selengkapnya →"
			})]
		})]
	});
}
function EmptyState({ message }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-3xl border border-dashed border-border/80 bg-card p-8 text-center space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-muted text-muted-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-6 w-6" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed",
			children: message
		})]
	});
}
//#endregion
export { ContentDiscoveryPage as component };
