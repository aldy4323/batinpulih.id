import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-uDV5QsLc.mjs";
import { _ as useNavigate, g as Link, v as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as dispatchMembershipPlansUpdated, f as useMembershipPlansRealtime, o as fetchMergedMembershipPlans, s as formatRupiah, t as activateUserTierAndMembership, u as syncAndRepairAllUsersMembership } from "./mayar-BXi5yIN8.mjs";
import { n as getEffectiveTier, r as useAuth } from "./useAuth-DuNrFYed.mjs";
import { t as Button } from "./button-DRsC1qZi.mjs";
import { t as Textarea } from "./textarea-DBn9CRiI.mjs";
import { n as fetchCommunityComments, r as sendCommunityComment, t as deleteCommunityComment } from "./communityComments-42SaNP5b.mjs";
import { t as Input } from "./input-DicJzR9-.mjs";
import { A as RotateCcw, At as ChevronRight, B as PenLine, Bt as ArrowUp, C as Sparkles, Ct as Compass, E as ShieldAlert, Et as CircleQuestionMark, Gt as Activity, I as Plus, It as Bot, K as MessageSquare, Lt as BookOpen, M as RefreshCw, Mt as Check, N as Radio, O as Send, Ot as CircleCheck, Pt as Calendar, R as Phone, S as SquareCheckBig, St as CornerDownRight, T as ShieldCheck, Tt as CircleX, Vt as ArrowUpRight, Wt as ArrowDown, Y as MessageCircleHeart, Z as LogOut, _ as Trash2, _t as Eye, a as WifiOff, b as Star, bt as Crown, d as Users, dt as Headphones, et as Link2, ft as HardDrive, g as TrendingDown, gt as FileHeadphone, h as TrendingUp, ht as FileText, i as Wifi, it as Layers, k as Search, kt as CircleAlert, m as TriangleAlert, n as Youtube, nt as Leaf, p as UserCheck, pt as Funnel, q as MessageCircle, r as X, rt as LayoutDashboard, t as Zap, tt as LifeBuoy, u as Video, ut as HeartHandshake, w as Shield, wt as Clock, x as Square, xt as CreditCard, y as Tag, yt as ExternalLink, z as Pen, zt as Ban } from "../_libs/lucide-react.mjs";
import { a as DialogTitle, i as DialogHeader, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-QvoLaku2.mjs";
import { t as PIN_SESSION_KEY } from "./pin-DO8ddc0A.mjs";
import { d as subscribeToConsultationPresence, f as subscribeToRealtimeAIChats, i as fetchAllAISessions, r as fetchAIMessagesForSession, s as getActivePresences } from "./ai-session-store-DszI5TBb.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-BYfOmXtJ.mjs";
import { n as parseAudioUrl, t as AudioPlayer } from "./AudioPlayer-C9d1hTvW.mjs";
import { n as fetchDiscoveryQuestions, r as fetchMaterialCategories, s as fetchUserConditions } from "./discovery-hEAhwayr.mjs";
import { a as Line, c as ResponsiveContainer, i as XAxis, l as Tooltip, n as LineChart, o as CartesianGrid, r as YAxis, s as Bar, t as BarChart, u as Legend } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-DO82jeJm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AdminHeader({ title }) {
	const { profile, signOut } = useAuth();
	const router = useRouter();
	const handleSignOut = async () => {
		sessionStorage.removeItem(PIN_SESSION_KEY);
		await signOut();
		router.navigate({
			to: "/auth",
			replace: true
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-card/90 px-4 backdrop-blur sm:px-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-5 w-5" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-lg font-bold text-foreground sm:text-xl",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "hidden text-xs text-muted-foreground sm:block",
				children: "Back-Office Dashboard · Teman Pulih"
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 sm:flex",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "h-3.5 w-3.5 animate-pulse text-emerald-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "DB Connected" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "h-3.5 w-3.5 text-primary" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "max-w-[120px] truncate font-medium text-foreground sm:max-w-[180px]",
							children: profile?.full_name || profile?.email || "Admin"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary",
							children: "ADMIN"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/app",
					className: "hidden rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted md:inline-flex",
					children: "Ke App User"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: handleSignOut,
					title: "Keluar dari Admin",
					className: "grid h-9 w-9 place-items-center rounded-full border border-border bg-background text-muted-foreground transition hover:bg-destructive hover:text-destructive-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" })
				})
			]
		})]
	});
}
function AdminSidebar({ activeTab, setActiveTab, counts }) {
	const menuItems = [
		{
			id: "overview",
			label: "Overview Analitik",
			icon: LayoutDashboard
		},
		{
			id: "users",
			label: "Manajemen Pengguna",
			icon: Users,
			badge: counts.users
		},
		{
			id: "discovery",
			label: "Discovery & Materi CMS",
			icon: Compass
		},
		{
			id: "leads",
			label: "Konsultasi Privat & CMS",
			icon: MessageCircleHeart,
			badge: counts.leads
		},
		{
			id: "transactions",
			label: "Membership & Transaksi",
			icon: CreditCard
		},
		{
			id: "ai-monitoring",
			label: "AI Chat Monitoring",
			icon: Bot,
			liveCount: counts.liveChats
		},
		{
			id: "ai-knowledge",
			label: "AI Knowledge Base",
			icon: BookOpen
		},
		{
			id: "cms",
			label: "CMS Audio, Modul & Jurnal",
			icon: Headphones
		},
		{
			id: "community",
			label: "Moderasi Komunitas",
			icon: ShieldAlert,
			badge: counts.posts
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "w-full shrink-0 border-b border-border/70 bg-card p-3 md:w-64 md:border-b-0 md:border-r",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 hidden items-center gap-2.5 px-3 py-2 md:flex",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Leaf, { className: "h-5 w-5" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display font-bold text-foreground",
				children: "Teman Pulih"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-muted-foreground",
				children: "Admin Portal v2.0"
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
			className: "flex flex-row overflow-x-auto md:flex-col md:space-y-1",
			children: menuItems.map(({ id, label, icon: Icon, badge, liveCount }) => {
				const active = activeTab === id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setActiveTab(id),
					className: `flex shrink-0 items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-semibold transition ${active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1",
						children: [liveCount !== void 0 && liveCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold bg-emerald-500 text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "relative flex h-1.5 w-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex rounded-full h-1.5 w-1.5 bg-white" })]
							}), liveCount]
						}), badge !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `rounded-full px-2 py-0.5 text-[10px] font-bold ${active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted-foreground/15 text-muted-foreground"}`,
							children: badge
						})]
					})]
				}, id);
			})
		})]
	});
}
function AdminLayout({ activeTab, setActiveTab, counts, children }) {
	const getTabTitle = (tab) => {
		switch (tab) {
			case "overview": return "Dashboard Overview Analitik";
			case "users": return "Direktori & Keanggotaan Pengguna";
			case "cms": return "CMS Audio, Modul Pemulihan & Jurnal R.A.S.A";
			case "leads": return "Konsultasi Privat 1-on-1 & CMS Program";
			case "community": return "Moderasi Dinding Komunitas";
			default: return "Panel Admin";
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminHeader, { title: getTabTitle(activeTab) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col md:flex-row md:min-h-[calc(100vh-4rem)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSidebar, {
				activeTab,
				setActiveTab,
				counts
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "flex-1 p-4 sm:p-6 overflow-x-hidden",
				children
			})]
		})]
	});
}
function DashboardOverview() {
	const [filterDays, setFilterDays] = (0, import_react.useState)(30);
	const usersQuery = useQuery({
		queryKey: ["admin-overview-users"],
		queryFn: async () => {
			const { data, error } = await supabase.from("profiles").select("*");
			if (error) throw error;
			return data;
		}
	});
	const moodQuery = useQuery({
		queryKey: ["admin-overview-moods"],
		queryFn: async () => {
			const { data, error } = await supabase.from("mood_entries").select("*").neq("initial_mood", "COMMUNITY_COMMENT").order("created_at", { ascending: true });
			if (error) throw error;
			return data;
		}
	});
	const leadsQuery = useQuery({
		queryKey: ["admin-overview-leads"],
		queryFn: async () => {
			const { data, error } = await supabase.from("mentoring_leads").select("*");
			if (error) throw error;
			return data;
		}
	});
	const communityPostsQuery = useQuery({
		queryKey: ["admin-overview-community-posts"],
		queryFn: async () => {
			const { data, error } = await supabase.from("community_posts").select("id, created_at");
			if (error) throw error;
			return data;
		}
	});
	const communityCommentsQuery = useQuery({
		queryKey: ["admin-overview-community-comments"],
		queryFn: async () => {
			const { data, error } = await supabase.from("community_comments").select("id, created_at");
			if (error) throw error;
			return data;
		}
	});
	const aiSessionsQuery = useQuery({
		queryKey: ["admin-overview-ai-sessions"],
		queryFn: async () => {
			return await fetchAllAISessions();
		}
	});
	const isLoading = usersQuery.isLoading || moodQuery.isLoading || leadsQuery.isLoading || communityPostsQuery.isLoading;
	const totalUsers = usersQuery.data?.length ?? 0;
	const premiumUsers = usersQuery.data?.filter((u) => getEffectiveTier(u) !== "free").length ?? 0;
	const conversionRate = totalUsers > 0 ? (premiumUsers / totalUsers * 100).toFixed(1) : "0";
	const allMoodEntries = moodQuery.data ?? [];
	const journalEntries = allMoodEntries.filter((e) => e.initial_mood !== "AI_CHAT_SESSION");
	const aiMoodSessions = allMoodEntries.filter((e) => e.initial_mood === "AI_CHAT_SESSION");
	const totalAiSessionsCount = Math.max(aiSessionsQuery.data?.length ?? 0, aiMoodSessions.length);
	const totalJournalCount = journalEntries.length;
	const entriesWithPost = allMoodEntries.filter((e) => e.post_intensity != null);
	const avgDrop = entriesWithPost.length > 0 ? (entriesWithPost.reduce((acc, e) => acc + (e.initial_intensity - (e.post_intensity ?? e.initial_intensity)), 0) / entriesWithPost.length).toFixed(1) : "0";
	const totalLeads = leadsQuery.data?.length ?? 0;
	const totalPosts = communityPostsQuery.data?.length ?? 0;
	const totalComments = communityCommentsQuery.data?.length ?? 0;
	const chartDataMap = {};
	allMoodEntries.forEach((entry) => {
		const entryDate = new Date(entry.created_at);
		const dateStr = entryDate.toLocaleDateString("id-ID", {
			day: "numeric",
			month: "short"
		});
		if (!chartDataMap[dateStr]) chartDataMap[dateStr] = {
			tanggal: dateStr,
			jurnalCount: 0,
			aiCount: 0,
			rataAwal: 0,
			rataAkhir: 0,
			countIntensity: 0,
			timestamp: entryDate.getTime()
		};
		if (entry.initial_mood === "AI_CHAT_SESSION") chartDataMap[dateStr].aiCount += 1;
		else chartDataMap[dateStr].jurnalCount += 1;
		if (entry.initial_intensity != null) {
			chartDataMap[dateStr].rataAwal += entry.initial_intensity;
			chartDataMap[dateStr].rataAkhir += entry.post_intensity ?? entry.initial_intensity;
			chartDataMap[dateStr].countIntensity += 1;
		}
	});
	const formattedChart = Object.values(chartDataMap).sort((a, b) => a.timestamp - b.timestamp).slice(-filterDays).map((item) => ({
		tanggal: item.tanggal,
		"Jurnal Emosi": item.jurnalCount,
		"Konsultasi AI": item.aiCount,
		Awal: item.countIntensity > 0 ? Number((item.rataAwal / item.countIntensity).toFixed(1)) : 0,
		Akhir: item.countIntensity > 0 ? Number((item.rataAkhir / item.countIntensity).toFixed(1)) : 0
	}));
	const emotionCounts = {};
	allMoodEntries.forEach((e) => {
		let m = e.initial_mood || "Lainnya";
		if (m === "AI_CHAT_SESSION") m = "Konsultasi AI";
		emotionCounts[m] = (emotionCounts[m] || 0) + 1;
	});
	const totalEntriesForBreakdown = allMoodEntries.length || 1;
	const recentActivities = [...allMoodEntries].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 animate-fade-in",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-4 w-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-lg font-bold text-foreground",
						children: "Overview Analitik & Aktivitas Pengguna"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-xs text-muted-foreground",
					children: "Sinkronisasi statistik real-time sesuai modul Dashboard Pengguna (Jurnal R.A.S.A, AI Coach, Komunitas, Mentoring & VIP)."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center rounded-2xl border border-border bg-card p-1 text-xs shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setFilterDays(7),
								className: `rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${filterDays === 7 ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
								children: "7 Hari"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setFilterDays(14),
								className: `rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${filterDays === 14 ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
								children: "14 Hari"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setFilterDays(30),
								className: `rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${filterDays === 30 ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
								children: "30 Hari"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							usersQuery.refetch();
							moodQuery.refetch();
							leadsQuery.refetch();
							communityPostsQuery.refetch();
							aiSessionsQuery.refetch();
						},
						className: "grid h-8 w-8 place-items-center rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground transition cursor-pointer shadow-sm",
						title: "Refresh Data",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-3.5 w-3.5 ${isLoading ? "animate-spin text-primary" : ""}` })
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3.5 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
						title: "Total Pengguna",
						value: String(totalUsers),
						sub: `${premiumUsers} Member Premium`,
						icon: Users,
						badge: `${conversionRate}% Konversi VIP`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
						title: "Konsultasi AI 24/7",
						value: String(totalAiSessionsCount),
						sub: "Sesi Life Coach & Psikolog",
						icon: HeartHandshake,
						badge: "Live R.A.S.A"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
						title: "Sesi Jurnal R.A.S.A",
						value: String(totalJournalCount),
						sub: "Refleksi Emosi Mandiri",
						icon: BookOpen,
						badge: "Jurnal Harian"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
						title: "Rata-rata Penurunan Cemas",
						value: `-${avgDrop} Poin`,
						sub: "Post-Session Mood Score",
						icon: TrendingDown,
						highlight: true
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						title: "Komunitas Anonim",
						value: `${totalPosts} Post`,
						sub: `${totalComments} Interaksi Komentar`,
						icon: MessageSquare
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						title: "Leads Mentoring 1-on-1",
						value: `${totalLeads} Lead`,
						sub: "Pengajuan Konseling Privat",
						icon: MessageCircleHeart
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						title: "Member VIP Active",
						value: `${premiumUsers} VIP`,
						sub: "Langganan Pemulihan VIP",
						icon: Crown
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						title: "Fitur Penenangan SOS",
						value: "24/7 Aktif",
						sub: "Modul First Aid & Audio",
						icon: LifeBuoy
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 md:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base font-bold text-foreground",
							children: "Tren Rata-rata Skala Emosi (Sebelum vs Sesudah)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Perbandingan skor intensitas emosi pengguna saat awal & akhir sesi (",
								filterDays,
								" Hari)"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" })]
					}), formattedChart.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "py-12 text-center text-xs text-muted-foreground",
						children: "Belum ada data jurnal."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 h-64 w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: "100%",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
								data: formattedChart,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
										strokeDasharray: "3 3",
										stroke: "var(--color-border, #e2e8f0)",
										opacity: .5
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
										dataKey: "tanggal",
										fontSize: 11,
										tickLine: false,
										axisLine: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
										domain: [0, 10],
										fontSize: 11,
										tickLine: false,
										axisLine: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
										backgroundColor: "var(--color-card, #ffffff)",
										borderRadius: "0.75rem",
										border: "1px solid var(--color-border, #cbd5e1)",
										fontSize: "12px"
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Legend, { wrapperStyle: {
										fontSize: "11px",
										paddingTop: "8px"
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
										type: "monotone",
										dataKey: "Awal",
										stroke: "#e11d48",
										strokeWidth: 2.5,
										dot: { r: 3 },
										name: "Skala Awal (Sebelum)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
										type: "monotone",
										dataKey: "Akhir",
										stroke: "#0d9488",
										strokeWidth: 2.5,
										dot: { r: 3 },
										name: "Skala Akhir (Sesudah)"
									})
								]
							})
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base font-bold text-foreground",
							children: "Volume Aktivitas Pengguna (Jurnal vs AI)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Perbandingan penggunaan Jurnal R.A.S.A & Konsultasi AI"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4 text-primary" })]
					}), formattedChart.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "py-12 text-center text-xs text-muted-foreground",
						children: "Belum ada data jurnal."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 h-64 w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: "100%",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
								data: formattedChart,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
										strokeDasharray: "3 3",
										stroke: "var(--color-border, #e2e8f0)",
										opacity: .5
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
										dataKey: "tanggal",
										fontSize: 11,
										tickLine: false,
										axisLine: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
										allowDecimals: false,
										fontSize: 11,
										tickLine: false,
										axisLine: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
										backgroundColor: "var(--color-card, #ffffff)",
										borderRadius: "0.75rem",
										border: "1px solid var(--color-border, #cbd5e1)",
										fontSize: "12px"
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Legend, { wrapperStyle: {
										fontSize: "11px",
										paddingTop: "8px"
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
										dataKey: "Jurnal Emosi",
										fill: "#0d9488",
										radius: [
											4,
											4,
											0,
											0
										],
										name: "Jurnal Emosi R.A.S.A"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
										dataKey: "Konsultasi AI",
										fill: "#8b5cf6",
										radius: [
											4,
											4,
											0,
											0
										],
										name: "Konsultasi AI 24/7"
									})
								]
							})
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-base font-bold text-foreground",
						children: "Distribusi Emosi Pengguna Dashboard"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Rincian kategori emosi yang dialami pengguna Teman Pulih"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary",
						children: [allMoodEntries.length, " Total Entri"]
					})]
				}), Object.keys(emotionCounts).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "py-8 text-center text-xs text-muted-foreground",
					children: "Belum ada data emosi terdaftar."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3",
					children: Object.entries(emotionCounts).map(([mood, count]) => {
						const pct = Math.round(count / totalEntriesForBreakdown * 100);
						const isAi = mood === "Konsultasi AI";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `rounded-2xl border p-3 transition ${isAi ? "border-purple-500/30 bg-purple-500/5 text-purple-950 dark:text-purple-100" : "border-border/60 bg-muted/40 text-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5 truncate",
									children: [isAi ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartHandshake, { className: "h-3.5 w-3.5 text-purple-500 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-3.5 w-3.5 text-teal-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: mood
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-primary font-bold shrink-0",
									children: [
										count,
										"x (",
										pct,
										"%)"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border/60",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `h-full transition-all ${isAi ? "bg-purple-500" : "bg-primary"}`,
									style: { width: `${pct}%` }
								})
							})]
						}, mood);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-base font-bold text-foreground",
						children: "Aktivitas Terkini Pengguna Dashboard"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Entri jurnal dan konsultasi AI terbaru"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1 text-xs font-semibold text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Realtime Activity Log" })]
					})]
				}), recentActivities.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "py-8 text-center text-xs text-muted-foreground",
					children: "Belum ada aktivitas terkini."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 space-y-2.5",
					children: recentActivities.map((entry) => {
						const isAiSession = entry.initial_mood === "AI_CHAT_SESSION";
						let title = entry.initial_mood || "Refleksi Emosi";
						if (isAiSession) {
							title = "Konsultasi AI";
							if (entry.journal_response) try {
								const parsed = JSON.parse(entry.journal_response);
								if (parsed.userMessage) title = `Konsultasi AI — "${parsed.userMessage.length > 40 ? parsed.userMessage.slice(0, 40) + "..." : parsed.userMessage}"`;
							} catch {}
						}
						const timeStr = new Date(entry.created_at).toLocaleDateString("id-ID", {
							day: "numeric",
							month: "short",
							hour: "2-digit",
							minute: "2-digit"
						});
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-col sm:flex-row sm:items-center justify-between rounded-2xl bg-muted/40 p-3.5 text-xs transition hover:bg-muted/70 gap-2 border border-border/40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `grid h-8 w-8 shrink-0 place-items-center rounded-xl ${isAiSession ? "bg-purple-500/10 text-purple-600" : "bg-teal-500/10 text-teal-600"}`,
									children: isAiSession ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartHandshake, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-4 w-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-foreground truncate",
										children: title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isAiSession ? "Sesi AI Coach 24/7" : "Jurnal R.A.S.A" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: timeStr })
										]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between sm:justify-end gap-3 shrink-0",
								children: [!isAiSession && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-semibold text-emerald-600 dark:text-emerald-400",
									children: [
										"Skala: ",
										entry.initial_intensity,
										entry.post_intensity != null ? ` → ${entry.post_intensity}` : ""
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-0.5 text-[11px] text-primary font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Detail" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-3 w-3" })]
								})]
							})]
						}, entry.id);
					})
				})]
			})
		]
	});
}
function KpiCard({ title, value, sub, icon: Icon, badge, highlight }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative overflow-hidden rounded-3xl border p-5 shadow-[var(--shadow-soft)] ${highlight ? "border-primary/30 bg-primary-soft/60 text-primary" : "border-border/70 bg-card text-foreground"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-9 w-9 place-items-center rounded-2xl bg-primary-soft text-primary",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4" })
			}), badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary",
				children: badge
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold text-muted-foreground",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 font-display text-2xl font-black text-primary tabular-nums",
					children: value
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-[11px] text-muted-foreground",
					children: sub
				})
			]
		})]
	});
}
function MiniStat({ title, value, sub, icon: Icon }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid h-7 w-7 place-items-center rounded-xl bg-muted text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-3.5 w-3.5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-semibold text-muted-foreground truncate",
					children: title
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 font-display text-lg font-bold text-foreground tabular-nums",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-muted-foreground truncate",
				children: sub
			})
		]
	});
}
function UserDirectoryKPIs({ totalUsers, premiumUsers, adminCount, bannedCount, conversionRate }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-border/70 bg-card p-4 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-semibold",
							children: "Total Pengguna"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4 text-primary" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-2xl font-bold text-foreground mt-2",
						children: totalUsers
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-muted-foreground mt-0.5",
						children: "Terdaftar di Supabase Auth"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-primary/30 bg-primary/5 p-4 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-semibold",
							children: "Anggota Premium"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-4 w-4" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-2xl font-bold text-primary mt-2",
						children: premiumUsers
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-primary/80 mt-0.5",
						children: [
							"Konversi: ",
							conversionRate,
							"% dari total"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-emerald-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-semibold",
							children: "Role Admin"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-2xl font-bold text-emerald-600 mt-2",
						children: adminCount
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-emerald-600/80 mt-0.5",
						children: "Akses Back-Office Admin"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-destructive/30 bg-destructive/5 p-4 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-destructive",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-semibold",
							children: "Akun Dibanned"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-4 w-4" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-2xl font-bold text-destructive mt-2",
						children: bannedCount
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-destructive/80 mt-0.5",
						children: "Akses login dinonaktifkan"
					})
				]
			})
		]
	});
}
function UserDirectoryTable({ users, isLoading, search, onSearchChange, filterStatus, onFilterStatusChange, currentUserId, onOpenEditTier, onOpenConfirmAdmin, onOpenEditExpiry, onOpenDetailModal, onOpenConfirmBan, onOpenConfirmDelete }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Cari nama, email, atau ID pengguna…",
						value: search,
						onChange: (e) => onSearchChange(e.target.value),
						className: "rounded-2xl pl-10 pr-9 text-xs"
					}),
					search && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => onSearchChange(""),
						className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" })
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-1 rounded-2xl border border-border bg-card p-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Funnel, { className: "ml-2 h-3.5 w-3.5 text-muted-foreground" }), [
					{
						id: "all",
						label: "Semua"
					},
					{
						id: "free",
						label: "Free"
					},
					{
						id: "premium",
						label: "Premium"
					},
					{
						id: "starter",
						label: "Starter"
					},
					{
						id: "basic",
						label: "Basic"
					},
					{
						id: "admin",
						label: "Admin"
					},
					{
						id: "banned",
						label: "Diblokir"
					}
				].map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => onFilterStatusChange(st.id),
					className: `rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${filterStatus === st.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted"}`,
					children: st.label
				}, st.id))]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "border-b border-border/70 bg-muted/50 text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3.5 font-semibold",
								children: "Pengguna"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3.5 font-semibold",
								children: "Role & Membership Tier"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3.5 font-semibold",
								children: "Kadaluarsa Membership"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3.5 font-semibold",
								children: "Tgl Terdaftar"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3.5 font-semibold text-right",
								children: "Aksi Kelola"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
						className: "divide-y divide-border/60",
						children: [
							isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 5,
								className: "py-10 text-center text-muted-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 animate-spin text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Memuat direktori pengguna…" })]
								})
							}) }),
							!isLoading && users.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 5,
								className: "py-10 text-center text-muted-foreground",
								children: "Tidak ditemukan pengguna yang sesuai dengan pencarian atau filter."
							}) }),
							users.map((u) => {
								const isUserSelf = u.id === currentUserId;
								const avatarInitial = (u.full_name || u.email || "U")[0].toUpperCase();
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: `transition hover:bg-muted/30 ${u.is_banned ? "bg-red-500/5 hover:bg-red-500/10 dark:bg-red-950/20" : "hover:bg-muted/40"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: `grid h-9 w-9 shrink-0 place-items-center rounded-2xl font-display font-bold text-xs ${u.isAdmin ? "bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-md shadow-purple-500/20" : getEffectiveTier(u) === "premium" ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/20" : getEffectiveTier(u) === "starter" ? "bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-md shadow-blue-500/20" : getEffectiveTier(u) === "basic" ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20" : "bg-muted text-muted-foreground"}`,
													children: avatarInitial
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 flex-wrap",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "font-semibold text-foreground",
															children: u.full_name || "Tanpa Nama"
														}),
														u.isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-0.5 rounded-full bg-purple-500/15 px-2 py-0.5 text-[9px] font-bold text-purple-700 dark:text-purple-300",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3" }), " ADMIN"]
														}),
														isUserSelf && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300",
															children: "Anda"
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-muted-foreground",
													children: u.email
												})] })]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => onOpenEditTier(u),
													className: `inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase transition hover:opacity-80 ${getEffectiveTier(u) === "premium" ? "bg-amber-500 text-white shadow-sm" : getEffectiveTier(u) === "starter" ? "bg-blue-500 text-white shadow-sm" : getEffectiveTier(u) === "basic" ? "bg-emerald-500 text-white shadow-sm" : "bg-muted text-muted-foreground"}`,
													title: "Klik untuk ubah tier pengguna",
													children: getEffectiveTier(u) === "premium" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-2.5 w-2.5" }), " PREMIUM VIP"] }) : getEffectiveTier(u) === "starter" ? "STARTER PLAN" : getEffectiveTier(u) === "basic" ? "BASIC PLAN" : "FREE"
												}), u.is_banned && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2.5 py-0.5 text-[10px] font-bold text-destructive",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "h-3 w-3" }), " DIBLOKIR"]
												})]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-muted-foreground",
											children: u.membership_expires_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3.5 w-3.5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: new Date(u.membership_expires_at).toLocaleDateString("id-ID", {
													day: "numeric",
													month: "short",
													year: "numeric"
												}) })]
											}) : "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-muted-foreground",
											children: new Date(u.created_at).toLocaleDateString("id-ID", {
												day: "numeric",
												month: "short",
												year: "numeric"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-end gap-1.5 flex-wrap",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														onClick: () => onOpenEditTier(u),
														className: "rounded-full text-[11px] gap-1 hover:bg-amber-500/10 hover:text-amber-600 border-amber-500/30 text-amber-600 dark:text-amber-400",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-3.5 w-3.5 text-amber-500" }), "Ubah Tier"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														onClick: () => onOpenConfirmAdmin(u),
														className: `rounded-full text-[11px] ${u.isAdmin ? "border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-700 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-300" : "hover:bg-purple-50 hover:text-purple-700 dark:hover:bg-purple-950/40 dark:hover:text-purple-300"}`,
														title: u.isAdmin ? "Cabut Status Admin" : "Jadikan Admin",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3.5 w-3.5 mr-1" }), u.isAdmin ? "Cabut Admin" : "Jadikan Admin"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "ghost",
														onClick: () => onOpenEditExpiry(u),
														className: "rounded-full p-2",
														title: "Atur Kadaluarsa Premium",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4 text-muted-foreground" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "ghost",
														onClick: () => onOpenDetailModal(u),
														className: "rounded-full p-2",
														title: "Lihat Detail Ringkasan Profil",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4 text-muted-foreground" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "ghost",
														onClick: () => onOpenConfirmBan(u),
														className: `rounded-full p-2 ${u.is_banned ? "text-destructive hover:bg-destructive/10" : "text-muted-foreground hover:text-destructive"}`,
														title: u.is_banned ? "Buka Blokir Pengguna" : "Blokir / Banned Pengguna",
														disabled: isUserSelf,
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "h-4 w-4" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "ghost",
														onClick: () => onOpenConfirmDelete(u),
														className: "rounded-full p-2 text-destructive hover:bg-destructive/10",
														title: "Hapus Akun Pengguna",
														disabled: isUserSelf,
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
													})
												]
											})
										})
									]
								}, u.id);
							})
						]
					})]
				})
			})
		})]
	});
}
function UserActionModals({ selectedUser, onCloseDetailModal, onResetAICount, editingTierUser, onCloseTierModal, onSelectTier, editingExpiryUser, expiryDateInput, onExpiryDateChange, onCloseExpiryModal, onSaveExpiryDate, confirmAdminUser, onCloseConfirmAdmin, onToggleAdmin, confirmBanUser, onCloseConfirmBan, onToggleBan, confirmDeleteUser, onCloseConfirmDelete, onDeleteUser, isProcessingAction }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		selectedUser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserProfileDetailModal, {
			user: selectedUser,
			onClose: onCloseDetailModal,
			onResetAI: () => onResetAICount(selectedUser),
			onOpenTierModal: () => {
				const u = selectedUser;
				onCloseDetailModal();
				onSelectTier(u, getEffectiveTier(u));
			}
		}),
		editingTierUser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid h-10 w-10 place-items-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-5 w-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display font-bold text-base text-foreground",
								children: "Ubah Tier Keanggotaan"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: editingTierUser.email || editingTierUser.full_name
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: onCloseTierModal,
							className: "grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-muted/80",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-xs text-muted-foreground",
						children: "Pilih tingkat keanggotaan (Tier Plan) untuk pengguna ini:"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 space-y-2.5",
						children: [
							{
								id: "free",
								name: "Free (Gratis)",
								desc: "Akses fitur gratis & 5 sesi AI konsultasi gratis",
								badgeClass: "bg-muted text-muted-foreground font-semibold"
							},
							{
								id: "starter",
								name: "Starter Plan",
								desc: "Akses materi pemula & kuota sesi tambahan",
								badgeClass: "bg-blue-500 text-white font-bold"
							},
							{
								id: "basic",
								name: "Basic Plan",
								desc: "Akses materi standar & fitur lengkap",
								badgeClass: "bg-emerald-500 text-white font-bold"
							},
							{
								id: "premium",
								name: "Premium VIP",
								desc: "Akses penuh seluruh fitur & prioritas mentoring",
								badgeClass: "bg-amber-500 text-white font-bold shadow-xs"
							}
						].map((t) => {
							const isSelected = getEffectiveTier(editingTierUser) === t.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									onSelectTier(editingTierUser, t.id);
									onCloseTierModal();
								},
								className: `flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${isSelected ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border/70 hover:border-border hover:bg-muted/40"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `rounded-full px-2.5 py-0.5 text-[10px] uppercase ${t.badgeClass}`,
										children: t.id
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-xs text-foreground",
										children: t.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground",
										children: t.desc
									})] })]
								}), isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 text-primary shrink-0 ml-2" })]
							}, t.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 flex justify-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: onCloseTierModal,
							className: "rounded-full text-xs",
							children: "Tutup"
						})
					})
				]
			})
		}),
		editingExpiryUser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display font-bold text-foreground",
						children: "Atur Kadaluarsa Premium"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: editingExpiryUser.email || editingExpiryUser.full_name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-xs font-semibold",
							children: "Pilih Tanggal Kadaluarsa:"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "date",
							value: expiryDateInput,
							onChange: (e) => onExpiryDateChange(e.target.value),
							className: "rounded-xl"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: onCloseExpiryModal,
							className: "rounded-full",
							children: "Batal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: onSaveExpiryDate,
							className: "rounded-full",
							children: "Simpan Tanggal"
						})]
					})
				]
			})
		}),
		confirmAdminUser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid h-10 w-10 place-items-center rounded-2xl bg-purple-500/15 text-purple-600",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-foreground",
							children: confirmAdminUser.isAdmin ? "Cabut Role Admin" : "Jadikan Admin"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: confirmAdminUser.email || confirmAdminUser.full_name
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-xs text-muted-foreground leading-relaxed",
						children: confirmAdminUser.isAdmin ? `Apakah Anda yakin ingin mencabut hak akses Admin dari ${confirmAdminUser.full_name || confirmAdminUser.email}? Pengguna tidak akan bisa lagi mengakses Back-Office Dashboard.` : `Apakah Anda yakin ingin menjadikan ${confirmAdminUser.full_name || confirmAdminUser.email} sebagai Admin? Pengguna ini akan memiliki akses penuh ke seluruh fitur Back-Office Admin Portal.`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: onCloseConfirmAdmin,
							className: "rounded-full",
							disabled: isProcessingAction,
							children: "Batal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: onToggleAdmin,
							className: "rounded-full bg-purple-600 text-white hover:bg-purple-700",
							disabled: isProcessingAction,
							children: isProcessingAction ? "Memproses…" : confirmAdminUser.isAdmin ? "Ya, Cabut Admin" : "Ya, Jadikan Admin"
						})]
					})
				]
			})
		}),
		confirmBanUser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `grid h-10 w-10 place-items-center rounded-2xl ${confirmBanUser.is_banned ? "bg-emerald-500/15 text-emerald-600" : "bg-red-500/15 text-red-600"}`,
							children: confirmBanUser.is_banned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "h-5 w-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-foreground",
							children: confirmBanUser.is_banned ? "Buka Pemblokiran Akun" : "Blokir (Banned) Akun"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: confirmBanUser.email || confirmBanUser.full_name
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-xs text-muted-foreground leading-relaxed",
						children: confirmBanUser.is_banned ? `Apakah Anda yakin ingin membuka blokir akun ${confirmBanUser.full_name || confirmBanUser.email}? Pengguna akan dapat masuk dan menggunakan aplikasi kembali.` : `Apakah Anda yakin ingin memblokir akun ${confirmBanUser.full_name || confirmBanUser.email}? Pengguna tidak akan dapat mengakses fitur aplikasi saat diblokir.`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: onCloseConfirmBan,
							className: "rounded-full",
							disabled: isProcessingAction,
							children: "Batal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: onToggleBan,
							variant: confirmBanUser.is_banned ? "default" : "destructive",
							className: "rounded-full",
							disabled: isProcessingAction,
							children: isProcessingAction ? "Memproses…" : confirmBanUser.is_banned ? "Ya, Buka Blokir" : "Ya, Blokir Pengguna"
						})]
					})
				]
			})
		}),
		confirmDeleteUser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md rounded-3xl border border-destructive/40 bg-card p-6 shadow-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid h-10 w-10 place-items-center rounded-2xl bg-destructive/15 text-destructive",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-destructive",
							children: "Hapus Akun Pengguna"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: confirmDeleteUser.email || confirmDeleteUser.full_name
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 rounded-2xl bg-destructive/10 p-3 text-xs text-destructive leading-relaxed",
						children: [
							"⚠️ ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Peringatan Tindakan Permanen:" }),
							" Menghapus akun ini akan menghapus seluruh data profil, catatan jurnal emosi, postingan komunitas, sesi konsultasi AI, dan riwayat pengguna dari sistem secara permanen."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-xs text-muted-foreground",
						children: [
							"Apakah Anda benar-benar yakin ingin menghapus akun ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: confirmDeleteUser.full_name || confirmDeleteUser.email }),
							"?"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: onCloseConfirmDelete,
							className: "rounded-full",
							disabled: isProcessingAction,
							children: "Batal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: onDeleteUser,
							variant: "destructive",
							className: "rounded-full",
							disabled: isProcessingAction,
							children: isProcessingAction ? "Menghapus…" : "Ya, Hapus Permanen"
						})]
					})
				]
			})
		})
	] });
}
function UserProfileDetailModal({ user, onClose, onResetAI, onOpenTierModal }) {
	const avatarInitial = (user.full_name || user.email || "U")[0].toUpperCase();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-muted/80",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `grid h-12 w-12 shrink-0 place-items-center rounded-2xl font-display text-lg font-bold ${user.isAdmin ? "bg-gradient-to-br from-purple-500 to-indigo-600 text-white" : user.membership_status === "premium" ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white" : "bg-muted text-muted-foreground"}`,
						children: avatarInitial
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 flex-wrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-bold",
								children: user.full_name || "Tanpa Nama"
							}),
							user.isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-bold text-purple-700 dark:text-purple-300",
								children: "Admin"
							}),
							user.is_banned && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-destructive/15 px-2.5 py-0.5 text-[10px] font-bold text-destructive",
								children: "Diblokir"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: user.email
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border/70 bg-primary/5 p-3 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: "Sesi Konsultasi AI"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-display text-xl font-bold text-primary",
								children: user.totalAiSessions ?? 0
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border/70 bg-indigo-500/5 p-3 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: "Jurnal Emosi"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-display text-xl font-bold text-indigo-600 dark:text-indigo-400",
								children: user.totalJournals ?? 0
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border/70 bg-teal-500/5 p-3 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: "Post/Komentar"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-display text-xl font-bold text-teal-600 dark:text-teal-400",
								children: user.totalCommunityActivity ?? 0
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border/70 bg-amber-500/5 p-3 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: "Mentoring 1-on-1"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-display text-xl font-bold text-amber-600 dark:text-amber-400",
								children: user.totalBookings ?? 0
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-2.5 rounded-2xl border border-border/70 bg-muted/30 p-4 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Membership & Tier:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `font-bold uppercase ${getEffectiveTier(user) === "premium" ? "text-amber-600 dark:text-amber-400" : getEffectiveTier(user) === "starter" ? "text-blue-600 dark:text-blue-400" : getEffectiveTier(user) === "basic" ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}`,
									children: getEffectiveTier(user) === "premium" ? "Premium VIP" : getEffectiveTier(user) === "starter" ? "Starter Plan" : getEffectiveTier(user) === "basic" ? "Basic Plan" : "Free"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "outline",
									onClick: onOpenTierModal,
									className: "h-6 rounded-full px-2 text-[10px] text-amber-600 border-amber-500/30 hover:bg-amber-500/10",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-3 w-3 mr-1" }), " Ubah Tier"]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Status Akun:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `font-bold ${user.is_banned ? "text-destructive" : "text-emerald-600"}`,
								children: user.is_banned ? "DIBLOKIR" : "AKTIF"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Pemakaian Chat AI Hari Ini:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold",
									children: [user.daily_chat_count ?? 0, " kali"]
								}), (user.daily_chat_count ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "outline",
									onClick: onResetAI,
									className: "h-6 rounded-full px-2 text-[10px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3 w-3 mr-1" }), " Reset Limit"]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Kadaluarsa Premium:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: user.membership_expires_at ? new Date(user.membership_expires_at).toLocaleDateString("id-ID", {
								day: "numeric",
								month: "long",
								year: "numeric"
							}) : "—" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Tanggal Registrasi:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: new Date(user.created_at).toLocaleDateString("id-ID", {
								day: "numeric",
								month: "long",
								year: "numeric"
							}) })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center border-t border-border/50 pt-2 text-[11px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "User ID:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-[10px] text-muted-foreground select-all",
								children: user.id
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex justify-between items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] text-muted-foreground italic",
						children: "🔒 Catatan jurnal emosi privat pengguna dirahasiakan demi etika privasi."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: onClose,
						className: "rounded-full text-xs",
						children: "Tutup"
					})]
				})
			]
		})
	});
}
function UserDirectory() {
	const qc = useQueryClient();
	const { user: currentAuthUser } = useAuth();
	const [search, setSearch] = (0, import_react.useState)("");
	const [filterStatus, setFilterStatus] = (0, import_react.useState)("all");
	const [selectedUser, setSelectedUser] = (0, import_react.useState)(null);
	const [editingTierUser, setEditingTierUser] = (0, import_react.useState)(null);
	const [editingExpiryUser, setEditingExpiryUser] = (0, import_react.useState)(null);
	const [expiryDateInput, setExpiryDateInput] = (0, import_react.useState)("");
	const [confirmAdminUser, setConfirmAdminUser] = (0, import_react.useState)(null);
	const [confirmBanUser, setConfirmBanUser] = (0, import_react.useState)(null);
	const [confirmDeleteUser, setConfirmDeleteUser] = (0, import_react.useState)(null);
	const [isProcessingAction, setIsProcessingAction] = (0, import_react.useState)(false);
	const usersQuery = useQuery({
		queryKey: ["admin-user-directory"],
		queryFn: async () => {
			const { data: profilesData, error: profError } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
			if (profError) throw profError;
			const { data: rolesData } = await supabase.from("user_roles").select("user_id, role");
			const adminUserIds = new Set(rolesData?.filter((r) => r.role === "admin").map((r) => r.user_id) || []);
			const [{ data: aiSessions }, { data: moodEntries }, { data: posts }, { data: comments }, { data: bookings }, { data: leads }] = await Promise.all([
				supabase.from("ai_chat_sessions").select("user_id"),
				supabase.from("mood_entries").select("user_id, initial_mood"),
				supabase.from("community_posts").select("user_id"),
				supabase.from("community_comments").select("user_id"),
				supabase.from("consultation_bookings").select("user_id"),
				supabase.from("mentoring_leads").select("user_id")
			]);
			const aiMap = {};
			const journalMap = {};
			const communityMap = {};
			const bookingMap = {};
			(aiSessions || []).forEach((s) => {
				if (s.user_id) aiMap[s.user_id] = (aiMap[s.user_id] || 0) + 1;
			});
			(moodEntries || []).forEach((m) => {
				if (m.user_id) {
					if (m.initial_mood === "AI_CHAT_SESSION") aiMap[m.user_id] = Math.max(aiMap[m.user_id] || 0, (aiMap[m.user_id] || 0) + 1);
					else if (m.initial_mood !== "COMMUNITY_COMMENT") journalMap[m.user_id] = (journalMap[m.user_id] || 0) + 1;
				}
			});
			(posts || []).forEach((p) => {
				if (p.user_id) communityMap[p.user_id] = (communityMap[p.user_id] || 0) + 1;
			});
			(comments || []).forEach((c) => {
				if (c.user_id) communityMap[c.user_id] = (communityMap[c.user_id] || 0) + 1;
			});
			(bookings || []).forEach((b) => {
				if (b.user_id) bookingMap[b.user_id] = (bookingMap[b.user_id] || 0) + 1;
			});
			(leads || []).forEach((l) => {
				if (l.user_id) bookingMap[l.user_id] = (bookingMap[l.user_id] || 0) + 1;
			});
			return (profilesData || []).map((u) => ({
				id: u.id,
				email: u.email,
				full_name: u.full_name,
				membership_status: u.membership_status || "free",
				membership_expires_at: u.membership_expires_at || null,
				tier_plan: u.tier_plan || (u.membership_status === "premium" ? "premium" : "free"),
				daily_chat_count: u.daily_chat_count ?? 0,
				is_banned: Boolean(u.is_banned),
				created_at: u.created_at || (/* @__PURE__ */ new Date()).toISOString(),
				isAdmin: adminUserIds.has(u.id),
				totalAiSessions: aiMap[u.id] || 0,
				totalJournals: journalMap[u.id] || 0,
				totalCommunityActivity: communityMap[u.id] || 0,
				totalBookings: bookingMap[u.id] || 0
			}));
		}
	});
	const allUsers = usersQuery.data ?? [];
	const totalUsers = allUsers.length;
	const premiumUsers = allUsers.filter((u) => getEffectiveTier(u) !== "free").length;
	const adminCount = allUsers.filter((u) => u.isAdmin).length;
	const bannedCount = allUsers.filter((u) => u.is_banned).length;
	const conversionRate = totalUsers > 0 ? (premiumUsers / totalUsers * 100).toFixed(1) : "0";
	const toggleMembership = async (user, targetTier) => {
		const currentTier = getEffectiveTier(user);
		const nextTier = targetTier || (currentTier !== "free" ? "free" : "premium");
		const nextStatus = nextTier === "free" ? "free" : "premium";
		const durationDays = nextTier === "starter" ? 7 : nextTier === "basic" ? 14 : 30;
		const nextExpiry = nextTier !== "free" ? new Date(Date.now() + durationDays * 864e5).toISOString() : null;
		const { error } = await supabase.from("profiles").update({
			membership_status: nextStatus,
			tier_plan: nextTier,
			membership_expires_at: nextExpiry,
			tier_expires_at: nextExpiry
		}).eq("id", user.id);
		if (error) {
			toast.error("Gagal memperbarui status keanggotaan.");
			return;
		}
		if (nextTier !== "free") {
			const paidAt = (/* @__PURE__ */ new Date()).toISOString();
			const priceMap = {
				starter: 49e3,
				basic: 79e3,
				premium: 149e3
			};
			const { data: pendingTx } = await supabase.from("transactions").select("id").eq("user_id", user.id).eq("item_type", "membership").eq("status", "pending").order("created_at", { ascending: false }).limit(1).maybeSingle();
			if (pendingTx) await supabase.from("transactions").update({
				status: "paid",
				paid_at: paidAt,
				reference_id: nextTier
			}).eq("id", pendingTx.id);
			else await supabase.from("transactions").insert({
				user_id: user.id,
				item_type: "membership",
				reference_id: nextTier,
				amount: priceMap[nextTier] || 1e3,
				payment_gateway: "admin_manual",
				status: "paid",
				paid_at: paidAt
			});
		}
		toast.success(`Status keanggotaan ${user.email || user.full_name || "pengguna"} diubah ke ${nextTier.toUpperCase()}${nextExpiry ? ` (aktif ${durationDays} hari)` : ""}`);
		window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
		window.dispatchEvent(new Event("teman_pulih_membership_updated"));
		qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
		qc.invalidateQueries({ queryKey: ["admin-transactions"] });
		qc.invalidateQueries({ queryKey: ["user-combined-history"] });
	};
	const handleResetAICount = async (user) => {
		const { error } = await supabase.from("profiles").update({
			daily_chat_count: 0,
			last_chat_reset: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", user.id);
		if (error) {
			toast.error("Gagal mereset limit chat AI pengguna.");
			return;
		}
		toast.success(`Limit sesi AI untuk ${user.email || "pengguna"} berhasil direset.`);
		qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
	};
	const saveExpiryDate = async () => {
		if (!editingExpiryUser) return;
		let nextExpiryIso = null;
		if (expiryDateInput.trim()) {
			const selected = new Date(expiryDateInput);
			selected.setHours(23, 59, 59, 999);
			nextExpiryIso = selected.toISOString();
		}
		const { error } = await supabase.from("profiles").update({
			membership_expires_at: nextExpiryIso,
			tier_expires_at: nextExpiryIso
		}).eq("id", editingExpiryUser.id);
		if (error) {
			toast.error("Gagal memperbarui tanggal kadaluarsa.");
			return;
		}
		toast.success("Tanggal kadaluarsa membership diperbarui.");
		setEditingExpiryUser(null);
		qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
	};
	const handleToggleAdmin = async () => {
		if (!confirmAdminUser) return;
		setIsProcessingAction(true);
		try {
			if (confirmAdminUser.isAdmin) {
				const { error } = await supabase.from("user_roles").delete().eq("user_id", confirmAdminUser.id).eq("role", "admin");
				if (error) throw error;
				toast.success(`Akses Admin untuk ${confirmAdminUser.email || "pengguna"} telah dicabut.`);
			} else {
				const { error } = await supabase.from("user_roles").upsert({
					user_id: confirmAdminUser.id,
					role: "admin"
				}, { onConflict: "user_id,role" });
				if (error) throw error;
				toast.success(`${confirmAdminUser.email || "Pengguna"} berhasil dijadikan Admin!`);
			}
			setConfirmAdminUser(null);
			qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
		} catch (err) {
			toast.error(`Gagal mengubah role admin: ${err.message || "Terjadi kesalahan"}`);
		} finally {
			setIsProcessingAction(false);
		}
	};
	const handleToggleBan = async () => {
		if (!confirmBanUser) return;
		if (confirmBanUser.id === currentAuthUser?.id) {
			toast.error("Anda tidak dapat memblokir akun Anda sendiri.");
			setConfirmBanUser(null);
			return;
		}
		setIsProcessingAction(true);
		const nextBanned = !confirmBanUser.is_banned;
		try {
			const { error } = await supabase.from("profiles").update({ is_banned: nextBanned }).eq("id", confirmBanUser.id);
			if (error) throw error;
			toast.success(nextBanned ? `Akun ${confirmBanUser.email || "pengguna"} berhasil diblokir (banned).` : `Blokir akun ${confirmBanUser.email || "pengguna"} telah dibuka.`);
			setConfirmBanUser(null);
			qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
		} catch (err) {
			toast.error(`Gagal mengubah status pemblokiran: ${err.message || "Terjadi kesalahan"}`);
		} finally {
			setIsProcessingAction(false);
		}
	};
	const handleDeleteUser = async () => {
		if (!confirmDeleteUser) return;
		if (confirmDeleteUser.id === currentAuthUser?.id) {
			toast.error("Anda tidak dapat menghapus akun Anda sendiri.");
			setConfirmDeleteUser(null);
			return;
		}
		setIsProcessingAction(true);
		try {
			const { error: rpcError } = await supabase.rpc("admin_delete_user", { target_user_id: confirmDeleteUser.id });
			if (rpcError) {
				await supabase.from("user_roles").delete().eq("user_id", confirmDeleteUser.id);
				await supabase.from("community_comments").delete().eq("user_id", confirmDeleteUser.id);
				await supabase.from("community_likes").delete().eq("user_id", confirmDeleteUser.id);
				await supabase.from("community_posts").delete().eq("user_id", confirmDeleteUser.id);
				await supabase.from("mood_entries").delete().eq("user_id", confirmDeleteUser.id);
				await supabase.from("mentoring_leads").delete().eq("user_id", confirmDeleteUser.id);
				await supabase.from("consultation_bookings").delete().eq("user_id", confirmDeleteUser.id);
				await supabase.from("ai_chat_sessions").delete().eq("user_id", confirmDeleteUser.id);
				const { data: deletedRows, error: deleteProfileErr } = await supabase.from("profiles").delete().eq("id", confirmDeleteUser.id).select();
				if (deleteProfileErr) throw new Error(deleteProfileErr.message);
				if (!deletedRows || deletedRows.length === 0) throw new Error("Gagal menghapus profil pengguna.");
			}
			toast.success(`Akun ${confirmDeleteUser.email || confirmDeleteUser.full_name || "pengguna"} berhasil dihapus permanen.`);
			setConfirmDeleteUser(null);
			qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
		} catch (err) {
			console.error("Gagal menghapus pengguna:", err);
			toast.error(`Gagal menghapus pengguna: ${err.message || "Terjadi kesalahan"}`);
		} finally {
			setIsProcessingAction(false);
		}
	};
	const filteredUsers = allUsers.filter((u) => {
		const matchesSearch = (u.email?.toLowerCase() ?? "").includes(search.toLowerCase()) || (u.full_name?.toLowerCase() ?? "").includes(search.toLowerCase()) || u.id.toLowerCase().includes(search.toLowerCase());
		const effTier = getEffectiveTier(u);
		let matchesStatus = true;
		if (filterStatus === "free") matchesStatus = effTier === "free";
		if (filterStatus === "premium") matchesStatus = effTier === "premium";
		if (filterStatus === "starter") matchesStatus = effTier === "starter";
		if (filterStatus === "basic") matchesStatus = effTier === "basic";
		if (filterStatus === "admin") matchesStatus = Boolean(u.isAdmin);
		if (filterStatus === "banned") matchesStatus = Boolean(u.is_banned);
		return matchesSearch && matchesStatus;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserDirectoryKPIs, {
				totalUsers,
				premiumUsers,
				adminCount,
				bannedCount,
				conversionRate
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserDirectoryTable, {
				users: filteredUsers,
				isLoading: usersQuery.isLoading,
				search,
				onSearchChange: setSearch,
				filterStatus,
				onFilterStatusChange: setFilterStatus,
				currentUserId: currentAuthUser?.id,
				onOpenEditTier: setEditingTierUser,
				onOpenConfirmAdmin: setConfirmAdminUser,
				onOpenEditExpiry: (u) => {
					setEditingExpiryUser(u);
					setExpiryDateInput(u.membership_expires_at ? new Date(u.membership_expires_at).toISOString().split("T")[0] : "");
				},
				onOpenDetailModal: setSelectedUser,
				onOpenConfirmBan: setConfirmBanUser,
				onOpenConfirmDelete: setConfirmDeleteUser
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserActionModals, {
				selectedUser,
				onCloseDetailModal: () => setSelectedUser(null),
				onResetAICount: handleResetAICount,
				editingTierUser,
				onCloseTierModal: () => setEditingTierUser(null),
				onSelectTier: toggleMembership,
				editingExpiryUser,
				expiryDateInput,
				onExpiryDateChange: setExpiryDateInput,
				onCloseExpiryModal: () => setEditingExpiryUser(null),
				onSaveExpiryDate: saveExpiryDate,
				confirmAdminUser,
				onCloseConfirmAdmin: () => setConfirmAdminUser(null),
				onToggleAdmin: handleToggleAdmin,
				confirmBanUser,
				onCloseConfirmBan: () => setConfirmBanUser(null),
				onToggleBan: handleToggleBan,
				confirmDeleteUser,
				onCloseConfirmDelete: () => setConfirmDeleteUser(null),
				onDeleteUser: handleDeleteUser,
				isProcessingAction
			})
		]
	});
}
function AudioCMSManager() {
	const qc = useQueryClient();
	const [modalOpen, setModalOpen] = (0, import_react.useState)(false);
	const [editingItem, setEditingItem] = (0, import_react.useState)(null);
	const [deleteConfirmId, setDeleteConfirmId] = (0, import_react.useState)(null);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [selectedCategoryFilter, setSelectedCategoryFilter] = (0, import_react.useState)("Semua");
	const [form, setForm] = (0, import_react.useState)({
		title: "",
		category: "Cemas",
		audio_url: "",
		duration_seconds: 180
	});
	const query = useQuery({
		queryKey: ["admin-cms-audio"],
		queryFn: async () => {
			const { data, error } = await supabase.from("audio_first_aid").select("*").order("created_at", { ascending: true });
			if (error) throw error;
			return data;
		}
	});
	const invalidateAudioQueries = () => {
		qc.invalidateQueries({ queryKey: ["admin-cms-audio"] });
		qc.invalidateQueries({ queryKey: ["audio-first-aid"] });
		qc.invalidateQueries({ queryKey: ["admin-cms-audio-count"] });
	};
	const openAddModal = () => {
		setEditingItem(null);
		setForm({
			title: "",
			category: "Cemas",
			audio_url: "",
			duration_seconds: 180
		});
		setModalOpen(true);
	};
	const openEditModal = (item) => {
		setEditingItem(item);
		setForm({
			title: item.title,
			category: item.category,
			audio_url: item.audio_url,
			duration_seconds: item.duration_seconds
		});
		setModalOpen(true);
	};
	const saveAudio = async () => {
		if (!form.title.trim() || !form.audio_url.trim()) {
			toast.error("Judul audio dan URL file wajib diisi.");
			return;
		}
		if (editingItem) {
			const { error } = await supabase.from("audio_first_aid").update({
				title: form.title.trim(),
				category: form.category,
				audio_url: form.audio_url.trim(),
				duration_seconds: Number(form.duration_seconds) || 180
			}).eq("id", editingItem.id);
			if (error) {
				console.error("Gagal update audio:", error);
				return toast.error(`Gagal memperbarui audio: ${error.message}`);
			}
			toast.success("Audio SOS berhasil diperbarui.");
		} else {
			const { error } = await supabase.from("audio_first_aid").insert({
				title: form.title.trim(),
				category: form.category,
				audio_url: form.audio_url.trim(),
				duration_seconds: Number(form.duration_seconds) || 180
			});
			if (error) {
				console.error("Gagal insert audio:", error);
				return toast.error(`Gagal menambahkan audio: ${error.message}`);
			}
			toast.success("Audio SOS baru berhasil ditambahkan.");
		}
		setModalOpen(false);
		invalidateAudioQueries();
	};
	const deleteAudio = async (id) => {
		try {
			const { error } = await supabase.from("audio_first_aid").delete().eq("id", id);
			if (error) {
				console.error("Gagal menghapus audio:", error);
				toast.error(`Gagal menghapus audio: ${error.message}`);
				return;
			}
			toast.success("Audio berhasil dihapus.");
			setDeleteConfirmId(null);
			invalidateAudioQueries();
		} catch (err) {
			console.error("Error deleting audio:", err);
			toast.error(`Gagal menghapus audio: ${err.message || "Terjadi kesalahan"}`);
		}
	};
	const filteredData = query.data?.filter((item) => {
		const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.audio_url.toLowerCase().includes(searchQuery.toLowerCase());
		const matchesCat = selectedCategoryFilter === "Semua" || item.category.toLowerCase() === selectedCategoryFilter.toLowerCase();
		return matchesSearch && matchesCat;
	});
	const [isUploading, setIsUploading] = (0, import_react.useState)(false);
	const handleFileUpload = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		if (file.size > 52428800) {
			toast.error("Ukuran file maksimal 50 MB.");
			return;
		}
		setIsUploading(true);
		try {
			const fileExt = file.name.split(".").pop();
			const filePath = `sos-tracks/${`${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`}`;
			const { error } = await supabase.storage.from("sos_audios").upload(filePath, file, { upsert: true });
			if (error) throw error;
			const { data: publicUrlData } = supabase.storage.from("sos_audios").getPublicUrl(filePath);
			if (publicUrlData?.publicUrl) {
				setForm((prev) => ({
					...prev,
					audio_url: publicUrlData.publicUrl
				}));
				toast.success("File audio berhasil diunggah ke Supabase Storage!");
			}
		} catch (err) {
			console.error("Upload error:", err);
			toast.error(`Gagal mengunggah file: ${err.message || "Terjadi kesalahan"}`);
		} finally {
			setIsUploading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative min-w-[200px] flex-1 sm:w-64",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: searchQuery,
							onChange: (e) => setSearchQuery(e.target.value),
							placeholder: "Cari judul atau URL audio...",
							className: "h-8 pl-8 text-xs rounded-xl"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1 bg-muted/60 p-1 rounded-xl text-xs font-semibold",
						children: [
							"Semua",
							"Cemas",
							"Marah",
							"Sedih"
						].map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setSelectedCategoryFilter(cat),
							className: `rounded-lg px-2.5 py-1 transition ${selectedCategoryFilter === cat ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`,
							children: cat
						}, cat))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: openAddModal,
					className: "rounded-full text-xs shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 h-4 w-4" }), " Tambah Audio SOS Baru"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-full overflow-x-auto rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[720px] text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "border-b border-border/70 bg-muted/50 text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Judul Audio SOS"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Kategori Emosi"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Durasi"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Tipe & URL Audio"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Preview Play"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold text-right min-w-[90px]",
								children: "Aksi"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
						className: "divide-y divide-border/60",
						children: [
							query.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 6,
								className: "py-8 text-center text-muted-foreground",
								children: "Memuat daftar audio SOS…"
							}) }),
							filteredData?.length === 0 && !query.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 6,
								className: "py-8 text-center text-muted-foreground",
								children: "Tidak ada trek audio SOS yang cocok."
							}) }),
							filteredData?.map((a) => {
								const info = parseAudioUrl(a.audio_url);
								const minutes = Math.floor((a.duration_seconds || 0) / 60);
								const seconds = (a.duration_seconds || 0) % 60;
								const formattedDuration = `${minutes}m ${seconds < 10 ? "0" : ""}${seconds}s`;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "transition hover:bg-muted/40",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 font-semibold text-foreground",
											children: a.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold text-primary",
												children: a.category
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-muted-foreground font-medium",
											children: formattedDuration
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "max-w-[200px] px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 overflow-hidden",
												children: [
													info.type === "youtube" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300 shrink-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Youtube, { className: "h-3 w-3" }), " YouTube"]
													}),
													info.type === "drive" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 shrink-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, { className: "h-3 w-3" }), " Drive"]
													}),
													info.type === "direct" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground shrink-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileHeadphone, { className: "h-3 w-3" }), " Direct"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "truncate text-muted-foreground text-[11px]",
														title: a.audio_url,
														children: a.audio_url
													})
												]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 min-w-[200px]",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioPlayer, {
												src: a.audio_url,
												title: a.title,
												compact: true
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-end gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => openEditModal(a),
													className: "h-8 w-8 rounded-full p-0",
													title: "Edit Audio",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-4 w-4 text-muted-foreground hover:text-foreground" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => setDeleteConfirmId(a.id),
													className: "h-8 w-8 rounded-full p-0 text-destructive hover:bg-destructive/10 hover:text-destructive",
													title: "Hapus Audio",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
												})]
											})
										})
									]
								}, a.id);
							})
						]
					})]
				})
			}),
			modalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl max-h-[90vh] overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-foreground",
							children: editingItem ? "Edit Audio SOS Penenangan" : "Tambah Audio SOS Penenangan Baru"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold",
										children: "Judul Audio SOS:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.title,
										onChange: (e) => setForm({
											...form,
											title: e.target.value
										}),
										placeholder: "Contoh: Menenangkan Detak Jantung",
										className: "rounded-xl"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold",
										children: "Kategori Emosi:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: form.category,
										onChange: (e) => setForm({
											...form,
											category: e.target.value
										}),
										className: "w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Cemas",
												children: "Cemas (Anxiety / Panic)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Marah",
												children: "Marah (Anger / Frustration)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Sedih",
												children: "Sedih (Sadness / Grief)"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold",
										children: "Unggah File MP3 / WAV ke Storage (Rekomendasi):"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "file",
											accept: "audio/*",
											onChange: handleFileUpload,
											disabled: isUploading,
											className: "rounded-xl text-xs file:bg-primary file:text-primary-foreground file:border-0 file:rounded-lg file:px-2 file:py-1 file:mr-2 cursor-pointer"
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "font-semibold",
											children: "Atau Audio URL (Direct MP3, Supabase, atau YouTube):"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: form.audio_url,
											onChange: (e) => setForm({
												...form,
												audio_url: e.target.value
											}),
											placeholder: "https://...mp3 atau https://drive.google.com/...",
											className: "rounded-xl"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-muted-foreground leading-tight",
											children: "💡 Menggunakan file MP3 langsung atau Supabase Storage akan memutar audio 100% native tanpa frame."
										})
									]
								}),
								form.audio_url.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-border/80 bg-muted/30 p-3 space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold text-muted-foreground uppercase tracking-wider",
										children: "Preview Player:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioPlayer, {
										src: form.audio_url,
										title: form.title || "Preview Audio",
										compact: true
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold",
										children: "Durasi (Detik):"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											value: form.duration_seconds,
											onChange: (e) => setForm({
												...form,
												duration_seconds: Number(e.target.value)
											}),
											className: "rounded-xl"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] text-muted-foreground shrink-0 font-medium",
											children: [
												"= ",
												Math.floor((form.duration_seconds || 0) / 60),
												"m ",
												(form.duration_seconds || 0) % 60,
												"s"
											]
										})]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex justify-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setModalOpen(false),
								className: "rounded-full",
								children: "Batal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: saveAudio,
								disabled: isUploading,
								className: "rounded-full",
								children: "Simpan Audio"
							})]
						})
					]
				})
			}),
			deleteConfirmId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-foreground",
							children: "Hapus Audio SOS Ini?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: "Tindakan ini tidak dapat dibatalkan dan audio akan hilang dari halaman SOS pengguna."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setDeleteConfirmId(null),
								className: "rounded-full",
								children: "Batal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "destructive",
								onClick: () => deleteAudio(deleteConfirmId),
								className: "rounded-full",
								children: "Ya, Hapus"
							})]
						})
					]
				})
			})
		]
	});
}
function HealingCMSManager() {
	const qc = useQueryClient();
	const [modalOpen, setModalOpen] = (0, import_react.useState)(false);
	const [editingItem, setEditingItem] = (0, import_react.useState)(null);
	const [deleteConfirmId, setDeleteConfirmId] = (0, import_react.useState)(null);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)({
		title: "",
		description: "",
		media_url: "",
		is_premium: true,
		order_index: 1
	});
	const query = useQuery({
		queryKey: ["admin-cms-healing"],
		queryFn: async () => {
			const { data, error } = await supabase.from("healing_modules").select("*").order("order_index", { ascending: true });
			if (error) throw error;
			return data;
		}
	});
	const invalidateHealingQueries = () => {
		qc.invalidateQueries({ queryKey: ["admin-cms-healing"] });
		qc.invalidateQueries({ queryKey: ["healing-modules"] });
		qc.invalidateQueries({ queryKey: ["admin-cms-healing-count"] });
	};
	const openAddModal = () => {
		const nextOrder = (query.data?.length ?? 0) + 1;
		setEditingItem(null);
		setForm({
			title: "",
			description: "",
			media_url: "",
			is_premium: true,
			order_index: nextOrder
		});
		setModalOpen(true);
	};
	const openEditModal = (item) => {
		setEditingItem(item);
		setForm({
			title: item.title,
			description: item.description || "",
			media_url: item.media_url || "",
			is_premium: item.is_premium,
			order_index: item.order_index
		});
		setModalOpen(true);
	};
	const saveModule = async () => {
		if (!form.title.trim()) {
			toast.error("Judul modul wajib diisi.");
			return;
		}
		if (editingItem) {
			const { error } = await supabase.from("healing_modules").update({
				title: form.title.trim(),
				description: form.description.trim() || null,
				media_url: form.media_url.trim() || null,
				is_premium: form.is_premium,
				order_index: Number(form.order_index)
			}).eq("id", editingItem.id);
			if (error) {
				console.error("Gagal update modul:", error);
				return toast.error(`Gagal memperbarui modul: ${error.message}`);
			}
			toast.success("Modul pemulihan berhasil diperbarui.");
		} else {
			const { error } = await supabase.from("healing_modules").insert({
				title: form.title.trim(),
				description: form.description.trim() || null,
				media_url: form.media_url.trim() || null,
				is_premium: form.is_premium,
				order_index: Number(form.order_index)
			});
			if (error) {
				console.error("Gagal insert modul:", error);
				return toast.error(`Gagal menambahkan modul: ${error.message}`);
			}
			toast.success("Modul pemulihan baru berhasil ditambahkan.");
		}
		setModalOpen(false);
		invalidateHealingQueries();
	};
	const moveOrder = async (item, direction) => {
		const list = query.data ?? [];
		const idx = list.findIndex((m) => m.id === item.id);
		if (idx < 0) return;
		const targetIdx = direction === "up" ? idx - 1 : idx + 1;
		if (targetIdx < 0 || targetIdx >= list.length) return;
		const other = list[targetIdx];
		await Promise.all([supabase.from("healing_modules").update({ order_index: other.order_index }).eq("id", item.id), supabase.from("healing_modules").update({ order_index: item.order_index }).eq("id", other.id)]);
		toast.success("Urutan modul 7-Day Healing Path diperbarui.");
		invalidateHealingQueries();
	};
	const deleteModule = async (id) => {
		const { error } = await supabase.from("healing_modules").delete().eq("id", id);
		if (error) return toast.error("Gagal menghapus modul.");
		toast.success("Modul berhasil dihapus.");
		setDeleteConfirmId(null);
		invalidateHealingQueries();
	};
	const filteredData = query.data?.filter((item) => item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative min-w-[200px] flex-1 sm:w-64",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: searchQuery,
						onChange: (e) => setSearchQuery(e.target.value),
						placeholder: "Cari judul atau deskripsi modul...",
						className: "h-8 pl-8 text-xs rounded-xl"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: openAddModal,
					className: "rounded-full text-xs shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 h-4 w-4" }), " Tambah Modul Pemulihan Baru"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-full overflow-x-auto rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[680px] text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "border-b border-border/70 bg-muted/50 text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Urutan Hari"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Judul Modul"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Akses Keanggotaan"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Deskripsi Singkat"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Media Audio/Video"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold text-right",
								children: "Aksi & Reorder"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
						className: "divide-y divide-border/60",
						children: [
							query.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 6,
								className: "py-8 text-center text-muted-foreground",
								children: "Memuat modul pemulihan 7-Day Healing…"
							}) }),
							filteredData?.length === 0 && !query.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 6,
								className: "py-8 text-center text-muted-foreground",
								children: "Tidak ada modul yang cocok."
							}) }),
							filteredData?.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "transition hover:bg-muted/40",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-4 py-3 font-bold text-primary",
										children: ["Hari ", m.order_index]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 font-semibold text-foreground",
										children: m.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `rounded-full px-2.5 py-0.5 text-[10px] font-bold ${m.is_premium ? "bg-primary text-primary-foreground shadow-xs" : "bg-muted text-muted-foreground"}`,
											children: m.is_premium ? "PREMIUM" : "FREE"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "max-w-[220px] truncate px-4 py-3 text-muted-foreground",
										children: m.description || "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-2 min-w-[180px]",
										children: m.media_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioPlayer, {
											src: m.media_url,
											title: m.title,
											compact: true
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] italic text-muted-foreground",
											children: "Tanpa media"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 text-right",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-end gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													disabled: i === 0,
													onClick: () => moveOrder(m, "up"),
													className: "h-8 w-8 rounded-full p-0",
													title: "Naikkan Urutan",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "h-3.5 w-3.5 text-muted-foreground" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													disabled: i === (query.data?.length ?? 1) - 1,
													onClick: () => moveOrder(m, "down"),
													className: "h-8 w-8 rounded-full p-0",
													title: "Turunkan Urutan",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-3.5 w-3.5 text-muted-foreground" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => openEditModal(m),
													className: "h-8 w-8 rounded-full p-0",
													title: "Edit Modul",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-3.5 w-3.5 text-muted-foreground hover:text-foreground" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => setDeleteConfirmId(m.id),
													className: "h-8 w-8 rounded-full p-0 text-destructive hover:bg-destructive/10",
													title: "Hapus Modul",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
												})
											]
										})
									})
								]
							}, m.id))
						]
					})]
				})
			}),
			modalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-foreground",
							children: editingItem ? "Edit Modul Pemulihan (7-Day)" : "Tambah Modul Pemulihan Baru"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold",
										children: "Urutan Hari (Hari ke-N):"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "number",
										value: form.order_index,
										onChange: (e) => setForm({
											...form,
											order_index: Number(e.target.value)
										}),
										className: "rounded-xl"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold",
										children: "Judul Modul:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.title,
										onChange: (e) => setForm({
											...form,
											title: e.target.value
										}),
										placeholder: "Contoh: Menerima Perasaanmu",
										className: "rounded-xl"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold",
										children: "Deskripsi Singkat:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										value: form.description,
										onChange: (e) => setForm({
											...form,
											description: e.target.value
										}),
										rows: 3,
										placeholder: "Tuliskan gambaran singkat modul...",
										className: "rounded-xl"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold",
										children: "Media Audio/Video URL (Opsional MP3, Google Drive, YouTube):"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.media_url,
										onChange: (e) => setForm({
											...form,
											media_url: e.target.value
										}),
										placeholder: "https://drive.google.com/... atau https://youtube.com/watch?v=...",
										className: "rounded-xl"
									})]
								}),
								form.media_url.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-border/80 bg-muted/30 p-3 space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold text-muted-foreground uppercase tracking-wider",
										children: "Preview Media:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioPlayer, {
										src: form.media_url,
										title: form.title || "Preview Media",
										compact: true
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										id: "is_premium",
										checked: form.is_premium,
										onChange: (e) => setForm({
											...form,
											is_premium: e.target.checked
										}),
										className: "h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "is_premium",
										className: "font-semibold cursor-pointer select-none",
										children: "Khusus Anggota Premium (Berlangganan)"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex justify-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setModalOpen(false),
								className: "rounded-full",
								children: "Batal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: saveModule,
								className: "rounded-full",
								children: "Simpan Modul"
							})]
						})
					]
				})
			}),
			deleteConfirmId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-foreground",
							children: "Hapus Modul Ini?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: "Tindakan ini tidak dapat dibatalkan."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setDeleteConfirmId(null),
								className: "rounded-full",
								children: "Batal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "destructive",
								onClick: () => deleteModule(deleteConfirmId),
								className: "rounded-full",
								children: "Ya, Hapus"
							})]
						})
					]
				})
			})
		]
	});
}
var PRESET_MOODS = [
	{
		name: "Cemas",
		emoji: "😰"
	},
	{
		name: "Sedih",
		emoji: "🥺"
	},
	{
		name: "Marah",
		emoji: "😡"
	},
	{
		name: "Kesepian",
		emoji: "🌌"
	},
	{
		name: "Lelah",
		emoji: "😮‍💨"
	},
	{
		name: "Tenang",
		emoji: "🌿"
	}
];
function JournalCMSManager() {
	const qc = useQueryClient();
	const [modalOpen, setModalOpen] = (0, import_react.useState)(false);
	const [editingItem, setEditingItem] = (0, import_react.useState)(null);
	const [deleteConfirmId, setDeleteConfirmId] = (0, import_react.useState)(null);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [selectedMoodFilter, setSelectedMoodFilter] = (0, import_react.useState)("Semua");
	const [form, setForm] = (0, import_react.useState)({
		mood_category: "Cemas",
		question_text: ""
	});
	const query = useQuery({
		queryKey: ["admin-cms-prompts"],
		queryFn: async () => {
			const { data, error } = await supabase.from("journal_prompts").select("*").order("created_at", { ascending: true });
			if (error) throw error;
			return data;
		}
	});
	const invalidatePromptsQueries = () => {
		qc.invalidateQueries({ queryKey: ["admin-cms-prompts"] });
		qc.invalidateQueries({ queryKey: ["journal-prompts"] });
		qc.invalidateQueries({ queryKey: ["admin-cms-prompts-count"] });
	};
	const openAddModal = () => {
		setEditingItem(null);
		setForm({
			mood_category: "Cemas",
			question_text: ""
		});
		setModalOpen(true);
	};
	const openEditModal = (item) => {
		setEditingItem(item);
		setForm({
			mood_category: item.mood_category,
			question_text: item.question_text
		});
		setModalOpen(true);
	};
	const savePrompt = async () => {
		if (!form.question_text.trim()) {
			toast.error("Kalimat pertanyaan pemandu wajib diisi.");
			return;
		}
		if (editingItem) {
			const { error } = await supabase.from("journal_prompts").update({
				mood_category: form.mood_category.trim(),
				question_text: form.question_text.trim()
			}).eq("id", editingItem.id);
			if (error) {
				console.error("Gagal update pertanyaan:", error);
				return toast.error(`Gagal memperbarui pertanyaan: ${error.message}`);
			}
			toast.success("Pertanyaan pemandu berhasil diperbarui.");
		} else {
			const { error } = await supabase.from("journal_prompts").insert({
				mood_category: form.mood_category.trim(),
				question_text: form.question_text.trim()
			});
			if (error) {
				console.error("Gagal insert pertanyaan:", error);
				return toast.error(`Gagal menambahkan pertanyaan: ${error.message}`);
			}
			toast.success("Pertanyaan pemandu baru berhasil ditambahkan.");
		}
		setModalOpen(false);
		invalidatePromptsQueries();
	};
	const deletePrompt = async (id) => {
		const { error } = await supabase.from("journal_prompts").delete().eq("id", id);
		if (error) return toast.error("Gagal menghapus pertanyaan.");
		toast.success("Pertanyaan pemandu berhasil dihapus.");
		setDeleteConfirmId(null);
		invalidatePromptsQueries();
	};
	const filteredData = query.data?.filter((item) => {
		const matchesSearch = item.question_text.toLowerCase().includes(searchQuery.toLowerCase()) || item.mood_category.toLowerCase().includes(searchQuery.toLowerCase());
		const matchesMood = selectedMoodFilter === "Semua" || item.mood_category.toLowerCase() === selectedMoodFilter.toLowerCase();
		return matchesSearch && matchesMood;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative min-w-[200px] flex-1 sm:w-64",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: searchQuery,
							onChange: (e) => setSearchQuery(e.target.value),
							placeholder: "Cari pertanyaan atau mood...",
							className: "h-8 pl-8 text-xs rounded-xl"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1 bg-muted/60 p-1 rounded-xl text-xs font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setSelectedMoodFilter("Semua"),
							className: `rounded-lg px-2.5 py-1 transition ${selectedMoodFilter === "Semua" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`,
							children: "Semua Mood"
						}), PRESET_MOODS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setSelectedMoodFilter(m.name),
							className: `rounded-lg px-2 py-1 transition flex items-center gap-1 ${selectedMoodFilter === m.name ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.emoji }),
								" ",
								m.name
							]
						}, m.name))]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: openAddModal,
					className: "rounded-full text-xs shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 h-4 w-4" }), " Tambah Pertanyaan Baru"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-full overflow-x-auto rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[600px] text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "border-b border-border/70 bg-muted/50 text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold min-w-[140px]",
								children: "Kategori Mood"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Kalimat Pertanyaan Pemandu (Step S: Selami)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold text-right min-w-[90px]",
								children: "Aksi"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
						className: "divide-y divide-border/60",
						children: [
							query.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 3,
								className: "py-8 text-center text-muted-foreground",
								children: "Memuat pertanyaan pemandu Jurnal R.A.S.A…"
							}) }),
							filteredData?.length === 0 && !query.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 3,
								className: "py-8 text-center text-muted-foreground",
								children: "Tidak ada pertanyaan yang cocok."
							}) }),
							filteredData?.map((p) => {
								const matchedPreset = PRESET_MOODS.find((m) => m.name.toLowerCase() === p.mood_category.toLowerCase());
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "transition hover:bg-muted/40",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold text-primary",
												children: [matchedPreset?.emoji && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: matchedPreset.emoji }), p.mood_category]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 font-medium text-foreground leading-relaxed",
											children: p.question_text
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-end gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => openEditModal(p),
													className: "h-8 w-8 rounded-full p-0",
													title: "Edit Pertanyaan",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-4 w-4 text-muted-foreground hover:text-foreground" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => setDeleteConfirmId(p.id),
													className: "h-8 w-8 rounded-full p-0 text-destructive hover:bg-destructive/10",
													title: "Hapus Pertanyaan",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
												})]
											})
										})
									]
								}, p.id);
							})
						]
					})]
				})
			}),
			modalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-foreground",
							children: editingItem ? "Edit Pertanyaan Pemandu Jurnal" : "Tambah Pertanyaan Pemandu Baru"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold",
										children: "Kategori Mood:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: PRESET_MOODS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setForm({
												...form,
												mood_category: m.name
											}),
											className: `rounded-full px-2.5 py-1 text-[11px] font-semibold border transition flex items-center gap-1 ${form.mood_category.toLowerCase() === m.name.toLowerCase() ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border text-muted-foreground hover:text-foreground"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.emoji }),
												" ",
												m.name
											]
										}, m.name))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.mood_category,
										onChange: (e) => setForm({
											...form,
											mood_category: e.target.value
										}),
										placeholder: "Atau ketik mood kustom...",
										className: "rounded-xl mt-1"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-semibold",
									children: "Kalimat Pertanyaan Pemandu (Tahap Selami):"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: form.question_text,
									onChange: (e) => setForm({
										...form,
										question_text: e.target.value
									}),
									rows: 4,
									placeholder: "Contoh: Apa sensasi fisik yang terasa paling dominan di tubuhmu saat ini?",
									className: "rounded-xl"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex justify-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setModalOpen(false),
								className: "rounded-full",
								children: "Batal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: savePrompt,
								className: "rounded-full",
								children: "Simpan Pertanyaan"
							})]
						})
					]
				})
			}),
			deleteConfirmId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-foreground",
							children: "Hapus Pertanyaan Ini?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: "Tindakan ini tidak dapat dibatalkan."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setDeleteConfirmId(null),
								className: "rounded-full",
								children: "Batal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "destructive",
								onClick: () => deletePrompt(deleteConfirmId),
								className: "rounded-full",
								children: "Ya, Hapus"
							})]
						})
					]
				})
			})
		]
	});
}
function CMSManager() {
	const audioCountQuery = useQuery({
		queryKey: ["admin-cms-audio-count"],
		queryFn: async () => {
			const { count, error } = await supabase.from("audio_first_aid").select("id", {
				count: "exact",
				head: true
			});
			if (error) return 0;
			return count ?? 0;
		}
	});
	const healingCountQuery = useQuery({
		queryKey: ["admin-cms-healing-count"],
		queryFn: async () => {
			const { count, error } = await supabase.from("healing_modules").select("id", {
				count: "exact",
				head: true
			});
			if (error) return 0;
			return count ?? 0;
		}
	});
	const promptsCountQuery = useQuery({
		queryKey: ["admin-cms-prompts-count"],
		queryFn: async () => {
			const { count, error } = await supabase.from("journal_prompts").select("id", {
				count: "exact",
				head: true
			});
			if (error) return 0;
			return count ?? 0;
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-3xl border border-primary/20 bg-gradient-to-r from-primary/10 via-card to-emerald-500/10 p-5 shadow-sm",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-4 md:flex-row md:items-center md:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "h-5 w-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-bold text-foreground",
							children: "CMS Program & Content Pemulihan"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400",
							children: "Realtime Synced"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-xs text-muted-foreground leading-relaxed",
						children: "Kelola trek Audio Penenang (SOS 24/7), Modul Terstruktur 7-Day Healing Path, dan Pertanyaan Pemandu Jurnal R.A.S.A yang tampil langsung di dashboard pengguna."
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/sos",
							target: "_blank",
							className: "inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted hover:text-primary",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-3.5 w-3.5 text-amber-500" }),
								"SOS Audio (",
								audioCountQuery.data ?? 0,
								")",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3 opacity-60" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/healing",
							target: "_blank",
							className: "inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted hover:text-primary",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-3.5 w-3.5 text-primary" }),
								"Modul (",
								healingCountQuery.data ?? 0,
								")",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3 opacity-60" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/jurnal",
							target: "_blank",
							className: "inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted hover:text-primary",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5 text-indigo-500" }),
								"Jurnal (",
								promptsCountQuery.data ?? 0,
								")",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3 opacity-60" })
							]
						})
					]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			defaultValue: "audio",
			className: "w-full",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
					className: "grid w-full grid-cols-3 rounded-full bg-muted/70 p-1 shadow-inner",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "audio",
							className: "rounded-full text-xs font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "mr-2 h-3.5 w-3.5" }), " SOS Audio Penenang"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "healing",
							className: "rounded-full text-xs font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "mr-2 h-3.5 w-3.5" }), " 7-Day Healing Path"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "prompts",
							className: "rounded-full text-xs font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "mr-2 h-3.5 w-3.5" }), " Jurnal R.A.S.A Prompts"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "audio",
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioCMSManager, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "healing",
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HealingCMSManager, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "prompts",
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JournalCMSManager, {})
				})
			]
		})]
	});
}
function CommunityModeration() {
	const qc = useQueryClient();
	const [search, setSearch] = (0, import_react.useState)("");
	const [expandedPostId, setExpandedPostId] = (0, import_react.useState)(null);
	const [replyTextMap, setReplyTextMap] = (0, import_react.useState)({});
	const [submittingReplyPostId, setSubmittingReplyPostId] = (0, import_react.useState)(null);
	const [deleteConfirmPost, setDeleteConfirmPost] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const channel = supabase.channel("admin-community-realtime").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "community_posts"
		}, () => {
			qc.invalidateQueries({ queryKey: ["admin-community-posts"] });
			qc.invalidateQueries({ queryKey: ["admin-badge-posts"] });
		}).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "community_comments"
		}, () => {
			qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
		}).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "journal_prompts"
		}, () => {
			qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
		}).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "mood_entries"
		}, () => {
			qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [qc]);
	const postsQuery = useQuery({
		queryKey: ["admin-community-posts"],
		queryFn: async () => {
			const { data: postsData, error: postsErr } = await supabase.from("community_posts").select("*").order("created_at", { ascending: false });
			if (postsErr) throw postsErr;
			if (!postsData || postsData.length === 0) return [];
			const userIds = Array.from(new Set(postsData.map((p) => p.user_id)));
			const { data: profilesData } = await supabase.from("profiles").select("id, full_name, email").in("id", userIds);
			const profileMap = new Map(profilesData?.map((p) => [p.id, p]));
			return postsData.map((p) => ({
				...p,
				profiles: profileMap.get(p.user_id) || null
			}));
		}
	});
	const commentsQuery = useQuery({
		queryKey: ["admin-community-comments"],
		queryFn: async () => {
			return await fetchCommunityComments();
		}
	});
	const postsWithComments = (postsQuery.data ?? []).map((post) => {
		const postComments = (commentsQuery.data ?? []).filter((c) => c.post_id === post.id);
		return {
			...post,
			comments: postComments
		};
	});
	const deletePost = async (id) => {
		const { error } = await supabase.from("community_posts").delete().eq("id", id);
		if (error) {
			toast.error("Gagal menghapus postingan: " + error.message);
			return;
		}
		toast.success("Postingan berhasil dihapus dari Dinding Komunitas.");
		setDeleteConfirmPost(null);
		qc.invalidateQueries({ queryKey: ["admin-community-posts"] });
		qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
	};
	const handleDeleteComment = async (commentId) => {
		if (!await deleteCommunityComment(commentId)) {
			toast.error("Gagal menghapus komentar.");
			return;
		}
		toast.success("Komentar berhasil dihapus.");
		qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
	};
	const submitAdminReply = async (postId) => {
		const text = replyTextMap[postId]?.trim();
		if (!text) {
			toast.error("Tulis pesan tanggapan admin terlebih dahulu.");
			return;
		}
		setSubmittingReplyPostId(postId);
		const { data: userData } = await supabase.auth.getUser();
		if (!userData.user) {
			toast.error("Sesi admin tidak ditemukan. Silakan re-login.");
			setSubmittingReplyPostId(null);
			return;
		}
		const res = await sendCommunityComment(postId, userData.user.id, text, true);
		setSubmittingReplyPostId(null);
		if (!res.success) {
			toast.error("Gagal mengirim tanggapan admin: " + (res.error || ""));
			return;
		}
		toast.success("Tanggapan Admin berhasil dikirim ke postingan pengguna! 🛡️");
		setReplyTextMap((prev) => ({
			...prev,
			[postId]: ""
		}));
		qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
		qc.invalidateQueries({ queryKey: ["community-comments"] });
		qc.invalidateQueries({ queryKey: ["community-posts"] });
	};
	const filteredPosts = postsWithComments.filter((p) => {
		const matchesContent = p.content.toLowerCase().includes(search.toLowerCase());
		const matchesEmail = (p.profiles?.email?.toLowerCase() ?? "").includes(search.toLowerCase());
		const matchesName = (p.profiles?.full_name?.toLowerCase() ?? "").includes(search.toLowerCase());
		const matchesComment = (p.comments ?? []).some((c) => c.content.toLowerCase().includes(search.toLowerCase()));
		return matchesContent || matchesEmail || matchesName || matchesComment;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg font-bold text-foreground",
						children: "Moderasi & Tanggapan Dinding Komunitas"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "relative flex h-2 w-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex rounded-full h-2 w-2 bg-emerald-500" })]
						}), "Realtime Sync"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-0.5",
					children: "Setiap kali pengguna membuat postingan, postingan akan muncul secara otomatis di sini untuk ditanggapi."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative w-full sm:w-72",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Cari postingan, komentar, atau pengirim…",
							value: search,
							onChange: (e) => setSearch(e.target.value),
							className: "rounded-2xl pl-10"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => {
							qc.invalidateQueries({ queryKey: ["admin-community-posts"] });
							qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
						},
						className: "rounded-2xl shrink-0",
						title: "Refresh postingan",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" })
					})]
				})]
			}),
			postsQuery.isError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl border border-destructive/30 bg-destructive/10 p-6 text-center text-xs text-destructive",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "mx-auto h-6 w-6 mb-2" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-bold",
						children: "Gagal memuat data postingan komunitas."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 opacity-80",
						children: String(postsQuery.error)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => postsQuery.refetch(),
						className: "mt-3 rounded-full text-xs",
						children: "Coba Memuat Ulang"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					postsQuery.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-border/70 bg-card p-8 text-center text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mx-auto h-5 w-5 animate-spin text-primary mb-2" }), "Memuat postingan dan diskusi komunitas…"]
					}),
					!postsQuery.isLoading && !postsQuery.isError && filteredPosts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-3xl border border-border/70 bg-card p-8 text-center text-xs text-muted-foreground",
						children: "Belum ada postingan komunitas. Pengguna yang memposting di aplikasi akan otomatis langsung muncul di sini."
					}),
					!postsQuery.isLoading && !postsQuery.isError && filteredPosts.map((post) => {
						const isExpanded = expandedPostId === post.id;
						const commentsCount = post.comments?.length ?? 0;
						const hasAdminReply = post.comments?.some((c) => c.is_admin_reply);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)] transition",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-xs text-foreground",
												children: post.profiles?.full_name || "Pengguna Teman Pulih"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11px] text-muted-foreground",
												children: [
													"(",
													post.profiles?.email || "No Email",
													")"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold text-primary",
												children: post.is_anonymous ? "🌸 ANONIM DI APP" : "PUBLIK"
											}),
											hasAdminReply && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3" }), " Ditanggapi Admin"]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-muted-foreground",
											children: new Date(post.created_at).toLocaleString("id-ID", {
												day: "numeric",
												month: "short",
												year: "numeric",
												hour: "2-digit",
												minute: "2-digit"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "destructive",
											onClick: () => setDeleteConfirmPost(post),
											className: "h-8 rounded-full px-3 text-[11px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "mr-1 h-3.5 w-3.5" }), " Hapus Post"]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "my-3 text-xs leading-relaxed text-foreground whitespace-pre-wrap",
									children: post.content
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center justify-between border-t border-border/40 pt-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setExpandedPostId(isExpanded ? null : post.id),
										className: "inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition hover:underline",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: commentsCount === 0 ? "💬 Tanggapi Posting Ini (Belum Ada Komentar)" : `💬 Lihat & Tanggapi Diskusi (${commentsCount} Komentar)` })]
									})
								}),
								isExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 space-y-3 rounded-2xl border border-border/60 bg-muted/30 p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-display text-xs font-bold text-foreground",
											children: "Diskusi & Tanggapan Pengguna:"
										}),
										commentsCount === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] italic text-muted-foreground",
											children: "Belum ada tanggapan atau komentar pada postingan ini. Berikan tanggapan admin pertama di bawah."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-2.5",
											children: post.comments?.map((comment) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: `rounded-xl p-3 text-xs transition ${comment.is_admin_reply ? "border border-primary/30 bg-primary/10 text-foreground" : "border border-border/60 bg-card text-foreground"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between gap-2 mb-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-1.5",
														children: [comment.is_admin_reply ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground",
															children: "🛡️ TANGGAPAN ADMIN"
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-semibold text-foreground",
															children: comment.profiles?.full_name || comment.profiles?.email || "User"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[10px] text-muted-foreground",
															children: [
																"•",
																" ",
																new Date(comment.created_at).toLocaleTimeString("id-ID", {
																	hour: "2-digit",
																	minute: "2-digit"
																})
															]
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: () => handleDeleteComment(comment.id),
														className: "text-[10px] text-destructive hover:underline",
														title: "Hapus komentar ini",
														children: "Hapus"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "leading-relaxed whitespace-pre-wrap pl-1",
													children: comment.content
												})]
											}, comment.id))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-4 border-t border-border/50 pt-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "block text-[11px] font-semibold text-foreground mb-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornerDownRight, { className: "inline h-3.5 w-3.5 text-primary mr-1" }), "Tanggapi Posting Ini (Sebagai Admin/Konselor):"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
													rows: 3,
													placeholder: "Tulis pesan penguatan atau tanggapan resmi dari Admin Teman Pulih…",
													value: replyTextMap[post.id] || "",
													onChange: (e) => setReplyTextMap((prev) => ({
														...prev,
														[post.id]: e.target.value
													})),
													className: "rounded-xl text-xs bg-background"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-2 flex justify-end",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														onClick: () => submitAdminReply(post.id),
														disabled: submittingReplyPostId === post.id || !replyTextMap[post.id]?.trim(),
														className: "rounded-full px-5 text-xs font-semibold",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "mr-1.5 h-3.5 w-3.5" }), submittingReplyPostId === post.id ? "Mengirim…" : "Kirim Tanggapan Admin"]
													})
												})
											]
										})
									]
								})
							]
						}, post.id);
					})
				]
			}),
			deleteConfirmPost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-destructive font-display font-bold text-base",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-5 w-5" }), " Moderasi: Hapus Postingan Ini?"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-muted-foreground",
							children: "Postingan beserta seluruh komentar di dalamnya akan dihapus secara permanen dari Dinding Dukungan Komunitas:"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "my-4 rounded-2xl border border-border/70 bg-muted/40 p-4 text-xs italic text-foreground whitespace-pre-wrap",
							children: [
								"\"",
								deleteConfirmPost.content,
								"\""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setDeleteConfirmPost(null),
								className: "rounded-full",
								children: "Batal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "destructive",
								onClick: () => deletePost(deleteConfirmPost.id),
								className: "rounded-full",
								children: "Ya, Hapus Postingan"
							})]
						})
					]
				})
			})
		]
	});
}
function BookingListTable() {
	const qc = useQueryClient();
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [filterFollowUp, setFilterFollowUp] = (0, import_react.useState)("all");
	const [filterPayment, setFilterPayment] = (0, import_react.useState)("all");
	const [selectedBooking, setSelectedBooking] = (0, import_react.useState)(null);
	const [detailModalOpen, setDetailModalOpen] = (0, import_react.useState)(false);
	const { data: bookings, isLoading: loadingBookings, isRefetching: refetchingBookings, refetch: refetchBookings } = useQuery({
		queryKey: ["admin-consultation-bookings"],
		queryFn: async () => {
			try {
				const { data, error } = await supabase.from("consultation_bookings").select("*, profiles(full_name, email), consultation_programs(title, price, normal_price, duration_text, platform_text)").order("created_at", { ascending: false });
				if (!error && data) {
					localStorage.setItem("teman_pulih_consultation_bookings", JSON.stringify(data));
					return data;
				}
			} catch (err) {
				console.warn("Supabase bookings fetch failed:", err);
			}
			const localStr = localStorage.getItem("teman_pulih_consultation_bookings");
			if (localStr) try {
				return JSON.parse(localStr);
			} catch (e) {
				console.error("Parse local bookings error:", e);
			}
			return [];
		}
	});
	const filteredBookings = (bookings || []).filter((b) => {
		const matchesSearch = !searchQuery || (b.profiles?.full_name || "").toLowerCase().includes(searchQuery.toLowerCase()) || (b.profiles?.email || "").toLowerCase().includes(searchQuery.toLowerCase()) || (b.phone_number || "").includes(searchQuery) || (b.consultation_programs?.title || "").toLowerCase().includes(searchQuery.toLowerCase()) || (b.client_notes || "").toLowerCase().includes(searchQuery.toLowerCase());
		const matchesFollowUp = filterFollowUp === "all" || b.follow_up_status === filterFollowUp;
		const matchesPayment = filterPayment === "all" || b.payment_status === filterPayment;
		return matchesSearch && matchesFollowUp && matchesPayment;
	});
	const handleUpdateFollowUpStatus = async (bookingId, status) => {
		const { error } = await supabase.from("consultation_bookings").update({ follow_up_status: status }).eq("id", bookingId);
		if (error) {
			toast.error("Gagal mengupdate status follow-up.");
			return;
		}
		toast.success(`Status follow-up diperbarui ke ${status.toUpperCase()}`);
		qc.invalidateQueries({ queryKey: ["admin-consultation-bookings"] });
		qc.invalidateQueries({ queryKey: ["admin-badge-leads"] });
	};
	const handleTogglePaymentStatus = async (booking) => {
		const newStatus = booking.payment_status === "paid" ? "pending" : "paid";
		const { error } = await supabase.from("consultation_bookings").update({ payment_status: newStatus }).eq("id", booking.id);
		if (error) {
			toast.error("Gagal mengubah status pembayaran.");
			return;
		}
		toast.success(`Status pembayaran diperbarui ke ${newStatus.toUpperCase()}`);
		qc.invalidateQueries({ queryKey: ["admin-consultation-bookings"] });
	};
	const handleOpenDirectWhatsApp = (booking) => {
		const clientName = booking.profiles?.full_name || "Kak";
		const programTitle = booking.consultation_programs?.title || "Konsultasi Privat 1-on-1";
		const cleanPhone = booking.phone_number.replace(/\D/g, "");
		const waUrl = `https://wa.me/${cleanPhone.startsWith("0") ? "62" + cleanPhone.slice(1) : cleanPhone}?text=${encodeURIComponent(`Halo Kak ${clientName}, salam hangat dari Tim Pendamping Teman Pulih 🌿\n\nKami menerima konfirmasi booking untuk sesi *${programTitle}*.\n• Tanggal Sesi: *${booking.preferred_date}*\n• Jam Sesi: *${booking.preferred_time_slot}*\n• Status Bayar: *${booking.payment_status.toUpperCase()}*\n\nApakah waktu di atas sudah sesuai? Tim Certified Coach & Hypnotherapist kami siap mendampingi sesi pemulihan Kakak. 😊`)}`;
		window.open(waUrl, "_blank");
		if (booking.follow_up_status === "new") handleUpdateFollowUpStatus(booking.id, "contacted_wa");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl border border-border/70 bg-card p-3 shadow-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1 min-w-[220px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Cari nama client, email, WA, atau paket...",
								className: "pl-9 h-9 text-xs rounded-xl"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 bg-muted/60 p-1 rounded-xl text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Funnel, { className: "h-3.5 w-3.5 text-muted-foreground ml-1.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: filterFollowUp,
								onChange: (e) => setFilterFollowUp(e.target.value),
								className: "bg-transparent text-xs font-semibold text-foreground focus:outline-none cursor-pointer pr-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "Semua Status WA"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "new",
										children: "🆕 BARU (Perlu WA)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "contacted_wa",
										children: "💬 Sudah di-WA"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "completed",
										children: "✅ Selesai Konsultasi"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1.5 bg-muted/60 p-1 rounded-xl text-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: filterPayment,
								onChange: (e) => setFilterPayment(e.target.value),
								className: "bg-transparent text-xs font-semibold text-foreground focus:outline-none cursor-pointer pr-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "Semua Bayar"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "paid",
										children: "💚 LUNAS (Paid)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "pending",
										children: "⏳ Menunggu (Pending)"
									})
								]
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => refetchBookings(),
					disabled: refetchingBookings,
					className: "rounded-full text-xs shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-3.5 w-3.5 mr-1.5 ${refetchingBookings ? "animate-spin" : ""}` }), "Refresh"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-full overflow-x-auto rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[850px] text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "border-b border-border/70 bg-muted/50 text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Client / Pengguna"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Paket Program"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Jadwal Sesi"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Kontak WA"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Status Bayar"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold",
								children: "Status Follow-up"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-semibold text-right",
								children: "Aksi direct"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
						className: "divide-y divide-border/60",
						children: [
							loadingBookings && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 7,
								className: "py-8 text-center text-muted-foreground",
								children: "Memuat data booking bimbingan privat…"
							}) }),
							filteredBookings.length === 0 && !loadingBookings && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 7,
								className: "py-8 text-center text-muted-foreground",
								children: "Tidak ada data booking yang sesuai filter."
							}) }),
							filteredBookings.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "transition hover:bg-muted/40",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 font-semibold text-foreground",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-foreground",
												children: b.profiles?.full_name || "Client Anonim"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-muted-foreground font-normal",
												children: b.profiles?.email || "—"
											})]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-primary",
												children: b.consultation_programs?.title || "Konsultasi Privat 1-on-1"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-muted-foreground",
												children: b.consultation_programs?.price ? formatRupiah(b.consultation_programs.price) : "Sesuai Paket"
											})]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 font-medium",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col text-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["📅 ", b.preferred_date] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11px] text-muted-foreground",
												children: ["⏰ Slot: ", b.preferred_time_slot]
											})]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 font-medium",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: `tel:${b.phone_number}`,
											className: "inline-flex items-center gap-1 text-emerald-600 hover:underline font-mono",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-3 w-3" }),
												" ",
												b.phone_number
											]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => handleTogglePaymentStatus(b),
											className: `rounded-full px-2.5 py-0.5 text-[10px] font-bold transition flex items-center gap-1 ${b.payment_status === "paid" ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/15 text-amber-600 dark:text-amber-400"}`,
											title: "Klik untuk ubah status bayar",
											children: [b.payment_status === "paid" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3 w-3" }), b.payment_status.toUpperCase()]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: b.follow_up_status,
											onChange: (e) => handleUpdateFollowUpStatus(b.id, e.target.value),
											className: `rounded-xl border p-1 text-[11px] font-bold focus:outline-none cursor-pointer ${b.follow_up_status === "new" ? "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" : b.follow_up_status === "contacted_wa" ? "bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300" : "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "new",
													children: "🆕 BARU (Follow up)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "contacted_wa",
													children: "💬 WhatsApp Dikirim"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "completed",
													children: "✅ Sesi Selesai"
												})
											]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 text-right",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-end gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												onClick: () => handleOpenDirectWhatsApp(b),
												className: "rounded-full text-[11px] h-7 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-1 px-2.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-3.5 w-3.5" }), " WA Client"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "ghost",
												onClick: () => {
													setSelectedBooking(b);
													setDetailModalOpen(true);
												},
												className: "rounded-full h-7 w-7 p-0",
												title: "Lihat Detail Intake Client",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4 text-muted-foreground hover:text-foreground" })
											})]
										})
									})
								]
							}, b.id))
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: detailModalOpen,
				onOpenChange: setDetailModalOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
						className: "font-display font-bold text-foreground flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-5 w-5 text-primary" }), " Detail Intake Booking Client"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						className: "text-xs text-muted-foreground",
						children: "Rincian reservasi jadwal dan catatan kebutuhan konsultasi 1-on-1."
					})] }), selectedBooking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 text-xs mt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border/80 bg-muted/40 p-3.5 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-foreground text-sm",
											children: selectedBooking.profiles?.full_name || "Client Anonim"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary",
											children: selectedBooking.payment_status.toUpperCase()
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-muted-foreground",
										children: ["📧 Email: ", selectedBooking.profiles?.email || "—"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-muted-foreground",
										children: ["📱 WhatsApp: ", selectedBooking.phone_number]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border/80 bg-card p-3.5 space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold text-muted-foreground uppercase",
										children: "Program & Jadwal:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-primary text-sm",
										children: selectedBooking.consultation_programs?.title || "Konsultasi Privat 1-on-1"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 text-muted-foreground font-medium pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["📅 ", selectedBooking.preferred_date] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["⏰ Slot: ", selectedBooking.preferred_time_slot] })]
									}),
									selectedBooking.consultation_programs?.platform_text && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-muted-foreground flex items-center gap-1 pt-0.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "h-3 w-3 text-primary" }),
											" ",
											selectedBooking.consultation_programs.platform_text
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border/80 bg-card p-3.5 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-semibold text-muted-foreground uppercase flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-3 w-3 text-primary" }), " Catatan Keluhan & Kebutuhan Client:"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-foreground leading-relaxed italic bg-muted/30 p-2.5 rounded-xl border border-border/40 mt-1",
									children: [
										"\"",
										selectedBooking.client_notes || "Tidak ada catatan khusus yang diisi client saat booking.",
										"\""
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									onClick: () => setDetailModalOpen(false),
									className: "rounded-full text-xs",
									children: "Tutup"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => {
										setDetailModalOpen(false);
										handleOpenDirectWhatsApp(selectedBooking);
									},
									className: "rounded-full text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-3.5 w-3.5" }), " Buka WhatsApp Client"]
								})]
							})
						]
					})]
				})
			})
		]
	});
}
var DEFAULT_SEED_PROGRAMS = [{
	id: "p1",
	slug: "kejelasan-pernikahan",
	title: "💛 Konsultasi Kejelasan Pernikahan",
	badge_tag: null,
	price: 299e3,
	normal_price: 1e6,
	duration_text: "⏱ 45–60 Menit",
	platform_text: "WhatsApp Call",
	benefits: [
		"Membahas masalah lebih mendalam",
		"Mendapat kejelasan arah dan langkah selanjutnya",
		"Membantu melepaskan beban emosi agar hati lebih tenang"
	],
	is_active: true,
	order_index: 1
}, {
	id: "p2",
	slug: "deep-healing-session",
	title: "🌸 Deep Healing Session",
	badge_tag: "Banyak Dipilih",
	price: 349e3,
	normal_price: 15e5,
	duration_text: "⏱ 90 Menit",
	platform_text: "Zoom / WhatsApp Call",
	benefits: [
		"Menggali akar luka batin",
		"Sesi emotional healing yang lebih mendalam",
		"Menyusun langkah pemulihan yang tepat",
		"Memutus pola perselingkuhan",
		"Menhadapi Narsistic",
		"Mendapatkan keputusan terbaik dalam pernikahan"
	],
	is_active: true,
	order_index: 2
}];
function ProgramCatalogCMS() {
	const qc = useQueryClient();
	const [programModalOpen, setProgramModalOpen] = (0, import_react.useState)(false);
	const [editingProgram, setEditingProgram] = (0, import_react.useState)(null);
	const [progTitle, setProgTitle] = (0, import_react.useState)("");
	const [progSlug, setProgSlug] = (0, import_react.useState)("");
	const [progBadge, setProgBadge] = (0, import_react.useState)("");
	const [progPrice, setProgPrice] = (0, import_react.useState)(299e3);
	const [progNormalPrice, setProgNormalPrice] = (0, import_react.useState)(1e6);
	const [progDuration, setProgDuration] = (0, import_react.useState)("⏱ 45–60 Menit");
	const [progPlatform, setProgPlatform] = (0, import_react.useState)("WhatsApp Call");
	const [progBenefitsText, setProgBenefitsText] = (0, import_react.useState)("");
	const [progOrderIndex, setProgOrderIndex] = (0, import_react.useState)(1);
	const [progIsActive, setProgIsActive] = (0, import_react.useState)(true);
	const { data: dbPrograms, refetch: refetchPrograms } = useQuery({
		queryKey: ["admin-consultation-programs"],
		queryFn: async () => {
			let remoteData = null;
			try {
				const { data, error } = await supabase.from("consultation_programs").select("*").order("order_index", { ascending: true });
				if (!error && data) remoteData = data;
			} catch (err) {
				console.warn("Supabase consultation_programs fetch failed:", err);
			}
			let localProgs = null;
			const localStr = localStorage.getItem("teman_pulih_consultation_programs");
			if (localStr !== null) try {
				const parsed = JSON.parse(localStr);
				if (Array.isArray(parsed)) localProgs = parsed;
			} catch (e) {
				console.error("Parse local programs error:", e);
			}
			let finalProgs;
			if (remoteData && remoteData.length > 0) {
				finalProgs = remoteData;
				localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(finalProgs));
			} else if (localProgs !== null) finalProgs = localProgs;
			else {
				finalProgs = [...DEFAULT_SEED_PROGRAMS];
				localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(finalProgs));
			}
			finalProgs.sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
			return finalProgs;
		}
	});
	const programs = dbPrograms;
	const handleOpenAddProgram = () => {
		setEditingProgram(null);
		setProgTitle("");
		setProgSlug("");
		setProgBadge("");
		setProgPrice(299e3);
		setProgNormalPrice(1e6);
		setProgDuration("⏱ 45–60 Menit");
		setProgPlatform("WhatsApp Call");
		setProgBenefitsText("");
		setProgOrderIndex((programs?.length || 0) + 1);
		setProgIsActive(true);
		setProgramModalOpen(true);
	};
	const handleOpenEditProgram = (p) => {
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
		const benefitsArray = progBenefitsText.split("\n").map((b) => b.trim()).filter(Boolean);
		const slug = progSlug.toLowerCase().replace(/\s+/g, "-");
		let programObj = {
			id: editingProgram ? editingProgram.id : `prog_${Date.now()}`,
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
			created_at: editingProgram?.created_at || (/* @__PURE__ */ new Date()).toISOString()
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
				order_index: programObj.order_index
			};
			if (editingProgram && !editingProgram.id.startsWith("p") && !editingProgram.id.startsWith("prog_")) {
				const { data, error } = await supabase.from("consultation_programs").update(payload).eq("id", editingProgram.id).select().single();
				if (!error && data) programObj = data;
			} else {
				const { data, error } = await supabase.from("consultation_programs").upsert(payload, { onConflict: "slug" }).select().single();
				if (!error && data) programObj = data;
			}
		} catch (e) {
			console.warn("Supabase program save sync warning:", e);
		}
		const currentProgs = dbPrograms || DEFAULT_SEED_PROGRAMS;
		let updatedProgs = [];
		if (editingProgram) updatedProgs = currentProgs.map((p) => p.id === editingProgram.id || p.slug === programObj.slug ? programObj : p);
		else {
			const existingIdx = currentProgs.findIndex((p) => p.slug === programObj.slug);
			if (existingIdx >= 0) {
				updatedProgs = [...currentProgs];
				updatedProgs[existingIdx] = programObj;
			} else updatedProgs = [...currentProgs, programObj];
		}
		localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(updatedProgs));
		setProgramModalOpen(false);
		setEditingProgram(null);
		toast.success(editingProgram ? "Program berhasil diperbarui!" : "Program baru berhasil ditambahkan!");
		qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
		qc.invalidateQueries({ queryKey: ["consultation-programs"] });
		window.dispatchEvent(new Event("teman_pulih_programs_updated"));
	};
	const handleToggleProgramActive = async (program) => {
		const updatedProgs = (dbPrograms || DEFAULT_SEED_PROGRAMS).map((p) => p.id === program.id || p.slug === program.slug ? {
			...p,
			is_active: !p.is_active
		} : p);
		localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(updatedProgs));
		try {
			if (program.id && !program.id.startsWith("p")) await supabase.from("consultation_programs").update({ is_active: !program.is_active }).eq("id", program.id);
			if (program.slug) await supabase.from("consultation_programs").update({ is_active: !program.is_active }).eq("slug", program.slug);
		} catch (e) {
			console.warn("Supabase toggle program warning:", e);
		}
		toast.success(`Program ${!program.is_active ? "diaktifkan" : "dinonaktifkan"}`);
		qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
		qc.invalidateQueries({ queryKey: ["consultation-programs"] });
		window.dispatchEvent(new Event("teman_pulih_programs_updated"));
	};
	const handleDeleteProgram = async (id) => {
		if (!confirm("Apakah Anda yakin ingin menghapus program ini dari CMS?")) return;
		const currentProgs = dbPrograms || DEFAULT_SEED_PROGRAMS;
		const targetSlug = currentProgs.find((p) => p.id === id)?.slug;
		const updatedProgs = currentProgs.filter((p) => p.id !== id && (targetSlug ? p.slug !== targetSlug : true));
		localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(updatedProgs));
		try {
			if (id && !id.startsWith("p")) await supabase.from("consultation_programs").delete().eq("id", id);
			if (targetSlug) await supabase.from("consultation_programs").delete().eq("slug", targetSlug);
		} catch (e) {
			console.warn("Supabase delete program warning:", e);
		}
		toast.success("Program berhasil dihapus.");
		qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
		qc.invalidateQueries({ queryKey: ["consultation-programs"] });
		window.dispatchEvent(new Event("teman_pulih_programs_updated"));
	};
	const handleSeedDefaultPrograms = async () => {
		try {
			localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(DEFAULT_SEED_PROGRAMS));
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
					order_index: p.order_index
				}));
				await supabase.from("consultation_programs").upsert(payload, { onConflict: "slug" });
			} catch (dbErr) {
				console.warn("Supabase auto-seed warning:", dbErr);
			}
			toast.success("Berhasil memuat paket program standar!");
			qc.invalidateQueries({ queryKey: ["admin-consultation-programs"] });
			qc.invalidateQueries({ queryKey: ["consultation-programs"] });
			window.dispatchEvent(new Event("teman_pulih_programs_updated"));
		} catch (err) {
			const errMsg = err instanceof Error ? err.message : err?.message || "Terjadi kesalahan";
			console.error(err);
			toast.error(`Gagal melakukan seed: ${errMsg}`);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border border-border/70 p-4 rounded-2xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display font-bold text-foreground text-sm flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "h-4 w-4 text-primary" }), " Katalog Paket Konsultasi 1-on-1 (Client Dashboard Sync)"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-0.5",
					children: "Setiap perubahan harga, benefit, dan status aktif akan langsung ter-update di katalog bimbingan privat pengguna."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [(!programs || programs.length === 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						onClick: handleSeedDefaultPrograms,
						className: "rounded-full text-xs",
						children: "Seed Program Standar"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: handleOpenAddProgram,
						className: "rounded-full text-xs shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-1" }), " Tambah Paket Baru"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: programs?.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `rounded-3xl border p-5 transition flex flex-col justify-between ${p.is_active ? "border-border/80 bg-card shadow-sm hover:border-primary/40" : "border-border/40 bg-muted/30 opacity-60"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display font-bold text-foreground text-base",
									children: p.title
								}), p.badge_tag && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400",
									children: p.badge_tag
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-muted-foreground font-mono mt-0.5",
								children: ["Slug: /", p.slug]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => handleToggleProgramActive(p),
								className: `rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${p.is_active ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`,
								children: p.is_active ? "ACTIVE" : "OFFLINE"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex items-baseline gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-2xl font-bold text-primary",
								children: formatRupiah(p.price)
							}), p.normal_price > p.price && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground line-through",
								children: formatRupiah(p.normal_price)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 font-medium",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3 w-3 text-primary" }),
									" ",
									p.duration_text
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 font-medium",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "h-3 w-3 text-primary" }),
									" ",
									p.platform_text
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-1.5 border-t border-border/50 pt-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-foreground text-[11px] uppercase tracking-wider",
								children: "Poin Pendampingan:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1 text-muted-foreground",
								children: p.benefits?.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3 w-3 text-amber-500 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: b })]
								}, i))
							})]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex items-center justify-end gap-2 border-t border-border/50 pt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							onClick: () => handleOpenEditProgram(p),
							className: "rounded-full text-xs h-8",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pen, { className: "h-3.5 w-3.5 mr-1" }), " Edit Paket"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => handleDeleteProgram(p.id),
							className: "rounded-full text-xs h-8 text-destructive hover:bg-destructive/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
						})]
					})]
				}, p.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: programModalOpen,
				onOpenChange: setProgramModalOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
						className: "font-display font-bold text-foreground flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-5 w-5 text-amber-500" }), editingProgram ? "Edit Paket Konsultasi 1-on-1" : "Tambah Paket Konsultasi Baru"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						className: "text-xs text-muted-foreground",
						children: "Atur detail nama, harga promo, durasi, dan fasilitas pendampingan privat."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-xs mt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold text-foreground",
										children: "Nama Program / Paket:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: progTitle,
										onChange: (e) => setProgTitle(e.target.value),
										placeholder: "Contoh: 🌸 Deep Healing Session",
										className: "rounded-xl"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold text-foreground",
										children: "Slug URL (Unik):"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: progSlug,
										onChange: (e) => setProgSlug(e.target.value),
										placeholder: "deep-healing-session",
										className: "rounded-xl font-mono text-[11px]"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "font-semibold text-foreground",
											children: "Harga Promo (Rp):"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											value: progPrice,
											onChange: (e) => setProgPrice(Number(e.target.value)),
											className: "rounded-xl"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "font-semibold text-foreground",
											children: "Harga Coret (Rp):"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											value: progNormalPrice,
											onChange: (e) => setProgNormalPrice(Number(e.target.value)),
											className: "rounded-xl"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "font-semibold text-foreground",
											children: "Badge Tag (Opsional):"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: progBadge,
											onChange: (e) => setProgBadge(e.target.value),
											placeholder: "Banyak Dipilih",
											className: "rounded-xl"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold text-foreground",
										children: "Durasi Sesi:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: progDuration,
										onChange: (e) => setProgDuration(e.target.value),
										placeholder: "⏱ 90 Menit",
										className: "rounded-xl"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-semibold text-foreground",
										children: "Platform Media Sesi:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: progPlatform,
										onChange: (e) => setProgPlatform(e.target.value),
										placeholder: "Zoom / WhatsApp Call",
										className: "rounded-xl"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-semibold text-foreground",
									children: "Fasilitas & Poin Pendampingan (1 baris per poin):"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: progBenefitsText,
									onChange: (e) => setProgBenefitsText(e.target.value),
									rows: 4,
									placeholder: "Menggali akar luka batin\nSesi emotional healing mendalam\nMenyusun langkah pemulihan",
									className: "rounded-xl"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										id: "progIsActive",
										checked: progIsActive,
										onChange: (e) => setProgIsActive(e.target.checked),
										className: "h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "progIsActive",
										className: "font-semibold text-foreground cursor-pointer select-none",
										children: "Tampilkan Aktif di Dashboard Client"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-end gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => setProgramModalOpen(false),
										className: "rounded-full text-xs",
										children: "Batal"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: handleSaveProgram,
										className: "rounded-full text-xs",
										children: "Simpan Paket"
									})]
								})]
							})
						]
					})]
				})
			})
		]
	});
}
function ConsultationBookingManager() {
	const [activeSubTab, setActiveSubTab] = (0, import_react.useState)("bookings");
	const { data: bookings } = useQuery({
		queryKey: ["admin-consultation-bookings"],
		queryFn: async () => {
			const { data, error } = await supabase.from("consultation_bookings").select("*, profiles(full_name, email), consultation_programs(title, price, normal_price, duration_text, platform_text)").order("created_at", { ascending: false });
			if (!error && data) return data;
			return [];
		}
	});
	const { data: programs } = useQuery({
		queryKey: ["admin-consultation-programs"],
		queryFn: async () => {
			const { data, error } = await supabase.from("consultation_programs").select("*").order("order_index", { ascending: true });
			if (!error && data) return data;
			return [];
		}
	});
	const totalBookingsCount = bookings?.length || 0;
	const newFollowUpCount = bookings?.filter((b) => b.follow_up_status === "new").length || 0;
	const paidBookingsCount = bookings?.filter((b) => b.payment_status === "paid").length || 0;
	const estimatedPaidRevenue = bookings?.filter((b) => b.payment_status === "paid").reduce((sum, b) => sum + (b.consultation_programs?.price || 0), 0) || 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 animate-fade-in",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/70 pb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-8 w-8 place-items-center rounded-xl bg-primary-soft text-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircleHeart, { className: "h-4 w-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-xl font-bold text-foreground",
						children: "Konsultasi Privat 1-on-1 & CMS Program"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-1",
					children: "Kelola data reservasi bimbingan privat 1-on-1 client, kirim follow-up WA, serta kelola paket program yang tampil pada dashboard users."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-1.5 bg-muted p-1 rounded-full text-xs font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setActiveSubTab("bookings"),
							className: `rounded-full px-4 py-1.5 transition flex items-center gap-1.5 ${activeSubTab === "bookings" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Tracking Booking (",
								totalBookingsCount,
								")"
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setActiveSubTab("cms"),
							className: `rounded-full px-4 py-1.5 transition flex items-center gap-1.5 ${activeSubTab === "cms" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"CMS Program 1-on-1 (",
								programs?.length || 0,
								")"
							] })]
						})]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-border/70 bg-card p-4 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold",
									children: "Total Booking"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-4 w-4 text-primary" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-2xl font-bold text-foreground mt-2",
								children: totalBookingsCount
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground mt-0.5",
								children: "Reservasi masuk all-time"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-amber-600",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold",
									children: "Perlu Follow-up"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-2xl font-bold text-amber-600 mt-2",
								children: newFollowUpCount
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-amber-600/80 mt-0.5",
								children: "Status: BARU (New)"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-emerald-600",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold",
									children: "Booking Lunas (Paid)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-2xl font-bold text-emerald-600 mt-2",
								children: paidBookingsCount
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-emerald-600/80 mt-0.5",
								children: ["Est. ", formatRupiah(estimatedPaidRevenue)]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-primary/30 bg-primary/5 p-4 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-primary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold",
									children: "Program Live CMS"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-2xl font-bold text-primary mt-2",
								children: programs?.filter((p) => p.is_active).length || 0
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-primary/80 mt-0.5",
								children: "Paket aktif di client side"
							})
						]
					})
				]
			}),
			activeSubTab === "bookings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingListTable, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgramCatalogCMS, {})
		]
	});
}
var DEFAULT_SEED_PLANS = [
	{
		id: "starter",
		name: "Starter (Trial 7 Hari)",
		price: 49e3,
		original_price: 79e3,
		duration_days: 7,
		is_free_trial: true,
		badge: "Trial Life Coach",
		is_popular: false,
		is_active: true,
		order_index: 1,
		benefits: [
			"Akses Trial Konsultasi AI 24/7 (7 Hari)",
			"Akses Modul Pemulihan & Jurnal Dasar",
			"Akses Komunitas Dinding Dukungan",
			"Respon AI Psikolog & Life Coach 24/7"
		]
	},
	{
		id: "basic",
		name: "Basic (14 Hari)",
		price: 79e3,
		original_price: 129e3,
		duration_days: 14,
		is_free_trial: false,
		badge: "Paling Populer",
		is_popular: true,
		is_active: true,
		order_index: 2,
		benefits: [
			"Akses Konsultasi AI Unlimited 14 Hari",
			"Seluruh Modul Audio First Aid Relaksasi",
			"Panduan & Jurnal R.A.S.A Pemulihan",
			"Akses Komunitas Dinding Dukungan Privat",
			"Dukungan Penenangan SOS Darurat 24/7"
		]
	},
	{
		id: "premium",
		name: "Premium (1 Bulan)",
		price: 149e3,
		original_price: 249e3,
		duration_days: 30,
		is_free_trial: false,
		badge: "Unlimited Penuh",
		is_popular: false,
		is_active: true,
		order_index: 3,
		benefits: [
			"Akses Unlimited Penuh Selama 30 Hari",
			"Prioritas Utama Pendampingan Life Coach AI",
			"Seluruh Fitur, Audio & Modul Terbaru",
			"Akses Dinding Dukungan Komunitas Exclusive",
			"Fitur Catatan Progres & Analisis Emosi",
			"Bebas Kuota Reset Sesi AI"
		]
	}
];
function MembershipTransactionManager() {
	const qc = useQueryClient();
	useMembershipPlansRealtime();
	const [activeTab, setActiveTab] = (0, import_react.useState)("transactions");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const [typeFilter, setTypeFilter] = (0, import_react.useState)("all");
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [planModalOpen, setPlanModalOpen] = (0, import_react.useState)(false);
	const [modalMode, setModalMode] = (0, import_react.useState)("create");
	const [planId, setPlanId] = (0, import_react.useState)("");
	const [planName, setPlanName] = (0, import_react.useState)("");
	const [planPrice, setPlanPrice] = (0, import_react.useState)(49e3);
	const [planOriginalPrice, setPlanOriginalPrice] = (0, import_react.useState)(79e3);
	const [planDays, setPlanDays] = (0, import_react.useState)(7);
	const [planBadge, setPlanBadge] = (0, import_react.useState)("");
	const [planIsPopular, setPlanIsPopular] = (0, import_react.useState)(false);
	const [planIsFreeTrial, setPlanIsFreeTrial] = (0, import_react.useState)(false);
	const [planIsActive, setPlanIsActive] = (0, import_react.useState)(true);
	const [planBenefitsText, setPlanBenefitsText] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const [verifyingTxId, setVerifyingTxId] = (0, import_react.useState)(null);
	const { data: transactions, isLoading: loadingTxns } = useQuery({
		queryKey: ["admin-transactions"],
		queryFn: async () => {
			try {
				await syncAndRepairAllUsersMembership();
				const { data, error } = await supabase.from("transactions").select("*, profiles(full_name, email, tier_plan, tier_expires_at)").order("created_at", { ascending: false });
				if (!error && data) return data;
			} catch (e) {
				console.warn("Transactions fetch error:", e);
			}
			return [];
		}
	});
	const { data: plans, isLoading: loadingPlans } = useQuery({
		queryKey: ["admin-membership-plans"],
		queryFn: () => fetchMergedMembershipPlans(false)
	});
	const totalPaidRevenue = transactions?.filter((t) => t.status === "paid").reduce((sum, t) => sum + (t.amount || 0), 0) || 0;
	const totalPaidCount = transactions?.filter((t) => t.status === "paid").length || 0;
	const pendingCount = transactions?.filter((t) => t.status === "pending").length || 0;
	const filteredTransactions = transactions?.filter((t) => {
		if (statusFilter !== "all" && t.status !== statusFilter) return false;
		if (typeFilter !== "all" && t.item_type !== typeFilter) return false;
		if (searchQuery.trim()) {
			const q = searchQuery.toLowerCase();
			const userName = (t.profiles?.full_name || "").toLowerCase();
			const userEmail = (t.profiles?.email || "").toLowerCase();
			const refId = (t.reference_id || "").toLowerCase();
			const txnId = (t.id || "").toLowerCase();
			return userName.includes(q) || userEmail.includes(q) || refId.includes(q) || txnId.includes(q);
		}
		return true;
	});
	const handleAdminVerifyPaid = async (t) => {
		if (!confirm(`Konfirmasi tandai transaksi ini sebagai LUNAS dan aktifkan tier ${t.reference_id?.toUpperCase()} untuk user ${t.profiles?.full_name || t.user_id}?`)) return;
		setVerifyingTxId(t.id);
		try {
			const paidAt = (/* @__PURE__ */ new Date()).toISOString();
			const { error: txErr } = await supabase.from("transactions").update({
				status: "paid",
				paid_at: paidAt
			}).eq("id", t.id);
			if (txErr) {
				toast.error("Gagal memperbarui status transaksi: " + txErr.message);
				return;
			}
			await activateUserTierAndMembership({
				...t,
				paid_at: paidAt
			}, {
				isNewPayment: true,
				forceRecalculate: true
			});
			toast.success(`✅ Transaksi LUNAS! Tier ${t.reference_id?.toUpperCase()} telah diaktifkan untuk user ${t.profiles?.full_name || t.user_id}.`);
			window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
			qc.invalidateQueries({ queryKey: ["admin-transactions"] });
			qc.invalidateQueries({ queryKey: ["user-combined-history"] });
			qc.invalidateQueries({ queryKey: ["admin-user-directory"] });
		} catch (err) {
			console.error("Admin verify paid error:", err);
			toast.error("Gagal memverifikasi transaksi sebagai lunas.");
		} finally {
			setVerifyingTxId(null);
		}
	};
	const handleAdminCancelTransaction = async (t) => {
		if (!confirm(`Apakah Anda yakin ingin membatalkan transaksi (${t.item_type}) sebesar ${formatRupiah(t.amount)} ini?`)) return;
		try {
			if (t.item_type === "consultation_1on1" && t.reference_id) await supabase.from("consultation_bookings").update({ payment_status: "expired" }).eq("id", t.reference_id);
			await supabase.from("transactions").update({ status: "expired" }).eq("id", t.id);
			try {
				const localTxStr = localStorage.getItem("teman_pulih_transactions");
				if (localTxStr) {
					const parsed = JSON.parse(localTxStr);
					if (Array.isArray(parsed)) {
						const updated = parsed.map((item) => item.id === t.id ? {
							...item,
							status: "expired"
						} : item);
						localStorage.setItem("teman_pulih_transactions", JSON.stringify(updated));
					}
				}
			} catch (e) {
				console.error(e);
			}
			toast.success("Status transaksi berhasil diubah menjadi DIBATALKAN.");
			window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
			qc.invalidateQueries({ queryKey: ["admin-transactions"] });
			qc.invalidateQueries({ queryKey: ["user-combined-history"] });
		} catch (err) {
			console.error("Admin cancel transaction error:", err);
			toast.error("Gagal membatalkan transaksi.");
		}
	};
	const handleAdminDeleteTransaction = async (t) => {
		if (!confirm(`HAPUS PERMANEN transaksi ID '${t.id}'? Data di database akan terhapus sepenuhnya.`)) return;
		try {
			if (t.item_type === "consultation_1on1" && t.reference_id) await supabase.from("consultation_bookings").delete().eq("id", t.reference_id);
			const { error } = await supabase.from("transactions").delete().eq("id", t.id);
			if (error) console.warn("Supabase delete transaction error:", error);
			try {
				const localTxStr = localStorage.getItem("teman_pulih_transactions");
				if (localTxStr) {
					const parsed = JSON.parse(localTxStr);
					if (Array.isArray(parsed)) {
						const updated = parsed.filter((item) => item.id !== t.id);
						localStorage.setItem("teman_pulih_transactions", JSON.stringify(updated));
					}
				}
			} catch (e) {
				console.error(e);
			}
			toast.success("Transaksi berhasil dihapus dari database.");
			window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
			qc.invalidateQueries({ queryKey: ["admin-transactions"] });
			qc.invalidateQueries({ queryKey: ["user-combined-history"] });
		} catch (err) {
			console.error("Admin delete transaction error:", err);
			toast.error("Gagal menghapus transaksi.");
		}
	};
	const handleOpenCreateModal = () => {
		setModalMode("create");
		setPlanId("");
		setPlanName("");
		setPlanPrice(99e3);
		setPlanOriginalPrice(149e3);
		setPlanDays(30);
		setPlanBadge("Best Value");
		setPlanIsPopular(false);
		setPlanIsFreeTrial(false);
		setPlanIsActive(true);
		setPlanBenefitsText("Akses Live Chat AI Unlimited 24/7\nAkses Seluruh Modul Pemulihan & Audio\nAkses Komunitas Exclusive");
		setPlanModalOpen(true);
	};
	const handleOpenEditModal = (plan) => {
		setModalMode("edit");
		setPlanId(plan.id);
		setPlanName(plan.name);
		setPlanPrice(plan.price);
		setPlanOriginalPrice(plan.original_price || 0);
		setPlanDays(plan.duration_days);
		setPlanBadge(plan.badge || "");
		setPlanIsPopular(plan.is_popular || false);
		setPlanIsFreeTrial(plan.is_free_trial || false);
		setPlanIsActive(plan.is_active ?? true);
		setPlanBenefitsText(Array.isArray(plan.benefits) ? plan.benefits.join("\n") : "");
		setPlanModalOpen(true);
	};
	const updateLocalPlansStorage = (updatedPlans) => {
		try {
			localStorage.setItem("teman_pulih_membership_plans", JSON.stringify(updatedPlans));
		} catch (e) {
			console.error("Failed saving to localStorage:", e);
		}
	};
	const handleSavePlan = async () => {
		const cleanSlug = planId.toLowerCase().trim().replace(/[^a-z0-9_-]/g, "-");
		if (!cleanSlug) {
			toast.error("ID / Slug paket tidak boleh kosong.");
			return;
		}
		if (!planName.trim()) {
			toast.error("Nama paket tidak boleh kosong.");
			return;
		}
		const benefitsArray = planBenefitsText.split("\n").map((b) => b.trim()).filter(Boolean);
		const newPlanObj = {
			id: cleanSlug,
			name: planName.trim(),
			price: Number(planPrice),
			original_price: Number(planOriginalPrice) || 0,
			duration_days: Number(planDays),
			badge: planBadge.trim() || null,
			is_popular: planIsPopular,
			is_free_trial: planIsFreeTrial,
			is_active: planIsActive,
			benefits: benefitsArray,
			order_index: modalMode === "create" ? (plans?.length || 0) + 1 : void 0
		};
		setIsSaving(true);
		try {
			try {
				if (modalMode === "create") await supabase.from("membership_plans").insert(newPlanObj);
				else await supabase.from("membership_plans").update({
					name: planName.trim(),
					price: Number(planPrice),
					original_price: Number(planOriginalPrice) || 0,
					duration_days: Number(planDays),
					badge: planBadge.trim() || null,
					is_popular: planIsPopular,
					is_free_trial: planIsFreeTrial,
					is_active: planIsActive,
					benefits: benefitsArray
				}).eq("id", planId);
			} catch (sbErr) {
				console.warn("Supabase plan save fallback to localStorage:", sbErr);
			}
			const currentList = plans ? [...plans] : [];
			let updatedList;
			if (modalMode === "create") updatedList = [...currentList.filter((p) => p.id !== cleanSlug), newPlanObj];
			else updatedList = currentList.map((p) => p.id === planId ? {
				...p,
				...newPlanObj
			} : p);
			updateLocalPlansStorage(updatedList);
			toast.success(modalMode === "create" ? `Tier paket baru '${planName}' berhasil ditambahkan!` : `Paket '${planName}' berhasil diperbarui!`);
			setPlanModalOpen(false);
			dispatchMembershipPlansUpdated();
			qc.invalidateQueries({ queryKey: ["admin-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["user-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["landing-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["modal-membership-plans"] });
		} catch (err) {
			console.error(err);
			toast.error(err.message || "Gagal menyimpan paket membership.");
		} finally {
			setIsSaving(false);
		}
	};
	const handleTogglePlanActive = async (plan) => {
		const nextState = !plan.is_active;
		try {
			try {
				await supabase.from("membership_plans").update({ is_active: nextState }).eq("id", plan.id);
			} catch (e) {
				console.warn("Supabase toggle plan fallback:", e);
			}
			const updatedList = (plans ? [...plans] : []).map((p) => p.id === plan.id ? {
				...p,
				is_active: nextState
			} : p);
			updateLocalPlansStorage(updatedList);
			toast.success(`Paket ${plan.name} sekarang ${nextState ? "Aktif (Tampil di User)" : "Non-Aktif (Tersembunyi)"}`);
			dispatchMembershipPlansUpdated();
			qc.invalidateQueries({ queryKey: ["admin-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["user-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["landing-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["modal-membership-plans"] });
		} catch (err) {
			toast.error("Gagal mengubah status aktif paket.");
		}
	};
	const handleDeletePlan = async (plan) => {
		if (!confirm(`Apakah Anda yakin ingin menghapus tier paket '${plan.name}'?`)) return;
		try {
			try {
				await supabase.from("membership_plans").delete().eq("id", plan.id);
			} catch (e) {
				console.warn("Supabase delete plan fallback:", e);
			}
			const updatedList = (plans ? [...plans] : []).filter((p) => p.id !== plan.id);
			updateLocalPlansStorage(updatedList);
			toast.success(`Tier paket '${plan.name}' berhasil dihapus.`);
			dispatchMembershipPlansUpdated();
			qc.invalidateQueries({ queryKey: ["admin-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["user-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["landing-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["modal-membership-plans"] });
		} catch (err) {
			toast.error("Gagal menghapus paket.");
		}
	};
	const handleSeedDefaultPlans = async () => {
		try {
			const defaultPlans = [...DEFAULT_SEED_PLANS];
			try {
				for (const p of defaultPlans) await supabase.from("membership_plans").upsert(p, { onConflict: "id" });
			} catch (sbErr) {
				console.warn("Supabase membership_plans upsert notice:", sbErr);
			}
			updateLocalPlansStorage(defaultPlans);
			toast.success("Berhasil memuat 3 paket standar Teman Pulih!");
			setActiveTab("plans");
			dispatchMembershipPlansUpdated();
			qc.invalidateQueries({ queryKey: ["admin-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["user-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["landing-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["modal-membership-plans"] });
		} catch (err) {
			console.error(err);
			toast.error("Gagal memuat paket standar: " + (err.message || err.toString()));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/70 pb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display text-xl font-bold text-foreground flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-5 w-5 text-primary" }), "Manajemen Membership & Log Transaksi Finansial"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-0.5",
					children: "Kelola tier paket subscription yang tampil di dashboard user dan pantau arus pembayaran via Mayar.id."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 bg-muted p-1 rounded-full text-xs font-semibold self-start sm:self-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActiveTab("transactions"),
						className: `rounded-full px-4 py-1.5 transition flex items-center gap-1.5 ${activeTab === "transactions" ? "bg-card text-foreground shadow-sm font-bold" : "text-muted-foreground hover:text-foreground"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-3.5 w-3.5" }),
							" Log Transaksi (",
							transactions?.length || 0,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActiveTab("plans"),
						className: `rounded-full px-4 py-1.5 transition flex items-center gap-1.5 ${activeTab === "plans" ? "bg-card text-foreground shadow-sm font-bold" : "text-muted-foreground hover:text-foreground"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5 text-amber-500" }),
							" Paket Pricing Tier (",
							plans?.length || 0,
							")"
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-border/70 bg-card p-4 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-semibold text-muted-foreground flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-3.5 w-3.5 text-emerald-500" }), " Total Omset Sukses"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-lg sm:text-xl font-bold text-emerald-600",
							children: formatRupiah(totalPaidRevenue)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-border/70 bg-card p-4 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-semibold text-muted-foreground flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-primary" }), " Transaksi Paid"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-display text-lg sm:text-xl font-bold text-foreground",
							children: [totalPaidCount, " Transaksi"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-border/70 bg-card p-4 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-semibold text-muted-foreground flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5 text-amber-500" }), " Pending Payment"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-display text-lg sm:text-xl font-bold text-amber-600",
							children: [pendingCount, " Transaksi"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-border/70 bg-card p-4 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-semibold text-muted-foreground flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-3.5 w-3.5 text-purple-500" }), " Tier Paket Aktif"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-display text-lg sm:text-xl font-bold text-foreground",
							children: [plans?.filter((p) => p.is_active).length || 0, " Tier Publik"]
						})]
					})
				]
			}),
			activeTab === "transactions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-muted/40 p-3 rounded-2xl border border-border/60",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex-1 max-w-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Cari user, email, atau ID transaksi...",
							value: searchQuery,
							onChange: (e) => setSearchQuery(e.target.value),
							className: "pl-9 bg-card rounded-xl text-xs"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted-foreground font-semibold flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Funnel, { className: "h-3.5 w-3.5 text-primary" }), " Filter:"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: statusFilter,
								onChange: (e) => setStatusFilter(e.target.value),
								className: "rounded-xl border border-border/70 bg-card px-3 py-1.5 font-semibold text-xs text-foreground outline-none",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "Semua Status"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "paid",
										children: "Paid (Sukses)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "pending",
										children: "Pending"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "failed",
										children: "Failed / Expired"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: typeFilter,
								onChange: (e) => setTypeFilter(e.target.value),
								className: "rounded-xl border border-border/70 bg-card px-3 py-1.5 font-semibold text-xs text-foreground outline-none",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "Semua Tipe Transaksi"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "membership",
										children: "Membership Subscription"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "consultation_1on1",
										children: "Konsultasi Privat 1-on-1"
									})
								]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl border border-border/70 bg-card overflow-hidden shadow-xs",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-left text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "bg-muted/50 border-b border-border/70 text-muted-foreground uppercase font-bold",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "p-3.5",
										children: "User & Email"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "p-3.5",
										children: "Item & Reference ID"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "p-3.5",
										children: "Nominal"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "p-3.5",
										children: "Gateway"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "p-3.5",
										children: "Status"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "p-3.5",
										children: "Tgl Dibuat / Expired Tier"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "p-3.5 text-right",
										children: "Aksi"
									})
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
								className: "divide-y divide-border/60",
								children: loadingTxns ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 7,
									className: "p-8 text-center text-muted-foreground font-semibold",
									children: "Memuat data riwayat transaksi..."
								}) }) : !filteredTransactions?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 7,
									className: "p-8 text-center text-muted-foreground",
									children: "Belum ada riwayat transaksi yang sesuai."
								}) }) : filteredTransactions.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "hover:bg-muted/30 transition",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-3.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-bold text-foreground",
													children: t.profiles?.full_name || "User Teman Pulih"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-muted-foreground",
													children: t.profiles?.email || "-"
												}),
												t.profiles?.tier_plan && t.profiles.tier_plan !== "free" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-semibold mt-0.5",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-1.5 py-0.5",
														children: [
															"Tier: ",
															t.profiles.tier_plan.toUpperCase(),
															t.profiles.tier_expires_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · Exp: ", new Date(t.profiles.tier_expires_at).toLocaleDateString("id-ID", {
																day: "numeric",
																month: "short",
																year: "numeric"
															})] })
														]
													})
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-3.5 font-semibold text-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5",
												children: [t.item_type === "membership" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5 text-amber-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-3.5 w-3.5 text-primary" }), t.item_type === "membership" ? "Paket Membership" : "1-on-1 Mentoring"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "block text-[11px] text-muted-foreground font-mono",
												children: ["Ref: ", t.reference_id]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3.5 font-bold text-primary",
											children: formatRupiah(t.amount)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3.5 uppercase font-semibold text-muted-foreground",
											children: t.payment_gateway
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3.5",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: `rounded-full px-2.5 py-0.5 text-[10px] font-bold inline-flex items-center gap-1 ${t.status === "paid" ? "bg-emerald-500/15 text-emerald-600" : t.status === "pending" ? "bg-amber-500/15 text-amber-600" : "bg-rose-500/15 text-rose-600"}`,
												children: [t.status === "paid" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3" }), t.status.toUpperCase()]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-3.5 text-muted-foreground text-[11px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block",
												children: new Date(t.created_at).toLocaleDateString("id-ID", {
													day: "numeric",
													month: "short",
													year: "numeric",
													hour: "2-digit",
													minute: "2-digit"
												})
											}), t.status === "paid" && t.paid_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "block text-emerald-600 font-semibold mt-0.5",
												children: ["Lunas: ", new Date(t.paid_at).toLocaleDateString("id-ID", {
													day: "numeric",
													month: "short",
													year: "numeric"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3.5 text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-end gap-1.5",
												children: [
													t.mayar_payment_url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
														href: t.mayar_payment_url,
														target: "_blank",
														rel: "noreferrer",
														className: "inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20 hover:bg-amber-500/20",
														title: "Buka Link Pembayaran",
														children: ["Pay Link ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3" })]
													}),
													t.status === "pending" && t.item_type === "membership" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														disabled: verifyingTxId === t.id,
														onClick: () => void handleAdminVerifyPaid(t),
														className: "h-7 text-[10px] px-2 rounded-lg border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 cursor-pointer",
														title: "Verifikasi sebagai Lunas & Aktifkan Tier",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3 mr-1" }), verifyingTxId === t.id ? "Memproses..." : "Verifikasi Lunas"]
													}),
													t.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														onClick: () => void handleAdminCancelTransaction(t),
														className: "h-7 text-[10px] px-2 rounded-lg border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/15 cursor-pointer",
														title: "Batalkan Transaksi",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3 w-3 mr-1" }), " Batalkan"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "ghost",
														onClick: () => void handleAdminDeleteTransaction(t),
														className: "h-7 text-[10px] px-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 hover:text-rose-700 cursor-pointer",
														title: "Hapus Transaksi Permanen dari DB",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3 mr-1" }), " Hapus"]
													})
												]
											})
										})
									]
								}, t.id))
							})]
						})
					})
				})]
			}),
			activeTab === "plans" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-muted/30 p-4 rounded-2xl border border-border/60",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-sm font-bold text-foreground",
						children: "Daftar Pricing Tier Membership"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Setiap tier yang bertanda Aktif akan otomatis dirender di halaman Upgrade & Modal Pembayaran User."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							onClick: handleSeedDefaultPlans,
							className: "rounded-full text-xs font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5 mr-1 text-primary" }), " Reset / Muat Standar"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: handleOpenCreateModal,
							size: "sm",
							className: "rounded-full text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-1" }), " Tambah Tier Baru"]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-5 sm:grid-cols-3",
					children: loadingPlans ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground font-semibold col-span-3",
						children: "Memuat paket pricing..."
					}) : !plans?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "col-span-3 rounded-2xl border border-dashed p-8 text-center space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold text-muted-foreground",
							children: "Belum ada paket membership di database."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: handleSeedDefaultPlans,
							size: "sm",
							className: "rounded-full",
							children: "Muat Paket Standar Teman Pulih"
						})]
					}) : plans.map((plan) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `relative flex flex-col justify-between rounded-3xl border p-6 transition-all duration-200 ${plan.is_popular ? "border-primary bg-gradient-to-b from-primary/10 via-card to-card shadow-lg ring-1 ring-primary/40" : plan.is_active ? "border-border/80 bg-card shadow-xs" : "border-border/40 bg-muted/30 opacity-75"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 mb-3",
								children: [plan.badge ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "rounded-full bg-primary/15 text-primary px-3 py-0.5 text-[10px] font-bold inline-flex items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "h-3 w-3" }),
										" ",
										plan.badge
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] text-muted-foreground font-mono uppercase",
									children: ["ID: ", plan.id]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center gap-1.5",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `rounded-full px-2 py-0.5 text-[10px] font-bold ${plan.is_active ? "bg-emerald-500/15 text-emerald-600" : "bg-muted text-muted-foreground"}`,
										children: plan.is_active ? "Aktif" : "Draft"
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "font-display font-bold text-lg text-foreground flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: plan.name }), plan.is_popular && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-4 w-4 text-amber-500 fill-amber-500" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-muted-foreground font-mono",
										children: ["Slug: ", plan.id]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-0.5",
										children: [plan.original_price && plan.original_price > plan.price ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted-foreground line-through block",
											children: formatRupiah(plan.original_price)
										}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-display text-2xl font-extrabold text-foreground",
											children: [
												formatRupiah(plan.price),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs font-normal text-muted-foreground",
													children: [
														"/ ",
														plan.duration_days,
														" Hari"
													]
												})
											]
										})]
									}),
									plan.is_free_trial && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-500/10 px-2.5 py-0.5 rounded-full",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-3 w-3" }), " Trial Mode Available"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "border-t border-border/60 pt-3 space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-semibold text-muted-foreground",
											children: "Keuntungan / Benefit:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "text-xs space-y-1.5 text-muted-foreground",
											children: Array.isArray(plan.benefits) && plan.benefits.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "flex items-start gap-1.5 leading-snug",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-primary shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: b })]
											}, i))
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-5 border-t border-border/60 mt-4 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => handleTogglePlanActive(plan),
									className: "text-[11px] rounded-full px-3 py-1 font-semibold",
									children: plan.is_active ? "Sembunyikan" : "Publiskan"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										onClick: () => handleOpenEditModal(plan),
										className: "h-8 w-8 rounded-full",
										title: "Edit Tier",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pen, { className: "h-3.5 w-3.5 text-muted-foreground hover:text-foreground" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										onClick: () => handleDeletePlan(plan),
										className: "h-8 w-8 rounded-full hover:bg-rose-500/10 hover:text-rose-600",
										title: "Hapus Tier",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5 text-rose-500" })
									})]
								})]
							})
						]
					}, plan.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: planModalOpen,
				onOpenChange: setPlanModalOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md rounded-3xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
						className: "font-display text-lg font-bold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5 text-primary" }), modalMode === "create" ? "Tambah Pricing Tier Baru" : `Edit Tier (${planId})`]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						className: "text-xs",
						children: "Atur detail harga, durasi, dan keuntungan paket membership agar tampil selaras di dashboard user."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-3.5 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "font-semibold text-foreground",
									children: [
										"ID Slug Tier ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-rose-500",
											children: "*"
										}),
										":"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									placeholder: "contoh: starter, basic, premium, vip-gold",
									value: planId,
									onChange: (e) => setPlanId(e.target.value),
									disabled: modalMode === "edit",
									className: "rounded-xl mt-1 font-mono text-xs"
								}),
								modalMode === "create" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground mt-0.5",
									children: "ID unik identifier paket (huruf kecil, tanpa spasi)."
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "font-semibold text-foreground",
								children: [
									"Nama Paket ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-rose-500",
										children: "*"
									}),
									":"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								placeholder: "contoh: Premium VIP (1 Bulan)",
								value: planName,
								onChange: (e) => setPlanName(e.target.value),
								className: "rounded-xl mt-1"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-semibold text-foreground",
									children: "Harga Aktif (Rp):"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "number",
									value: planPrice,
									onChange: (e) => setPlanPrice(Number(e.target.value)),
									className: "rounded-xl mt-1 font-semibold text-primary"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-semibold text-foreground",
									children: "Harga Coret (Rp):"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "number",
									placeholder: "0 jika tidak ada",
									value: planOriginalPrice,
									onChange: (e) => setPlanOriginalPrice(Number(e.target.value)),
									className: "rounded-xl mt-1"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-semibold text-foreground",
									children: "Durasi (Hari):"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "number",
									value: planDays,
									onChange: (e) => setPlanDays(Number(e.target.value)),
									className: "rounded-xl mt-1"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-semibold text-foreground",
									children: "Tag Badge (opsional):"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									placeholder: "e.g. Paling Populer",
									value: planBadge,
									onChange: (e) => setPlanBadge(e.target.value),
									className: "rounded-xl mt-1"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2 bg-muted/40 p-3 rounded-2xl border border-border/60",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: planIsActive,
											onChange: (e) => setPlanIsActive(e.target.checked),
											className: "rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-[11px]",
											children: "Aktif / Publis"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: planIsPopular,
											onChange: (e) => setPlanIsPopular(e.target.checked),
											className: "rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-[11px]",
											children: "Highlight"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: planIsFreeTrial,
											onChange: (e) => setPlanIsFreeTrial(e.target.checked),
											className: "rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-[11px]",
											children: "Free Trial"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-foreground",
								children: "Daftar Benefit / Keuntungan (1 per baris):"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								placeholder: "Akses Live Chat AI 24/7\nSeluruh Modul Audio Premium\nAkses Komunitas Exclusive",
								value: planBenefitsText,
								onChange: (e) => setPlanBenefitsText(e.target.value),
								rows: 4,
								className: "rounded-xl mt-1 text-xs"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => void handleSavePlan(),
								disabled: isSaving,
								className: "w-full rounded-full py-5 font-semibold text-xs mt-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md",
								children: isSaving ? "Menyimpan Tier Paket..." : modalMode === "create" ? "Simpan & Publiskan Tier Baru" : "Simpan Perubahan Paket"
							})
						]
					})]
				})
			})
		]
	});
}
function timeSince(iso) {
	const diffMs = Date.now() - new Date(iso).getTime();
	const sec = Math.floor(diffMs / 1e3);
	if (sec < 60) return `${sec} detik lalu`;
	const min = Math.floor(sec / 60);
	if (min < 60) return `${min} menit lalu`;
	return `${Math.floor(min / 60)} jam lalu`;
}
function AIChatMonitoring() {
	const [selectedSessionId, setSelectedSessionId] = (0, import_react.useState)(null);
	const [presences, setPresences] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		const syncPresences = (realtimePresences) => {
			const mergedMap = /* @__PURE__ */ new Map();
			const local = getActivePresences();
			for (const p of local) if (p.userId) mergedMap.set(p.userId, p);
			if (realtimePresences && realtimePresences.length > 0) {
				for (const p of realtimePresences) if (p.userId) mergedMap.set(p.userId, p);
			}
			setPresences(Array.from(mergedMap.values()));
		};
		const unsubscribeRealtime = subscribeToConsultationPresence((rtPresences) => {
			syncPresences(rtPresences);
		});
		syncPresences();
		const localPollInterval = setInterval(() => {
			const local = getActivePresences();
			if (local.length > 0) setPresences((prev) => {
				const merged = new Map(prev.map((p) => [p.userId, p]));
				for (const p of local) if (p.userId) merged.set(p.userId, p);
				return Array.from(merged.values());
			});
		}, 1e3);
		const handleUpdate = () => syncPresences();
		window.addEventListener("teman_pulih_presence_updated", handleUpdate);
		window.addEventListener("storage", handleUpdate);
		return () => {
			unsubscribeRealtime();
			clearInterval(localPollInterval);
			window.removeEventListener("teman_pulih_presence_updated", handleUpdate);
			window.removeEventListener("storage", handleUpdate);
		};
	}, []);
	const { data: sessions, isLoading: loadingSessions, refetch: refetchSessions, isFetching } = useQuery({
		queryKey: ["admin-ai-sessions"],
		refetchInterval: 3e3,
		queryFn: async () => await fetchAllAISessions()
	});
	(0, import_react.useEffect)(() => {
		const unsubscribe = subscribeToRealtimeAIChats(() => void refetchSessions());
		return () => unsubscribe();
	}, [refetchSessions]);
	const presenceMap = /* @__PURE__ */ new Map();
	for (const p of presences) {
		if (p.sessionId) presenceMap.set(p.sessionId, p);
		if (p.userId) presenceMap.set(p.userId, p);
		if (p.userEmail) presenceMap.set(p.userEmail, p);
	}
	const liveCount = presences.length;
	const activePresence = presences.find((p) => p.sessionId === selectedSessionId || p.userId === selectedSessionId || p.userEmail === selectedSessionId);
	const selectedSession = sessions?.find((s) => s.id === selectedSessionId || selectedSessionId && s.user_id === selectedSessionId || activePresence && (s.user_id === activePresence.userId || s.profiles?.email && activePresence.userEmail && s.profiles.email.toLowerCase() === activePresence.userEmail.toLowerCase())) || (activePresence ? {
		id: activePresence.sessionId,
		user_id: activePresence.userId,
		title: "Sesi Live Konsultasi AI",
		created_at: activePresence.lastActiveAt || (/* @__PURE__ */ new Date()).toISOString(),
		profiles: {
			full_name: activePresence.userName,
			email: activePresence.userEmail,
			user_profile_summary: "Client sedang aktif berkonsultasi secara live saat ini."
		}
	} : sessions?.[0]);
	const { data: messages, isLoading: loadingMessages, refetch: refetchMessages } = useQuery({
		queryKey: [
			"admin-ai-messages",
			selectedSession?.id,
			selectedSession?.user_id,
			selectedSession?.profiles?.email
		],
		enabled: Boolean(selectedSession?.id || selectedSession?.user_id || selectedSession?.profiles?.email),
		refetchInterval: 1e3,
		queryFn: async () => {
			if (!selectedSession) return [];
			const extraKeys = [selectedSession.user_id || "", selectedSession.profiles?.email || ""].filter(Boolean);
			return await fetchAIMessagesForSession(selectedSession.id || selectedSession.user_id || "", extraKeys);
		}
	});
	(0, import_react.useEffect)(() => {
		const handleUpdate = () => void refetchMessages();
		window.addEventListener("teman_pulih_ai_chat_updated", handleUpdate);
		return () => window.removeEventListener("teman_pulih_ai_chat_updated", handleUpdate);
	}, [refetchMessages]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-bold text-foreground",
						children: "AI Agent Chat Monitoring & Client Profiling Insight"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2.5 py-0.5 rounded-full",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "h-3 w-3 animate-pulse" }), " Live Auto-Sync"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-0.5",
					children: "Pantau riwayat percakapan 1-on-1 AI Agent dengan client secara real-time dan tinjau memori profil masalah client."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => void refetchSessions(),
					disabled: isFetching,
					className: "rounded-full text-xs font-semibold gap-1.5 self-start sm:self-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}` }), "Refresh Data"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rounded-3xl border p-5 transition-all ${liveCount > 0 ? "border-emerald-400/50 bg-gradient-to-r from-emerald-500/10 via-emerald-400/5 to-transparent" : "border-border/50 bg-muted/20"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl font-bold text-sm ${liveCount > 0 ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30" : "bg-muted text-muted-foreground"}`,
						children: liveCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "h-4 w-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-sm text-foreground",
							children: liveCount > 0 ? `${liveCount} Pengguna Sedang Konsultasi Sekarang` : "Tidak Ada Sesi Live Saat Ini"
						}), liveCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "relative flex h-2.5 w-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-muted-foreground",
						children: liveCount > 0 ? "Heartbeat diperbarui setiap 10 detik dari perangkat client" : "Belum ada client yang membuka halaman Konsultasi AI saat ini"
					})] })]
				}), liveCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3",
					children: presences.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setSelectedSessionId(p.sessionId),
						className: "group text-left flex items-start gap-3 p-3.5 rounded-2xl bg-white/60 dark:bg-card/80 border border-emerald-400/30 hover:border-emerald-500/60 hover:shadow-md transition-all",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white font-bold text-sm",
							children: p.userName.charAt(0).toUpperCase()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-xs text-foreground truncate",
										children: p.userName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "shrink-0 flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40 px-1.5 py-0.5 rounded-full",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "relative flex h-1.5 w-1.5 mr-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" })]
										}), "Live"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-primary/80 font-medium truncate",
									children: p.userEmail
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-2.5 w-2.5" }),
										"Aktif ",
										timeSince(p.lastActiveAt)
									]
								})
							]
						})]
					}, p.sessionId))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-xs text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Semua sesi client sedang tidak aktif. Panel akan otomatis memperbarui saat ada client yang masuk." })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6 h-[620px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-4 rounded-3xl border border-border/70 bg-card p-4 flex flex-col overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "font-display font-bold text-sm text-foreground flex items-center gap-2 mb-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4 text-primary" }),
								"Sesi Chat AI Client (",
								sessions?.length || 0,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-1 overflow-y-auto space-y-2 pr-1",
							children: loadingSessions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground font-semibold p-4",
								children: "Memuat sesi..."
							}) : !sessions?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground p-4 text-center",
								children: "Belum ada sesi chat AI."
							}) : sessions.map((s) => {
								const isSelected = selectedSession?.id === s.id || Boolean(selectedSession?.user_id) && selectedSession?.user_id === s.user_id;
								const isLive = presenceMap.has(s.id) || Boolean(s.user_id) && presenceMap.has(s.user_id) || Boolean(s.profiles?.email) && presenceMap.has(s.profiles.email);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setSelectedSessionId(s.id),
									className: `w-full text-left p-3.5 rounded-2xl transition border ${isSelected ? "bg-primary-soft/40 border-primary text-foreground shadow-sm" : isLive ? "border-emerald-400/50 bg-emerald-50/50 dark:bg-emerald-900/10 text-foreground hover:border-emerald-500" : "border-border/60 hover:bg-muted/40 text-muted-foreground"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-bold text-xs text-foreground truncate",
												children: s.profiles?.full_name || s.profiles?.email || "Client"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 shrink-0 ml-1",
												children: [isLive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-0.5 text-[9px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40 px-1.5 py-0.5 rounded-full",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "relative flex h-1.5 w-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" })]
													}), "Live"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-muted-foreground",
													children: new Date(s.created_at).toLocaleDateString("id-ID", {
														day: "numeric",
														month: "short"
													})
												})]
											})]
										}),
										s.profiles?.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-primary/80 font-medium truncate mt-0.5",
											children: s.profiles.email
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] truncate mt-1 text-muted-foreground",
											children: s.title
										})
									]
								}, s.id);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-5 rounded-3xl border border-border/70 bg-card p-4 flex flex-col overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-b border-border/70 pb-3 mb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-display font-bold text-sm text-foreground flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "h-4 w-4 text-primary" }), " Percakapan Live Chat AI"]
								}), selectedSession && (presenceMap.has(selectedSession.id) || selectedSession.user_id && presenceMap.has(selectedSession.user_id) || selectedSession.profiles?.email && presenceMap.has(selectedSession.profiles.email)) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5 rounded-full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "relative flex h-1.5 w-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" })]
									}), "Sedang Online"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-muted-foreground",
								children: [
									"Client:",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: selectedSession?.profiles?.full_name || selectedSession?.profiles?.email || "-" }),
									" ",
									"(",
									selectedSession?.profiles?.email || "no-email",
									")"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-1 overflow-y-auto space-y-3 p-2 bg-muted/20 rounded-2xl",
							children: loadingMessages ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground font-semibold p-4",
								children: "Memuat percakapan..."
							}) : !messages?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground p-4 text-center",
								children: "Pilih sesi chat di sebelah kiri."
							}) : messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `flex gap-2.5 ${m.sender === "user" ? "justify-end" : "justify-start"}`,
								children: [m.sender === "assistant" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground text-[10px] font-bold",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "h-3.5 w-3.5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${m.sender === "user" ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-card border border-border/70 text-foreground rounded-tl-none"}`,
									children: m.content
								})]
							}, m.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-3 rounded-3xl border border-border/70 bg-card p-5 flex flex-col justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 border-b border-border/70 pb-3 mb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid h-8 w-8 place-items-center rounded-xl bg-primary/10 text-primary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display font-bold text-sm text-foreground",
								children: "Profil & Context Insight"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-muted-foreground",
								children: "Dirangkum Otomatis oleh AI"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs",
							children: [
								selectedSession && (presenceMap.has(selectedSession.id) || selectedSession.user_id && presenceMap.has(selectedSession.user_id) || selectedSession.profiles?.email && presenceMap.has(selectedSession.profiles.email)) && (() => {
									const p = presenceMap.get(selectedSession.id) || (selectedSession.user_id ? presenceMap.get(selectedSession.user_id) : void 0) || (selectedSession.profiles?.email ? presenceMap.get(selectedSession.profiles.email) : void 0);
									if (!p) return null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/30",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-bold text-emerald-700 dark:text-emerald-400 text-[11px] flex items-center gap-1.5 mb-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "relative flex h-2 w-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex rounded-full h-2 w-2 bg-emerald-500" })]
											}), "Sedang Aktif Konsultasi"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-muted-foreground flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-2.5 w-2.5" }),
												"Terakhir aktif: ",
												timeSince(p.lastActiveAt)
											]
										})]
									});
								})(),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-muted-foreground",
										children: "Nama & Email Client:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-foreground mt-0.5",
										children: selectedSession?.profiles?.full_name || selectedSession?.profiles?.email || "Client"
									}),
									selectedSession?.profiles?.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-primary font-medium mt-0.5",
										children: selectedSession.profiles.email
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-muted-foreground",
									children: "Ringkasan Masalah & Profil:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1.5 p-3 rounded-2xl bg-primary-soft/30 border border-primary/20 text-xs text-foreground leading-relaxed",
									children: selectedSession?.profiles?.user_profile_summary || /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "italic text-muted-foreground",
										children: "Belum ada profil emosional khusus yang terekstraksi."
									})
								})] })
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 pt-3 border-t border-border/70 text-[11px] text-muted-foreground flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartHandshake, { className: "h-4 w-4 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "AI Memory diperbarui secara otomatis setiap kali client berinteraksi." })]
						})]
					})
				]
			})
		]
	});
}
function AIKnowledgeBaseManager() {
	const qc = useQueryClient();
	const [modalOpen, setModalOpen] = (0, import_react.useState)(false);
	const [editingItem, setEditingItem] = (0, import_react.useState)(null);
	const [title, setTitle] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("Framework");
	const [content, setContent] = (0, import_react.useState)("");
	const { data: items, isLoading } = useQuery({
		queryKey: ["admin-ai-knowledge-base"],
		queryFn: async () => {
			const { data, error } = await supabase.from("ai_knowledge_base").select("*").order("updated_at", { ascending: false });
			if (error) throw error;
			return data;
		}
	});
	const handleSave = async () => {
		if (!title.trim() || !content.trim()) {
			toast.error("Judul dan isi panduan wajib diisi.");
			return;
		}
		const payload = {
			title: title.trim(),
			category: category.trim(),
			content: content.trim(),
			is_active: true,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		if (editingItem) {
			const { error } = await supabase.from("ai_knowledge_base").update(payload).eq("id", editingItem.id);
			if (error) {
				toast.error("Gagal memperbarui panduan.");
				return;
			}
			toast.success("Panduan AI berhasil diperbarui!");
		} else {
			const { error } = await supabase.from("ai_knowledge_base").insert(payload);
			if (error) {
				toast.error("Gagal menambahkan panduan.");
				return;
			}
			toast.success("Panduan AI baru berhasil ditambahkan!");
		}
		setModalOpen(false);
		setEditingItem(null);
		qc.invalidateQueries({ queryKey: ["admin-ai-knowledge-base"] });
	};
	const handleDelete = async (id) => {
		if (!confirm("Hapus panduan AI ini?")) return;
		const { error } = await supabase.from("ai_knowledge_base").delete().eq("id", id);
		if (error) {
			toast.error("Gagal menghapus.");
			return;
		}
		toast.success("Panduan berhasil dihapus.");
		qc.invalidateQueries({ queryKey: ["admin-ai-knowledge-base"] });
	};
	const handleToggleActive = async (item) => {
		const { error } = await supabase.from("ai_knowledge_base").update({ is_active: !item.is_active }).eq("id", item.id);
		if (error) {
			toast.error("Gagal mengubah status aktif.");
			return;
		}
		qc.invalidateQueries({ queryKey: ["admin-ai-knowledge-base"] });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-bold text-foreground",
					children: "AI Knowledge Base & Training Center"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Kelola pedoman R.A.S.A framework, aturan empati, dan batasan instruksi agar AI Agent semakin cerdas."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => {
						setEditingItem(null);
						setTitle("");
						setCategory("Framework");
						setContent("");
						setModalOpen(true);
					},
					className: "rounded-full text-xs font-semibold shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), " Tambah Panduan Baru"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground font-semibold",
					children: "Memuat knowledge base..."
				}) : !items?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground col-span-2 text-center p-6",
					children: "Belum ada data panduan AI. Silakan tambahkan panduan pertama."
				}) : items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl border border-border/70 bg-card p-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid h-9 w-9 place-items-center rounded-2xl bg-primary/10 text-primary",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-4.5 w-4.5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-bold text-muted-foreground",
									children: item.category
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display font-bold text-base text-foreground mt-0.5",
									children: item.title
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									onClick: () => {
										setEditingItem(item);
										setTitle(item.title);
										setCategory(item.category);
										setContent(item.content);
										setModalOpen(true);
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pen, { className: "h-4 w-4 text-muted-foreground" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									onClick: () => void handleDelete(item.id),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-rose-500" })
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-3.5 rounded-2xl bg-muted/30 border border-border/60 text-xs leading-relaxed text-foreground whitespace-pre-wrap",
							children: item.content
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] text-muted-foreground",
								children: ["Diperbarui: ", new Date(item.updated_at).toLocaleDateString("id-ID")]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => void handleToggleActive(item),
								className: `rounded-full px-3 py-1 text-[10px] font-bold transition ${item.is_active ? "bg-emerald-500/15 text-emerald-600" : "bg-muted text-muted-foreground"}`,
								children: item.is_active ? "● Aktif" : "○ Non-Aktif"
							})]
						})
					]
				}, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: modalOpen,
				onOpenChange: setModalOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-lg rounded-3xl p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "font-display text-lg font-bold",
						children: editingItem ? "Edit Panduan AI" : "Tambah Panduan AI Baru"
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-3 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-muted-foreground",
								children: "Judul Panduan:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: title,
								onChange: (e) => setTitle(e.target.value),
								placeholder: "misal: R.A.S.A Framework Coaching",
								className: "rounded-xl mt-1"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-muted-foreground",
								children: "Kategori:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: category,
								onChange: (e) => setCategory(e.target.value),
								placeholder: "Framework / Guideline / Directives",
								className: "rounded-xl mt-1"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-muted-foreground",
								children: "Isi Panduan / Prompt System:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								value: content,
								onChange: (e) => setContent(e.target.value),
								rows: 6,
								placeholder: "Tuliskan instruksi sistem AI...",
								className: "rounded-xl mt-1"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => void handleSave(),
								className: "w-full rounded-full py-5 font-semibold mt-2",
								children: "Simpan Panduan Knowledge Base"
							})
						]
					})]
				})
			})
		]
	});
}
function DiscoveryCMSManager() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-3xl border border-primary/20 bg-gradient-to-r from-primary/10 via-card to-accent/10 p-5 shadow-sm",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-5 w-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-bold text-foreground",
					children: "Discovery & Healing Materials CMS"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Kelola materi pembelajaran, kategorisasi topik, opsi kondisi emosional, pertanyaan populer, serta relasi rekomendasi (Multi-Mapping)."
				})] })]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			defaultValue: "materials",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
					className: "grid w-full grid-cols-3 rounded-full bg-muted/60 p-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "materials",
							className: "rounded-full text-xs font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "mr-2 h-3.5 w-3.5" }), " Pengelola Materi & Media"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "conditions",
							className: "rounded-full text-xs font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-2 h-3.5 w-3.5" }), " Master Kondisi (Metode 1)"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "questions",
							className: "rounded-full text-xs font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "mr-2 h-3.5 w-3.5" }), " Master Pertanyaan (Metode 3)"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "materials",
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaterialsTabManager, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "conditions",
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConditionsTabManager, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "questions",
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionsTabManager, {})
				})
			]
		})]
	});
}
function MaterialsTabManager() {
	const qc = useQueryClient();
	const [modalOpen, setModalOpen] = (0, import_react.useState)(false);
	const [editingItem, setEditingItem] = (0, import_react.useState)(null);
	const [deleteConfirmId, setDeleteConfirmId] = (0, import_react.useState)(null);
	const [searchFilter, setSearchFilter] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)({
		title: "",
		slug: "",
		content_body: "",
		media_url: "",
		is_premium: true,
		category_id: "",
		selectedConditionIds: [],
		selectedQuestionIds: []
	});
	const materialsQuery = useQuery({
		queryKey: ["admin-materials-list"],
		queryFn: async () => {
			const { data, error } = await supabase.from("materials").select("*, category:material_categories(*)").order("created_at", { ascending: false });
			if (error) throw error;
			return data;
		}
	});
	const categoriesQuery = useQuery({
		queryKey: ["admin-material-categories"],
		queryFn: fetchMaterialCategories
	});
	const conditionsQuery = useQuery({
		queryKey: ["admin-user-conditions"],
		queryFn: fetchUserConditions
	});
	const questionsQuery = useQuery({
		queryKey: ["admin-discovery-questions"],
		queryFn: fetchDiscoveryQuestions
	});
	const openAddModal = () => {
		setEditingItem(null);
		setForm({
			title: "",
			slug: "",
			content_body: "",
			media_url: "",
			is_premium: true,
			category_id: categoriesQuery.data?.[0]?.id || "",
			selectedConditionIds: [],
			selectedQuestionIds: []
		});
		setModalOpen(true);
	};
	const openEditModal = async (item) => {
		setEditingItem(item);
		const { data: mappings } = await supabase.from("material_mappings").select("*").eq("material_id", item.id);
		const conditionIds = (mappings || []).filter((m) => m.condition_id).map((m) => m.condition_id);
		const questionIds = (mappings || []).filter((m) => m.question_id).map((m) => m.question_id);
		setForm({
			title: item.title,
			slug: item.slug,
			content_body: item.content_body,
			media_url: item.media_url || "",
			is_premium: item.is_premium,
			category_id: item.category_id || categoriesQuery.data?.[0]?.id || "",
			selectedConditionIds: conditionIds,
			selectedQuestionIds: questionIds
		});
		setModalOpen(true);
	};
	const handleTitleChange = (val) => {
		const slugified = val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
		setForm((prev) => ({
			...prev,
			title: val,
			slug: editingItem ? prev.slug : slugified
		}));
	};
	const toggleConditionId = (id) => {
		setForm((prev) => ({
			...prev,
			selectedConditionIds: prev.selectedConditionIds.includes(id) ? prev.selectedConditionIds.filter((item) => item !== id) : [...prev.selectedConditionIds, id]
		}));
	};
	const toggleQuestionId = (id) => {
		setForm((prev) => ({
			...prev,
			selectedQuestionIds: prev.selectedQuestionIds.includes(id) ? prev.selectedQuestionIds.filter((item) => item !== id) : [...prev.selectedQuestionIds, id]
		}));
	};
	const saveMaterial = async () => {
		if (!form.title.trim() || !form.content_body.trim()) {
			toast.error("Judul dan isi materi tidak boleh kosong.");
			return;
		}
		try {
			const slugToUse = form.slug.trim() || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
			let materialId = editingItem?.id;
			if (editingItem) {
				const { error } = await supabase.from("materials").update({
					title: form.title,
					slug: slugToUse,
					content_body: form.content_body,
					media_url: form.media_url || null,
					is_premium: form.is_premium,
					category_id: form.category_id || null
				}).eq("id", editingItem.id);
				if (error) throw error;
			} else {
				const { data, error } = await supabase.from("materials").insert({
					title: form.title,
					slug: slugToUse,
					content_body: form.content_body,
					media_url: form.media_url || null,
					is_premium: form.is_premium,
					category_id: form.category_id || null
				}).select("id").single();
				if (error) throw error;
				materialId = data.id;
			}
			if (materialId) {
				await supabase.from("material_mappings").delete().eq("material_id", materialId);
				const newMappings = [];
				form.selectedConditionIds.forEach((condId) => {
					newMappings.push({
						material_id: materialId,
						condition_id: condId,
						question_id: null
					});
				});
				form.selectedQuestionIds.forEach((qId) => {
					newMappings.push({
						material_id: materialId,
						condition_id: null,
						question_id: qId
					});
				});
				if (newMappings.length > 0) {
					const { error: mapErr } = await supabase.from("material_mappings").insert(newMappings);
					if (mapErr) console.warn("Warning inserting mappings:", mapErr);
				}
			}
			toast.success(editingItem ? "Materi berhasil diperbarui." : "Materi baru berhasil ditambahkan.");
			setModalOpen(false);
			qc.invalidateQueries({ queryKey: ["admin-materials-list"] });
			qc.invalidateQueries({ queryKey: ["discovery-materials-condition"] });
			qc.invalidateQueries({ queryKey: ["discovery-materials-category"] });
			qc.invalidateQueries({ queryKey: ["discovery-materials-question"] });
		} catch (err) {
			toast.error(err.message || "Gagal menyimpan materi.");
		}
	};
	const deleteMaterial = async (id) => {
		try {
			const { error } = await supabase.from("materials").delete().eq("id", id);
			if (error) throw error;
			toast.success("Materi berhasil dihapus.");
			setDeleteConfirmId(null);
			qc.invalidateQueries({ queryKey: ["admin-materials-list"] });
		} catch (err) {
			toast.error(err.message || "Gagal menghapus materi.");
		}
	};
	const filteredMaterials = (materialsQuery.data || []).filter((m) => m.title.toLowerCase().includes(searchFilter.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-card p-4 border border-border/70",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative w-full sm:w-72",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "text",
						value: searchFilter,
						onChange: (e) => setSearchFilter(e.target.value),
						placeholder: "Cari materi...",
						className: "pl-9 text-xs rounded-xl"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: openAddModal,
					className: "w-full sm:w-auto rounded-xl text-xs font-bold gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Tambah Materi Baru"]
				})]
			}),
			materialsQuery.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "py-12 text-center text-xs text-muted-foreground font-semibold flex items-center justify-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 animate-spin text-primary" }), " Memuat daftar materi..."]
			}) : !filteredMaterials.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-3xl border border-dashed border-border/80 bg-card p-8 text-center text-xs text-muted-foreground",
				children: "Belum ada materi pembelajaran yang dibuat."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 gap-3",
				children: filteredMaterials.map((mat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary",
									children: mat.category?.name || "Uncategorized"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `rounded-full px-2 py-0.5 text-[10px] font-bold ${mat.is_premium ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" : "bg-emerald-500/15 text-emerald-600"}`,
									children: mat.is_premium ? "Premium Only" : "Free Access"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-sm font-bold text-foreground",
								children: mat.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground line-clamp-1",
								children: mat.content_body
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 self-end sm:self-center shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							onClick: () => openEditModal(mat),
							className: "rounded-xl text-xs font-semibold gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-3.5 w-3.5" }), " Edit & Mapping"]
						}), deleteConfirmId === mat.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "destructive",
								size: "sm",
								onClick: () => deleteMaterial(mat.id),
								className: "rounded-xl text-xs font-bold px-2 py-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), " Ya"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => setDeleteConfirmId(null),
								className: "rounded-xl text-xs px-2 py-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" }), " Batal"]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => setDeleteConfirmId(mat.id),
							className: "rounded-xl text-xs text-destructive hover:bg-destructive/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
						})]
					})]
				}, mat.id))
			}),
			modalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border/80 bg-card p-6 shadow-2xl space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-border/60 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-base font-bold",
								children: editingItem ? "Edit Materi & Discovery Mapping" : "Tambah Materi Baru"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setModalOpen(false),
								className: "rounded-full bg-muted p-2 text-muted-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "font-bold text-foreground",
											children: "Judul Materi"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "text",
											value: form.title,
											onChange: (e) => handleTitleChange(e.target.value),
											placeholder: "Contoh: Pertolongan Pertama 24 Jam Usai Dikhianati",
											className: "rounded-xl text-xs"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "font-bold text-foreground",
											children: "Slug URL (Unik)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "text",
											value: form.slug,
											onChange: (e) => setForm((p) => ({
												...p,
												slug: e.target.value
											})),
											placeholder: "pertolongan-pertama-24-jam",
											className: "rounded-xl text-xs"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "font-bold text-foreground",
											children: "Kategori Topik (Metode 2)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: form.category_id,
											onChange: (e) => setForm((p) => ({
												...p,
												category_id: e.target.value
											})),
											className: "w-full rounded-xl border border-input bg-background p-2.5 text-xs font-semibold",
											children: (categoriesQuery.data || []).map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: cat.id,
												children: [
													cat.emoji,
													" ",
													cat.name
												]
											}, cat.id))
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "font-bold text-foreground",
											children: "Status Akses (Paywall)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: form.is_premium ? "premium" : "free",
											onChange: (e) => setForm((p) => ({
												...p,
												is_premium: e.target.value === "premium"
											})),
											className: "w-full rounded-xl border border-input bg-background p-2.5 text-xs font-semibold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "premium",
												children: "🔒 Khusus Premium (Locked for Free)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "free",
												children: "🌐 Gratis untuk Semua User"
											})]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-bold text-foreground",
										children: "Media URL Pendamping (YouTube / Google Drive / MP3)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "text",
										value: form.media_url,
										onChange: (e) => setForm((p) => ({
											...p,
											media_url: e.target.value
										})),
										placeholder: "https://www.youtube.com/watch?v=... atau link mp3",
										className: "rounded-xl text-xs"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-bold text-foreground",
										children: "Isi Artikel / Panduan Pemulihan (Markdown / Text)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										rows: 6,
										value: form.content_body,
										onChange: (e) => setForm((p) => ({
											...p,
											content_body: e.target.value
										})),
										placeholder: "Tuliskan panduan pemulihan lengkap...",
										className: "rounded-xl text-xs font-mono"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
											className: "font-display text-xs font-bold text-primary flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "h-4 w-4" }), " Multi-Mapping Assignment (Discovery Recommendation Engine)"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-muted-foreground",
											children: "Petakan materi ini agar otomatis direkomendasikan saat pengguna memilih kondisi emosional tertentu (Metode 1) atau mengeklik pertanyaan populer (Metode 3)."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-1 md:grid-cols-2 gap-4 pt-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-bold text-foreground text-[11px] uppercase tracking-wider",
													children: "Hubungkan ke Kondisi saat Ini (Metode 1):"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "max-h-48 overflow-y-auto space-y-1.5 rounded-xl border border-border/70 bg-card p-2",
													children: (conditionsQuery.data || []).map((cond) => {
														const checked = form.selectedConditionIds.includes(cond.id);
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															onClick: () => toggleConditionId(cond.id),
															className: `flex items-center gap-2 rounded-lg p-1.5 cursor-pointer text-[11px] font-semibold transition ${checked ? "bg-primary/10 text-primary" : "hover:bg-muted"}`,
															children: [checked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareCheckBig, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "h-3.5 w-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																cond.emoji,
																" ",
																cond.label_text
															] })]
														}, cond.id);
													})
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-bold text-foreground text-[11px] uppercase tracking-wider",
													children: "Hubungkan ke Pertanyaan Populer (Metode 3):"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "max-h-48 overflow-y-auto space-y-1.5 rounded-xl border border-border/70 bg-card p-2",
													children: (questionsQuery.data || []).map((q) => {
														const checked = form.selectedQuestionIds.includes(q.id);
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															onClick: () => toggleQuestionId(q.id),
															className: `flex items-center gap-2 rounded-lg p-1.5 cursor-pointer text-[11px] font-semibold transition ${checked ? "bg-primary/10 text-primary" : "hover:bg-muted"}`,
															children: [checked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareCheckBig, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "h-3.5 w-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																"\"",
																q.question_text,
																"\""
															] })]
														}, q.id);
													})
												})]
											})]
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-end gap-2 border-t border-border/60 pt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => setModalOpen(false),
								className: "rounded-xl text-xs",
								children: "Batal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: saveMaterial,
								className: "rounded-xl text-xs font-bold",
								children: "Simpan & Update Discovery"
							})]
						})
					]
				})
			})
		]
	});
}
function ConditionsTabManager() {
	const qc = useQueryClient();
	const [form, setForm] = (0, import_react.useState)({
		emoji: "💔",
		label_text: "",
		order_index: 0
	});
	const [editingId, setEditingId] = (0, import_react.useState)(null);
	const query = useQuery({
		queryKey: ["admin-user-conditions"],
		queryFn: fetchUserConditions
	});
	const saveCondition = async () => {
		if (!form.label_text.trim()) return;
		try {
			if (editingId) {
				await supabase.from("user_conditions").update({
					emoji: form.emoji,
					label_text: form.label_text,
					order_index: form.order_index
				}).eq("id", editingId);
				toast.success("Opsi kondisi berhasil diperbarui.");
			} else {
				await supabase.from("user_conditions").insert({
					emoji: form.emoji,
					label_text: form.label_text,
					order_index: form.order_index
				});
				toast.success("Opsi kondisi baru berhasil ditambahkan.");
			}
			setForm({
				emoji: "💔",
				label_text: "",
				order_index: 0
			});
			setEditingId(null);
			qc.invalidateQueries({ queryKey: ["admin-user-conditions"] });
			qc.invalidateQueries({ queryKey: ["discovery-conditions"] });
		} catch (err) {
			toast.error(err.message || "Gagal menyimpan kondisi.");
		}
	};
	const deleteCondition = async (id) => {
		try {
			await supabase.from("user_conditions").delete().eq("id", id);
			toast.success("Kondisi berhasil dihapus.");
			qc.invalidateQueries({ queryKey: ["admin-user-conditions"] });
			qc.invalidateQueries({ queryKey: ["discovery-conditions"] });
		} catch (err) {
			toast.error(err.message || "Gagal menghapus.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-border/70 bg-card p-4 space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-display text-sm font-bold",
				children: editingId ? "Edit Opsi Kondisi" : "Tambah Opsi Kondisi Baru"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "text",
						value: form.emoji,
						onChange: (e) => setForm((p) => ({
							...p,
							emoji: e.target.value
						})),
						placeholder: "Emoji (misal 💔)",
						className: "rounded-xl text-xs sm:col-span-1"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "text",
						value: form.label_text,
						onChange: (e) => setForm((p) => ({
							...p,
							label_text: e.target.value
						})),
						placeholder: "Label Kondisi (misal: Baru mengetahui perselingkuhan)",
						className: "rounded-xl text-xs sm:col-span-2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: saveCondition,
						className: "rounded-xl text-xs font-bold sm:col-span-1",
						children: editingId ? "Update" : "Tambah"
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-border/70 bg-card p-4 space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
				className: "font-display text-xs font-bold text-muted-foreground uppercase tracking-wider",
				children: "Daftar Kondisi Emosional Terdaftar (Metode 1)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
				children: (query.data || []).map((cond) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between rounded-xl bg-muted/50 p-3 text-xs border border-border/60",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-lg",
							children: cond.emoji
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-foreground",
							children: cond.label_text
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setEditingId(cond.id);
								setForm({
									emoji: cond.emoji,
									label_text: cond.label_text,
									order_index: cond.order_index
								});
							},
							className: "rounded-lg p-1 text-muted-foreground hover:bg-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-3.5 w-3.5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => deleteCondition(cond.id),
							className: "rounded-lg p-1 text-destructive hover:bg-destructive/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
						})]
					})]
				}, cond.id))
			})]
		})]
	});
}
function QuestionsTabManager() {
	const qc = useQueryClient();
	const [questionText, setQuestionText] = (0, import_react.useState)("");
	const [editingId, setEditingId] = (0, import_react.useState)(null);
	const query = useQuery({
		queryKey: ["admin-discovery-questions"],
		queryFn: fetchDiscoveryQuestions
	});
	const saveQuestion = async () => {
		if (!questionText.trim()) return;
		try {
			if (editingId) {
				await supabase.from("questions_discovery").update({ question_text: questionText }).eq("id", editingId);
				toast.success("Pertanyaan berhasil diperbarui.");
			} else {
				await supabase.from("questions_discovery").insert({ question_text: questionText });
				toast.success("Pertanyaan baru berhasil ditambahkan.");
			}
			setQuestionText("");
			setEditingId(null);
			qc.invalidateQueries({ queryKey: ["admin-discovery-questions"] });
			qc.invalidateQueries({ queryKey: ["discovery-questions"] });
		} catch (err) {
			toast.error(err.message || "Gagal menyimpan pertanyaan.");
		}
	};
	const deleteQuestion = async (id) => {
		try {
			await supabase.from("questions_discovery").delete().eq("id", id);
			toast.success("Pertanyaan berhasil dihapus.");
			qc.invalidateQueries({ queryKey: ["admin-discovery-questions"] });
			qc.invalidateQueries({ queryKey: ["discovery-questions"] });
		} catch (err) {
			toast.error(err.message || "Gagal menghapus.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-border/70 bg-card p-4 space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-display text-sm font-bold",
				children: editingId ? "Edit Pertanyaan Populer" : "Tambah Pertanyaan Populer Baru"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "text",
					value: questionText,
					onChange: (e) => setQuestionText(e.target.value),
					placeholder: "Contoh: Kenapa saya masih menangis setiap hari?",
					className: "rounded-xl text-xs flex-1"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: saveQuestion,
					className: "rounded-xl text-xs font-bold shrink-0",
					children: editingId ? "Update" : "Tambah"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-border/70 bg-card p-4 space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
				className: "font-display text-xs font-bold text-muted-foreground uppercase tracking-wider",
				children: "Daftar Pertanyaan Populer (Metode 3)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: (query.data || []).map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between rounded-xl bg-muted/50 p-3 text-xs border border-border/60",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-bold text-foreground",
						children: [
							"\"",
							q.question_text,
							"\""
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setEditingId(q.id);
								setQuestionText(q.question_text);
							},
							className: "rounded-lg p-1 text-muted-foreground hover:bg-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-3.5 w-3.5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => deleteQuestion(q.id),
							className: "rounded-lg p-1 text-destructive hover:bg-destructive/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
						})]
					})]
				}, q.id))
			})]
		})]
	});
}
function AdminPage() {
	const { isAdmin, loading } = useAuth();
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = (0, import_react.useState)("overview");
	const [liveChats, setLiveChats] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const update = () => setLiveChats(getActivePresences().length);
		update();
		const id = setInterval(update, 5e3);
		const handler = () => update();
		window.addEventListener("teman_pulih_presence_updated", handler);
		return () => {
			clearInterval(id);
			window.removeEventListener("teman_pulih_presence_updated", handler);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!loading && !isAdmin) {
			toast.error("Akses Ditolak. Halaman ini hanya khusus untuk Admin / Pengelola.");
			navigate({
				to: "/app",
				replace: true
			});
		}
	}, [
		loading,
		isAdmin,
		navigate
	]);
	const usersCountQuery = useQuery({
		queryKey: ["admin-badge-users"],
		enabled: isAdmin,
		queryFn: async () => {
			const { count, error } = await supabase.from("profiles").select("id", {
				count: "exact",
				head: true
			});
			if (error) throw error;
			return count ?? 0;
		}
	});
	const leadsCountQuery = useQuery({
		queryKey: ["admin-badge-leads"],
		enabled: isAdmin,
		queryFn: async () => {
			try {
				const { count, error } = await supabase.from("consultation_bookings").select("id", {
					count: "exact",
					head: true
				}).eq("follow_up_status", "new");
				if (error) return 0;
				return count ?? 0;
			} catch (e) {
				return 0;
			}
		}
	});
	const postsCountQuery = useQuery({
		queryKey: ["admin-badge-posts"],
		enabled: isAdmin,
		queryFn: async () => {
			const { count, error } = await supabase.from("community_posts").select("id", {
				count: "exact",
				head: true
			});
			if (error) throw error;
			return count ?? 0;
		}
	});
	if (loading || !isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid min-h-[70vh] place-items-center text-sm font-semibold text-muted-foreground",
		children: "Memverifikasi otorisasi akses Admin…"
	});
	const counts = {
		users: usersCountQuery.data ?? 0,
		leads: leadsCountQuery.data ?? 0,
		posts: postsCountQuery.data ?? 0,
		liveChats
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AdminLayout, {
		activeTab,
		setActiveTab,
		counts,
		children: [
			activeTab === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardOverview, {}),
			activeTab === "users" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserDirectory, {}),
			activeTab === "discovery" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscoveryCMSManager, {}),
			activeTab === "leads" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConsultationBookingManager, {}),
			activeTab === "transactions" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MembershipTransactionManager, {}),
			activeTab === "ai-monitoring" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AIChatMonitoring, {}),
			activeTab === "ai-knowledge" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AIKnowledgeBaseManager, {}),
			activeTab === "cms" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CMSManager, {}),
			activeTab === "community" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommunityModeration, {})
		]
	});
}
//#endregion
export { AdminPage as component };
