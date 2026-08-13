import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-uDV5QsLc.mjs";
import { _ as useNavigate, g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { c as getNotifyThresholdDays, d as syncLatestUserMembership, l as notifyPaymentSuccessOnce, p as validateAndCompleteMayarTransaction } from "./mayar-BXi5yIN8.mjs";
import { r as useAuth } from "./useAuth-DuNrFYed.mjs";
import { C as Sparkles, Ct as Compass, D as Settings, H as PartyPopper, Ht as ArrowRight, K as MessageSquare, Nt as CheckCheck, R as Phone, Rt as Bell, T as ShieldCheck, U as NotebookPen, Y as MessageCircleHeart, bt as Crown, ct as Heart, d as Users, h as TrendingUp, tt as LifeBuoy, ut as HeartHandshake, wt as Clock } from "../_libs/lucide-react.mjs";
import { u as setActiveSessionId } from "./ai-session-store-DszI5TBb.mjs";
import { n as markAllNotifsAsRead, r as markNotifAsRead, t as fetchUserCommunityNotifications } from "./communityNotifications-CKe1PcWq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app-DXWg6L6c.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CommunityNotificationsSection() {
	const { user } = useAuth();
	const navigate = useNavigate();
	const qc = useQueryClient();
	const { data, isLoading } = useQuery({
		queryKey: ["community-user-notifications", user?.id],
		enabled: !!user?.id,
		queryFn: async () => {
			return await fetchUserCommunityNotifications(user.id);
		}
	});
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		const channel = supabase.channel("dashboard-community-notifs-realtime").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "community_comments"
		}, () => {
			qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
		}).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "community_likes"
		}, () => {
			qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [user?.id, qc]);
	const unreadNotifs = (data?.notifications ?? []).filter((n) => n.isUnread);
	const unreadCount = unreadNotifs.length;
	const handleMarkAllRead = () => {
		if (!user?.id) return;
		const unreadIds = unreadNotifs.map((n) => n.id);
		markAllNotifsAsRead(user.id, unreadIds);
		qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
	};
	const handleItemClick = (item) => {
		if (user?.id) {
			markNotifAsRead(user.id, item.id);
			qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
		}
		navigate({
			to: "/komunitas",
			search: { postId: item.postId }
		});
	};
	if (isLoading || unreadCount === 0) return null;
	const displayNotifs = unreadNotifs.slice(0, 5);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-3xl border border-primary/30 bg-card p-5 shadow-[0_4px_20px_-4px_rgba(20,184,166,0.12)] space-y-3.5 animate-fade-in",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2 border-b border-border/50 pb-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative grid h-9 w-9 place-items-center rounded-2xl bg-primary text-primary-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-4.5 w-4.5 animate-bounce" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs",
						children: unreadCount > 9 ? "9+" : unreadCount
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-display text-sm font-bold text-foreground flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Notifikasi Komunitas" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary",
						children: [unreadCount, " Baru"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-muted-foreground",
					children: "Aktivitas pelukan & komentar terbaru pada ceritamu"
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: handleMarkAllRead,
					className: "inline-flex items-center gap-1 rounded-xl bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-muted/80 hover:text-foreground transition cursor-pointer",
					title: "Tandai semua sudah dibaca",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden sm:inline",
						children: "Tandai Dibaca"
					})]
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-2",
			children: displayNotifs.map((item) => {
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
					className: "flex items-start gap-3 rounded-2xl p-3 text-xs transition cursor-pointer bg-primary/10 border border-primary/20 shadow-xs hover:bg-primary/15",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `grid h-8 w-8 shrink-0 place-items-center rounded-xl ${iconBg}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconComponent, { className: "h-4 w-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-foreground truncate",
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
					})]
				}, item.id);
			})
		})]
	});
}
function ConsultationBookingNotificationSection() {
	const { user } = useAuth();
	const qc = useQueryClient();
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		const handleRefresh = () => {
			qc.invalidateQueries({ queryKey: ["dashboard-active-paid-bookings", user.id] });
		};
		window.addEventListener("teman_pulih_user_history_updated", handleRefresh);
		window.addEventListener("storage", handleRefresh);
		const channel = supabase.channel(`dashboard-bookings-${user.id}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "consultation_bookings",
			filter: `user_id=eq.${user.id}`
		}, () => handleRefresh()).subscribe();
		return () => {
			window.removeEventListener("teman_pulih_user_history_updated", handleRefresh);
			window.removeEventListener("storage", handleRefresh);
			supabase.removeChannel(channel);
		};
	}, [user?.id, qc]);
	const { data: activeBookings } = useQuery({
		queryKey: ["dashboard-active-paid-bookings", user?.id],
		enabled: !!user?.id,
		queryFn: async () => {
			if (!user?.id) return [];
			try {
				const { data, error } = await supabase.from("consultation_bookings").select("*, consultation_programs(title)").eq("user_id", user.id).eq("payment_status", "paid").order("created_at", { ascending: false });
				if (!error && data) return data.filter((b) => b.follow_up_status !== "completed");
			} catch (e) {
				console.warn("Supabase active paid bookings error:", e);
			}
			return [];
		}
	});
	if (!activeBookings || activeBookings.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-3",
		children: activeBookings.map((booking) => {
			const programTitle = booking.consultation_programs?.title || "Private Konsultasi 1-on-1";
			const isContactedWa = booking.follow_up_status === "contacted_wa";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `relative overflow-hidden rounded-3xl p-5 sm:p-6 transition-all border shadow-xs ${isContactedWa ? "bg-teal-500/10 border-teal-500/30 text-teal-950 dark:text-teal-100" : "bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-100"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${isContactedWa ? "bg-teal-500/20 text-teal-700 dark:text-teal-300" : "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"}`,
						children: isContactedWa ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PartyPopper, { className: "h-5 w-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1 flex-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-sm sm:text-base leading-snug",
							children: isContactedWa ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "🗓️ Tim Teman Pulih Sudah Menghubungi Kamu!" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								"✅ Private Konsultasi \"",
								programTitle,
								"\" Sudah Dibayar!"
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs sm:text-sm text-muted-foreground leading-relaxed",
							children: isContactedWa ? "Pastikan kamu sudah mendapatkan konfirmasi jadwal sesi konsultasinya. Bersiaplah untuk sesi pemulihan yang bermakna! 💚" : "Kami pihak dari Teman Pulih akan menghubungi kamu lewat WhatsApp. Pastikan nomor WhatsApp kamu aktif namun jika ada kendala bisa langsung hubungi WhatsApp: 0878-5808-7062."
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl p-3 sm:px-4 sm:py-3 border ${isContactedWa ? "bg-teal-500/10 border-teal-500/20" : "bg-emerald-500/10 border-emerald-500/20"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-xs sm:text-sm font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircleHeart, { className: "h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isContactedWa ? "Jika ada kendala, hubungi langsung:" : "Jika ada kendala, bisa langsung hubungi WhatsApp:" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "https://wa.me/6287858087062",
						target: "_blank",
						rel: "noreferrer",
						className: "w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-4 py-2 transition shadow-xs active:scale-95 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "WA: 0878-5808-7062" })]
					})]
				})]
			}, booking.id);
		})
	});
}
function Dashboard() {
	const navigate = useNavigate();
	const { user, profile, isPremium, tierPlan, refresh } = useAuth();
	const [pricingModalOpen, setPricingModalOpen] = (0, import_react.useState)(false);
	const [justUpgraded, setJustUpgraded] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		const txId = new URLSearchParams(window.location.search).get("txId");
		(async () => {
			if (txId) {
				const updatedTx = await validateAndCompleteMayarTransaction(txId);
				if (updatedTx && updatedTx.status === "paid") if (updatedTx.item_type === "consultation_1on1") notifyPaymentSuccessOnce(updatedTx.id || txId, "✅ Pembayaran Konsultasi Privat berhasil! Tim Teman Pulih akan menghubungi kamu via WhatsApp.");
				else {
					setJustUpgraded(updatedTx.reference_id || "VIP");
					notifyPaymentSuccessOnce(updatedTx.id || txId, "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.");
				}
				window.history.replaceState({}, document.title, window.location.pathname);
			}
			await syncLatestUserMembership(user.id);
			await refresh();
		})();
	}, [user?.id, refresh]);
	const { data: entries } = useQuery({
		queryKey: ["mood-entries-recent"],
		queryFn: async () => {
			const { data, error } = await supabase.from("mood_entries").select("id, initial_mood, initial_intensity, post_intensity, journal_response, created_at").neq("initial_mood", "COMMUNITY_COMMENT").order("created_at", { ascending: false }).limit(5);
			if (error) throw error;
			return data;
		}
	});
	const nama = profile?.full_name || "Teman";
	const expiresAt = profile?.tier_expires_at || profile?.membership_expires_at;
	let expiresDateStr = "";
	let daysRemaining = null;
	if (expiresAt) {
		const expDate = new Date(expiresAt);
		expiresDateStr = expDate.toLocaleDateString("id-ID", {
			day: "numeric",
			month: "long",
			year: "numeric"
		});
		const diffMs = expDate.getTime() - Date.now();
		daysRemaining = Math.ceil(diffMs / 864e5);
	}
	const notifyThreshold = getNotifyThresholdDays(tierPlan);
	const isNearExpiry = isPremium && daysRemaining !== null && daysRemaining <= notifyThreshold && daysRemaining >= 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: ["Halo, ", nama]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 font-display text-2xl font-bold",
					children: "Apa kabar hatimu hari ini?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Tidak ada perasaan yang salah. Mulai dari langkah kecil saja."
				})
			] }),
			justUpgraded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 p-5 text-white shadow-xl animate-fade-in border border-emerald-400/40",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start sm:items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20 text-white shadow-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-6 w-6 fill-amber-300 text-amber-300" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base sm:text-lg font-bold text-white flex items-center gap-2",
								children: "🎉 Upgrade Membership Berhasil!"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-emerald-100 leading-relaxed",
								children: [
									"Selamat! Paket keanggotaan ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "uppercase text-amber-300 font-extrabold",
										children: justUpgraded
									}),
									" kamu telah aktif.",
									expiresDateStr && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										" Masa berlaku hingga ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-white",
											children: expiresDateStr
										}),
										"."
									] })
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setJustUpgraded(null),
						className: "text-emerald-200 hover:text-white text-xs font-bold px-2.5 py-1 rounded-xl bg-black/20 hover:bg-black/30 transition cursor-pointer",
						children: "✕ Tutup"
					})]
				})
			}),
			isNearExpiry && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-amber-500/5 p-4 sm:p-5 border border-amber-500/30 text-foreground shadow-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start sm:items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-5 w-5 animate-pulse" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300 border border-amber-500/30",
									children: [
										"⚠️ Pengingat Perpanjangan (Sisa ",
										daysRemaining,
										" Hari)"
									]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground leading-relaxed mt-1",
								children: [
									"Masa berlaku Paket Membership ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-foreground uppercase",
										children: tierPlan
									}),
									" kamu akan berakhir pada",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-foreground",
										children: expiresDateStr
									}),
									". Perpanjang keanggotaan kamu sekarang agar sesi Konsultasi AI 24/7 & modul audio relaksasi tetap aktif tanpa hambatan!"
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/upgrade",
						className: "w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2.5 text-xs transition shadow-sm cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-slate-950" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Perpanjang Membership" })]
					})]
				})
			}),
			(() => {
				const rawTier = (tierPlan || "free").toLowerCase();
				const tierInfo = rawTier === "starter" ? {
					label: "Paket Starter (Trial)",
					description: "Akses trial 7 hari untuk fitur utama & modul pemulihan.",
					isPaid: true
				} : rawTier === "basic" ? {
					label: "Paket Basic",
					description: "Akses modul pemulihan harian & fitur pendampingan.",
					isPaid: true
				} : rawTier === "premium" || rawTier === "vip" ? {
					label: "Paket Pemulihan VIP",
					description: "Akses penuh tanpa batas seluruh fitur, audio, & Konsultasi AI 24/7.",
					isPaid: true
				} : {
					label: "Paket Gratis",
					description: "Akses fitur dasar & panduan emosional harian.",
					isPaid: false
				};
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5 rounded-3xl border border-emerald-500/20 bg-emerald-500/5 p-4 sm:p-4.5 shadow-xs transition-all hover:border-emerald-500/30",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white shadow-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-5 w-5 fill-emerald-200 text-emerald-100" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 flex-wrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "font-display text-sm font-bold text-foreground",
									children: ["Membership: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-emerald-600 dark:text-emerald-400",
										children: tierInfo.label
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold border ${tierInfo.isPaid && isPremium ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" : "bg-muted text-muted-foreground border-border"}`,
									children: [tierInfo.isPaid && isPremium && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" }), tierInfo.isPaid && isPremium ? "Aktif" : "Gratis"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground leading-relaxed",
								children: [tierInfo.description, isPremium && expiresDateStr && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block mt-0.5 font-medium text-foreground",
									children: [
										"📅 Masa berlaku hingga: ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: expiresDateStr }),
										daysRemaining !== null && daysRemaining > 0 && ` (Sisa ${daysRemaining} hari)`
									]
								})]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/upgrade",
						className: "w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground transition hover:bg-accent active:scale-95 cursor-pointer shadow-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isNearExpiry ? "Perpanjang Membership" : tierInfo.isPaid ? "Detail Paket" : "Lihat Opsi Paket" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5 text-muted-foreground" })]
					})]
				});
			})(),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConsultationBookingNotificationSection, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommunityNotificationsSection, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/sos",
				className: "block animate-sos-pulse rounded-3xl bg-sos p-6 text-sos-foreground shadow-[var(--shadow-soft)] transition hover:brightness-105",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-12 w-12 place-items-center rounded-2xl bg-white/20",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LifeBuoy, { className: "h-6 w-6" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-widest opacity-90",
							children: "Darurat 24/7"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xl font-bold",
							children: "Tombol SOS Penenangan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm opacity-90",
							children: "Sedang panik atau sesak? Tekan ini sekarang."
						})
					] })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						to: "/discovery",
						icon: Compass,
						title: "Penemuan Materi",
						desc: "3 Cara Temukan Panduan",
						badge: "Finder"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						to: "/konsultasi-ai",
						icon: HeartHandshake,
						title: "Konsultasi AI",
						desc: "Life Coach & Psikolog 24/7",
						badge: "R.A.S.A"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						to: "/jurnal",
						icon: NotebookPen,
						title: "Tulis Jurnal",
						desc: "Panduan R.A.S.A"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						to: "/healing",
						icon: Sparkles,
						title: "Healing Path",
						desc: "7 hari pemulihan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						to: "/progres",
						icon: TrendingUp,
						title: "Progres",
						desc: "Tren mood 30 hari"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						to: "/mentoring",
						icon: MessageCircleHeart,
						title: "Konsultasi 1-on-1",
						desc: "Pendampingan privat"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						to: "/komunitas",
						icon: Users,
						title: "Komunitas",
						desc: "Dinding dukungan anonim"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						to: "/pengaturan",
						icon: Settings,
						title: "Pengaturan",
						desc: "PIN & akun"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-border/70 bg-card p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg font-bold",
						children: "Catatan Terakhirmu"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/progres",
						className: "text-xs font-semibold text-primary hover:underline",
						children: "Lihat Semua →"
					})]
				}), !entries?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Belum ada catatan. Tulis satu kalimat saja hari ini — itu sudah cukup."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-2",
					children: entries.map((e) => {
						const isAiSession = e.initial_mood === "AI_CHAT_SESSION";
						let aiTitle = "Konsultasi AI";
						let sessionId = null;
						if (isAiSession && e.journal_response) try {
							const payload = JSON.parse(e.journal_response);
							if (payload.sessionId) sessionId = payload.sessionId;
							if (payload.userMessage) aiTitle = `Konsultasi AI — ${payload.userMessage.length > 30 ? payload.userMessage.slice(0, 30) + "..." : payload.userMessage}`;
						} catch {}
						const handleClick = () => {
							if (isAiSession) {
								if (sessionId) setActiveSessionId(sessionId, user?.id);
								navigate({ to: "/konsultasi-ai" });
							} else navigate({ to: "/progres" });
						};
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							onClick: handleClick,
							className: "flex items-center justify-between rounded-2xl bg-muted/60 px-4 py-3 text-sm transition hover:bg-muted cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 min-w-0 pr-2",
								children: [isAiSession ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartHandshake, { className: "h-4 w-4" })
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, { className: "h-4 w-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-foreground truncate",
									children: isAiSession ? aiTitle : e.initial_mood
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 shrink-0 text-xs text-muted-foreground",
								children: [!isAiSession && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									e.initial_intensity,
									e.post_intensity != null ? ` → ${e.post_intensity}` : "",
									" ·",
									" "
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: new Date(e.created_at).toLocaleDateString("id-ID", {
									day: "numeric",
									month: "short"
								}) })]
							})]
						}, e.id);
					})
				})]
			})
		]
	});
}
function Tile({ to, onClick, icon: Icon, title, desc, badge, className = "" }) {
	const content = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-10 w-10 place-items-center rounded-2xl bg-primary-soft text-primary",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
			}), badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-bold text-primary",
				children: badge
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 font-display text-sm font-bold text-foreground",
			children: title
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: desc
		})
	] });
	if (onClick) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: `rounded-3xl border border-border/70 bg-card p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 text-left cursor-pointer ${className}`,
		children: content
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to,
		className: `rounded-3xl border border-border/70 bg-card p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 ${className}`,
		children: content
	});
}
//#endregion
export { Dashboard as component };
