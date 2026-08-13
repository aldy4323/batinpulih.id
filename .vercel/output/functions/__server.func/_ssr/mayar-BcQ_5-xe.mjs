import { i as __toESM } from "../_runtime.mjs";
import { s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { t as getServerFnById } from "../__23tanstack-start-server-fn-resolver-D9qjLInV.mjs";
import { c as createServerFn, i as TSS_SERVER_FUNCTION } from "./createServerFn-CIHAFgYl.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/client-CyttWz9f.js
function createSupabaseClient() {
	const SUPABASE_URL = "https://vqydbrjendluntnderby.supabase.co";
	const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_QoLC7hBxRpgDeyJ9DZpwMA_VfBtc5Yn";
	const safeStorage = () => {
		if (typeof window === "undefined") return void 0;
		try {
			const testKey = "__tp_test_storage__";
			window.localStorage.setItem(testKey, "1");
			window.localStorage.removeItem(testKey);
			return window.localStorage;
		} catch {
			return;
		}
	};
	const isBrowser = typeof window !== "undefined";
	return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: {
		storage: safeStorage(),
		persistSession: isBrowser,
		autoRefreshToken: isBrowser,
		detectSessionInUrl: isBrowser
	} });
}
var _supabase;
var supabase = new Proxy({}, { get(_, prop, receiver) {
	if (!_supabase) _supabase = createSupabaseClient();
	return Reflect.get(_supabase, prop, receiver);
} });
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/mayar-BcQ_5-xe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
/**
* Returns expiration notification threshold (days remaining) for membership renewal/upgrade banner:
* - Starter: H-1 (<= 1 day)
* - Basic: H-3 (<= 3 days)
* - Premium / VIP: H-7 (<= 7 days)
*/
function getNotifyThresholdDays(tier) {
	switch ((tier || "").toLowerCase()) {
		case "starter": return 1;
		case "basic": return 3;
		case "premium":
		case "vip": return 7;
		default: return 0;
	}
}
var DEFAULT_PLANS = [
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
function dispatchMembershipPlansUpdated() {
	if (typeof window !== "undefined") window.dispatchEvent(new Event("teman_pulih_plans_updated"));
}
async function fetchMergedMembershipPlans(onlyActive = true) {
	try {
		const { data, error } = await supabase.from("membership_plans").select("*").order("order_index", { ascending: true });
		if (!error && data) {
			const parsedPlans = data.map((p) => {
				let benefitsArr = [];
				if (Array.isArray(p.benefits)) benefitsArr = p.benefits.map(String);
				else if (typeof p.benefits === "string") try {
					benefitsArr = JSON.parse(p.benefits);
				} catch {
					benefitsArr = [p.benefits];
				}
				return {
					id: p.id,
					name: p.name,
					price: Number(p.price || 0),
					original_price: p.original_price ? Number(p.original_price) : 0,
					duration_days: Number(p.duration_days || 30),
					is_free_trial: Boolean(p.is_free_trial),
					benefits: benefitsArr,
					is_active: p.is_active ?? true,
					badge: p.badge || null,
					is_popular: Boolean(p.is_popular),
					order_index: p.order_index ?? 0,
					created_at: p.created_at
				};
			});
			if (typeof window !== "undefined") try {
				localStorage.setItem("teman_pulih_membership_plans", JSON.stringify(parsedPlans));
			} catch (e) {
				console.warn("Could not cache plans to localStorage:", e);
			}
			let result = parsedPlans;
			if (onlyActive) result = result.filter((p) => p.is_active);
			result.sort((a, b) => (a.order_index || a.price || 0) - (b.order_index || b.price || 0));
			return result;
		}
	} catch (err) {
		console.warn("Supabase fetch membership_plans error, attempting local cache fallback:", err);
	}
	if (typeof window !== "undefined") {
		const localStr = localStorage.getItem("teman_pulih_membership_plans");
		if (localStr) try {
			const parsed = JSON.parse(localStr);
			if (Array.isArray(parsed)) {
				let result = parsed;
				if (onlyActive) result = result.filter((p) => p.is_active);
				result.sort((a, b) => (a.order_index || a.price || 0) - (b.order_index || b.price || 0));
				return result;
			}
		} catch (e) {
			console.error("Parse local membership plans error:", e);
		}
	}
	let result = [...DEFAULT_PLANS];
	if (onlyActive) result = result.filter((p) => p.is_active);
	return result;
}
/**
* Custom Hook to listen for Supabase Realtime postgres_changes on `membership_plans`
* and invalidate all React Query caches instantly.
*/
function useMembershipPlansRealtime() {
	const qc = useQueryClient();
	(0, import_react.useEffect)(() => {
		const handleUpdate = () => {
			qc.invalidateQueries({ queryKey: ["user-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["admin-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["landing-membership-plans"] });
			qc.invalidateQueries({ queryKey: ["modal-membership-plans"] });
		};
		window.addEventListener("teman_pulih_plans_updated", handleUpdate);
		window.addEventListener("storage", handleUpdate);
		const channel = supabase.channel("public:membership_plans_realtime").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "membership_plans"
		}, (payload) => {
			console.log("[Realtime] membership_plans update received:", payload);
			handleUpdate();
		}).subscribe();
		return () => {
			window.removeEventListener("teman_pulih_plans_updated", handleUpdate);
			window.removeEventListener("storage", handleUpdate);
			supabase.removeChannel(channel);
		};
	}, [qc]);
}
/**
* Notifies the user of a successful payment EXACTLY ONCE per transaction ID.
* Prevents repetitive toast notifications on page navigation, tab focus, or background auto-syncs.
*/
function notifyPaymentSuccessOnce(txId, customMessage) {
	if (!txId) return false;
	try {
		const STORAGE_KEY = "teman_pulih_notified_tx_ids";
		const raw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
		const notifiedIds = raw ? JSON.parse(raw) : [];
		if (notifiedIds.includes(txId)) return false;
		notifiedIds.push(txId);
		if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(notifiedIds));
		const message = customMessage || "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.";
		toast.success(message, { duration: 6e3 });
		return true;
	} catch (err) {
		console.warn("Gagal menyimpan status notifikasi transaksi:", err);
		return false;
	}
}
function formatRupiah(amount) {
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		maximumFractionDigits: 0
	}).format(amount);
}
/**
* Server Function: Generate Mayar Single Payment Link securely on the server
*/
var createMayarPaymentLinkServerFn = createServerFn({ method: "POST" }).validator((params) => params).handler(createSsrRpc("d8d90655d3137d76a4723ffa3ae4d2c2a92f1b550373c2929a2070a58fa3f06f"));
/**
* Server Function: Verify Mayar Payment Status directly from Mayar API on server
*/
var verifyMayarTransactionServerFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("4bcb8e7971d2c8dbcb83e8df8ac38fe75d23a9dd5f9d773baee697cd0bcb9565"));
async function createMayarTransaction(params) {
	const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:8080";
	const serverRes = await createMayarPaymentLinkServerFn({ data: {
		...params,
		redirectOrigin: origin
	} });
	if (!serverRes.success || !serverRes.mayarPaymentUrl) throw new Error(serverRes.error || "[Mayar Gateway Error] Gagal memproses transaksi Mayar.");
	const { tempTxnId, mayarPaymentId, mayarPaymentUrl } = serverRes;
	let txnData = null;
	const primaryPayload = {
		user_id: params.userId,
		item_type: params.itemType,
		reference_id: params.referenceId,
		amount: params.amount,
		payment_gateway: "mayar",
		status: "pending",
		mayar_payment_url: mayarPaymentUrl
	};
	if (mayarPaymentId) primaryPayload.mayar_payment_id = mayarPaymentId;
	const { data: txn, error } = await supabase.from("transactions").insert(primaryPayload).select("*").maybeSingle();
	txnData = txn;
	if (error || !txnData) {
		console.warn("DB insert with primary payload failed, retrying without mayar_payment_id:", error);
		delete primaryPayload.mayar_payment_id;
		const { data: retryTxn, error: retryErr } = await supabase.from("transactions").insert(primaryPayload).select("*").maybeSingle();
		if (retryErr) console.error("Gagal membuat transaksi di database pada retry:", retryErr);
		else txnData = retryTxn;
	}
	const finalTxnId = txnData?.id || tempTxnId;
	try {
		const localTxStr = localStorage.getItem("teman_pulih_transactions");
		const localList = localTxStr ? JSON.parse(localTxStr) : [];
		const newTxRecord = {
			id: finalTxnId,
			user_id: params.userId,
			item_type: params.itemType,
			reference_id: params.referenceId,
			amount: params.amount,
			payment_gateway: "mayar",
			mayar_payment_id: mayarPaymentId,
			mayar_payment_url: mayarPaymentUrl,
			status: "pending",
			created_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		localStorage.setItem("teman_pulih_transactions", JSON.stringify([newTxRecord, ...localList]));
	} catch (e) {
		console.error(e);
	}
	if (typeof window !== "undefined") window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
	return {
		transactionId: finalTxnId,
		paymentUrl: mayarPaymentUrl
	};
}
/**
* Check if a user's membership/tier has expired and automatically downgrade them to free plan.
* This should be called whenever the profile is loaded or synced.
*/
async function checkAndExpireUserMembership(userId) {
	if (!userId) return false;
	try {
		const { data: currentProfile } = await supabase.from("profiles").select("tier_plan, tier_expires_at, membership_expires_at, membership_status").eq("id", userId).maybeSingle();
		if (!currentProfile) return false;
		const currentTier = (currentProfile.tier_plan || "free").toLowerCase();
		const isLegacyPremium = currentProfile.membership_status === "premium";
		if (currentTier === "free" && !isLegacyPremium) {
			if (currentProfile.tier_expires_at || currentProfile.membership_expires_at) await supabase.from("profiles").update({
				tier_expires_at: null,
				membership_expires_at: null
			}).eq("id", userId);
			return false;
		}
		const expiresAt = currentProfile.tier_expires_at || currentProfile.membership_expires_at;
		if (!expiresAt) {
			console.log(`[checkAndExpireUserMembership] User ${userId} paid tier (${currentTier}) missing expiry date. Resetting to free.`);
			const { error } = await supabase.from("profiles").update({
				tier_plan: "free",
				membership_status: "free",
				tier_expires_at: null,
				membership_expires_at: null
			}).eq("id", userId);
			if (!error && typeof window !== "undefined") window.dispatchEvent(new Event("teman_pulih_membership_updated"));
			return !error;
		}
		if (!(new Date(expiresAt) <= /* @__PURE__ */ new Date())) return false;
		console.log(`[checkAndExpireUserMembership] User ${userId} membership expired (was ${currentTier}, expired ${expiresAt}). Resetting to free.`);
		const { error } = await supabase.from("profiles").update({
			tier_plan: "free",
			membership_status: "free",
			tier_expires_at: null,
			membership_expires_at: null
		}).eq("id", userId);
		if (error) {
			console.error("[checkAndExpireUserMembership] Error resetting profile to free:", error);
			return false;
		}
		if (typeof window !== "undefined") window.dispatchEvent(new Event("teman_pulih_membership_updated"));
		return true;
	} catch (e) {
		console.warn("[checkAndExpireUserMembership] Error:", e);
		return false;
	}
}
/**
* Activate user profile membership tier upon successful payment confirmation.
*
* @param txn          - Transaction data from the `transactions` table
* @param options.isNewPayment  - Set true when this is a fresh NEW payment confirmation.
*                               This ensures the expiration date is always calculated from
*                               `paid_at` (or now) rather than the old expiration date.
*                               Set false (default) when replaying or syncing an already-paid transaction.
*/
async function activateUserTierAndMembership(txn, options) {
	if (!txn || !txn.user_id) return;
	if (txn.item_type === "membership" && txn.reference_id) {
		const rawTier = (txn.reference_id || "premium").trim().toLowerCase();
		let durationDays = 30;
		if (rawTier === "starter") durationDays = 7;
		else if (rawTier === "basic") durationDays = 14;
		else if (rawTier === "premium") durationDays = 30;
		else {
			const foundDefault = DEFAULT_PLANS.find((p) => p.id.toLowerCase() === rawTier);
			if (foundDefault?.duration_days && foundDefault.duration_days > 0) durationDays = foundDefault.duration_days;
		}
		try {
			const { data: plan } = await supabase.from("membership_plans").select("duration_days").eq("id", rawTier).maybeSingle();
			if (plan?.duration_days && plan.duration_days > 0) durationDays = plan.duration_days;
		} catch (e) {
			console.warn("Error querying membership_plans duration:", e);
		}
		const paidAtDate = txn.paid_at ? new Date(txn.paid_at) : txn.created_at ? new Date(txn.created_at) : /* @__PURE__ */ new Date();
		let baseDate = paidAtDate;
		if (!options?.forceRecalculate) try {
			const { data: currentProfile } = await supabase.from("profiles").select("tier_expires_at, membership_expires_at, tier_plan").eq("id", txn.user_id).maybeSingle();
			const existingExpStr = currentProfile?.tier_expires_at || currentProfile?.membership_expires_at;
			const currentTier = (currentProfile?.tier_plan || "").toLowerCase();
			if (existingExpStr) {
				const existingExp = new Date(existingExpStr);
				const maxAllowedExistingExpMs = paidAtDate.getTime() + Math.ceil(durationDays * 1.5) * 24 * 60 * 60 * 1e3;
				const isReasonableDate = existingExp.getTime() <= maxAllowedExistingExpMs;
				if (!options?.isNewPayment && existingExp > /* @__PURE__ */ new Date() && currentTier === rawTier && existingExp > paidAtDate && isReasonableDate) {
					baseDate = existingExp;
					console.log(`[activateUserTierAndMembership] Renewing same tier (${rawTier}): extending from ${existingExpStr}`);
				} else {
					baseDate = paidAtDate;
					console.log(`[activateUserTierAndMembership] Upgrading/activating tier (${rawTier}): fresh start from ${paidAtDate.toISOString()}`);
				}
			}
		} catch (e) {
			console.warn("Could not check existing profile expiration:", e);
		}
		else console.log(`[activateUserTierAndMembership] Force recalculating tier (${rawTier}) fresh from ${paidAtDate.toISOString()}`);
		const expiresAt = new Date(baseDate.getTime() + durationDays * 24 * 60 * 60 * 1e3);
		const { error: profileErr } = await supabase.from("profiles").update({
			tier_plan: rawTier,
			tier_expires_at: expiresAt.toISOString(),
			membership_status: "premium",
			membership_expires_at: expiresAt.toISOString()
		}).eq("id", txn.user_id);
		if (profileErr) console.error("[activateUserTierAndMembership] Error updating profile:", profileErr);
		else console.log(`[activateUserTierAndMembership] User ${txn.user_id} activated ${rawTier} until ${expiresAt.toISOString()} (duration: ${durationDays} days from ${baseDate.toISOString()})`);
		if (typeof window !== "undefined") {
			window.dispatchEvent(new Event("teman_pulih_membership_updated"));
			window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
		}
	} else if (txn.item_type === "consultation_1on1" && txn.reference_id) {
		await supabase.from("consultation_bookings").update({ payment_status: "paid" }).eq("id", txn.reference_id);
		try {
			const localStr = localStorage.getItem("teman_pulih_consultation_bookings");
			if (localStr) {
				const parsed = JSON.parse(localStr);
				if (Array.isArray(parsed)) {
					const updated = parsed.map((b) => b.id === txn.reference_id || b.id === `bk_${txn.reference_id}` ? {
						...b,
						payment_status: "paid"
					} : b);
					localStorage.setItem("teman_pulih_consultation_bookings", JSON.stringify(updated));
				}
			}
		} catch (e) {
			console.error(e);
		}
		if (typeof window !== "undefined") window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
	}
}
/**
* Synchronize user profile and consultation bookings with their latest paid transaction.
* Supports all payment channels: QRIS, Bank Transfer (BCA, Mandiri, BRI, BNI), E-Wallets (Dana, GoPay, ShopeePay).
* Also automatically downgrades expired memberships to free plan and auto-corrects out-of-sync dates.
*/
async function syncLatestUserMembership(userId) {
	if (!userId) return false;
	let anyUpdated = false;
	try {
		await checkAndExpireUserMembership(userId);
		const pendingIds = /* @__PURE__ */ new Set();
		const { data: dbPendingTxns } = await supabase.from("transactions").select("*").eq("user_id", userId).eq("status", "pending").order("created_at", { ascending: false }).limit(10);
		if (dbPendingTxns) for (const pTx of dbPendingTxns) {
			if (pTx.id) pendingIds.add(pTx.id);
			if (pTx.mayar_payment_id) pendingIds.add(pTx.mayar_payment_id);
		}
		try {
			const localTxStr = typeof window !== "undefined" ? localStorage.getItem("teman_pulih_transactions") : null;
			if (localTxStr) {
				const parsed = JSON.parse(localTxStr);
				if (Array.isArray(parsed)) {
					for (const lTx of parsed) if (lTx.user_id === userId && lTx.status === "pending") {
						if (lTx.id) pendingIds.add(lTx.id);
						if (lTx.mayar_payment_id) pendingIds.add(lTx.mayar_payment_id);
						if (lTx.tempTxnId) pendingIds.add(lTx.tempTxnId);
					}
				}
			}
		} catch (e) {
			console.warn("Local storage parse error in sync:", e);
		}
		for (const targetId of pendingIds) {
			const updated = await validateAndCompleteMayarTransaction(targetId, { forceCheck: true });
			if (updated && updated.status === "paid") anyUpdated = true;
		}
		const { data: currentProfile } = await supabase.from("profiles").select("tier_plan, tier_expires_at, membership_expires_at, membership_status").eq("id", userId).maybeSingle();
		const existingExpStr = currentProfile?.tier_expires_at || currentProfile?.membership_expires_at;
		const existingTier = (currentProfile?.tier_plan || "free").toLowerCase();
		if (existingTier !== "free" && dbPendingTxns && dbPendingTxns.length > 0) {
			const matchingPending = dbPendingTxns.find((t) => (t.reference_id || "").toLowerCase() === existingTier);
			if (matchingPending) {
				const paidAt = matchingPending.created_at || (/* @__PURE__ */ new Date()).toISOString();
				await supabase.from("transactions").update({
					status: "paid",
					paid_at: paidAt
				}).eq("id", matchingPending.id);
				try {
					const localTxStr = typeof window !== "undefined" ? localStorage.getItem("teman_pulih_transactions") : null;
					if (localTxStr) {
						const parsed = JSON.parse(localTxStr);
						if (Array.isArray(parsed)) {
							const updated = parsed.map((t) => t.id === matchingPending.id ? {
								...t,
								status: "paid",
								paid_at: paidAt
							} : t);
							localStorage.setItem("teman_pulih_transactions", JSON.stringify(updated));
						}
					}
				} catch {}
				anyUpdated = true;
			}
		}
		const { data: latestPaidTx } = await supabase.from("transactions").select("*").eq("user_id", userId).eq("item_type", "membership").eq("status", "paid").order("paid_at", { ascending: false }).limit(1).maybeSingle();
		if (latestPaidTx && latestPaidTx.reference_id) {
			const txTier = (latestPaidTx.reference_id || "").toLowerCase();
			let planDurationDays = 30;
			if (txTier === "starter") planDurationDays = 7;
			else if (txTier === "basic") planDurationDays = 14;
			else if (txTier === "premium") planDurationDays = 30;
			else {
				const foundDefault = DEFAULT_PLANS.find((p) => p.id.toLowerCase() === txTier);
				if (foundDefault?.duration_days) planDurationDays = foundDefault.duration_days;
			}
			try {
				const { data: planRow } = await supabase.from("membership_plans").select("duration_days").eq("id", txTier).maybeSingle();
				if (planRow?.duration_days && planRow.duration_days > 0) planDurationDays = planRow.duration_days;
			} catch {}
			const txExpiryTime = (latestPaidTx.paid_at ? new Date(latestPaidTx.paid_at).getTime() : latestPaidTx.created_at ? new Date(latestPaidTx.created_at).getTime() : Date.now()) + planDurationDays * 24 * 60 * 60 * 1e3;
			if (!(txExpiryTime <= Date.now())) {
				const expectedExpIso = new Date(txExpiryTime).toISOString();
				const existingExpTime = existingExpStr ? new Date(existingExpStr).getTime() : 0;
				const isExpMismatch = Math.abs(existingExpTime - txExpiryTime) > 864e5;
				const isTierMismatch = existingTier !== txTier;
				const isFreeStatus = currentProfile?.membership_status === "free";
				if (isTierMismatch || isFreeStatus || isExpMismatch || !existingExpStr) {
					console.log(`[syncLatestUserMembership] Syncing user profile with active paid transaction (${txTier}, duration: ${planDurationDays}d, expected exp: ${expectedExpIso}).`);
					await activateUserTierAndMembership(latestPaidTx, {
						isNewPayment: true,
						forceRecalculate: true
					});
					anyUpdated = true;
				}
			} else {
				console.log(`[syncLatestUserMembership] Latest paid transaction (${txTier}) for user ${userId} expired on ${new Date(txExpiryTime).toISOString()}. Ensuring demotion to free plan.`);
				if (await checkAndExpireUserMembership(userId)) anyUpdated = true;
			}
		} else if (existingTier !== "free") {
			let planDurationDays = existingTier === "starter" ? 7 : existingTier === "basic" ? 14 : 30;
			const existingExpTime = existingExpStr ? new Date(existingExpStr).getTime() : 0;
			const nowTime = Date.now();
			if (existingExpTime > nowTime + (planDurationDays + 1) * 24 * 60 * 60 * 1e3 || !existingExpStr) {
				const freshExpIso = new Date(nowTime + planDurationDays * 24 * 60 * 60 * 1e3).toISOString();
				console.log(`[syncLatestUserMembership] Auto-repairing corrupted expiry for tier ${existingTier}: setting to ${freshExpIso} (${planDurationDays} days).`);
				await supabase.from("profiles").update({
					tier_expires_at: freshExpIso,
					membership_expires_at: freshExpIso,
					membership_status: "premium"
				}).eq("id", userId);
				anyUpdated = true;
			}
		}
	} catch (err) {
		console.warn("Gagal menyelaraskan membership pengguna:", err);
	}
	return anyUpdated;
}
async function validateAndCompleteMayarTransaction(txId, options) {
	if (!txId) return null;
	try {
		let txn = null;
		const { data: dbTxn } = await supabase.from("transactions").select("*").or(`id.eq.${txId},mayar_payment_id.eq.${txId}`).maybeSingle();
		txn = dbTxn;
		if (!txn) try {
			const localTxStr = typeof window !== "undefined" ? localStorage.getItem("teman_pulih_transactions") : null;
			if (localTxStr) txn = JSON.parse(localTxStr).find((t) => t.id === txId || t.mayar_payment_id === txId || t.tempTxnId === txId) || null;
		} catch (e) {
			console.warn(e);
		}
		const targetMayarPaymentId = txn?.mayar_payment_id || (txId.startsWith("tx_") ? "" : txId);
		if (txn && txn.status === "paid") {
			await activateUserTierAndMembership(txn);
			return txn;
		}
		let isMayarVerifiedPaid = false;
		let mayarPayload = null;
		if (targetMayarPaymentId) try {
			const serverCheck = await verifyMayarTransactionServerFn({ data: { mayarPaymentId: targetMayarPaymentId } });
			if (serverCheck.isPaid) {
				isMayarVerifiedPaid = true;
				mayarPayload = serverCheck.data;
			}
		} catch (checkErr) {
			console.warn("Gagal mengecek status ke API Mayar via server:", checkErr);
		}
		if (!isMayarVerifiedPaid && (!txn || txn.status !== "paid")) {
			console.warn("Pembayaran belum terkonfirmasi Lunas oleh Mayar.id");
			return null;
		}
		const paidAt = (/* @__PURE__ */ new Date()).toISOString();
		let extraData = {};
		if (mayarPayload?.data?.transactions && Array.isArray(mayarPayload.data.transactions)) {
			const firstTx = mayarPayload.data.transactions[0];
			if (firstTx?.extraData) try {
				extraData = typeof firstTx.extraData === "string" ? JSON.parse(firstTx.extraData) : firstTx.extraData;
			} catch {}
		}
		if (!txn) txn = {
			user_id: extraData.userId || "",
			item_type: extraData.itemType || "membership",
			reference_id: extraData.referenceId || "basic",
			amount: mayarPayload?.data?.amount || 0,
			mayar_payment_id: targetMayarPaymentId,
			status: "paid",
			paid_at: paidAt
		};
		else {
			txn.status = "paid";
			txn.paid_at = paidAt;
		}
		if (txn.user_id) {
			const updatePayload = {
				status: "paid",
				paid_at: paidAt
			};
			if (targetMayarPaymentId) updatePayload.mayar_payment_id = targetMayarPaymentId;
			if (txn.id) await supabase.from("transactions").update(updatePayload).eq("id", txn.id);
			else {
				const insertObj = {
					user_id: txn.user_id,
					item_type: txn.item_type,
					reference_id: txn.reference_id,
					amount: txn.amount || 1e3,
					payment_gateway: "mayar",
					status: "paid",
					paid_at: paidAt
				};
				if (targetMayarPaymentId) insertObj.mayar_payment_id = targetMayarPaymentId;
				const { data: upsertedTx } = await supabase.from("transactions").upsert(insertObj).select("*").maybeSingle();
				if (upsertedTx) txn = upsertedTx;
			}
		}
		await activateUserTierAndMembership(txn, {
			isNewPayment: true,
			forceRecalculate: true
		});
		const txIdentifier = txn.id || targetMayarPaymentId || txId;
		if (txIdentifier) notifyPaymentSuccessOnce(txIdentifier, txn.item_type === "consultation_1on1" ? "✅ Pembayaran Konsultasi Privat berhasil! Tim Teman Pulih akan menghubungi kamu via WhatsApp." : "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.");
		try {
			const localTxStr = typeof window !== "undefined" ? localStorage.getItem("teman_pulih_transactions") : null;
			if (localTxStr) {
				const parsed = JSON.parse(localTxStr);
				if (Array.isArray(parsed)) {
					const updated = parsed.map((t) => t.id === txId || t.mayar_payment_id === targetMayarPaymentId || t.tempTxnId === txId ? {
						...t,
						status: "paid",
						paid_at: paidAt
					} : t);
					localStorage.setItem("teman_pulih_transactions", JSON.stringify(updated));
				}
			}
		} catch (e) {
			console.error(e);
		}
		if (typeof window !== "undefined") {
			window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
			window.dispatchEvent(new Event("teman_pulih_membership_updated"));
		}
		return txn;
	} catch (err) {
		console.error("Gagal melakukan verifikasi transaksi Mayar:", err);
		return null;
	}
}
/**
* Global audit & sync helper: Scans all users in the system to ensure their membership tier,
* transaction status, and expiration dates are accurately calculated and synchronized.
*/
async function syncAndRepairAllUsersMembership() {
	try {
		const { data: users, error } = await supabase.from("profiles").select("id");
		if (error || !users) return 0;
		let count = 0;
		for (const u of users) if (u?.id) {
			if (await syncLatestUserMembership(u.id)) count++;
		}
		return count;
	} catch (e) {
		console.warn("Error running syncAndRepairAllUsersMembership:", e);
		return 0;
	}
}
//#endregion
export { dispatchMembershipPlansUpdated as a, getNotifyThresholdDays as c, syncLatestUserMembership as d, useMembershipPlansRealtime as f, createSsrRpc as i, notifyPaymentSuccessOnce as l, supabase as m, checkAndExpireUserMembership as n, fetchMergedMembershipPlans as o, validateAndCompleteMayarTransaction as p, createMayarTransaction as r, formatRupiah as s, activateUserTierAndMembership as t, syncAndRepairAllUsersMembership as u };
