import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { At as ChevronRight, C as Sparkles, Ht as ArrowRight, J as MessageCircleOff, Ot as CircleCheck, P as Quote, Q as Lock, T as ShieldCheck, U as NotebookPen, W as Moon, b as Star, d as Users, j as Rewind, jt as ChevronLeft, lt as HeartPulse, mt as FingerprintPattern, nt as Leaf, o as Waves, q as MessageCircle, t as Zap } from "../_libs/lucide-react.mjs";
import { t as BreathingWidget } from "./BreathingWidget-DUDe682E.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BeDMOrSO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PAINS = [
	{
		icon: Moon,
		title: "Serangan cemas mendadak",
		body: "Overthinking di jam 2 pagi. Dada sesak, pikiran berputar, dan kamu tidak tahu harus telepon siapa."
	},
	{
		icon: MessageCircleOff,
		title: "Takut di-judge saat cerita",
		body: "Isi kepala penuh, tapi setiap kali mau cerita, muncul rasa takut dianggap 'lebay' atau 'terlalu sensitif'."
	},
	{
		icon: Rewind,
		title: "Terjebak masa lalu",
		body: "Kenangan yang sama datang lagi dan lagi. Kamu ingin move on, tapi rasanya seperti berjalan mundur setiap hari."
	}
];
function PainCards() {
	const [active, setActive] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-5 md:grid-cols-3",
		children: PAINS.map((p, i) => {
			const Icon = p.icon;
			const isActive = active === i;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				onMouseEnter: () => setActive(i),
				onFocus: () => setActive(i),
				onMouseLeave: () => setActive(null),
				onClick: () => setActive(isActive ? null : i),
				className: `group relative overflow-hidden rounded-3xl border p-6 text-left transition-all duration-300 sm:p-7 ${isActive ? "border-primary bg-gradient-to-br from-primary-soft/60 to-lavender/50 shadow-[var(--shadow-soft)]" : "border-border bg-card hover:border-primary/40"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `inline-grid h-12 w-12 place-items-center rounded-2xl transition ${isActive ? "bg-primary text-primary-foreground" : "bg-primary-soft text-primary"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-6 w-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-5 font-display text-lg font-bold",
						children: p.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm leading-relaxed text-muted-foreground",
						children: p.body
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `mt-4 text-xs font-semibold text-primary transition ${isActive ? "opacity-100" : "opacity-0"}`,
						children: "Kamu tidak sendiri →"
					})
				]
			}, p.title);
		})
	});
}
function FreeOffer() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative mx-auto max-w-4xl overflow-hidden rounded-[2.5rem] border border-primary/20 bg-gradient-to-b from-card via-background to-primary-soft/30 p-6 shadow-[var(--shadow-lav)] sm:p-10 md:p-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-sos/10 blur-3xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary sm:text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" }), " Penawaran Istimewa · Akses Fitur Starter Gratis"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "mt-5 font-display text-3xl font-black tracking-tight text-foreground sm:text-4xl md:text-5xl",
						children: [
							"Mulai Pemulihan Emosionalmu Hari Ini ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", { className: "hidden sm:inline" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-gradient-teal",
								children: "Tanpa Biaya, Tanpa Kartu Kredit"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg",
						children: "Kami percaya setiap perempuan berhak mendapatkan ruang aman dan dukungan pertolongan emosional kapan pun dibutuhkan. Klaim akun gratis kamu sekarang dan nikmati seluruh fasilitas starter:"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mt-10 rounded-3xl border border-border bg-card/80 p-6 backdrop-blur-sm sm:p-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold uppercase tracking-widest text-muted-foreground",
							children: "Paket Pemulihan Starter"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 flex items-baseline gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-display text-3xl font-black text-primary sm:text-4xl",
									children: "Rp 0"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold text-muted-foreground line-through",
									children: "Rp 149.000"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400",
									children: "100% GRATIS DICOBA"
								})
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs font-medium text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Tanpa Komitmen · Registrasi 10 Detik" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 grid gap-4 sm:grid-cols-2",
						children: [
							{
								title: "5 Sesi AI Life Coach & Psikolog / 5 Jam",
								desc: "Teman curhat & pendampingan emosi 24/7 yang aman dan solutif.",
								icon: Zap,
								highlight: true
							},
							{
								title: "Pertolongan Pertama Panic Attack (SOS 24/7)",
								desc: "Breathing 4-7-8 interaktif & audio penenang kecemasan instan.",
								icon: HeartPulse
							},
							{
								title: "Smart Mood Journal & Metodologi R.A.S.A",
								desc: "Catat emosi harian, lacak grafik mood, dan rilis luka batin.",
								icon: NotebookPen
							},
							{
								title: "Modul Guided Healing Path 7-Hari",
								desc: "Langkah terstruktur pemulihan trauma & kecemasan bertahap.",
								icon: Sparkles
							},
							{
								title: "Komunitas Anonim 'Saling Peluk'",
								desc: "Berbagi cerita dan dapatkan dukungan hangat tanpa takut di-judge.",
								icon: Users
							},
							{
								title: "Grounding Sound Library & Binaural Beats",
								desc: "Suara alam & gelombang relaksasi penenang sistem saraf.",
								icon: Waves
							}
						].map((item, idx) => {
							const IconComponent = item.icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `flex items-start gap-3.5 rounded-2xl p-3.5 transition-all ${item.highlight ? "border border-primary/20 bg-primary-soft/50 dark:bg-primary-soft/20" : "hover:bg-muted/50"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconComponent, { className: "h-4 w-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
									className: "flex items-center gap-2 text-sm font-bold text-foreground",
									children: [item.title, item.highlight && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground",
										children: "Populer"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-0.5 text-xs text-muted-foreground leading-relaxed",
									children: item.desc
								})] })]
							}, idx);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-col items-center justify-center border-t border-border pt-8 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "/auth",
							className: "group relative inline-flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-primary px-8 py-4 text-base font-bold text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:scale-[1.02] hover:brightness-110 sm:w-auto sm:text-lg",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Klaim Akun Pemulihan Gratis Kamu Sekarang" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-5 w-5 transition-transform group-hover:translate-x-1" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-emerald-500" }), " Akses Langsung dalam 10 Detik"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-4 w-4 text-primary" }), " 100% Privat & Terenkripsi"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-primary" }), " Tanpa Kartu Kredit"]
								})
							]
						})]
					})
				]
			})
		]
	});
}
var STORIES = [
	{
		quote: "Selama ini aku merasa harus 'kuat' sendirian. Setelah 3 minggu pakai jurnal R.A.S.A, skor cemas aku turun dari 8 ke 3. Aku akhirnya bisa tidur tenang lagi.",
		name: "R., 27",
		tag: "Setelah putus panjang"
	},
	{
		quote: "SOS Breathing menyelamatkan aku di malam-malam panic attack. Aku nggak harus bangunkan siapa-siapa. Ada 'teman' yang selalu siap 24/7.",
		name: "A., 31",
		tag: "Mengelola anxiety"
	},
	{
		quote: "Modul 7-Day Healing Path benar-benar terstruktur. Rasanya seperti dibimbing pelan-pelan, bukan disuruh 'move on cepat'.",
		name: "D., 24",
		tag: "Pemulihan luka batin"
	},
	{
		quote: "Komunitas 'Saling Peluk' bikin aku sadar aku nggak sendiri. Anonim tapi hangat. Ini ruang aman yang aku cari bertahun-tahun.",
		name: "N., 29",
		tag: "Member Premium"
	}
];
function Testimonials() {
	const [i, setI] = (0, import_react.useState)(0);
	const s = STORIES[i];
	const next = () => setI((v) => (v + 1) % STORIES.length);
	const prev = () => setI((v) => (v - 1 + STORIES.length) % STORIES.length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-lav)] sm:p-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quote, { className: "absolute -top-5 left-8 h-10 w-10 rounded-full bg-primary p-2 text-primary-foreground shadow-lg" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-display text-xl leading-relaxed text-foreground sm:text-2xl",
					children: [
						"\"",
						s.quote,
						"\""
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: s.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: s.tag
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: prev,
							"aria-label": "Sebelumnya",
							className: "grid h-10 w-10 place-items-center rounded-full border border-border bg-background transition hover:bg-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: next,
							"aria-label": "Selanjutnya",
							className: "grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground transition hover:brightness-110",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })
						})]
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-6 flex justify-center gap-2",
			children: STORIES.map((_, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => setI(idx),
				"aria-label": `Kisah ${idx + 1}`,
				className: `h-2 rounded-full transition-all ${idx === i ? "w-8 bg-primary" : "w-2 bg-border"}`
			}, idx))
		})]
	});
}
function Nav() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: "#top",
					className: "flex items-center gap-2 font-display font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Leaf, { className: "h-5 w-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-base",
						children: "Teman Pulih"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "#fitur",
							className: "hover:text-foreground",
							children: "Fitur"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "#demo",
							className: "hover:text-foreground",
							children: "Demo SOS"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "#mentoring",
							className: "hover:text-foreground",
							children: "Private 1-on-1 Konsultasi"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "#gratis",
							className: "hover:text-foreground",
							children: "Akses Gratis"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "/auth",
					className: "hidden rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-110 sm:inline-flex",
					children: "Mulai Gratis"
				})
			]
		})
	});
}
function Hero() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "top",
		className: "relative overflow-hidden bg-hero-gradient",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-12 sm:px-6 md:grid-cols-2 md:items-center md:gap-10 md:pb-24 md:pt-20",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "animate-[fade-up_0.7s_ease-out_both]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft/70 px-4 py-1.5 text-xs font-semibold text-primary sm:text-sm",
						children: "🌿 Ruang Aman Pemulihan Emosional & Luka Batin"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "mt-5 font-display text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl md:text-6xl",
						children: [
							"Pulihkan Luka Batin & ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-gradient-teal",
								children: "Ambil Alih Kendali"
							}),
							" Emosimu, Kapan Pun Kamu Membutuhkannya"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg",
						children: "Aplikasi jurnal emosi terstruktur, pertolongan pertama saat panik/cemas 24/7, dan modul pemulihan bertahap dalam satu tempat yang aman & privat."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-col gap-3 sm:flex-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "/auth",
							className: "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition hover:brightness-110 sm:text-base",
							children: ["Mulai Pemulihan Gratis ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "#demo",
							className: "group relative inline-flex items-center justify-center gap-2 rounded-full bg-sos px-6 py-3.5 text-sm font-semibold text-sos-foreground animate-[sos-pulse_2s_ease-in-out_infinite] sm:text-base",
							children: "🆘 Butuh Penenangan Cepat? (SOS)"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex -space-x-2",
							children: [
								"#0D9488",
								"#E8E5F0",
								"#E56B6F",
								"#F5D0A9"
							].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid h-8 w-8 place-items-center rounded-full border-2 border-background text-[10px] font-bold text-white",
								style: { backgroundColor: c },
								children: "♥"
							}, c))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-foreground",
								children: "Dipercaya oleh 1,000+ perempuan"
							}), " dalam perjalanan pulih."]
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "animate-[fade-up_0.9s_ease-out_both]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreathingWidget, {})
			})]
		})
	});
}
function ProblemSection() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold uppercase tracking-widest text-primary",
					children: "Kamu Tidak Sendiri"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-3 font-display text-3xl font-black tracking-tight sm:text-4xl",
					children: "Pernahkah Kamu Merasakan Ini di Tengah Malam?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-muted-foreground",
					children: "Perasaan ini nyata — dan ada cara yang lebih lembut untuk melewatinya."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-12",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PainCards, {})
		})]
	});
}
var FEATURES = [
	{
		icon: HeartPulse,
		tag: "FA-01 · FA-03",
		title: "Emergency Emotional First-Aid",
		body: "Visualizer nafas 4-7-8 interaktif + panduan audio grounding saat serangan panik menyerang.",
		color: "from-sos/20 to-primary-soft"
	},
	{
		icon: NotebookPen,
		tag: "MJ-01 · MJ-03",
		title: "Smart Mood Journal & R.A.S.A",
		body: "Track intensitas mood 1-10, coaching prompt terpandu, dan perbandingan skor sebelum-sesudah sesi.",
		color: "from-primary-soft to-lavender"
	},
	{
		icon: Sparkles,
		tag: "MEM-01",
		title: "Guided Healing Path 7 Hari",
		body: "Modul video & audio bertahap untuk memproses luka batin — bukan sekadar 'positive vibes'.",
		color: "from-lavender to-primary-soft/60"
	},
	{
		icon: Users,
		tag: "MEM-03",
		title: "Komunitas 'Saling Peluk'",
		body: "Support wall anonim untuk berbagi cerita dan menerima virtual hug dari sesama pejuang.",
		color: "from-primary-soft/60 to-sos/10"
	},
	{
		icon: Lock,
		tag: "SEC-01",
		title: "Privacy & Security First",
		body: "PIN 4-digit, biometric lock, dan jurnal terenkripsi end-to-end. Milikmu, hanya untukmu.",
		color: "from-primary/10 to-lavender"
	},
	{
		icon: Waves,
		tag: "New",
		title: "Grounding Sound Library",
		body: "Rain, ocean, & binaural beats yang dikurasi untuk membantu regulasi sistem saraf.",
		color: "from-lavender/70 to-primary-soft"
	}
];
function Features() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "fitur",
		className: "bg-gradient-to-b from-background via-lavender/20 to-background py-20 sm:py-28",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-4 sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-2xl text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold uppercase tracking-widest text-primary",
					children: "Fitur Inti"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-3 font-display text-3xl font-black tracking-tight sm:text-4xl",
					children: "Semua yang kamu butuhkan untuk pulih — di satu tempat aman."
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3",
				children: FEATURES.map((f) => {
					const Icon = f.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `group relative overflow-hidden rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)] sm:p-7`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${f.color} opacity-60 blur-3xl transition group-hover:opacity-100` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "inline-grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-6 w-6" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-5 text-[10px] font-bold uppercase tracking-widest text-primary/70",
									children: f.tag
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-1 font-display text-lg font-bold",
									children: f.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-relaxed text-muted-foreground",
									children: f.body
								})
							]
						})]
					}, f.title);
				})
			})]
		})
	});
}
function DemoSection() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "demo",
		className: "mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-10 md:grid-cols-2 md:items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "inline-flex items-center gap-2 rounded-full bg-sos/15 px-3 py-1 text-xs font-semibold text-sos",
					children: "🆘 Coba Langsung"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "mt-4 font-display text-3xl font-black tracking-tight sm:text-4xl",
					children: [
						"Tenangkan dirimu dalam ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gradient-teal",
							children: "2 menit"
						}),
						" — tanpa perlu sign up."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-muted-foreground",
					children: "Teknik 4-7-8 secara klinis membantu menurunkan detak jantung dan mengaktifkan sistem parasimpatik. Cocok saat:"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-5 space-y-3 text-sm",
					children: [
						"Panic attack di tengah malam",
						"Overthinking sebelum tidur",
						"Serangan cemas sebelum meeting/presentasi",
						"Trigger emosional yang tiba-tiba muncul"
					].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "mt-0.5 h-4 w-4 shrink-0 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: x })]
					}, x))
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreathingWidget, {})]
		})
	});
}
function MentoringSection() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "mentoring",
		className: "mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-primary via-primary to-primary/80 p-8 text-primary-foreground shadow-[var(--shadow-soft)] sm:p-12 md:p-16",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lavender/30 blur-3xl" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sos/20 blur-3xl" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold",
							children: "MEM-02 · Private Mentoring"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-4 font-display text-3xl font-black tracking-tight sm:text-4xl",
							children: "Butuh Bimbingan Private Konsultasi 1-on-1 Lebih Dalam?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 max-w-xl text-primary-foreground/85",
							children: "Sesi konsultasi privat langsung bersama Professional Life Coach & Certified Clinical Hypnotherapist. Untuk kamu yang siap menyelam lebih dalam."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "https://wa.me/6281234567890?text=Halo%20Teman%20Pulih%2C%20saya%20ingin%20menjadwalkan%20konsultasi%20privat.",
							target: "_blank",
							rel: "noreferrer",
							className: "mt-8 inline-flex items-center gap-2 rounded-full bg-background px-6 py-3.5 text-sm font-semibold text-primary shadow-lg transition hover:scale-[1.02] sm:text-base",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-5 w-5" }), "Jadwalkan Konsultasi Privat via WhatsApp"]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-4",
						children: [
							{
								t: "Pre-consultation screening",
								d: "Sesi terarah sesuai kebutuhanmu."
							},
							{
								t: "Structured emotional release",
								d: "Protokol yang telah teruji secara klinis."
							},
							{
								t: "High privacy guaranteed",
								d: "Semua percakapan 100% konfidensial."
							}
						].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-2xl bg-primary-foreground/10 p-4 backdrop-blur",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display font-bold",
								children: x.t
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-primary-foreground/80",
								children: x.d
							})]
						}, x.t))
					})]
				})
			]
		})
	});
}
function FreeOfferSection() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "gratis",
		className: "bg-gradient-to-b from-background to-lavender/25 py-20 sm:py-28",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-6xl px-4 sm:px-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FreeOffer, {})
		})
	});
}
function TestimonialsSection() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-semibold uppercase tracking-widest text-primary",
				children: "Kisah Komunitas"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-3 font-display text-3xl font-black tracking-tight sm:text-4xl",
				children: "Perempuan yang lebih dulu memilih untuk pulih."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-12",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Testimonials, {})
		})]
	});
}
function FinalCTA() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "cta",
		className: "mx-auto max-w-4xl px-4 pb-20 sm:px-6 sm:pb-28",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary-soft via-background to-lavender p-8 text-center shadow-[var(--shadow-lav)] sm:p-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Leaf, { className: "mx-auto h-10 w-10 text-primary" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 font-display text-3xl font-black tracking-tight sm:text-4xl",
					children: "Kamu layak sembuh — dengan cara yang lembut."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mt-4 max-w-xl text-muted-foreground",
					children: "Mulai perjalananmu hari ini. Gratis, tanpa kartu kredit."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "/auth",
						className: "inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition hover:brightness-110 sm:text-base",
						children: ["Mulai Pemulihan Gratis ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "#demo",
						className: "inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3.5 text-sm font-semibold sm:text-base",
						children: "Coba SOS Breathing dulu"
					})]
				})
			]
		})
	});
}
function Footer() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		className: "border-t border-border bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-4 py-14 sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-10 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "md:col-span-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 font-display font-bold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Leaf, { className: "h-5 w-5" })
								}), "Teman Pulih"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 max-w-md text-sm text-muted-foreground",
								children: "Teman digital untuk perempuan yang sedang menavigasi trauma, cemas, dan luka batin."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 inline-flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary-soft/50 px-4 py-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold text-primary",
										children: "Privacy Lock Guarantee"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "100% Konfidensial & Terenkripsi"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FingerprintPattern, { className: "ml-2 h-5 w-5 text-primary/70" })
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold",
						children: "Produk"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-4 space-y-2 text-sm text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#fitur",
								className: "hover:text-foreground",
								children: "Fitur"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#demo",
								className: "hover:text-foreground",
								children: "Demo SOS"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#gratis",
								className: "hover:text-foreground",
								children: "Akses Gratis"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#mentoring",
								className: "hover:text-foreground",
								children: "Mentoring 1-on-1"
							}) })
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold",
						children: "Dukungan"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-4 space-y-2 text-sm text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#",
								className: "hover:text-foreground",
								children: "Pusat Bantuan"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#",
								className: "hover:text-foreground",
								children: "Kontak Support"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#",
								className: "hover:text-foreground",
								children: "Kebijakan Privasi"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#",
								className: "hover:text-foreground",
								children: "Syarat & Ketentuan"
							}) })
						]
					})] })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"© ",
					(/* @__PURE__ */ new Date()).getFullYear(),
					" Teman Pulih. Dibuat dengan hati untuk perempuan Indonesia."
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "italic",
					children: "*Aplikasi ini bukan pengganti layanan medis darurat. Jika kamu dalam bahaya, hubungi 119 ext. 8."
				})]
			})]
		})
	});
}
function Landing() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Nav, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hero, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProblemSection, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Features, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoSection, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MentoringSection, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FreeOfferSection, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TestimonialsSection, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FinalCTA, {})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Footer, {})
		]
	});
}
//#endregion
export { Landing as component };
