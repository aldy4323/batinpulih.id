import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-uDV5QsLc.mjs";
import { _ as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as cn, t as Button } from "./button-DRsC1qZi.mjs";
import { t as Textarea } from "./textarea-DBn9CRiI.mjs";
import { C as Sparkles, Ht as ArrowRight, Ot as CircleCheck, Ut as ArrowLeft, g as TrendingDown } from "../_libs/lucide-react.mjs";
import { i as SliderTrack, n as SliderRange, r as SliderThumb, t as Slider$1 } from "../_libs/@radix-ui/react-slider+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/jurnal-JWiDkxlt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Slider = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Slider$1, {
	ref,
	className: cn("relative flex w-full touch-none select-none items-center", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderTrack, {
		className: "relative h-1.5 w-full grow overflow-hidden rounded-full bg-primary/20",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRange, { className: "absolute h-full bg-primary" })
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderThumb, { className: "block h-4 w-4 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" })]
}));
Slider.displayName = Slider$1.displayName;
var MOODS = [
	{
		name: "Cemas",
		emoji: "😰",
		color: "border-amber-300 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
	},
	{
		name: "Sedih",
		emoji: "🥺",
		color: "border-blue-300 bg-blue-50 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200"
	},
	{
		name: "Marah",
		emoji: "😡",
		color: "border-rose-300 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
	},
	{
		name: "Kesepian",
		emoji: "🌌",
		color: "border-indigo-300 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200"
	},
	{
		name: "Lelah",
		emoji: "😮‍💨",
		color: "border-purple-300 bg-purple-50 text-purple-900 dark:bg-purple-950/40 dark:text-purple-200"
	},
	{
		name: "Tenang",
		emoji: "🌿",
		color: "border-teal-300 bg-teal-50 text-teal-900 dark:bg-teal-950/40 dark:text-teal-200"
	}
];
var RASA_STEPS = [
	{
		letter: "R",
		title: "Rasakan",
		sub: "Recognize: Kenali & pilih emosi utama yang terasa di tubuhmu."
	},
	{
		letter: "A",
		title: "Akui",
		sub: "Acknowledge: Akui seberapa kuat emosi itu tanpa menghakiminya."
	},
	{
		letter: "S",
		title: "Selami",
		sub: "Soothe: Tuliskan isi pikiranmu berdasarkan pertanyaan pemandu."
	},
	{
		letter: "A",
		title: "Alihkan",
		sub: "Act: Evaluasi kembali intensitas emosimu setelah menulis."
	}
];
function JurnalPage() {
	const navigate = useNavigate();
	const [step, setStep] = (0, import_react.useState)(0);
	const [mood, setMood] = (0, import_react.useState)(null);
	const [intensity, setIntensity] = (0, import_react.useState)(6);
	const [answer, setAnswer] = (0, import_react.useState)("");
	const [post, setPost] = (0, import_react.useState)(4);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const { data: prompts } = useQuery({
		queryKey: ["journal-prompts"],
		queryFn: async () => {
			const { data, error } = await supabase.from("journal_prompts").select("*");
			if (error) throw error;
			return data;
		}
	});
	const getPrompt = () => {
		if (!mood || !prompts?.length) return null;
		const normMood = mood.toLowerCase();
		const mappedCategory = normMood === "kesepian" ? "sedih" : normMood === "lelah" ? "hampa" : normMood;
		const matches = prompts.filter((p) => p.mood_category.toLowerCase() === mappedCategory.toLowerCase());
		if (matches.length > 0) return matches[Math.floor(Math.random() * matches.length)];
		return prompts[0];
	};
	const currentPrompt = getPrompt();
	const save = async () => {
		if (!mood) return;
		if (answer.trim().length > 4e3) {
			toast.error("Tulisanmu terlalu panjang. Maksimal 4000 karakter.");
			return;
		}
		setBusy(true);
		const { data: userData } = await supabase.auth.getUser();
		if (!userData.user) {
			toast.error("Sesi telah berakhir. Silakan login kembali.");
			setBusy(false);
			return;
		}
		const { error } = await supabase.from("mood_entries").insert({
			user_id: userData.user.id,
			initial_mood: mood,
			initial_intensity: intensity,
			journal_response: answer.trim() || null,
			post_intensity: post
		});
		setBusy(false);
		if (error) {
			toast.error("Catatan belum tersimpan. Coba lagi, ya.");
			return;
		}
		toast.success("Catatan tersimpan rapat. Terima kasih sudah jujur pada dirimu sendiri.");
		navigate({ to: "/progres" });
	};
	const currentStepInfo = RASA_STEPS[step];
	const scoreDrop = intensity - post;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Kerangka R.A.S.A · Langkah ",
							step + 1,
							" dari 4"
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: currentStepInfo.letter })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-4 gap-1.5",
						children: RASA_STEPS.map((s, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-2 rounded-full transition-all ${idx <= step ? "bg-primary" : "bg-muted"}` }, s.letter))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "font-display text-2xl font-bold sm:text-3xl",
						children: [
							currentStepInfo.letter,
							". ",
							currentStepInfo.title
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: currentStepInfo.sub
					})] })
				]
			}),
			step === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold text-foreground",
						children: "Apa emosi yang paling kuat mendominasi pikiranmu saat ini?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-3 sm:grid-cols-3",
						children: MOODS.map((m) => {
							const selected = mood === m.name;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setMood(m.name),
								className: `flex flex-col items-center justify-center rounded-3xl border-2 p-5 text-center transition-all ${selected ? "border-primary bg-primary-soft shadow-md scale-[1.02]" : "border-border/70 bg-card hover:bg-muted"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-3xl",
									children: m.emoji
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-2 font-display text-sm font-bold text-foreground",
									children: m.name
								})]
							}, m.name);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						disabled: !mood,
						onClick: () => setStep(1),
						className: "mt-4 w-full rounded-full py-6 text-base font-semibold",
						children: ["Lanjut ke Akui ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-2 h-4 w-4" })]
					})
				]
			}),
			step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl border border-border/70 bg-card p-6 text-center shadow-[var(--shadow-soft)]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Seberapa kuat rasa ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-foreground",
									children: mood
								}),
								" itu sekarang? (1–10)"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "my-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-6xl font-black text-primary tabular-nums",
								children: intensity
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs font-semibold text-muted-foreground",
								children: intensity <= 3 ? "Ringan · Masih bisa dikendalikan" : intensity <= 6 ? "Sedang · Mulai mengganggu pikiran" : "Intens · Terasa sesak / cemas tinggi"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
							value: [intensity],
							min: 1,
							max: 10,
							step: 1,
							onValueChange: (v) => setIntensity(v[0]),
							className: "mt-6"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: () => setStep(0),
						className: "w-1/3 rounded-full py-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "mr-2 h-4 w-4" }), " Kembali"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => setStep(2),
						className: "w-2/3 rounded-full py-6 text-base font-semibold",
						children: ["Lanjut ke Selami ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-2 h-4 w-4" })]
					})]
				})]
			}),
			step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl bg-gradient-to-br from-lavender to-primary-soft p-5 text-foreground shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" }), " Pertanyaan Pemandu (Refleksi)"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 font-display text-base font-bold sm:text-lg",
							children: currentPrompt?.question_text ?? "Apa yang sebenarnya ingin dikatakan perasaan ini padamu? Apa yang paling kamu butuhkan?"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: answer,
						onChange: (e) => setAnswer(e.target.value),
						maxLength: 4e3,
						rows: 8,
						placeholder: "Tuliskan semuanya di sini. Tidak ada kata yang salah, tidak ada yang menilai…",
						className: "rounded-2xl border-border/80 bg-card p-4 text-sm leading-relaxed focus:ring-2 focus:ring-primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-end text-xs text-muted-foreground",
						children: [answer.length, " / 4000 karakter"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							onClick: () => setStep(1),
							className: "w-1/3 rounded-full py-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "mr-2 h-4 w-4" }), " Kembali"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => setStep(3),
							className: "w-2/3 rounded-full py-6 text-base font-semibold",
							children: ["Lanjut ke Alihkan ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-2 h-4 w-4" })]
						})]
					})
				]
			}),
			step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-border/70 bg-card p-6 text-center shadow-[var(--shadow-soft)]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Setelah meluapkan isi kepalamu, seberapa kuat rasa itu sekarang?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "my-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-display text-6xl font-black text-primary tabular-nums",
									children: post
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
								value: [post],
								min: 1,
								max: 10,
								step: 1,
								onValueChange: (v) => setPost(v[0]),
								className: "mt-6"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-primary/20 bg-primary-soft/50 p-5 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-wider text-primary",
								children: "Perubahan Skala Emosi"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex items-center justify-center gap-4 font-display text-xl font-bold",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: intensity
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-5 w-5 text-primary" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-primary",
										children: post
									})
								]
							}),
							scoreDrop > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { className: "h-4 w-4" }),
									" Intensitasmu berkurang ",
									scoreDrop,
									" poin. Luar biasa!"
								]
							}) : scoreDrop === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted-foreground",
								children: "Intensitas emosimu tetap stabil. Tidak apa-apa, proses butuh waktu."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted-foreground",
								children: "Emosi meningkat sedikit. Tarik nafas dan berikan dirimu pelukan hangat."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							onClick: () => setStep(2),
							className: "w-1/3 rounded-full py-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "mr-2 h-4 w-4" }), " Kembali"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: save,
							disabled: busy,
							className: "w-2/3 rounded-full py-6 text-base font-semibold",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mr-2 h-5 w-5" }),
								" ",
								busy ? "Menyimpan…" : "Simpan Catatan"
							]
						})]
					})
				]
			})
		]
	});
}
//#endregion
export { JurnalPage as component };
