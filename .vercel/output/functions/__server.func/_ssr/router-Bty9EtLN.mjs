import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as QueryClient } from "../_libs/@tanstack/query-core.mjs";
import { d as syncLatestUserMembership, i as createSsrRpc, l as notifyPaymentSuccessOnce, m as supabase, n as checkAndExpireUserMembership, p as validateAndCompleteMayarTransaction, r as createMayarTransaction, s as formatRupiah } from "./mayar-BcQ_5-xe.mjs";
import { c as HeadContent, d as createRouter, f as Outlet, g as Link, h as createRootRouteWithContext, j as redirect, m as createFileRoute, p as lazyRouteComponent, s as Scripts, v as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { n as QueryClientProvider, r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { a as DialogOverlay$1, i as DialogDescription$1, n as DialogClose, o as DialogPortal$1, r as DialogContent$1, s as DialogTitle$1, t as Dialog$1 } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { n as cn, t as Button } from "./button-DRsC1qZi.mjs";
import { C as Sparkles, F as QrCode, Ft as Building2, O as Send, Ot as CircleCheck, Pt as Calendar, Q as Lock, R as Phone, Rt as Bell, T as ShieldCheck, Y as MessageCircleHeart, ct as Heart, d as Users, h as TrendingUp, q as MessageCircle, r as X, s as Wallet, u as Video, ut as HeartHandshake, wt as Clock } from "../_libs/lucide-react.mjs";
import { a as Line, c as ResponsiveContainer, i as XAxis, l as Tooltip, n as LineChart, o as CartesianGrid, r as YAxis } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAuth-BRTRSVCO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var getEffectiveTier = (prof) => {
	if (!prof) return "free";
	const expiresAt = prof.tier_expires_at || prof.membership_expires_at;
	if (expiresAt && new Date(expiresAt) <= /* @__PURE__ */ new Date()) return "free";
	const tier = (prof.tier_plan || "").trim().toLowerCase();
	if (tier && tier !== "free") return tier;
	if (prof.membership_status === "premium") return "premium";
	return "free";
};
var AuthContext = (0, import_react.createContext)(void 0);
function AuthProvider({ children }) {
	const [session, setSession] = (0, import_react.useState)(null);
	const [profile, setProfile] = (0, import_react.useState)(null);
	const [isAdmin, setIsAdmin] = (0, import_react.useState)(false);
	const [isBanned, setIsBanned] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const loadProfile = async (userId) => {
		try {
			const { data: userData, error: userError } = await supabase.auth.getUser();
			if (userError || !userData?.user) {
				await supabase.auth.signOut().catch(() => {});
				setSession(null);
				setProfile(null);
				setIsAdmin(false);
				setIsBanned(false);
				return;
			}
			let [{ data: prof }, { data: roles }] = await Promise.all([supabase.from("profiles").select("*").eq("id", userId).maybeSingle(), supabase.from("user_roles").select("role").eq("user_id", userId)]);
			if (!prof && userData.user) {
				const u = userData.user;
				const newProf = {
					id: u.id,
					email: u.email || null,
					full_name: u.user_metadata?.full_name || (u.email ? u.email.split("@")[0] : "Teman"),
					membership_status: "free",
					is_banned: false
				};
				const { data: createdProf } = await supabase.from("profiles").upsert(newProf).select("*").maybeSingle();
				if (createdProf) prof = createdProf;
				const initialRole = "user";
				await supabase.from("user_roles").upsert({
					user_id: u.id,
					role: initialRole
				}, { onConflict: "user_id,role" });
				roles = [{ role: initialRole }];
			}
			const currentProfile = prof ?? null;
			if (currentProfile?.is_banned) {
				setIsBanned(true);
				await supabase.auth.signOut().catch(() => {});
				setSession(null);
				setProfile(null);
				setIsAdmin(false);
				return;
			}
			let finalProfile = currentProfile;
			if (currentProfile?.id && (currentProfile.tier_plan && currentProfile.tier_plan !== "free" || currentProfile.membership_status === "premium" || Boolean(currentProfile.tier_expires_at) || Boolean(currentProfile.membership_expires_at))) try {
				if (await checkAndExpireUserMembership(currentProfile.id)) {
					const { data: refreshedProf } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
					if (refreshedProf) finalProfile = refreshedProf;
				}
			} catch (e) {
				console.warn("[useAuth] Check expiry error:", e);
			}
			setProfile(finalProfile);
			const hasAdminRole = Boolean(roles?.some((r) => r.role === "admin"));
			setIsAdmin(hasAdminRole);
			setIsBanned(false);
		} catch (err) {
			console.error("[useAuth loadProfile Unexpected Error]", err);
		}
	};
	(0, import_react.useEffect)(() => {
		let active = true;
		supabase.auth.getSession().then(async ({ data }) => {
			if (!active) return;
			setSession(data.session);
			if (data.session?.user) await loadProfile(data.session.user.id);
		}).catch((err) => {
			console.error("[useAuth getSession Error]", err);
		}).finally(() => {
			if (active) setLoading(false);
		});
		const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
			setSession(newSession);
			if (event === "SIGNED_OUT") {
				setProfile(null);
				setIsAdmin(false);
				setIsBanned(false);
				return;
			}
			if (newSession?.user) setTimeout(() => {
				loadProfile(newSession.user.id);
			}, 0);
		});
		return () => {
			active = false;
			sub.subscription.unsubscribe();
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!session?.user?.id) return;
		const handleAutoSync = async () => {
			try {
				if (await syncLatestUserMembership(session.user.id)) await loadProfile(session.user.id);
			} catch (err) {
				console.warn("[Auto-Sync Error]", err);
			}
		};
		handleAutoSync();
		const handleFocus = () => {
			handleAutoSync();
		};
		const handleVisibility = () => {
			if (document.visibilityState === "visible") handleAutoSync();
		};
		window.addEventListener("focus", handleFocus);
		document.addEventListener("visibilitychange", handleVisibility);
		window.addEventListener("teman_pulih_membership_updated", handleFocus);
		const profileChannel = supabase.channel(`public-profiles-user-${session.user.id}`).on("postgres_changes", {
			event: "UPDATE",
			schema: "public",
			table: "profiles",
			filter: `id=eq.${session.user.id}`
		}, () => {
			loadProfile(session.user.id);
			window.dispatchEvent(new Event("teman_pulih_membership_updated"));
		}).subscribe();
		return () => {
			window.removeEventListener("focus", handleFocus);
			document.removeEventListener("visibilitychange", handleVisibility);
			window.removeEventListener("teman_pulih_membership_updated", handleFocus);
			supabase.removeChannel(profileChannel);
		};
	}, [session?.user?.id]);
	const refresh = async () => {
		if (session?.user) await loadProfile(session.user.id);
	};
	const signOut = async () => {
		await supabase.auth.signOut();
		setProfile(null);
		setIsAdmin(false);
		setIsBanned(false);
	};
	const tierPlan = getEffectiveTier(profile);
	const isPremium = tierPlan !== "free";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value: {
			session,
			user: session?.user ?? null,
			profile,
			isAdmin,
			isPremium,
			tierPlan,
			isBanned,
			loading,
			refresh,
			signOut
		},
		children
	});
}
function useAuth() {
	const ctx = (0, import_react.useContext)(AuthContext);
	if (!ctx) throw new Error("useAuth harus dipakai di dalam AuthProvider");
	return ctx;
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/textarea-DBn9CRiI.js
var Textarea = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
		className: cn("flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm", className),
		ref,
		...props
	});
});
Textarea.displayName = "Textarea";
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/communityComments-CNeIelPj.js
/**
* Fetch all community comments directly from Supabase.
* Attaches user profiles for display names.
*/
async function fetchCommunityComments() {
	const { data, error } = await supabase.from("community_comments").select("*").order("created_at", { ascending: true });
	if (error) {
		console.error("Failed to fetch community_comments:", error.message);
		return [];
	}
	const allComments = (data ?? []).map((c) => ({
		id: c.id,
		post_id: c.post_id,
		user_id: c.user_id,
		content: c.content,
		is_admin_reply: c.is_admin_reply ?? false,
		created_at: c.created_at
	}));
	const userIds = Array.from(new Set(allComments.map((c) => c.user_id).filter(Boolean)));
	if (userIds.length > 0) {
		const { data: profilesData } = await supabase.from("profiles").select("id, full_name, email").in("id", userIds);
		const profileMap = new Map(profilesData?.map((p) => [p.id, p]));
		for (const comment of allComments) if (comment.is_admin_reply) comment.profiles = {
			full_name: "Tim Teman Pulih (Admin)",
			email: "admin@temanpulih.com"
		};
		else comment.profiles = profileMap.get(comment.user_id) || null;
	}
	return allComments;
}
/**
* Send a community comment or admin reply directly to Supabase.
*/
async function sendCommunityComment(postId, userId, content, isAdminReply) {
	const { error } = await supabase.from("community_comments").insert({
		post_id: postId,
		user_id: userId,
		content,
		is_admin_reply: isAdminReply
	});
	if (error) {
		console.error("community_comments insert error:", error.message);
		return {
			success: false,
			error: error.message
		};
	}
	return { success: true };
}
/**
* Delete a comment by ID from community_comments table.
*/
async function deleteCommunityComment(commentId) {
	const { error } = await supabase.from("community_comments").delete().eq("id", commentId);
	if (error) {
		console.error("community_comments delete error:", error.message);
		return false;
	}
	return true;
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/input-DicJzR9-.js
var Input = import_react.forwardRef(({ className, type, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		type,
		className: cn("flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm", className),
		ref,
		...props
	});
});
Input.displayName = "Input";
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/dialog-QvoLaku2.js
var Dialog = Dialog$1;
var DialogPortal = DialogPortal$1;
var DialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay$1, {
	ref,
	className: cn("fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props
}));
DialogOverlay.displayName = DialogOverlay$1.displayName;
var DialogContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	})]
})] }));
DialogContent.displayName = DialogContent$1.displayName;
var DialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-1.5 text-center sm:text-left", className),
	...props
});
DialogHeader.displayName = "DialogHeader";
var DialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
DialogFooter.displayName = "DialogFooter";
var DialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
	ref,
	className: cn("text-lg font-semibold leading-none tracking-tight", className),
	...props
}));
DialogTitle.displayName = DialogTitle$1.displayName;
var DialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
DialogDescription.displayName = DialogDescription$1.displayName;
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-Bty9EtLN.js
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var styles_default = "/assets/styles-DJ5RTGN_.css";
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	const handleClearCacheAndReset = () => {
		try {
			localStorage.clear();
			sessionStorage.clear();
		} catch (e) {
			console.warn(e);
		}
		window.location.href = "/";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4 py-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "Terjadi Kendala Memuat Halaman"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Ada sedikit gangguan saat menyiapkan aplikasi di perangkat ini."
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 text-left rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-950 shadow-sm dark:bg-red-950/40 dark:border-red-800 dark:text-red-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-bold text-red-900 dark:text-red-300",
						children: "Pesan Kendala (Error):"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 font-mono text-[11px] leading-relaxed break-all whitespace-pre-wrap text-red-950 dark:text-red-200",
						children: error.message || String(error)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-col sm:flex-row items-center justify-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								router.invalidate();
								reset();
							},
							className: "w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:brightness-110",
							children: "Coba Lagi (Refresh)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: handleClearCacheAndReset,
							className: "w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted",
							children: "Bersihkan Cache & Reset Session"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/",
							className: "w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-input bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-accent",
							children: "Ke Beranda"
						})
					]
				})
			]
		})
	});
}
var Route$17 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover"
			},
			{ title: "Teman Pulih — Ruang Aman Pemulihan Emosional untuk Perempuan" },
			{
				name: "description",
				content: "Jurnal emosi terstruktur, SOS pertolongan pertama panik 24/7, dan 7-Day Healing Path. Aman, privat, dan terenkripsi."
			},
			{
				name: "author",
				content: "Teman Pulih"
			},
			{
				property: "og:title",
				content: "Teman Pulih — Ruang Aman Pemulihan Emosional untuk Perempuan"
			},
			{
				property: "og:description",
				content: "Jurnal emosi terstruktur, SOS pertolongan pertama panik 24/7, dan 7-Day Healing Path. Aman, privat, dan terenkripsi."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: "Teman Pulih — Ruang Aman Pemulihan Emosional untuk Perempuan"
			},
			{
				name: "twitter:description",
				content: "Jurnal emosi terstruktur, SOS pertolongan pertama panik 24/7, dan 7-Day Healing Path. Aman, privat, dan terenkripsi."
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "icon",
				href: "/favicon.ico",
				type: "image/x-icon"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$17.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {
			position: "top-center",
			richColors: true
		})] })
	});
}
var $$splitComponentImporter$12 = () => import("./routes-BeDMOrSO.mjs");
var Route$16 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "Teman Pulih — Ruang Aman Pemulihan Emosional untuk Perempuan" },
		{
			name: "description",
			content: "Jurnal emosi terstruktur, SOS pertolongan pertama panik 24/7, dan 7-Day Healing Path. Aman, privat, dan terenkripsi."
		},
		{
			property: "og:title",
			content: "Teman Pulih — Ruang Aman Pemulihan Emosional untuk Perempuan"
		},
		{
			property: "og:description",
			content: "Jurnal emosi terstruktur, SOS pertolongan pertama panik 24/7, dan 7-Day Healing Path. Aman, privat, dan terenkripsi."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./route-yZrKgvGQ.mjs");
var Route$15 = createFileRoute("/_authenticated")({
	ssr: false,
	beforeLoad: async () => {
		const { data, error } = await supabase.auth.getUser();
		if (error || !data.user) throw redirect({ to: "/auth" });
		return { user: data.user };
	},
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./auth-BBHLQPHe.mjs");
var Route$14 = createFileRoute("/auth")({
	ssr: false,
	head: () => ({ meta: [
		{ title: "Masuk atau Daftar — Teman Pulih" },
		{
			name: "description",
			content: "Masuk ke ruang aman Teman Pulih untuk jurnal emosi, SOS panik, dan Healing Path. Aman, privat, terenkripsi."
		},
		{
			property: "og:title",
			content: "Masuk atau Daftar — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Ruang aman pemulihan emosional untuk perempuan. Jurnal, SOS panik, dan Healing Path."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./reset-password-CVMLwqT-.mjs");
var Route$13 = createFileRoute("/reset-password")({
	ssr: false,
	head: () => ({ meta: [{ title: "Atur Ulang Kata Sandi — Teman Pulih" }, {
		name: "description",
		content: "Buat kata sandi baru untuk akun Teman Pulih kamu."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./admin-Bv_Ca2NK.mjs");
var Route$12 = createFileRoute("/_authenticated/admin")({
	head: () => ({ meta: [
		{ title: "Panel Admin (Back-Office) — Teman Pulih" },
		{
			name: "description",
			content: "Panel kelola konten, direktori pengguna, leads konseling privat, dan moderasi komunitas Teman Pulih."
		},
		{
			property: "og:title",
			content: "Panel Admin (Back-Office) — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Back-office pengelola & coach Teman Pulih."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./app-D3TcPkEZ.mjs");
var Route$11 = createFileRoute("/_authenticated/app")({
	head: () => ({ meta: [
		{ title: "Beranda Pemulihan — Teman Pulih" },
		{
			name: "description",
			content: "Dashboard harian: SOS penenangan, jurnal emosi, dan progres pemulihanmu."
		},
		{
			property: "og:title",
			content: "Beranda Pemulihan — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Dashboard harian pemulihan emosional kamu."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./discovery-BknGlwGF.mjs");
var Route$10 = createFileRoute("/_authenticated/discovery")({
	head: () => ({ meta: [
		{ title: "Penemuan Materi & Panduan Healing — Teman Pulih" },
		{
			name: "description",
			content: "Temukan materi pemulihan, panduan emosional, audio penenangan, dan jawaban krisis rumah tangga dengan cepat."
		},
		{
			property: "og:title",
			content: "Penemuan Materi & Panduan Healing — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Temukan jawaban & langkah pemulihan emosional Anda secara intuitif."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./healing-exWhWAfe.mjs");
var Route$9 = createFileRoute("/_authenticated/healing")({
	head: () => ({ meta: [
		{ title: "7-Day Healing Path — Teman Pulih" },
		{
			name: "description",
			content: "Modul pemulihan terstruktur tujuh hari untuk melepaskan luka dan menata diri."
		},
		{
			property: "og:title",
			content: "7-Day Healing Path — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Modul pemulihan terstruktur tujuh hari."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./jurnal-CKKstQag.mjs");
var Route$8 = createFileRoute("/_authenticated/jurnal")({
	head: () => ({ meta: [
		{ title: "Jurnal Emosi R.A.S.A — Teman Pulih" },
		{
			name: "description",
			content: "Tulis emosimu dengan panduan R.A.S.A: Rasakan, Akui, Selami, Alihkan."
		},
		{
			property: "og:title",
			content: "Jurnal Emosi R.A.S.A — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Panduan menulis emosi empat langkah yang menenangkan."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
/**
* Fetch all community posts directly from Supabase.
* All authenticated users can now read posts (RLS is open).
*/
async function fetchCommunityPosts() {
	const { data, error } = await supabase.from("community_posts").select("*").order("created_at", { ascending: false }).limit(200);
	if (error) {
		console.error("Failed to fetch community_posts:", error.message);
		return [];
	}
	return (data ?? []).map((p) => ({
		id: p.id,
		user_id: p.user_id,
		content: p.content,
		is_anonymous: p.is_anonymous ?? true,
		created_at: p.created_at
	}));
}
/**
* Send a new community post directly to Supabase.
* All authenticated users can now create posts (RLS is open).
*/
async function sendCommunityPost(userId, content, isAnonymous = true) {
	const { error } = await supabase.from("community_posts").insert({
		user_id: userId,
		content,
		is_anonymous: isAnonymous
	});
	if (error) {
		console.error("community_posts insert error:", error.message);
		return {
			success: false,
			error: error.message
		};
	}
	return { success: true };
}
/**
* Fetch all likes count and user liked status for community posts.
*/
async function fetchCommunityLikes(currentUserId) {
	const result = {};
	const { data, error } = await supabase.from("community_likes").select("post_id, user_id");
	if (error) {
		console.error("Failed to fetch community_likes:", error.message);
		return result;
	}
	if (data) for (const row of data) {
		if (!result[row.post_id]) result[row.post_id] = {
			count: 0,
			userLiked: false
		};
		result[row.post_id].count += 1;
		if (currentUserId && row.user_id === currentUserId) result[row.post_id].userLiked = true;
	}
	return result;
}
/**
* Toggle like/hug status for a community post.
*/
async function toggleCommunityLike(postId, userId, userLiked) {
	try {
		if (userLiked) {
			const { error } = await supabase.from("community_likes").delete().eq("post_id", postId).eq("user_id", userId);
			if (error) {
				console.error("community_likes delete error:", error.message);
				return {
					success: false,
					isLiked: true,
					error: error.message
				};
			}
			return {
				success: true,
				isLiked: false
			};
		} else {
			const { error } = await supabase.from("community_likes").insert({
				post_id: postId,
				user_id: userId
			});
			if (error) {
				console.error("community_likes insert error:", error.message);
				return {
					success: false,
					isLiked: false,
					error: error.message
				};
			}
			return {
				success: true,
				isLiked: true
			};
		}
	} catch (err) {
		return {
			success: false,
			isLiked: userLiked,
			error: err.message
		};
	}
}
var Route$7 = createFileRoute("/_authenticated/komunitas")({
	validateSearch: (search) => {
		return { postId: typeof search.postId === "string" ? search.postId : void 0 };
	},
	head: () => ({ meta: [
		{ title: "Dinding Dukungan Komunitas — Teman Pulih" },
		{
			name: "description",
			content: "Ruang berbagi anonim antar perempuan yang sedang pulih. Saling menguatkan tanpa dihakimi."
		},
		{
			property: "og:title",
			content: "Dinding Dukungan Komunitas — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Ruang berbagi anonim yang saling menguatkan."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: KomunitasPage
});
function KomunitasPage() {
	const { isAdmin, user } = useAuth();
	const targetPostId = Route$7.useSearch()?.postId;
	const qc = useQueryClient();
	const [content, setContent] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [activeCommentPostId, setActiveCommentPostId] = (0, import_react.useState)(null);
	const [commentInputMap, setCommentInputMap] = (0, import_react.useState)({});
	const [submittingCommentPostId, setSubmittingCommentPostId] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (targetPostId) {
			setActiveCommentPostId(targetPostId);
			const timer = setTimeout(() => {
				const el = document.getElementById(`post-${targetPostId}`);
				if (el) el.scrollIntoView({
					behavior: "smooth",
					block: "center"
				});
			}, 400);
			return () => clearTimeout(timer);
		}
	}, [targetPostId]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		const channel = supabase.channel("app-community-realtime").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "community_posts"
		}, () => {
			qc.invalidateQueries({ queryKey: ["community-posts"] });
		}).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "community_comments"
		}, () => {
			qc.invalidateQueries({ queryKey: ["community-comments"] });
		}).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "community_likes"
		}, () => {
			qc.invalidateQueries({ queryKey: ["community-likes"] });
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [user, qc]);
	const { data: rawPosts, isLoading } = useQuery({
		queryKey: ["community-posts"],
		enabled: !!user,
		queryFn: async () => {
			return await fetchCommunityPosts();
		}
	});
	const commentsQuery = useQuery({
		queryKey: ["community-comments"],
		enabled: !!user,
		queryFn: async () => {
			return await fetchCommunityComments();
		}
	});
	const likesQuery = useQuery({
		queryKey: ["community-likes", user?.id],
		enabled: !!user,
		queryFn: async () => {
			return await fetchCommunityLikes(user?.id);
		}
	});
	const handleHug = async (postId) => {
		if (!user) {
			toast.error("Silakan login untuk memberikan pelukan dukungan.");
			return;
		}
		const isCurrentlyLiked = !!(likesQuery.data?.[postId])?.userLiked;
		const res = await toggleCommunityLike(postId, user.id, isCurrentlyLiked);
		if (res.success) {
			qc.invalidateQueries({ queryKey: ["community-likes"] });
			if (res.isLiked) toast.success("Pelukan hangatmu terkirim 🫂");
			else toast.info("Pelukan ditarik 🌿");
		} else toast.error("Gagal memproses pelukan: " + (res.error || ""));
	};
	const submit = async () => {
		if (content.trim().length < 5) {
			toast.error("Tulis sedikit lebih panjang agar bermakna (min. 5 karakter).");
			return;
		}
		setBusy(true);
		const { data: userData } = await supabase.auth.getUser();
		if (!userData.user) {
			toast.error("Sesi telah berakhir. Silakan login kembali.");
			setBusy(false);
			return;
		}
		const res = await sendCommunityPost(userData.user.id, content.trim().slice(0, 5e4), true);
		setBusy(false);
		if (!res.success) {
			toast.error("Belum terkirim: " + (res.error || ""));
			return;
		}
		setContent("");
		qc.invalidateQueries({ queryKey: ["community-posts"] });
		toast.success("Cerita & penguatanmu terkirim secara anonim 🌿");
	};
	const handleSendComment = async (postId) => {
		const text = commentInputMap[postId]?.trim();
		if (!text) {
			toast.error("Ketik komentar atau penguatanmu terlebih dahulu.");
			return;
		}
		setSubmittingCommentPostId(postId);
		const { data: userData } = await supabase.auth.getUser();
		if (!userData.user) {
			toast.error("Sesi Anda telah habis. Silakan login ulang.");
			setSubmittingCommentPostId(null);
			return;
		}
		const res = await sendCommunityComment(postId, userData.user.id, text, isAdmin);
		setSubmittingCommentPostId(null);
		if (!res.success) {
			toast.error("Gagal menyiarkan komentar: " + (res.error || ""));
			return;
		}
		setCommentInputMap((prev) => ({
			...prev,
			[postId]: ""
		}));
		qc.invalidateQueries({ queryKey: ["community-comments"] });
		toast.success("Komentar dukunganmu terkirim 💬");
	};
	const parsedPosts = (rawPosts ?? []).map((p) => {
		const postComments = (commentsQuery.data ?? []).filter((c) => c.post_id === p.id);
		const adminReplies = postComments.filter((c) => c.is_admin_reply);
		const lastAdminReply = adminReplies[adminReplies.length - 1];
		const hasUserRepliedAfterAdmin = lastAdminReply ? postComments.some((c) => !c.is_admin_reply && c.user_id === p.user_id && new Date(c.created_at).getTime() >= new Date(lastAdminReply.created_at).getTime()) : false;
		const isMyPost = user?.id === p.user_id;
		const needsUserReply = isMyPost && !!lastAdminReply && !hasUserRepliedAfterAdmin;
		const dbLikeInfo = likesQuery.data?.[p.id];
		const isLiked = !!dbLikeInfo?.userLiked;
		const hugCount = dbLikeInfo?.count ?? 0;
		return {
			...p,
			displayContent: p.content,
			comments: postComments,
			adminReply: lastAdminReply,
			hasAdminReply: !!lastAdminReply,
			isMyPost,
			needsUserReply,
			isLiked,
			hugCount
		};
	});
	const unrepliedAdminPosts = parsedPosts.filter((p) => p.needsUserReply);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-3.5 w-3.5" }), " Dinding Dukungan Anonim · Terbuka Untuk Semua Member"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-display text-2xl font-bold sm:text-3xl",
					children: "Saling Peluk & Menguatkan"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Semua postingan ditampilkan secara 100% anonim. Tempat aman untuk saling curhat, berkomen, saling menguatkan, dan berkarya bersama."
				})
			] }),
			unrepliedAdminPosts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3 rounded-3xl border border-primary/40 bg-primary/10 p-4.5 shadow-sm animate-fade-in",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-5 w-5 animate-bounce" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-display font-bold text-foreground text-sm flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), " Notifikasi Tanggapan Konselor"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 text-muted-foreground leading-relaxed",
						children: [unrepliedAdminPosts.length, " cerita kamu telah mendapatkan tanggapan hangat & arahan dari Tim Teman Pulih. Lihat tanggapan langsung pada kartu postingan di bawah."]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3 rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					value: content,
					onChange: (e) => setContent(e.target.value),
					maxLength: 5e4,
					rows: 5,
					placeholder: "Hari ini aku belajar bahwa tidak apa-apa jika belum sepenuhnya sembuh… Tulis ceritamu di sini.",
					className: "rounded-2xl border-border/70 text-sm"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[11px] text-muted-foreground",
						children: [
							"🔒 Otomatis Anonim · ",
							content.length.toLocaleString("id-ID"),
							"/50.000 karakter"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: submit,
						disabled: busy || content.trim().length < 5,
						className: "rounded-full px-6 font-semibold cursor-pointer",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "mr-2 h-4 w-4" }),
							" ",
							busy ? "Mengirim…" : "Bagikan Anonim"
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground",
						children: "Memuat cerita teman-teman…"
					}),
					parsedPosts.map((p) => {
						const postComments = p.comments;
						const isCommentsOpen = activeCommentPostId === p.id;
						const adminReply = p.adminReply;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							id: `post-${p.id}`,
							className: `rounded-3xl border p-5 transition ${p.hasAdminReply ? "border-primary/40 bg-card shadow-[0_4px_20px_-4px_rgba(20,184,166,0.12)]" : "border-border/70 bg-card hover:border-primary/30"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm leading-relaxed text-foreground whitespace-pre-wrap",
									children: p.displayContent
								}),
								adminReply && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 rounded-2xl border border-primary/30 bg-primary/10 p-4 shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 mb-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }), " Tanggapan Tim Teman Pulih"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-muted-foreground font-medium",
											children: "Konselor & Tim Admin"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs leading-relaxed font-medium text-foreground whitespace-pre-wrap pl-1",
										children: adminReply.content
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-muted-foreground flex items-center gap-1",
										children: [
											"🌸 Anonim ·",
											" ",
											new Date(p.created_at).toLocaleDateString("id-ID", {
												day: "numeric",
												month: "short"
											}),
											p.isMyPost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "ml-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground",
												children: "(Ceritaku)"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setActiveCommentPostId(isCommentsOpen ? null : p.id),
											className: `inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${p.needsUserReply ? "border-primary bg-primary text-primary-foreground shadow-sm animate-pulse" : p.hasAdminReply ? "border-primary/30 bg-primary-soft/40 text-primary hover:bg-primary-soft" : "border-border bg-background text-foreground hover:bg-muted"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p.needsUserReply ? "Balas Konselor 💬" : `Diskusi (${postComments.length})` })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => void handleHug(p.id),
											className: `inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${p.isLiked ? "border-primary bg-primary text-primary-foreground shadow-sm" : "border-primary/30 bg-primary-soft/60 text-primary hover:bg-primary hover:text-primary-foreground"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `h-3.5 w-3.5 ${p.isLiked ? "fill-current" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"🫂 Saling Peluk (",
												p.hugCount,
												")"
											] })]
										})]
									})]
								}),
								isCommentsOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 space-y-3 rounded-2xl border border-border/60 bg-muted/30 p-4 animate-fade-in",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-xs font-bold text-foreground",
											children: "Dukungan & Komentar Teman:"
										}),
										postComments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] italic text-muted-foreground",
											children: "Belum ada komentar pada cerita ini. Jadilah orang pertama yang meninggalkan kata penguatan."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-2.5",
											children: postComments.map((comment) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: `rounded-xl p-3 text-xs ${comment.is_admin_reply ? "border border-primary/30 bg-primary/10 text-foreground" : "border border-border/50 bg-card text-foreground"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between gap-2 mb-1",
													children: [comment.is_admin_reply ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3" }), " Tim Teman Pulih"]
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[11px] font-semibold text-muted-foreground",
														children: "🌸 Teman Pulih (Anonim)"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] text-muted-foreground",
														children: new Date(comment.created_at).toLocaleTimeString("id-ID", {
															hour: "2-digit",
															minute: "2-digit"
														})
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "leading-relaxed whitespace-pre-wrap pl-1",
													children: comment.content
												})]
											}, comment.id))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												rows: 2,
												placeholder: "Tulis pesan penguatan atau komentar hangat…",
												value: commentInputMap[p.id] || "",
												onChange: (e) => setCommentInputMap((prev) => ({
													...prev,
													[p.id]: e.target.value
												})),
												className: "rounded-xl text-xs bg-background"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												onClick: () => void handleSendComment(p.id),
												disabled: submittingCommentPostId === p.id || !commentInputMap[p.id]?.trim(),
												className: "self-end rounded-full px-4 text-xs font-semibold shrink-0 cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5" })
											})]
										})
									]
								})
							]
						}, p.id);
					}),
					!isLoading && !rawPosts?.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground",
						children: "Belum ada cerita. Jadilah yang pertama menguatkan teman-teman hari ini."
					})
				]
			})
		]
	});
}
var $$splitComponentImporter$3 = () => import("./konsultasi-ai-Sb5RvNJj.mjs");
var Route$6 = createFileRoute("/_authenticated/konsultasi-ai")({
	head: () => ({ meta: [
		{ title: "Konsultasi Life Coach & Psikolog AI — Teman Pulih" },
		{
			name: "description",
			content: "Ruang sesi konsultasi emosional 24/7 berbasis Framework Empati R.A.S.A."
		},
		{
			property: "og:title",
			content: "Konsultasi Life Coach & Psikolog AI — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Pendampingan emosional privat dan profesional 24/7."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var Route$5 = createFileRoute("/_authenticated/mentoring")({
	head: () => ({ meta: [
		{ title: "Private 1-on-1 Konsultasi — Teman Pulih" },
		{
			name: "description",
			content: "Pendampingan privat 1-on-1 bersama Certified Coach & Clinical Hypnotherapist Teman Pulih."
		},
		{
			property: "og:title",
			content: "Private 1-on-1 Konsultasi — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Pendampingan privat untuk pemulihan yang lebih dalam."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: MentoringPage
});
var DEFAULT_PROGRAMS = [{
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
	is_active: true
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
		"Menghadapi Narsistic",
		"Mendapatkan keputusan terbaik dalam pernikahan"
	],
	is_active: true
}];
var TIME_SLOTS = [
	"09:00 - 10:00 WIB",
	"11:00 - 12:00 WIB",
	"14:00 - 15:00 WIB",
	"16:00 - 17:00 WIB",
	"19:30 - 20:30 WIB"
];
function MentoringPage() {
	const { user } = useAuth();
	const qc = useQueryClient();
	const [selectedProgram, setSelectedProgram] = (0, import_react.useState)(null);
	const [modalOpen, setModalOpen] = (0, import_react.useState)(false);
	const [preferredDate, setPreferredDate] = (0, import_react.useState)("");
	const [preferredTimeSlot, setPreferredTimeSlot] = (0, import_react.useState)(TIME_SLOTS[0]);
	const [phoneNumber, setPhoneNumber] = (0, import_react.useState)("");
	const [notes, setNotes] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		const urlParams = new URLSearchParams(window.location.search);
		const paymentStatus = urlParams.get("payment");
		const txId = urlParams.get("txId");
		(async () => {
			if (txId && (paymentStatus === "success" || paymentStatus === "paid")) {
				const updatedTx = await validateAndCompleteMayarTransaction(txId, { forceCheck: true });
				if (updatedTx) {
					notifyPaymentSuccessOnce(updatedTx.id || txId, "✅ Pembayaran Konsultasi Privat Berhasil! Status otomatis terverifikasi PAID / LUNAS. Tim Teman Pulih akan segera menghubungi kamu via WhatsApp.");
					qc.invalidateQueries({ queryKey: ["my-consultation-bookings"] });
					qc.invalidateQueries({ queryKey: ["user-combined-history", user.id] });
					qc.invalidateQueries({ queryKey: ["admin-consultation-bookings"] });
				}
				window.history.replaceState({}, document.title, window.location.pathname);
			}
			if (await syncLatestUserMembership(user.id)) {
				qc.invalidateQueries({ queryKey: ["my-consultation-bookings"] });
				qc.invalidateQueries({ queryKey: ["user-combined-history", user.id] });
			}
		})();
	}, [user?.id, qc]);
	(0, import_react.useEffect)(() => {
		const handler = () => {
			qc.invalidateQueries({ queryKey: ["consultation-programs"] });
		};
		window.addEventListener("teman_pulih_programs_updated", handler);
		window.addEventListener("storage", handler);
		const channel = supabase.channel("public:consultation_programs_mentoring").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "consultation_programs"
		}, () => {
			qc.invalidateQueries({ queryKey: ["consultation-programs"] });
		}).subscribe();
		return () => {
			window.removeEventListener("teman_pulih_programs_updated", handler);
			window.removeEventListener("storage", handler);
			supabase.removeChannel(channel);
		};
	}, [qc]);
	const { data: dbPrograms } = useQuery({
		queryKey: ["consultation-programs"],
		queryFn: async () => {
			let remoteData = null;
			try {
				const { data, error } = await supabase.from("consultation_programs").select("*").order("order_index", { ascending: true });
				if (!error && data) remoteData = data;
			} catch (err) {
				console.warn("Supabase consultation-programs error:", err);
			}
			let localProgs = null;
			const localStr = localStorage.getItem("teman_pulih_consultation_programs");
			if (localStr !== null) try {
				const parsed = JSON.parse(localStr);
				if (Array.isArray(parsed)) localProgs = parsed;
			} catch (e) {
				console.error(e);
			}
			let finalProgs;
			if (remoteData && remoteData.length > 0) {
				finalProgs = remoteData;
				localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(finalProgs));
			} else if (localProgs !== null) finalProgs = localProgs;
			else {
				finalProgs = [...DEFAULT_PROGRAMS];
				localStorage.setItem("teman_pulih_consultation_programs", JSON.stringify(finalProgs));
			}
			const activePrograms = finalProgs.filter((p) => p.is_active !== false);
			activePrograms.sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
			return activePrograms;
		}
	});
	const programs = dbPrograms || [];
	const { data: myBookings } = useQuery({
		queryKey: ["my-consultation-bookings"],
		queryFn: async () => {
			try {
				const { data, error } = await supabase.from("consultation_bookings").select("*, consultation_programs(title)").order("created_at", { ascending: false });
				if (!error && data) return data;
			} catch (e) {
				console.warn("Supabase my-consultation-bookings error:", e);
			}
			const localStr = localStorage.getItem("teman_pulih_consultation_bookings");
			if (localStr) try {
				return JSON.parse(localStr);
			} catch (e) {
				console.error(e);
			}
			return [];
		}
	});
	const handleSelectProgram = (program) => {
		setSelectedProgram(program);
		setModalOpen(true);
	};
	const handleConfirmBooking = async () => {
		if (!selectedProgram) return;
		if (!preferredDate) {
			toast.error("Pilih preferensi tanggal konsultasi terlebih dahulu.");
			return;
		}
		if (!phoneNumber || phoneNumber.trim().length < 9) {
			toast.error("Masukkan nomor WhatsApp aktif untuk koordinasi sesi.");
			return;
		}
		setSubmitting(true);
		const { data: userData } = await supabase.auth.getUser();
		if (!userData.user) {
			toast.error("Sesi telah berakhir. Silakan login kembali.");
			setSubmitting(false);
			return;
		}
		try {
			let bookingId = `book_${Date.now()}`;
			const bookingRecord = {
				id: bookingId,
				user_id: userData.user.id,
				program_id: selectedProgram.id.startsWith("p") || selectedProgram.id.startsWith("prog_") ? null : selectedProgram.id,
				preferred_date: preferredDate,
				preferred_time_slot: preferredTimeSlot,
				phone_number: phoneNumber.trim(),
				client_notes: notes.trim(),
				payment_status: "pending",
				follow_up_status: "new",
				created_at: (/* @__PURE__ */ new Date()).toISOString(),
				profiles: {
					full_name: userData.user.user_metadata?.full_name || userData.user.email?.split("@")[0] || "Client",
					email: userData.user.email
				},
				consultation_programs: {
					title: selectedProgram.title,
					price: selectedProgram.price,
					normal_price: selectedProgram.normal_price,
					duration_text: selectedProgram.duration_text,
					platform_text: selectedProgram.platform_text
				}
			};
			try {
				const { data: booking, error: bErr } = await supabase.from("consultation_bookings").insert({
					user_id: userData.user.id,
					program_id: selectedProgram.id.startsWith("p") || selectedProgram.id.startsWith("prog_") ? null : selectedProgram.id,
					preferred_date: preferredDate,
					preferred_time_slot: preferredTimeSlot,
					phone_number: phoneNumber.trim(),
					client_notes: notes.trim(),
					payment_status: "pending",
					follow_up_status: "new"
				}).select("*").single();
				if (!bErr && booking) {
					bookingId = booking.id;
					bookingRecord.id = bookingId;
				}
			} catch (dbErr) {
				console.warn("Supabase booking insert warning:", dbErr);
			}
			const localBookingsStr = localStorage.getItem("teman_pulih_consultation_bookings");
			const localBookings = localBookingsStr ? JSON.parse(localBookingsStr) : [];
			localStorage.setItem("teman_pulih_consultation_bookings", JSON.stringify([bookingRecord, ...localBookings]));
			const res = await createMayarTransaction({
				userId: userData.user.id,
				itemType: "consultation_1on1",
				referenceId: bookingId,
				amount: selectedProgram.price,
				customerName: userData.user.user_metadata?.full_name || userData.user.email?.split("@")[0] || "Client",
				customerEmail: userData.user.email || "",
				customerPhone: phoneNumber.trim()
			});
			const waUrl = `https://wa.me/6281234567890?text=${encodeURIComponent(`Halo Tim Teman Pulih, saya telah mengajukan reservasi Konsultasi Privat 1-on-1.\n\n• Program: ${selectedProgram.title}\n• Tanggal: ${preferredDate}\n• Jam: ${preferredTimeSlot}\n• No. WA: ${phoneNumber}\n• Catatan: ${notes.trim() || "-"}`)}`;
			setModalOpen(false);
			setNotes("");
			toast.success("Booking berhasil dibuat! Membuka halaman pembayaran...");
			window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
			qc.invalidateQueries({ queryKey: ["my-consultation-bookings"] });
			qc.invalidateQueries({ queryKey: ["admin-consultation-bookings"] });
			window.location.href = res.paymentUrl || waUrl;
		} catch (err) {
			console.error(err);
			toast.error(err?.message || "Gagal memproses booking. Silakan coba lagi.");
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "text-center max-w-2xl mx-auto space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3.5 py-1 text-xs font-semibold text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircleHeart, { className: "h-4 w-4" }), " Mentoring Gateway 1-on-1"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl font-bold sm:text-4xl text-foreground",
						children: "Sesi Pendampingan Privat 1-on-1"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground leading-relaxed",
						children: "Temukan kembali ketenangan hati, kejelasan arah, dan pemulihan luka emosional secara mendalam bersama Professional Certified Hypnotherapist & Life Coach."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-6 md:grid-cols-2 max-w-4xl mx-auto",
				children: programs.map((prog) => {
					const isPopular = prog.badge_tag === "Banyak Dipilih";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `relative flex flex-col justify-between rounded-3xl border p-6 sm:p-8 transition shadow-sm hover:shadow-md ${isPopular ? "border-primary bg-primary-soft/20 ring-2 ring-primary/20" : "border-border/70 bg-card"}`,
						children: [
							prog.badge_tag && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute -top-3.5 right-6 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow-sm",
								children: prog.badge_tag
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-xl font-bold text-foreground flex items-center gap-2",
									children: prog.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex items-baseline gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-display text-3xl font-bold text-foreground",
										children: formatRupiah(prog.price)
									}), prog.normal_price > prog.price && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm text-muted-foreground line-through",
										children: formatRupiah(prog.normal_price)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex flex-wrap gap-2 text-xs font-medium text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5 text-primary" }),
											" ",
											prog.duration_text
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1",
										children: [prog.platform_text.includes("Zoom") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "h-3.5 w-3.5 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-3.5 w-3.5 text-primary" }), prog.platform_text]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", { className: "my-6 border-border/60" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "space-y-3 text-xs sm:text-sm text-foreground",
									children: Array.isArray(prog.benefits) && prog.benefits.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: b })]
									}, i))
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => handleSelectProgram(prog),
								className: "mt-8 w-full rounded-full py-6 font-semibold text-sm shadow-md",
								children: "Pilih Program Ini"
							})
						]
					}, prog.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-4xl mx-auto rounded-2xl border border-primary/20 bg-primary-soft/30 p-4 text-center text-xs font-semibold text-primary flex items-center justify-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🔒 Semua sesi bersifat privat, aman, dan rahasia." })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: modalOpen,
				onOpenChange: setModalOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-lg rounded-3xl p-6 sm:p-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
						className: "font-display text-xl font-bold",
						children: ["Konfirmasi Booking ", selectedProgram?.title]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						className: "text-xs text-muted-foreground",
						children: "Isi preferensi jadwal dan nomor WhatsApp aktif kamu untuk memproses konsultasi."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-semibold text-muted-foreground flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3.5 w-3.5 text-primary" }), " Pilih Preferensi Tanggal:"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "date",
									value: preferredDate,
									min: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
									onChange: (e) => setPreferredDate(e.target.value),
									className: "rounded-xl text-xs"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-semibold text-muted-foreground flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5 text-primary" }), " Pilih Waktu Sesi:"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2",
									children: TIME_SLOTS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setPreferredTimeSlot(t),
										className: `rounded-full px-3 py-1.5 text-xs font-semibold transition ${preferredTimeSlot === t ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:bg-border/60"}`,
										children: t
									}, t))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Nomor WhatsApp Aktif:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "tel",
									placeholder: "Contoh: 081234567890",
									value: phoneNumber,
									onChange: (e) => setPhoneNumber(e.target.value),
									className: "rounded-xl text-xs"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Catatan Singkat Masalah (Opsional):"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									placeholder: "Ceritakan sedikit tentang situasi yang sedang kamu hadapi...",
									value: notes,
									onChange: (e) => setNotes(e.target.value),
									rows: 3,
									className: "rounded-xl text-xs"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-primary/20 bg-primary-soft/20 p-4 text-xs space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between font-semibold border-b border-primary/10 pb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-foreground",
										children: "Total Nominal Konsultasi:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-primary font-bold text-base",
										children: formatRupiah(selectedProgram?.price || 0)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold text-foreground flex items-center gap-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Metode Pembayaran Resmi (Mayar Gateway):" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-3 gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border/80 text-center space-y-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "h-4 w-4 text-primary" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-bold text-[10px] text-foreground",
															children: "QRIS"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-muted-foreground leading-tight",
															children: "All E-Wallet & Bank App"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border/80 text-center space-y-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4 text-primary" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-bold text-[10px] text-foreground",
															children: "Transfer Bank"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-muted-foreground leading-tight",
															children: "BCA, Mandiri, BRI, BNI"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border/80 text-center space-y-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-4 w-4 text-primary" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-bold text-[10px] text-foreground",
															children: "E-Wallet"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-muted-foreground leading-tight",
															children: "Dana, GoPay, ShopeePay"
														})
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl bg-emerald-500/10 p-2 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 border border-emerald-500/20 mt-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Status otomatis terverifikasi ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "PAID / Lunas" }),
												" setelah pembayaran selesai."
											] })]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => void handleConfirmBooking(),
								disabled: submitting,
								className: "w-full rounded-full py-6 font-semibold text-xs sm:text-sm shadow-md",
								children: submitting ? "Memproses..." : "Lanjut ke Halaman Pembayaran"
							})
						]
					})]
				})
			})
		]
	});
}
var $$splitComponentImporter$2 = () => import("./pengaturan-BxL8ld1n.mjs");
var Route$4 = createFileRoute("/_authenticated/pengaturan")({
	head: () => ({ meta: [
		{ title: "Pengaturan Akun & PIN — Teman Pulih" },
		{
			name: "description",
			content: "Atur nama panggilan, kata sandi, dan PIN 4-digit yang mengunci jurnal emosimu."
		},
		{
			property: "og:title",
			content: "Pengaturan Akun & PIN — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Kelola akun dan kunci privasi jurnalmu."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var Route$3 = createFileRoute("/_authenticated/progres")({
	head: () => ({ meta: [
		{ title: "Progres Pemulihan — Teman Pulih" },
		{
			name: "description",
			content: "Lihat tren intensitas emosimu 30 hari terakhir dan rayakan kemajuan kecil."
		},
		{
			property: "og:title",
			content: "Progres Pemulihan — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Grafik tren emosi 30 hari terakhir."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: ProgresPage
});
function ProgresPage() {
	const { data, isLoading } = useQuery({
		queryKey: ["mood-entries-30"],
		queryFn: async () => {
			const since = (/* @__PURE__ */ new Date(Date.now() - 2592e6)).toISOString();
			const { data, error } = await supabase.from("mood_entries").select("created_at, initial_intensity, post_intensity, initial_mood").neq("initial_mood", "COMMUNITY_COMMENT").gte("created_at", since).order("created_at", { ascending: true });
			if (error) throw error;
			return data;
		}
	});
	const chart = (data ?? []).map((e) => ({
		tanggal: new Date(e.created_at).toLocaleDateString("id-ID", {
			day: "numeric",
			month: "short"
		}),
		Sebelum: e.initial_intensity,
		Sesudah: e.post_intensity ?? e.initial_intensity,
		mood: e.initial_mood
	}));
	const total = data?.length ?? 0;
	const avgDrop = total > 0 ? (data.reduce((a, e) => a + (e.initial_intensity - (e.post_intensity ?? e.initial_intensity)), 0) / total).toFixed(1) : "0";
	const emotionCounts = {};
	data?.forEach((e) => {
		let m = e.initial_mood || "Lainnya";
		if (m === "AI_CHAT_SESSION") m = "Konsultasi AI";
		emotionCounts[m] = (emotionCounts[m] || 0) + 1;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-3.5 w-3.5" }), " PA-01 · Analitik Pemulihan"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-display text-2xl font-bold sm:text-3xl",
					children: "Progres Pemulihanmu"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Penyembuhan itu tidak selalu lurus. Naik-turunnya grafik adalah bukti nyata keberanianmu menghadapi perasaan."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Total Catatan (30 Hari)",
						value: String(total),
						icon: Calendar
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Rata-rata Penurunan",
						value: `-${avgDrop} poin`,
						icon: Sparkles,
						highlight: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "col-span-2 rounded-3xl border border-border/70 bg-card p-4 sm:col-span-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Status Pemulihan"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 font-display text-base font-bold text-foreground",
							children: total >= 5 ? "Konsisten & Rutin 🌿" : "Memulai Langkah Sederhana 💫"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-bold",
							children: "Tren Intensitas Emosi (30 Hari)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Garis ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-rose-500",
									children: "merah/sebelum"
								}),
								" vs Garis",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-teal-600",
									children: "hijau/sesudah"
								}),
								" sesi jurnal."
							]
						})] })
					}),
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "py-12 text-center text-sm text-muted-foreground",
						children: "Memuat grafik progres…"
					}),
					!isLoading && chart.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "my-8 rounded-2xl bg-muted/40 p-6 text-center text-sm text-muted-foreground",
						children: "Belum ada catatan emosi. Tulis jurnal pertamamu hari ini untuk melihat grafik pola pemulihanmu."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 h-64 w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: "100%",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
								data: chart,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
										strokeDasharray: "3 3",
										stroke: "var(--color-border, #e2e8f0)",
										opacity: .6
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
										borderRadius: "1rem",
										border: "1px solid var(--color-border, #cbd5e1)",
										fontSize: "12px"
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
										type: "monotone",
										dataKey: "Sebelum",
										stroke: "#e11d48",
										strokeWidth: 2.5,
										dot: { r: 3 },
										name: "Awal (Sebelum)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
										type: "monotone",
										dataKey: "Sesudah",
										stroke: "#0d9488",
										strokeWidth: 2.5,
										dot: { r: 3 },
										name: "Akhir (Sesudah)"
									})
								]
							})
						})
					})
				]
			}),
			total > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-base font-bold text-foreground",
						children: "Distribusi Emosi yang Paling Sering Dirasakan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: "Mengenali emosi dominan membantumu memahami pemicu utama."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 grid gap-2 sm:grid-cols-2",
						children: Object.entries(emotionCounts).map(([mood, count]) => {
							const pct = Math.round(count / total * 100);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border/60 bg-muted/40 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-foreground",
										children: mood
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-primary",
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
										className: "h-full bg-primary transition-all",
										style: { width: `${pct}%` }
									})
								})]
							}, mood);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl border border-primary/20 bg-gradient-to-br from-primary-soft/50 to-lavender/30 p-5 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartHandshake, { className: "mx-auto h-6 w-6 text-primary" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 font-display text-sm font-bold text-foreground",
						children: "\"Setiap kali kamu bersedia mencatat rasa sakitmu, kamu sedang menyembuhkannya.\""
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: "Terus lanjutkan langkah kecilmu setiap hari."
					})
				]
			})
		]
	});
}
function Stat({ label, value, icon: Icon, highlight }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `rounded-3xl border p-4 shadow-[var(--shadow-soft)] ${highlight ? "border-primary/30 bg-primary-soft/60 text-primary" : "border-border/70 bg-card text-foreground"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-1.5 text-xs text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-3.5 w-3.5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 font-display text-2xl font-black text-primary",
			children: value
		})]
	});
}
var $$splitComponentImporter$1 = () => import("./sos-CyvDyQ4c.mjs");
var Route$2 = createFileRoute("/_authenticated/sos")({
	head: () => ({ meta: [
		{ title: "SOS Penenangan Panik — Teman Pulih" },
		{
			name: "description",
			content: "Pertolongan pertama panik: panduan nafas 4-7-8 dan audio penenang 24/7."
		},
		{
			property: "og:title",
			content: "SOS Penenangan Panik — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Panduan nafas 4-7-8 dan audio penenang kapan pun kamu butuh."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./upgrade-DF1vywNb.mjs");
var Route$1 = createFileRoute("/_authenticated/upgrade")({
	head: () => ({ meta: [
		{ title: "Upgrade Membership Premium — Teman Pulih" },
		{
			name: "description",
			content: "Pilih paket pemulihan emosional terbaik untuk akses konsultasi AI 24/7 tanpa batas, modul audio First Aid, dan komunitas privat."
		},
		{
			property: "og:title",
			content: "Upgrade Membership Premium — Teman Pulih"
		},
		{
			property: "og:description",
			content: "Buka akses penuh fitur pemulihan emosional dan pendampingan AI tanpa batas."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var Route = createFileRoute("/api/webhooks/mayar")({ loader: async () => {
	return { status: "Mayar Webhook API Active" };
} });
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("816a6ebc294593eb1170359cdb2940c1cbadb487456f31d25de4e7f0e9dab969"));
var IndexRoute = Route$16.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$17
});
var AuthenticatedRouteRoute = Route$15.update({
	id: "/_authenticated",
	getParentRoute: () => Route$17
});
var AuthRoute = Route$14.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$17
});
var ResetPasswordRoute = Route$13.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$17
});
var AuthenticatedAdminRoute = Route$12.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppRoute = Route$11.update({
	id: "/app",
	path: "/app",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedDiscoveryRoute = Route$10.update({
	id: "/discovery",
	path: "/discovery",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHealingRoute = Route$9.update({
	id: "/healing",
	path: "/healing",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedJurnalRoute = Route$8.update({
	id: "/jurnal",
	path: "/jurnal",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedKomunitasRoute = Route$7.update({
	id: "/komunitas",
	path: "/komunitas",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedKonsultasiAiRoute = Route$6.update({
	id: "/konsultasi-ai",
	path: "/konsultasi-ai",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedMentoringRoute = Route$5.update({
	id: "/mentoring",
	path: "/mentoring",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedPengaturanRoute = Route$4.update({
	id: "/pengaturan",
	path: "/pengaturan",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedProgresRoute = Route$3.update({
	id: "/progres",
	path: "/progres",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedSosRoute = Route$2.update({
	id: "/sos",
	path: "/sos",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedUpgradeRoute = Route$1.update({
	id: "/upgrade",
	path: "/upgrade",
	getParentRoute: () => AuthenticatedRouteRoute
});
var ApiWebhooksMayarRoute = Route.update({
	id: "/api/webhooks/mayar",
	path: "/api/webhooks/mayar",
	getParentRoute: () => Route$17
});
var AuthenticatedRouteRouteChildren = {
	AuthenticatedAdminRoute,
	AuthenticatedAppRoute,
	AuthenticatedDiscoveryRoute,
	AuthenticatedHealingRoute,
	AuthenticatedJurnalRoute,
	AuthenticatedKomunitasRoute,
	AuthenticatedKonsultasiAiRoute,
	AuthenticatedMentoringRoute,
	AuthenticatedPengaturanRoute,
	AuthenticatedProgresRoute,
	AuthenticatedSosRoute,
	AuthenticatedUpgradeRoute
};
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren),
	AuthRoute,
	ResetPasswordRoute,
	ApiWebhooksMayarRoute
};
var routeTree = Route$17._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0,
		defaultSsr: false
	});
};
//#endregion
export { DialogDescription as a, Input as c, sendCommunityComment as d, Textarea as f, DialogContent as i, deleteCommunityComment as l, useAuth as m, router_exports as n, DialogHeader as o, getEffectiveTier as p, Dialog as r, DialogTitle as s, getRouter as t, fetchCommunityComments as u };
