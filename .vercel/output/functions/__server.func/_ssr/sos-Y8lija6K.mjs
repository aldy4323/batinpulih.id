import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-uDV5QsLc.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { C as Sparkles, dt as Headphones, lt as HeartPulse } from "../_libs/lucide-react.mjs";
import { t as AudioPlayer } from "./AudioPlayer-C9d1hTvW.mjs";
import { t as BreathingWidget } from "./BreathingWidget-DUDe682E.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sos-Y8lija6K.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATEGORIES = [
	"Semua",
	"Cemas",
	"Marah",
	"Sedih"
];
function SosPage() {
	const [selectedCategory, setSelectedCategory] = (0, import_react.useState)("Semua");
	const { data: tracks, isLoading } = useQuery({
		queryKey: ["audio-first-aid"],
		queryFn: async () => {
			const { data, error } = await supabase.from("audio_first_aid").select("*").order("created_at", { ascending: true });
			if (error) throw error;
			return data;
		}
	});
	const filteredTracks = tracks?.filter((t) => selectedCategory === "Semua" ? true : t.category.toLowerCase() === selectedCategory.toLowerCase()) ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5 rounded-full bg-sos/15 px-3 py-1 text-xs font-semibold text-sos",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "h-3.5 w-3.5" }), " Pertolongan Pertama 24/7"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-display text-2xl font-bold sm:text-3xl",
					children: "Tarik nafas. Kamu tidak sendirian."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Ikuti panduan nafas di bawah ini atau dengarkan audio penenang. Serangan panik akan mereda — tubuhmu aman."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreathingWidget, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-primary/20 bg-gradient-to-br from-primary-soft/60 to-lavender/40 p-5 shadow-[var(--shadow-soft)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 font-display text-sm font-bold text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" }), " Teknik Penjernih Pikiran (5-4-3-2-1 Grounding)"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: "Jika pikiranmu terasa berputar, alihkan panca inderamu sejenak:"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid grid-cols-2 gap-2 text-xs text-foreground sm:grid-cols-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border/60 bg-card p-2.5 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-primary",
									children: "5"
								}), " Benda terlihat"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border/60 bg-card p-2.5 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-primary",
									children: "4"
								}), " Hal tersentuh"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border/60 bg-card p-2.5 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-primary",
									children: "3"
								}), " Suara terdengar"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border/60 bg-card p-2.5 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-primary",
									children: "2"
								}), " Aroma tercium"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "col-span-2 rounded-2xl border border-border/60 bg-card p-2.5 text-center sm:col-span-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-primary",
									children: "1"
								}), " Rasa dirasakan"]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-bold",
							children: "Audio Guided Release"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Dengarkan instruksi suara lembut yang disesuaikan dengan apa yang kamu rasakan."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: CATEGORIES.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSelectedCategory(cat),
								className: `rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${selectedCategory === cat ? "bg-primary text-primary-foreground shadow-sm" : "bg-card text-muted-foreground hover:bg-muted"}`,
								children: cat
							}, cat))
						})]
					}),
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground",
						children: "Memuat daftar audio penenang…"
					}),
					!isLoading && filteredTracks.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground",
						children: "Belum ada audio untuk kategori ini."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3",
						children: filteredTracks.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
							className: "group relative overflow-hidden rounded-3xl border border-border/70 bg-card p-4 transition hover:shadow-[var(--shadow-soft)]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-3 sm:flex-row sm:items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lavender text-lavender-foreground",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "h-5 w-5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-sm font-bold text-foreground",
										children: t.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											"Kategori: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-primary",
												children: t.category
											}),
											" ·",
											" ",
											t.duration_seconds ? `${Math.round(t.duration_seconds / 60)} menit` : "Audio Terbuka"
										]
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "min-w-0 flex-1",
									children: t.audio_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioPlayer, {
										src: t.audio_url,
										title: t.title
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Audio sedang disiapkan."
									})
								})]
							})
						}, t.id))
					})
				]
			})
		]
	});
}
//#endregion
export { SosPage as component };
