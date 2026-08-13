import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-CyttWz9f.mjs";
import { d as syncLatestUserMembership, n as checkAndExpireUserMembership } from "./mayar-B__7Td1Q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAuth-Bx-5AsVL.js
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
export { getEffectiveTier as n, useAuth as r, AuthProvider as t };
