import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-uDV5QsLc.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useAuth } from "./useAuth-DuNrFYed.mjs";
import { t as Button } from "./button-DRsC1qZi.mjs";
import { C as Sparkles, Lt as BookOpen, Ot as CircleCheck, Q as Lock, r as X, ut as HeartHandshake } from "../_libs/lucide-react.mjs";
import { n as parseAudioUrl, t as AudioPlayer } from "./AudioPlayer-C9d1hTvW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/healing-Dbe0ucDg.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MODULE_CONTENTS = {
	1: {
		lesson: "Semua emosi yang hadir dalam dirimu—baik itu sedih, marah, takut, atau cemas—adalah respons tubuh yang alami. Kamu tidak 'lemah' karena merasa hancur; kamu sedang merespons pengalaman yang menyakitkan. Langkah awal penyembuhan adalah berhenti menolak perasaan tersebut.",
		exercise: "Tutup matamu sejenak, letakkan tangan di dada, dan katakan pada dirimu: 'Aku mengizinkan diriku merasakan ini. Aku aman bersama perasaanku sendiri.'"
	},
	2: {
		lesson: "Pemicu (trigger) adalah sinyal dari luka masa lalu yang belum sepenuhnya terproses. Saat pemicu hadir, otak emosional merespons seolah bahaya tersebut sedang terjadi hari ini.",
		exercise: "Catat 1 hal sederhana yang paling cepat membuatmu cemas minggu ini. Bedakan antara fakta hari ini dengan kenangan masa lalu."
	},
	3: {
		lesson: "Rasa bersalah sering kali menjadi beban berlebih yang kita pikul atas keputusan atau perilaku orang lain. Memaafkan diri bukan berarti membenarkan apa yang terjadi, melainkan memilih untuk berhenti menghukum diri sendiri.",
		exercise: "Tuliskan 1 kalimat penyesalan yang sering membayangimu, lalu tambahkan di bawahnya: 'Aku sudah melakukan yang terbaik dengan pemahaman yang kumiliki saat itu.'"
	},
	4: {
		lesson: "Batasan (boundaries) bukanlah tembok untuk memisahkanmu dari orang lain, melainkan gerbang untuk melindungi kedamaian mentalmu. Berkata 'tidak' pada hal yang menguras energi adalah bentuk berkata 'ya' pada pemulihanmu.",
		exercise: "Identifikasi 1 situasi minggu ini di mana kamu perlu menegaskan batasan diri dengan sopan namun tegas."
	},
	5: {
		lesson: "Menulis surat pelepasan yang tidak dikirimkan adalah metode katarsis yang ampuh. Di sini kamu bebas mengekspresikan segala kekecewaan tanpa perlu khawatir memicu konflik baru.",
		exercise: "Gunakan fitur Jurnal R.A.S.A untuk menuliskan seluruh rasa sakit yang belum sempat kamu sampaikan kepada orang yang melukaimu."
	},
	6: {
		lesson: "Trauma dan kecemasan tersimpan di sistem saraf dan otot tubuh. Tidur yang cukup serta aktivitas gerak lembut (seperti stretching atau berjalan santai) membantu menurunkan kadar kortisol.",
		exercise: "Lakukan sesi SOS Breathing 4-7-8 selama 3 siklus sebelum tidur malam ini dan matikan layar ponsel 30 menit sebelum tidur."
	},
	7: {
		lesson: "Pemulihan bukanlah garis finish, melainkan arah perjalanan. Hari ini, kamu merayakan keberanianmu melangkah selama 7 hari berturut-turut untuk mencintai dirimu secara utuh.",
		exercise: "Tuliskan 3 komitmen kecil yang akan kamu teruskan untuk merawat kesehatan emosionalmu ke depan."
	}
};
function HealingPage() {
	const { isPremium } = useAuth();
	const [activeModule, setActiveModule] = (0, import_react.useState)(null);
	const [completedModules, setCompletedModules] = (0, import_react.useState)(() => {
		if (typeof window === "undefined") return [];
		try {
			return JSON.parse(localStorage.getItem("tp_completed_modules") || "[]");
		} catch {
			return [];
		}
	});
	const { data: modules, isLoading } = useQuery({
		queryKey: ["healing-modules"],
		queryFn: async () => {
			const { data, error } = await supabase.from("healing_modules").select("*").order("order_index", { ascending: true });
			if (error) throw error;
			return data;
		}
	});
	const toggleComplete = (day) => {
		const updated = completedModules.includes(day) ? completedModules.filter((d) => d !== day) : [...completedModules, day];
		setCompletedModules(updated);
		localStorage.setItem("tp_completed_modules", JSON.stringify(updated));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-3.5 w-3.5" }), " Modul Pemulihan Bertahap"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-display text-2xl font-bold sm:text-3xl",
					children: "7-Day Healing Path"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Satu modul sehari. Pelan-pelan saja — pemulihan bukan perlombaan, melainkan perjalanan kembali menyayangi diri."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between rounded-3xl border border-primary/20 bg-gradient-to-r from-primary-soft/50 to-lavender/30 p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-wider text-primary",
					children: "Progres Kamu"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-display text-lg font-bold text-foreground",
					children: [completedModules.length, " dari 7 Hari Selesai"]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1",
					children: [
						1,
						2,
						3,
						4,
						5,
						6,
						7
					].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${completedModules.includes(d) ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground"}`,
						children: d
					}, d))
				})]
			}),
			isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground",
				children: "Memuat modul pemulihan…"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: modules?.map((m) => {
					const day = m.order_index;
					const locked = m.is_premium && !isPremium;
					const isDone = completedModules.includes(day);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
						className: `group relative overflow-hidden rounded-3xl border p-5 transition-all ${locked ? "border-border/60 bg-muted/40 opacity-80" : isDone ? "border-emerald-300/80 bg-emerald-50/40 dark:bg-emerald-950/20" : "border-border/70 bg-card hover:shadow-[var(--shadow-soft)]"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => !locked && toggleComplete(day),
								disabled: locked,
								className: `grid h-11 w-11 shrink-0 place-items-center rounded-2xl font-display text-sm font-bold transition ${isDone ? "bg-emerald-600 text-white" : locked ? "bg-muted text-muted-foreground" : "bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground"}`,
								children: isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5" }) : `Hari ${day}`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-display text-base font-bold text-foreground",
											children: m.title
										}), isDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200",
											children: "Selesai"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs leading-relaxed text-muted-foreground",
										children: m.description
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-3 flex items-center gap-3",
										children: locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/upgrade",
											className: "inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition hover:underline",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3.5 w-3.5" }), " Khusus Anggota Premium"]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: isDone ? "outline" : "default",
											onClick: () => setActiveModule({
												id: m.id,
												order_index: day,
												title: m.title,
												description: m.description || "",
												media_url: m.media_url
											}),
											className: "rounded-full text-xs font-semibold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-1.5 h-3.5 w-3.5" }), " Baca & Praktikkan"]
										})
									})
								]
							})]
						})
					}, m.id);
				})
			}),
			!isPremium && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl border border-primary/20 bg-gradient-to-br from-lavender to-primary-soft p-6 text-foreground shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 font-display text-base font-bold text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartHandshake, { className: "h-5 w-5" }), " Buka Seluruh 7-Day Healing Path"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Dapatkan akses penuh ke seluruh modul, audio penenang terpandu, dan dinding komunitas anonim."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/upgrade",
						className: "mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-110",
						children: "Upgrade Keanggotaan Membership"
					})
				]
			}),
			activeModule && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-[fade-in_0.2s_ease-out]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border/80 bg-card p-6 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setActiveModule(null),
							className: "absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground transition hover:text-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary",
							children: ["Modul Hari ", activeModule.order_index]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-3 font-display text-xl font-bold sm:text-2xl",
							children: activeModule.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: activeModule.description
						}),
						activeModule.media_url && (() => {
							const isVideo = parseAudioUrl(activeModule.media_url).type === "youtube";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 rounded-2xl border border-border/80 bg-muted/40 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-2",
									children: isVideo ? "📹 Video Pembelajaran LMS:" : "🎧 Audio / Panduan Suara:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioPlayer, {
									src: activeModule.media_url,
									title: activeModule.title
								})]
							});
						})(),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", { className: "my-4 border-border/60" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 text-sm leading-relaxed",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display font-bold text-primary",
								children: "📖 Materi Pembelajaran"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-muted-foreground whitespace-pre-wrap",
								children: activeModule.description || MODULE_CONTENTS[activeModule.order_index]?.lesson || "Materi pemulihan emosional untuk hari ini."
							})] }), MODULE_CONTENTS[activeModule.order_index]?.exercise && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-lavender/60 p-4 dark:bg-lavender/20",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display font-bold text-foreground",
									children: "💡 Latihan Refleksi Hari Ini"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-muted-foreground",
									children: MODULE_CONTENTS[activeModule.order_index]?.exercise
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-6 flex gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => {
									toggleComplete(activeModule.order_index);
									setActiveModule(null);
								},
								className: "w-full rounded-full py-6 font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mr-2 h-5 w-5" }), completedModules.includes(activeModule.order_index) ? "Tandai Belum Selesai" : "Tandai Hari Ini Selesai"]
							})
						})
					]
				})
			})
		]
	});
}
//#endregion
export { HealingPage as component };
