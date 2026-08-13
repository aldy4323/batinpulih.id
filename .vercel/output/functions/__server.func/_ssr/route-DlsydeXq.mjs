import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-CyttWz9f.mjs";
import { _ as useNavigate, f as Outlet, g as Link, l as useRouterState, v as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as getNotifyThresholdDays } from "./mayar-B__7Td1Q.mjs";
import { r as useAuth } from "./useAuth-Bx-5AsVL.mjs";
import { t as Button } from "./button-DRsC1qZi.mjs";
import { At as ChevronRight, C as Sparkles, Ct as Compass, K as MessageSquare, M as RefreshCw, Nt as CheckCheck, Q as Lock, Rt as Bell, T as ShieldCheck, U as NotebookPen, Z as LogOut, at as KeyRound, bt as Crown, ct as Heart, h as TrendingUp, m as TriangleAlert, ot as House, r as X, tt as LifeBuoy, w as Shield } from "../_libs/lucide-react.mjs";
import { a as DialogTitle, i as DialogHeader, n as DialogContent, t as Dialog } from "./dialog-QvoLaku2.mjs";
import { n as hashPin, t as PIN_SESSION_KEY } from "./pin-DO8ddc0A.mjs";
import { n as markAllNotifsAsRead, r as markNotifAsRead, t as fetchUserCommunityNotifications } from "./communityNotifications-BfMMDLsJ.mjs";
import { i as ResetPinModal, n as InputOTPGroup, r as InputOTPSlot, t as InputOTP } from "./ResetPinModal-gQDfB-zl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/route-DlsydeXq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NotificationHistoryModal({ open, onOpenChange }) {
	const { user } = useAuth();
	const navigate = useNavigate();
	const qc = useQueryClient();
	const [activeTab, setActiveTab] = (0, import_react.useState)("all");
	const { data } = useQuery({
		queryKey: ["community-user-notifications", user?.id],
		enabled: !!user?.id && open,
		queryFn: async () => {
			return await fetchUserCommunityNotifications(user.id);
		}
	});
	const notifications = data?.notifications ?? [];
	const unreadCount = data?.unreadCount ?? 0;
	const handleMarkAllRead = () => {
		if (!user?.id) return;
		const allIds = notifications.map((n) => n.id);
		markAllNotifsAsRead(user.id, allIds);
		qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
	};
	const handleItemClick = (item) => {
		if (user?.id) {
			markNotifAsRead(user.id, item.id);
			qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
		}
		onOpenChange(false);
		navigate({
			to: "/komunitas",
			search: { postId: item.postId }
		});
	};
	const filteredNotifs = activeTab === "unread" ? notifications.filter((n) => n.isUnread) : notifications;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-md rounded-3xl p-0 overflow-hidden border border-border/80 bg-card shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
					className: "p-5 pb-3 border-b border-border/60 flex flex-row items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid h-9 w-9 place-items-center rounded-2xl bg-primary/10 text-primary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-5 w-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "font-display text-base font-bold text-foreground",
							children: "Riwayat Notifikasi"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Aktivitas komunitas & pelukan dukungan"
						})] })]
					}), unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: handleMarkAllRead,
						className: "inline-flex items-center gap-1 rounded-xl bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary/20 transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Tandai Dibaca" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex border-b border-border/50 px-5 pt-2 bg-muted/20 text-xs font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActiveTab("all"),
						className: `pb-2.5 px-3 border-b-2 transition cursor-pointer ${activeTab === "all" ? "border-primary text-primary font-bold" : "border-transparent text-muted-foreground hover:text-foreground"}`,
						children: [
							"Semua (",
							notifications.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActiveTab("unread"),
						className: `pb-2.5 px-3 border-b-2 transition cursor-pointer ${activeTab === "unread" ? "border-primary text-primary font-bold" : "border-transparent text-muted-foreground hover:text-foreground"}`,
						children: ["Belum Dibaca ", unreadCount > 0 ? `(${unreadCount})` : ""]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-h-[60vh] overflow-y-auto p-4 space-y-2",
					children: filteredNotifs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-10 text-center text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "mx-auto h-8 w-8 opacity-40 mb-2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Belum ada riwayat notifikasi di kategori ini." })]
					}) : filteredNotifs.map((item) => {
						let IconComponent = MessageSquare;
						let iconBg = "bg-sky-500/10 text-sky-600";
						if (item.type === "like") {
							IconComponent = Heart;
							iconBg = "bg-rose-500/10 text-rose-500 fill-rose-500/20";
						} else if (item.type === "admin_reply") {
							IconComponent = ShieldCheck;
							iconBg = "bg-emerald-500/15 text-emerald-600";
						}
						const dateStr = new Date(item.createdAt).toLocaleDateString("id-ID", {
							day: "numeric",
							month: "short",
							hour: "2-digit",
							minute: "2-digit"
						});
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: () => handleItemClick(item),
							className: `flex items-start gap-3 rounded-2xl p-3 text-xs transition cursor-pointer border ${item.isUnread ? "bg-primary/10 border-primary/30 shadow-xs" : "bg-muted/30 hover:bg-muted/60 border-transparent text-muted-foreground"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `grid h-8 w-8 shrink-0 place-items-center rounded-xl ${iconBg}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconComponent, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `font-semibold truncate ${item.isUnread ? "text-foreground font-bold" : "text-foreground/80"}`,
											children: item.type === "like" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"🫂 ",
												item.actorName,
												" memberikan pelukan"
											] }) : item.type === "admin_reply" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-emerald-700 font-bold flex items-center gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3 w-3 inline text-emerald-600" }),
													" ",
													item.actorName
												]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"💬 ",
												item.actorName,
												" mengomentari"
											] })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-muted-foreground shrink-0",
											children: dateStr
										})]
									}), item.contentSnippet ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-0.5 text-foreground/80 font-medium line-clamp-2 leading-relaxed",
										children: [
											"\"",
											item.contentSnippet,
											"\""
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-0.5 text-muted-foreground text-[11px]",
										children: [
											"pada postingan: \"",
											item.postSnippet,
											"\""
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 text-muted-foreground shrink-0 self-center" })
							]
						}, item.id);
					})
				})
			]
		})
	});
}
function getDaysUntilExpiry(expiresAt) {
	if (!expiresAt) return null;
	const now = /* @__PURE__ */ new Date();
	const diffMs = new Date(expiresAt).getTime() - now.getTime();
	if (diffMs <= 0) return 0;
	return Math.ceil(diffMs / 864e5);
}
function getNotifyThreshold(tier) {
	return getNotifyThresholdDays(tier);
}
function getTierColor(tier) {
	switch (tier.toLowerCase()) {
		case "starter": return {
			bg: "from-amber-500/15 to-orange-500/10",
			border: "border-amber-400/40",
			text: "text-amber-900 dark:text-amber-200",
			badge: "bg-amber-500/20 text-amber-800 dark:text-amber-300",
			btnBg: "bg-amber-500 hover:bg-amber-600 text-white"
		};
		case "basic": return {
			bg: "from-blue-500/15 to-cyan-500/10",
			border: "border-blue-400/40",
			text: "text-blue-900 dark:text-blue-200",
			badge: "bg-blue-500/20 text-blue-800 dark:text-blue-300",
			btnBg: "bg-blue-600 hover:bg-blue-700 text-white"
		};
		case "premium": return {
			bg: "from-violet-500/15 to-purple-500/10",
			border: "border-violet-400/40",
			text: "text-violet-900 dark:text-violet-200",
			badge: "bg-violet-500/20 text-violet-800 dark:text-violet-300",
			btnBg: "bg-violet-600 hover:bg-violet-700 text-white"
		};
		default: return {
			bg: "from-muted to-muted/50",
			border: "border-border",
			text: "text-foreground",
			badge: "bg-muted text-muted-foreground",
			btnBg: "bg-primary hover:bg-primary/90 text-primary-foreground"
		};
	}
}
function MembershipExpiryBanner() {
	const { profile, tierPlan, isPremium } = useAuth();
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	const [visible, setVisible] = (0, import_react.useState)(false);
	const daysLeft = getDaysUntilExpiry(profile?.tier_expires_at ?? profile?.membership_expires_at);
	const threshold = getNotifyThreshold(tierPlan);
	(0, import_react.useEffect)(() => {
		if (!isPremium || daysLeft === null || threshold === 0) {
			setVisible(false);
			return;
		}
		if (daysLeft <= threshold && !dismissed) setTimeout(() => setVisible(true), 400);
		else setVisible(false);
	}, [
		isPremium,
		daysLeft,
		threshold,
		dismissed
	]);
	if (!visible || dismissed) return null;
	const colors = getTierColor(tierPlan);
	const urgencyLabel = daysLeft === 0 ? "Hari ini berakhir!" : daysLeft === 1 ? "Berakhir besok" : `${daysLeft} hari lagi berakhir`;
	const urgencyText = daysLeft === 0 ? "Membership kamu berakhir HARI INI. Perpanjang sekarang agar tidak kehilangan akses." : `Membership ${tierPlan.charAt(0).toUpperCase() + tierPlan.slice(1)} kamu akan berakhir dalam ${daysLeft} hari. Perpanjang atau upgrade untuk menjaga akses tanpa gangguan.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `animate-in slide-in-from-top-2 fade-in duration-500 w-full border-b ${colors.border} bg-gradient-to-r ${colors.bg} px-4 py-2.5`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl flex items-center justify-between gap-3 flex-wrap",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `grid h-8 w-8 shrink-0 place-items-center rounded-xl ${colors.badge}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2 flex-wrap",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `text-[11px] font-bold ${colors.text} flex items-center gap-1`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-3 w-3 fill-current opacity-70" }), urgencyLabel]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `text-[11px] ${colors.text} opacity-80 leading-snug hidden sm:block`,
						children: urgencyText
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/upgrade",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition ${colors.btnBg} shadow-sm`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3 w-3" }), "Perpanjang Sekarang"]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setDismissed(true),
					className: `grid h-7 w-7 place-items-center rounded-lg transition hover:bg-black/10 dark:hover:bg-white/10 ${colors.text} opacity-60 hover:opacity-100`,
					"aria-label": "Tutup notifikasi",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" })
				})]
			})]
		})
	});
}
var NAV = [
	{
		to: "/app",
		label: "Beranda",
		icon: House
	},
	{
		to: "/discovery",
		label: "Discovery",
		icon: Compass
	},
	{
		to: "/sos",
		label: "SOS",
		icon: LifeBuoy
	},
	{
		to: "/jurnal",
		label: "Jurnal",
		icon: NotebookPen
	},
	{
		to: "/progres",
		label: "Progres",
		icon: TrendingUp
	},
	{
		to: "/healing",
		label: "Healing",
		icon: Sparkles
	}
];
function AppShell({ children }) {
	const { user, profile, isAdmin, isPremium, tierPlan, isBanned, signOut } = useAuth();
	const router = useRouter();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const isAdminRoute = pathname.startsWith("/admin");
	const [notifHistoryOpen, setNotifHistoryOpen] = (0, import_react.useState)(false);
	const { data: notifData } = useQuery({
		queryKey: ["community-user-notifications", user?.id],
		enabled: !!user?.id,
		queryFn: async () => {
			return await fetchUserCommunityNotifications(user.id);
		}
	});
	const unreadCount = notifData?.unreadCount ?? 0;
	const handleSignOut = async () => {
		sessionStorage.removeItem(PIN_SESSION_KEY);
		await signOut();
		router.navigate({
			to: "/auth",
			replace: true
		});
	};
	if (isBanned) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen w-full grid place-items-center bg-background p-4 text-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md space-y-4 rounded-3xl border border-destructive/30 bg-card p-6 shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto grid h-16 w-16 place-items-center rounded-full bg-destructive/15 text-destructive",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-8 w-8" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-bold text-foreground",
					children: "Akun Dinonaktifkan"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground leading-relaxed",
					children: [
						"Akun Anda (",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: profile?.email }),
						") saat ini ditangguhkan / diblokir oleh administrator Teman Pulih. Anda tidak memiliki akses ke fitur aplikasi."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: handleSignOut,
					className: "w-full rounded-2xl bg-destructive py-3 text-xs font-bold text-destructive-foreground transition hover:opacity-90",
					children: "Keluar dari Akun"
				})
			]
		})
	});
	if (isAdminRoute) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen w-full bg-background text-foreground",
		children
	});
	const containerClass = pathname.startsWith("/upgrade") ? "max-w-6xl" : "max-w-3xl";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background pb-24",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `mx-auto flex ${containerClass} items-center justify-between px-4 py-3 transition-all duration-300`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/app",
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-4 w-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display text-base font-bold",
							children: "Teman Pulih"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/upgrade",
								className: `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition hover:scale-[1.03] active:scale-95 cursor-pointer ${isPremium ? "bg-primary text-primary-foreground shadow-sm" : "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"}`,
								children: isPremium ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-3.5 w-3.5 fill-current" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "capitalize",
									children: tierPlan
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Upgrade Membership" })] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setNotifHistoryOpen(true),
								"aria-label": "Riwayat Notifikasi",
								className: "relative grid h-9 w-9 place-items-center rounded-xl border border-border text-foreground transition hover:bg-muted cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-4 w-4" }), unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs animate-pulse",
									children: unreadCount > 9 ? "9+" : unreadCount
								})]
							}),
							isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin",
								className: "grid h-9 w-9 place-items-center rounded-xl border border-border text-foreground transition hover:bg-muted",
								"aria-label": "Panel admin",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-4 w-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: handleSignOut,
								"aria-label": "Keluar",
								className: "grid h-9 w-9 place-items-center rounded-xl border border-border text-foreground transition hover:bg-muted",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" })
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MembershipExpiryBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: `mx-auto ${containerClass} px-4 py-5 transition-all duration-300`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sr-only",
					children: profile?.email
				}), children]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto grid max-w-3xl grid-cols-6",
					children: NAV.map(({ to, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to,
						className: "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground transition",
						activeProps: { className: "text-primary" },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" }), label]
					}, to))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationHistoryModal, {
				open: notifHistoryOpen,
				onOpenChange: setNotifHistoryOpen
			})
		]
	});
}
function PinGate({ children }) {
	const { profile, user, refresh, loading } = useAuth();
	const [pin, setPin] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [resetModalOpen, setResetModalOpen] = (0, import_react.useState)(false);
	const [unlocked, setUnlocked] = (0, import_react.useState)(() => {
		if (typeof window === "undefined") return false;
		try {
			return sessionStorage.getItem(PIN_SESSION_KEY) === "1";
		} catch {
			return false;
		}
	});
	const [skipped, setSkipped] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (typeof window !== "undefined") {
			if (new URLSearchParams(window.location.search).get("reset_pin") === "true") {
				setResetModalOpen(true);
				const newUrl = window.location.pathname;
				window.history.replaceState({}, "", newUrl);
			}
		}
	}, []);
	if (loading || !profile) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid min-h-[60vh] place-items-center text-sm text-muted-foreground",
		children: "Menyiapkan ruang amanmu…"
	});
	if (unlocked || !profile.pin_hash && skipped) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	const unlock = () => {
		try {
			sessionStorage.setItem(PIN_SESSION_KEY, "1");
		} catch {}
		setUnlocked(true);
	};
	const submit = async () => {
		if (pin.length !== 4) return;
		setBusy(true);
		try {
			const hashed = await hashPin(pin);
			if (profile.pin_hash) if (hashed === profile.pin_hash) unlock();
			else {
				toast.error("PIN belum tepat. Coba lagi pelan-pelan, ya.");
				setPin("");
			}
			else {
				const { error } = await supabase.from("profiles").update({ pin_hash: hashed }).eq("id", user.id);
				if (error) throw error;
				await refresh();
				toast.success("PIN berhasil dibuat. Jurnalmu kini terkunci rapat.");
				unlock();
			}
		} catch {
			toast.error("Ada kendala. Coba sebentar lagi, ya.");
		} finally {
			setBusy(false);
		}
	};
	const creating = !profile.pin_hash;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid min-h-[70vh] place-items-center px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm rounded-3xl border border-border/70 bg-card p-6 text-center shadow-[var(--shadow-soft)]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary",
					children: creating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-5 w-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-4 font-display text-xl font-bold",
					children: creating ? "Buat PIN 4-Digit" : "Masukkan PIN Kamu"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: creating ? "PIN ini menjaga jurnal emosimu tetap privat, bahkan jika ponselmu dipinjam orang lain." : "Ruangmu terkunci. Masukkan PIN untuk melanjutkan."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InputOTP, {
						maxLength: 4,
						value: pin,
						onChange: setPin,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(InputOTPGroup, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InputOTPSlot, { index: 0 }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InputOTPSlot, { index: 1 }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InputOTPSlot, { index: 2 }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InputOTPSlot, { index: 3 })
						] })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: submit,
					disabled: pin.length !== 4 || busy,
					className: "mt-6 w-full rounded-full",
					children: creating ? "Simpan PIN" : "Buka Ruang Aman"
				}),
				creating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setSkipped(true),
					className: "mt-3 text-xs font-medium text-muted-foreground underline underline-offset-4",
					children: "Nanti saja"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setResetModalOpen(true),
					className: "mt-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-primary hover:underline mx-auto cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "h-3.5 w-3.5" }), " Lupa PIN 4-Digit? Reset via Magic Link"]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResetPinModal, {
			open: resetModalOpen,
			onOpenChange: setResetModalOpen,
			onSuccess: () => {
				setPin("");
				sessionStorage.removeItem(PIN_SESSION_KEY);
				setUnlocked(false);
			}
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PinGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }) });
//#endregion
export { SplitComponent as component };
