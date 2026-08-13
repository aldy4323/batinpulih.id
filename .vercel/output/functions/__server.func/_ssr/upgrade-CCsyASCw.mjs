import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-CyttWz9f.mjs";
import { _ as useNavigate, g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { f as useMembershipPlansRealtime, l as notifyPaymentSuccessOnce, o as fetchMergedMembershipPlans, p as validateAndCompleteMayarTransaction, r as createMayarTransaction, s as formatRupiah } from "./mayar-B__7Td1Q.mjs";
import { r as useAuth } from "./useAuth-Bx-5AsVL.mjs";
import { t as Button } from "./button-DRsC1qZi.mjs";
import { $ as LoaderCircle, C as Sparkles, Et as CircleQuestionMark, M as RefreshCw, Mt as Check, Ot as CircleCheck, Tt as CircleX, Ut as ArrowLeft, bt as Crown, kt as CircleAlert, t as Zap, w as Shield, yt as ExternalLink } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/upgrade-CCsyASCw.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PLANS = [
	{
		id: "starter",
		name: "Starter (Trial 7 Hari)",
		price: 49e3,
		originalPrice: 79e3,
		duration: "7 Hari",
		badge: "Trial Life Coach",
		popular: false,
		icon: Zap,
		description: "Cocok untuk mencoba pendampingan AI & modul dasar pemulihan.",
		benefits: [
			"Akses Trial Konsultasi AI 24/7 (7 Hari)",
			"Akses Modul Pemulihan & Jurnal Dasar",
			"Akses Komunitas Dinding Dukungan",
			"Respon AI Psikolog & Life Coach 24/7"
		],
		notIncluded: ["Modul Audio First Aid Relaksasi Eksklusif", "Prioritas Konsultasi Tanpa Batas Sesi"]
	},
	{
		id: "basic",
		name: "Basic (14 Hari)",
		price: 79e3,
		originalPrice: 129e3,
		duration: "14 Hari",
		badge: "Paling Populer",
		popular: true,
		icon: Sparkles,
		description: "Pilihan favorit untuk melatih regulasi emosi harian secara stabil.",
		benefits: [
			"Akses Konsultasi AI Unlimited 14 Hari",
			"Seluruh Modul Audio First Aid Relaksasi",
			"Panduan & Jurnal R.A.S.A Pemulihan",
			"Akses Komunitas Dinding Dukungan Privat",
			"Dukungan Penenangan SOS Darurat 24/7"
		],
		notIncluded: ["Prioritas Utama Respons AI VIP"]
	},
	{
		id: "premium",
		name: "Premium (1 Bulan)",
		price: 149e3,
		originalPrice: 249e3,
		duration: "30 Hari",
		badge: "Unlimited Penuh",
		popular: false,
		icon: Shield,
		description: "Paket lengkap pemulihan total tanpa batasan selama 1 bulan penuh.",
		benefits: [
			"Akses Unlimited Penuh Selama 30 Hari",
			"Prioritas Utama Pendampingan Life Coach AI",
			"Seluruh Fitur, Audio & Modul Terbaru",
			"Akses Dinding Dukungan Komunitas Exclusive",
			"Fitur Catatan Progres & Analisis Emosi",
			"Bebas Kuota Reset Sesi AI"
		],
		notIncluded: []
	}
];
var FAQS = [
	{
		q: "Bagaimana proses aktivasi setelah pembayaran?",
		a: "Setelah pembayaran berhasil via Mayar.id (QRIS, Transfer Bank, E-Wallet), akun kamu akan langsung ter-upgrade secara otomatis ke status Premium VIP."
	},
	{
		q: "Apakah Konsultasi AI benar-benar 24/7 tanpa batas?",
		a: "Ya! Member Premium mendapatkan akses percakapan penuh dengan Teman Pulih AI (Life Coach & Psikolog) 24 jam nonstop tanpa batasan kuota reset 5 sesi."
	},
	{
		q: "Metode pembayaran apa saja yang didukung?",
		a: "Kami mendukung QRIS (Gopay, ShopeePay, OVO, Dana, LinkAja), Transfer Bank (BCA, Mandiri, BRI, BNI), dan Kartu Kredit melalui gerbang aman Mayar.id."
	},
	{
		q: "Apakah data dan percakapan saya aman & terjamin rahasia?",
		a: "Sangat rahasia. Semua pesan dan data pemulihan kamu terenkripsi secara aman dan hanya dapat diakses oleh kamu sendiri."
	}
];
function UpgradePage() {
	const navigate = useNavigate();
	const qc = useQueryClient();
	const { user, profile, isPremium, refresh } = useAuth();
	useMembershipPlansRealtime();
	const [selectedPlanId, setSelectedPlanId] = (0, import_react.useState)("basic");
	const [loadingPlan, setLoadingPlan] = (0, import_react.useState)(null);
	const [checkingTxId, setCheckingTxId] = (0, import_react.useState)(null);
	const { data: pendingTx } = useQuery({
		queryKey: ["user-pending-upgrade", user?.id],
		enabled: !!user?.id,
		queryFn: async () => {
			if (!user?.id) return null;
			try {
				const { data } = await supabase.from("transactions").select("*").eq("user_id", user.id).eq("item_type", "membership").eq("status", "pending").order("created_at", { ascending: false }).limit(1).maybeSingle();
				if (data) return data;
				const localTxStr = localStorage.getItem("teman_pulih_transactions");
				if (localTxStr) {
					const found = JSON.parse(localTxStr).find((t) => t.user_id === user.id && t.item_type === "membership" && t.status === "pending");
					if (found) return found;
				}
			} catch (e) {
				console.warn("Failed fetching pending tx:", e);
			}
			return null;
		}
	});
	const { data: dbPlans } = useQuery({
		queryKey: ["user-membership-plans"],
		queryFn: () => fetchMergedMembershipPlans(true)
	});
	const displayPlans = Array.isArray(dbPlans) ? dbPlans.map((p) => {
		const iconMap = {
			starter: Zap,
			basic: Sparkles,
			premium: Shield,
			gold: Crown,
			vip: Crown
		};
		return {
			id: p.id,
			name: p.name,
			price: p.price,
			originalPrice: p.original_price || (p.price > 0 ? Math.round(p.price * 1.5) : 0),
			duration: `${p.duration_days} Hari`,
			badge: p.badge || (p.is_popular ? "Paling Populer" : p.is_free_trial ? "Free Trial" : void 0),
			popular: Boolean(p.is_popular),
			icon: iconMap[p.id.toLowerCase()] || Sparkles,
			description: `Pendampingan penuh Teman Pulih masa aktif ${p.duration_days} hari.`,
			benefits: p.benefits || [],
			notIncluded: []
		};
	}) : PLANS;
	const handleCheckout = async (planId, amount) => {
		if (!user) {
			toast.error("Silakan login terlebih dahulu.");
			return;
		}
		setLoadingPlan(planId);
		try {
			const res = await createMayarTransaction({
				userId: user.id,
				itemType: "membership",
				referenceId: planId,
				amount,
				customerName: profile?.full_name || user.email || "",
				customerEmail: user.email || ""
			});
			toast.success("Mengarahkan ke halaman pembayaran Mayar.id...");
			window.location.href = res.paymentUrl;
		} catch (err) {
			console.error(err);
			toast.error(err?.message || "Gagal memproses transaksi. Silakan coba lagi.");
		} finally {
			setLoadingPlan(null);
		}
	};
	const handleCheckPendingStatus = async (txId) => {
		setCheckingTxId(txId);
		try {
			const updated = await validateAndCompleteMayarTransaction(txId, { forceCheck: true });
			if (updated && updated.status === "paid") {
				notifyPaymentSuccessOnce(updated.id || txId, "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.");
				await refresh();
				qc.invalidateQueries({ queryKey: ["user-pending-upgrade", user?.id] });
				qc.invalidateQueries({ queryKey: ["user-combined-history", user?.id] });
			} else toast.info("Pembayaran belum terkonfirmasi Lunas dari Mayar.id. Jika sudah membayar, mohon tunggu beberapa saat.");
		} catch (e) {
			console.error(e);
			toast.error("Gagal mengecek status pembayaran.");
		} finally {
			setCheckingTxId(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8 animate-fade-in pb-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-b border-border/60 pb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => navigate({ to: "/app" }),
					className: "inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition hover:text-foreground cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Kembali ke Beranda"]
				}), isPremium && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-600",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-3.5 w-3.5 fill-current" }), " Status VIP Aktif"]
				})]
			}),
			pendingTx && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-3xl border border-amber-500/40 bg-amber-500/10 p-5 sm:p-6 space-y-3 shadow-sm animate-fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300 border border-amber-500/30",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3.5 w-3.5" }), " Transaksi Belum Dibayar (Pending)"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display font-bold text-foreground text-sm sm:text-base",
								children: "Kamu memiliki transaksi upgrade membership yang sedang menunggu pembayaran"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"Paket: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-foreground uppercase",
										children: pendingTx.reference_id
									}),
									" — Total:",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-foreground",
										children: formatRupiah(pendingTx.amount)
									}),
									"."
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 shrink-0",
						children: [
							pendingTx.mayar_payment_url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: pendingTx.mayar_payment_url,
								target: "_blank",
								rel: "noreferrer",
								className: "inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 text-xs font-bold shadow-sm transition cursor-pointer",
								children: ["Lanjutkan Pembayaran ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								disabled: checkingTxId === pendingTx.id,
								onClick: () => void handleCheckPendingStatus(pendingTx.id),
								className: "rounded-xl text-xs font-bold border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 cursor-pointer",
								children: checkingTxId === pendingTx.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin mr-1" }), " Mengecek..."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5 mr-1" }), " Cek Status"] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/pengaturan",
								className: "inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground underline ml-1",
								children: "Lihat Riwayat →"
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 p-6 sm:p-10 text-white shadow-2xl border border-emerald-500/30",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -top-16 -right-16 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-teal-500/20 blur-3xl pointer-events-none" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative z-10 max-w-2xl space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3.5 py-1 text-xs font-bold text-emerald-300 border border-emerald-400/30",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-4 w-4 text-amber-400 fill-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Investasi Terbaik Pemulihan Emosimu" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white",
								children: "Pulihkan Diri dengan Akses VIP Teman Pulih"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm sm:text-base text-emerald-100/90 leading-relaxed",
								children: "Dapatkan pendampingan Konsultasi AI 24/7 tanpa batas harian, modul audio First Aid relaksasi, dan ruang komunitas privat yang aman."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 flex flex-wrap items-center gap-4 text-xs text-emerald-200",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-emerald-400" }), " Akses Langsung Aktif"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-emerald-400" }), " Transaksi Aman via Mayar.id"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-emerald-400" }), " Kerahasiaan Terjamin"]
									})
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl sm:text-2xl font-bold",
						children: "Pilih Paket Membership"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs sm:text-sm text-muted-foreground",
						children: "Pilih masa aktif yang sesuai dengan kebutuhan perjalanan pemulihanmu."
					})]
				}), (() => {
					const planCount = displayPlans.length;
					if (planCount === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-dashed border-border/80 bg-card p-10 text-center space-y-2 max-w-md mx-auto my-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-foreground text-base",
							children: "Belum Ada Paket Aktif"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Saat ini belum ada tier membership publik yang tersedia."
						})]
					});
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: planCount === 1 ? "grid grid-cols-1 max-w-md mx-auto gap-6 pt-4" : planCount === 2 ? "grid grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto gap-6 pt-4" : planCount === 3 ? "grid grid-cols-1 md:grid-cols-3 max-w-5xl mx-auto gap-6 pt-4" : planCount === 4 ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto gap-6 pt-4" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 max-w-7xl mx-auto gap-6 pt-4",
						children: displayPlans.map((plan) => {
							const Icon = plan.icon;
							const isSelected = selectedPlanId === plan.id;
							const isLoading = loadingPlan === plan.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => setSelectedPlanId(plan.id),
								className: `relative flex flex-col justify-between rounded-3xl border p-5 sm:p-6 transition-all duration-200 cursor-pointer overflow-hidden ${plan.popular ? "border-emerald-500 bg-gradient-to-b from-emerald-500/10 via-card to-card shadow-xl ring-2 ring-emerald-500/30 scale-[1.01]" : isSelected ? "border-primary bg-card shadow-lg ring-1 ring-primary/40" : "border-border/80 bg-card hover:border-emerald-500/40 hover:shadow-md"}`,
								children: [
									plan.badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mb-3 flex justify-end",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider shadow-xs ${plan.popular ? "bg-emerald-600 text-white" : "bg-primary/15 text-primary border border-primary/20"}`,
											children: plan.badge
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-600",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5.5 w-5.5" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 flex-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
														className: "font-display font-extrabold text-foreground text-base sm:text-lg leading-tight truncate",
														children: plan.name
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] text-muted-foreground leading-snug mt-0.5 line-clamp-2",
														children: plan.description
													})]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border-t border-b border-border/60 py-3.5 space-y-0.5",
												children: [plan.originalPrice && plan.originalPrice > plan.price ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] text-muted-foreground line-through block font-medium",
													children: formatRupiah(plan.originalPrice)
												}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-baseline gap-1.5 flex-wrap",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-display text-2xl sm:text-3xl font-black text-foreground tracking-tight",
														children: formatRupiah(plan.price)
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-xs text-muted-foreground font-semibold",
														children: ["/ ", plan.duration]
													})]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs font-bold text-foreground flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-emerald-500" }), " Key Features:"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
													className: "space-y-2 text-xs text-muted-foreground",
													children: [plan.benefits.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
														className: "flex items-start gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "leading-snug text-foreground/90",
															children: b
														})]
													}, i)), plan.notIncluded.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
														className: "flex items-start gap-2 opacity-40",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "leading-snug line-through",
															children: b
														})]
													}, i))]
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "pt-6 mt-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											onClick: (e) => {
												e.stopPropagation();
												handleCheckout(plan.id, plan.price);
											},
											disabled: Boolean(loadingPlan),
											className: `w-full rounded-2xl py-5 text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer ${plan.popular || isSelected ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/20" : "bg-muted text-foreground hover:bg-border"}`,
											children: isLoading ? "Memproses..." : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center justify-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-amber-300" }), "Pilih & Upgrade"]
											})
										})
									})
								]
							}, plan.id);
						})
					});
				})()]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-border/80 bg-card p-6 sm:p-8 space-y-6 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-lg font-bold",
						children: "Perbandingan Paket"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Lihat perbedaan fitur antara paket gratis dan Paket Upgrade Membership Premium."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-xs text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-border/70 text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-2 font-semibold",
									children: "Fitur & Layanan"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-2 font-semibold text-center w-28",
									children: "Gratis"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-2 font-semibold text-center w-36 text-primary font-bold",
									children: "Premium VIP"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
							className: "divide-y divide-border/40",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 font-medium",
										children: "Konsultasi AI Life Coach & Psikolog"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 text-center text-muted-foreground",
										children: "1 Sesi / Hari (30 Min)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 text-center font-bold text-primary",
										children: "Hingga 20 Sesi / Hari (60 Min)"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 font-medium",
										children: "Modul Audio First Aid Relaksasi"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 text-center text-muted-foreground",
										children: "Terbatas"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 text-center font-bold text-primary",
										children: "Akses Penuh 100+"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 font-medium",
										children: "Jurnal Emosi & Panduan R.A.S.A"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 text-center text-muted-foreground",
										children: "Dasar"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 text-center font-bold text-primary",
										children: "Lengkap + Tracking"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 font-medium",
										children: "Komunitas Dinding Dukungan"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 text-center text-muted-foreground",
										children: "Akses Penuh (Post, Komen & Peluk)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 text-center font-bold text-primary",
										children: "Prioritas Balasan Konselor 🛡️"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 font-medium",
										children: "Kecepatan Respons AI Psikolog"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 text-center text-muted-foreground",
										children: "Standar"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-2 text-center font-bold text-primary",
										children: "Prioritas Utama"
									})
								] })
							]
						})]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-border/80 bg-card p-6 sm:p-8 space-y-6 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-lg font-bold",
						children: "Pertanyaan Sering Diajukan (FAQ)"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2 text-xs",
					children: FAQS.map((faq, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-muted/40 p-4 space-y-1.5 border border-border/40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-foreground",
							children: faq.q
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground leading-relaxed",
							children: faq.a
						})]
					}, idx))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl bg-muted/60 p-6 text-center space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Butuh bantuan mengenai transaksi atau punya pertanyaan? Hubungi tim support Teman Pulih kapan saja."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/app",
					className: "inline-block text-xs font-bold text-primary hover:underline",
					children: "Kembali ke Beranda →"
				})]
			})
		]
	});
}
//#endregion
export { UpgradePage as component };
