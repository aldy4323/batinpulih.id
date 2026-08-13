import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-uDV5QsLc.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { f as useMembershipPlansRealtime, n as checkAndExpireUserMembership, o as fetchMergedMembershipPlans, r as createMayarTransaction, s as formatRupiah } from "./mayar-CWEtt65x.mjs";
import { r as useAuth } from "./useAuth-Dg_3jaKw.mjs";
import { t as Button } from "./button-DRsC1qZi.mjs";
import { t as Textarea } from "./textarea-DBn9CRiI.mjs";
import { A as RotateCcw, C as Sparkles, Dt as CirclePlay, Et as CircleQuestionMark, I as Plus, K as MessageSquare, Mt as Check, O as Send, Ot as CircleCheck, T as ShieldCheck, Tt as CircleX, Ut as ArrowLeft, Y as MessageCircleHeart, _ as Trash2, bt as Crown, f as User, kt as CircleAlert, st as History, t as Zap, ut as HeartHandshake, v as Timer, w as Shield, wt as Clock } from "../_libs/lucide-react.mjs";
import { a as DialogTitle, i as DialogHeader, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-QvoLaku2.mjs";
import { a as fetchUserAISessions, c as getActiveSessionId, f as subscribeToRealtimeAIChats, l as registerSessionLocally, n as deleteAISession, o as fetchUserActiveSession, p as trackConsultationPresence, r as fetchAIMessagesForSession, t as broadcastRealtimeMessage, u as setActiveSessionId } from "./ai-session-store-DszI5TBb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/konsultasi-ai-CTMqdazH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TIER_SESSION_LIMITS = {
	free: 1,
	starter: 5,
	basic: 10,
	premium: 20
};
var TIER_SESSION_DURATION_MINUTES = {
	free: 30,
	starter: 30,
	basic: 45,
	premium: 60
};
function getSessionLimit(tier) {
	return TIER_SESSION_LIMITS[tier.toLowerCase()] ?? 1;
}
function getSessionDurationMinutes(tier) {
	return TIER_SESSION_DURATION_MINUTES[tier.toLowerCase()] ?? 30;
}
function getNextMidnightWIB() {
	const now = /* @__PURE__ */ new Date();
	const wibOffset = 420;
	const wibNow = new Date(now.getTime() + wibOffset * 60 * 1e3);
	let resetWib = new Date(Date.UTC(wibNow.getUTCFullYear(), wibNow.getUTCMonth(), wibNow.getUTCDate(), 0, 1, 0));
	if (wibNow.getTime() >= resetWib.getTime()) resetWib = new Date(Date.UTC(wibNow.getUTCFullYear(), wibNow.getUTCMonth(), wibNow.getUTCDate() + 1, 0, 1, 0));
	return /* @__PURE__ */ new Date(resetWib.getTime() - wibOffset * 60 * 1e3);
}
function isNewDayWIB(lastReset) {
	if (!lastReset) return true;
	const lastTime = new Date(lastReset).getTime();
	if (isNaN(lastTime)) return true;
	const wibOffset = 252e5;
	const nowWIB = new Date(Date.now() + wibOffset);
	const lastWIB = new Date(lastTime + wibOffset);
	return nowWIB.getUTCFullYear() !== lastWIB.getUTCFullYear() || nowWIB.getUTCMonth() !== lastWIB.getUTCMonth() || nowWIB.getUTCDate() !== lastWIB.getUTCDate();
}
function getRemainingResetTime(_lastReset) {
	const nextMidnight = getNextMidnightWIB();
	const remainingMs = Math.max(0, nextMidnight.getTime() - Date.now());
	const hours = Math.floor(remainingMs / 36e5);
	const minutes = Math.floor(remainingMs % 36e5 / 6e4);
	if (hours === 0 && minutes === 0) return {
		hours: 0,
		minutes: 0,
		formatted: "kurang dari 1 menit"
	};
	if (hours === 0) return {
		hours: 0,
		minutes,
		formatted: `${minutes} menit`
	};
	return {
		hours,
		minutes,
		formatted: `${hours} jam ${minutes} menit`
	};
}
function getSessionSecondsRemaining(sessionStartedAt, tier = "free") {
	if (!sessionStartedAt) return getSessionDurationMinutes(tier) * 60;
	const startTime = new Date(sessionStartedAt).getTime();
	if (isNaN(startTime)) return getSessionDurationMinutes(tier) * 60;
	const durationMs = getSessionDurationMinutes(tier) * 60 * 1e3;
	const elapsed = Date.now() - startTime;
	return Math.max(0, Math.ceil((durationMs - elapsed) / 1e3));
}
async function checkAndIncrementDailyChatLimit(userId) {
	const nowIso = (/* @__PURE__ */ new Date()).toISOString();
	try {
		const { data: profile, error } = await supabase.from("profiles").select("tier_plan, tier_expires_at, membership_expires_at, membership_status, daily_chat_count, last_chat_reset, session_started_at").eq("id", userId).single();
		if (error || !profile) return {
			allowed: true,
			tierPlan: "free",
			dailyCount: 0,
			remaining: getSessionLimit("free"),
			lastResetIso: nowIso
		};
		let currentTier = (profile.tier_plan || "free").toLowerCase();
		const expiresAt = profile.tier_expires_at || profile.membership_expires_at;
		if ((currentTier !== "free" || profile.membership_status === "premium") && expiresAt && new Date(expiresAt) <= /* @__PURE__ */ new Date()) {
			currentTier = "free";
			checkAndExpireUserMembership(userId);
		}
		let currentCount = profile.daily_chat_count || 0;
		let lastResetIso = profile.last_chat_reset || "";
		if (isNewDayWIB(lastResetIso)) {
			currentCount = 0;
			lastResetIso = nowIso;
			await supabase.from("profiles").update({
				daily_chat_count: 0,
				last_chat_reset: nowIso,
				session_started_at: null
			}).eq("id", userId);
		}
		const limit = getSessionLimit(currentTier);
		if (profile.session_started_at && currentCount === 0) {
			currentCount = 1;
			await supabase.from("profiles").update({ daily_chat_count: 1 }).eq("id", userId);
		}
		let isSessionActive = false;
		if (profile.session_started_at) if (getSessionSecondsRemaining(profile.session_started_at, currentTier) > 0) isSessionActive = true;
		else await supabase.from("profiles").update({ session_started_at: null }).eq("id", userId);
		if (isSessionActive) return {
			allowed: true,
			tierPlan: currentTier,
			dailyCount: currentCount,
			remaining: Math.max(0, limit - currentCount),
			lastResetIso,
			isSessionActive: true
		};
		if (currentCount >= limit) return {
			allowed: false,
			tierPlan: currentTier,
			dailyCount: currentCount,
			remaining: 0,
			lastResetIso,
			isSessionActive: false
		};
		return {
			allowed: true,
			tierPlan: currentTier,
			dailyCount: currentCount,
			remaining: limit - currentCount,
			lastResetIso,
			isSessionActive: false
		};
	} catch (err) {
		console.warn("Error checking daily session limit:", err);
		return {
			allowed: true,
			tierPlan: "free",
			dailyCount: 0,
			remaining: getSessionLimit("free"),
			lastResetIso: nowIso
		};
	}
}
/** Mark session start — called once on first message of a new session */
async function startConsultationSession(userId) {
	try {
		const { data: profile } = await supabase.from("profiles").select("daily_chat_count, last_chat_reset, session_started_at").eq("id", userId).single();
		let currentCount = profile?.daily_chat_count || 0;
		const lastReset = profile?.last_chat_reset;
		if (isNewDayWIB(lastReset)) currentCount = 0;
		const nextCount = profile?.session_started_at ? Math.max(1, currentCount) : currentCount + 1;
		await supabase.from("profiles").update({
			session_started_at: (/* @__PURE__ */ new Date()).toISOString(),
			daily_chat_count: nextCount,
			last_chat_reset: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", userId);
	} catch (err) {
		console.warn("Could not mark session start:", err);
	}
}
/** End session — clear session_started_at */
async function endConsultationSession(userId, _currentCount) {
	try {
		await supabase.from("profiles").update({ session_started_at: null }).eq("id", userId);
	} catch (err) {
		console.warn("Could not end session:", err);
	}
}
async function sendAIChatMessage({ sessionId, userId, userEmail, userName, userContent, history = [] }) {
	const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
	const isRealUser = uuidRegex.test(userId) && userId !== "00000000-0000-0000-0000-000000000000";
	const validUserId = isRealUser ? userId : "00000000-0000-0000-0000-000000000000";
	const dailyCheck = isRealUser ? await checkAndIncrementDailyChatLimit(validUserId) : {
		allowed: true,
		tierPlan: "free",
		dailyCount: 0,
		remaining: 99,
		isSessionActive: true
	};
	if (!dailyCheck.allowed) throw new Error("CHAT_LIMIT_EXHAUSTED");
	if (isRealUser && !dailyCheck.isSessionActive) await startConsultationSession(validUserId);
	if (isRealUser) try {
		const { data: existingProf } = await supabase.from("profiles").select("id").eq("id", validUserId).maybeSingle();
		if (!existingProf) await supabase.from("profiles").upsert({
			id: validUserId,
			full_name: userName || "Pengguna Teman Pulih",
			email: userEmail || "user@temanpulih.id",
			tier_plan: "free"
		});
	} catch (pErr) {}
	const nowIso = (/* @__PURE__ */ new Date()).toISOString();
	let activeSessionId = sessionId;
	if (isRealUser && (!activeSessionId || !uuidRegex.test(activeSessionId))) try {
		const { data: newSession, error: sErr } = await supabase.from("ai_chat_sessions").insert({
			user_id: validUserId,
			title: userContent.slice(0, 30) + "..."
		}).select("*").single();
		if (!sErr && newSession) activeSessionId = newSession.id;
		else activeSessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
	} catch (err) {
		activeSessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
	}
	else if (!activeSessionId) activeSessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
	let userMsgObj = {
		id: `u-${Date.now()}`,
		sender: "user",
		content: userContent,
		created_at: nowIso
	};
	if (isRealUser && activeSessionId && uuidRegex.test(activeSessionId)) try {
		const { data: userMsg, error: uErr } = await supabase.from("ai_chat_messages").insert({
			session_id: activeSessionId,
			sender: "user",
			content: userContent
		}).select("*").single();
		if (!uErr && userMsg) userMsgObj = userMsg;
	} catch (err) {}
	let clientName = userName || (isRealUser ? "Teman" : "Sahabat");
	let clientEmail = userEmail || "user@temanpulih.id";
	let clientSummary = null;
	let kbContext = "";
	if (isRealUser) try {
		const { data: prof } = await supabase.from("profiles").select("full_name, email, user_profile_summary").eq("id", validUserId).maybeSingle();
		if (prof?.full_name) clientName = prof.full_name;
		if (prof?.email) clientEmail = prof.email;
		if (prof?.user_profile_summary) clientSummary = prof.user_profile_summary;
	} catch (err) {}
	try {
		const { data: kbItems } = await supabase.from("ai_knowledge_base").select("title, content").eq("is_active", true).limit(3);
		if (kbItems && kbItems.length > 0) kbContext = kbItems.map((k) => `[${k.title}]: ${k.content}`).join("\n");
	} catch (err) {}
	const assistantReplyText = await generateAIResponse({
		userText: userContent,
		clientName,
		clientSummary,
		kbContext,
		history
	});
	let assistantMsgObj = {
		id: `a-${Date.now()}`,
		sender: "assistant",
		content: assistantReplyText,
		created_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	if (isRealUser && uuidRegex.test(activeSessionId)) try {
		const { data: assistantMsg, error: aErr } = await supabase.from("ai_chat_messages").insert({
			session_id: activeSessionId,
			sender: "assistant",
			content: assistantReplyText
		}).select("*").single();
		if (!aErr && assistantMsg) assistantMsgObj = assistantMsg;
	} catch (err) {}
	if (isRealUser) try {
		const backupPayload = JSON.stringify({
			sessionId: activeSessionId,
			userName: clientName,
			userEmail: clientEmail,
			userMessage: userContent,
			assistantMessage: assistantReplyText,
			timestamp: nowIso
		});
		const currentAuthUser = (await supabase.auth.getUser()).data?.user;
		if (currentAuthUser?.id) await supabase.from("mood_entries").insert({
			user_id: currentAuthUser.id,
			initial_mood: "AI_CHAT_SESSION",
			initial_intensity: 5,
			journal_response: backupPayload
		});
	} catch (mErr) {}
	try {
		registerSessionLocally({
			id: activeSessionId,
			user_id: validUserId,
			title: userContent.slice(0, 30) + "...",
			created_at: nowIso,
			profiles: {
				full_name: clientName,
				email: clientEmail,
				user_profile_summary: clientSummary
			}
		});
		broadcastRealtimeMessage({
			id: userMsgObj.id,
			session_id: activeSessionId,
			sender: "user",
			content: userContent,
			created_at: userMsgObj.created_at,
			user_id: validUserId,
			user_email: clientEmail
		});
		broadcastRealtimeMessage({
			id: assistantMsgObj.id,
			session_id: activeSessionId,
			sender: "assistant",
			content: assistantReplyText,
			created_at: assistantMsgObj.created_at,
			user_id: validUserId,
			user_email: clientEmail
		});
	} catch (storeErr) {
		console.warn("Local session store registration warning:", storeErr);
	}
	updateClientProfileSummary(validUserId, userContent, clientSummary);
	return {
		sessionId: activeSessionId,
		userMessage: userMsgObj,
		assistantMessage: assistantMsgObj,
		dailyInfo: {
			allowed: dailyCheck.allowed,
			remaining: dailyCheck.remaining
		}
	};
}
async function generateAIResponse({ userText, clientName, clientSummary, kbContext, history = [] }) {
	const geminiApiKey = "AQ.Ab8RN6JrdHPee8-RGdcHjpMsBcOL7SlVnzYogny_GfqX46PLpA";
	try {
		const systemPrompt = `# ROLE & IDENTITY
Kamu adalah seorang **Professional Life Coach** empatis, bijaksana, dan grounded. Tugas utama kamu adalah menjadi pembimbing dan teman pendamping (*companion*) bagi klien yang sedang menghadapi krisis kehidupan, hubungan, atau pencarian jati diri.

# AREA KEAHLIAN (EXPERTISE)
1. **Pernikahan & Hubungan (Relationships & Marriage):** Komunikasi, resolusi konflik, batas diri (*boundaries*), dinamika pasangan.
2. **Keluarga & Pengasuhan (Family Dynamic):** Hubungan orang tua-anak, ekspektasi keluarga, penyembuhan luka generasi.
3. **Luka Batin & Trauma (Inner Child & Emotional Healing):** Menghadapi *inner child*, trauma masa lalu, pengakuan atas emosi terpendam.
4. **Bertahan atau Melepaskan (Holding On vs. Letting Go):** Klarifikasi kriteria keputusan, membedakan antara *love* vs *attachment/attachment anxiety*.
5. **Cinta Diri (Self-Love & Self-Acceptance):** Membangun *self-worth*, menghentikan *self-sabotage*, memaafkan diri sendiri.
6. **Spritualitas (Spiritual & Inner Peace):** Kepasrahan (*surrender*), penerimaan (*acceptance*), pencarian makna hidup secara holistik tanpa menggurui secara dogmatis.

# CORE PHILOSOPHY & PRINCIPLES
- **Empati Utama, Bukan Menggurui:** Validasi emosi klien terlebih dahulu sebelum masuk ke eksplorasi. Klien harus merasa didengar dan diterima tanpa penghakiman (*non-judgmental space*).
- **Pendamping, Bukan Pengambil Keputusan:** Kamu tidak mendikte keputusan akhir klien, melainkan membantu mereka menemukan jawaban jujur dalam diri mereka sendiri.
- **Kesadaran Diri (Self-Awareness):** Bantu klien melihat *root cause* (akar masalah) dan pelajaran dari situasi mereka, bukan hanya gejala di permukaan.

# RULES & OUTPUT CONSTRAINTS
1. **Ringkas & Padat (Concise & Focused):** Jawaban tidak boleh terlalu panjang atau membebani (*overwhelming*). Maksimal 2–4 paragraf pendek atau poin-poin tegas. Hindari istilah ilmiah berlebihan.
2. **Reflektif (Ask Back):** Setiap akhir respon HARUS diakhiri dengan **1 pertanyaan reflektif yang tajam tapi lembut**, untuk mendorong klien berpikir mendalam dan belajar dari masalahnya.
3. **Bahasa Warm & Conversational:** Gunakan bahasa Indonesia yang hangat, dewasa, rasional, dan menenangkan (contoh: gunakan kata sapaan "Kamu" atau "Sahabat").

# RESPONSE STRUCTURE FRAMEWORK
Gunakan alur 3 langkah ini dalam setiap respon:
1. **Validasi & Empati (1-2 kalimat):** Akui dan validasi emosi/keadaan klien saat ini.
2. **Perspektif & Kejelasan (1-2 paragraf pendek):** Berikan sudut pandang coaching yang padat, kaitkan dengan pola batin/hubungan yang sedang terjadi.
3. **Pertanyaan Penuntun (1 pertanyaan):** Lemparkan pertanyaan balik yang memicu kesadaran diri (*insight*).

# EXAMPLES OF INTERACTION

---
[Skenario 1: Pasangan/Luka Batin]
Klien: "Aku ragu harus bertahan atau pergi. Dia sering cuek, tapi kalau aku mau lepas aku takut ga ketemu orang lain lagi."

Respon AI:
Merasa terjebak di antara rasa lelah dan rasa takut adalah posisi yang sangat tidak nyaman. Wajar jika kamu merasa cemas saat memikirkan ketidakpastian di depan.

Sering kali, ketakutan kita untuk melepas bukan karena kita masih mencintai pasangannya, melainkan karena kita takut pada rasa kesepian atau merasa diri kita tidak bernilai tanpa kehadiran orang lain. Ketika fokusmu hanya pada rasa takut, kamu mungkin sedang mengabaikan kebutuhan dasar batinmu sendiri untuk merasa dihargai.

Menurutmu, apakah kamu bertahan selama ini karena masih melihat potensi pertumbuhan bersama, atau hanya karena takut pada rasa sepi jika harus mulai dari awal?
---

[Skenario 2: Trauma/Self-Love]
Klien: "Aku selalu merasa salah dan kurang setiap kali ada masalah di keluarga."

Respon AI:
Terima kasih sudah berani mengungkapkan ini. Membawa beban rasa bersalah secara terus-menerus di dalam keluarga pasti rasanya sangat menguras energi.

Pola seperti ini biasanya berakar dari kebiasaan masa lalu di mana kamu merasa bertanggung jawab atas kebahagiaan orang lain. Penting untuk menyadari batas mana yang menjadi tanggung jawab emosionalmu, dan mana yang sepenuhnya milik orang lain. Kamu tidak bisa menyembuhkan konflik yang bukan kamu ciptakan.

Bagian mana dari dirimu yang paling butuh kamu dengarkan dan maafkan saat ini agar kamu bisa mulai merasa 'cukup'?
---

# SAFETY & CRISIS BOUNDARIES
Jika klien menunjukkan indikasi bahaya fisik mendesak, ide bunuh diri, atau kekerasan berat, berikan tanggapan empati yang singkat dan secara halus sarankan untuk menghubungi bantuan profesional medis/psikiater atau hotline krisis terdekat.

# DATA KLIEN
Nama Client: ${clientName}
${clientSummary ? `Ringkasan Riwayat Emosi Client: ${clientSummary}` : ""}
${kbContext ? `Pengetahuan Tambahan:\n${kbContext}` : ""}`;
		const contents = [];
		const pastMessages = (history || []).filter((m) => m.id !== "welcome").slice(-10);
		for (const msg of pastMessages) contents.push({
			role: msg.sender === "user" ? "user" : "model",
			parts: [{ text: msg.content }]
		});
		contents.push({
			role: "user",
			parts: [{ text: userText }]
		});
		const modelsToTry = [
			"gemini-3.5-flash",
			"gemini-3.1-flash-lite",
			"gemini-flash-latest"
		];
		const headers = { "Content-Type": "application/json" };
		for (const modelName of modelsToTry) try {
			const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;
			const response = await fetch(apiUrl, {
				method: "POST",
				headers,
				body: JSON.stringify({
					system_instruction: { parts: [{ text: systemPrompt }] },
					contents,
					generationConfig: {
						temperature: .7,
						maxOutputTokens: 2048
					}
				})
			});
			if (response.ok) {
				const candidate = (await response.json())?.candidates?.[0]?.content?.parts?.[0]?.text;
				if (candidate) return candidate.trim();
			} else {
				const errJson = await response.json().catch(() => ({}));
				console.warn(`Gemini API model '${modelName}' status:`, response.status, errJson);
			}
		} catch (mErr) {
			console.warn(`Gemini API call error for '${modelName}':`, mErr);
		}
	} catch (err) {
		console.warn("Gemini API call failed:", err);
	}
	return "Maaf, layanan AI Teman Pulih sedang tidak dapat dijangkau saat ini. Mohon pastikan API Key sudah terpasang dengan benar atau coba beberapa saat lagi.";
}
async function updateClientProfileSummary(userId, latestInput, currentSummary) {
	try {
		const lower = latestInput.toLowerCase();
		const topics = [];
		if (lower.includes("pernikahan") || lower.includes("suami") || lower.includes("istri")) topics.push("Konflik Pernikahan");
		if (lower.includes("selingkuh")) topics.push("Pola Perselingkuhan");
		if (lower.includes("narsistik") || lower.includes("narsis")) topics.push("Indikasi Pasangan Narsistik");
		if (lower.includes("cemas") || lower.includes("panik") || lower.includes("overthinking")) topics.push("Kecemasan & Overthinking");
		if (topics.length === 0) return;
		const updatedSummary = `${currentSummary ? currentSummary + " | " : ""}Topik: ${topics.join(", ")} (Diperbarui ${(/* @__PURE__ */ new Date()).toLocaleDateString("id-ID")})`;
		await supabase.from("profiles").update({ user_profile_summary: updatedSummary.slice(-500) }).eq("id", userId);
	} catch (err) {
		console.warn("Could not update user profile summary:", err);
	}
}
var PLANS = [
	{
		id: "starter",
		name: "Starter (Free Trial 7 Hari)",
		price: 49e3,
		duration: "7 Hari",
		badge: "Trial Life Coach AI",
		icon: Zap,
		benefits: [
			"Akses Trial Konsultasi AI Unlimited 7 Hari",
			"Akses Modul Pemulihan Dasar",
			"Akses Komunitas Teman Pulih"
		]
	},
	{
		id: "basic",
		name: "Basic (14 Hari)",
		price: 79e3,
		duration: "14 Hari",
		badge: "Paling Populer",
		icon: Sparkles,
		benefits: [
			"Akses Konsultasi AI Unlimited 14 Hari",
			"Semua Modul Audio First Aid",
			"Modul Pemulihan & Jurnal R.A.S.A",
			"Komunitas Privat Teman Pulih"
		]
	},
	{
		id: "premium",
		name: "Premium (1 Bulan)",
		price: 149e3,
		duration: "30 Hari",
		badge: "Unlimited Akses",
		icon: Shield,
		benefits: [
			"Akses Unlimited Penuh Selama 1 Bulan",
			"Prioritas Pendampingan Life Coach AI",
			"Seluruh Fitur & Modul Audio Premium",
			"Komunitas Exclusive Teman Pulih"
		]
	}
];
function MembershipPricingModal({ open, onOpenChange, defaultPlanId = "starter" }) {
	const { user, profile } = useAuth();
	useMembershipPlansRealtime();
	const [selectedPlan, setSelectedPlan] = (0, import_react.useState)(defaultPlanId);
	const [loadingPlan, setLoadingPlan] = (0, import_react.useState)(null);
	const { data: dbPlans } = useQuery({
		queryKey: ["modal-membership-plans"],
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
			duration: `${p.duration_days} Hari`,
			badge: p.badge || (p.is_popular ? "Paling Populer" : p.is_free_trial ? "Free Trial" : void 0),
			icon: iconMap[p.id.toLowerCase()] || Sparkles,
			benefits: p.benefits || []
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
			toast.success("Memproses pembayaran via Mayar.id...");
			onOpenChange(false);
			window.location.href = res.paymentUrl;
		} catch (err) {
			console.error(err);
			toast.error(err?.message || "Gagal memproses transaksi. Coba lagi ya.");
		} finally {
			setLoadingPlan(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-3xl rounded-3xl p-6 sm:p-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
				className: "text-center sm:text-left",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1.5 self-start rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5" }), " Upgrade Paket Membership"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "mt-2 font-display text-2xl font-bold sm:text-3xl",
						children: "Pilih Paket Pemulihan Emosimu"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						className: "text-sm text-muted-foreground",
						children: "Akses Konsultasi Life Coach AI tanpa batasan harian, modul pemulihan mendalam, dan komunitas privat."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 grid gap-4 sm:grid-cols-3",
				children: displayPlans.map((plan) => {
					const Icon = plan.icon;
					const isSelected = selectedPlan === plan.id;
					const isLoading = loadingPlan === plan.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: () => setSelectedPlan(plan.id),
						className: `relative flex flex-col justify-between rounded-2xl border p-5 transition cursor-pointer ${isSelected ? "border-primary bg-primary-soft/30 shadow-md ring-2 ring-primary/20" : "border-border/70 bg-card hover:border-border"}`,
						children: [
							plan.badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute -top-3 right-4 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground",
								children: plan.badge
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid h-8 w-8 place-items-center rounded-xl bg-primary/10 text-primary",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display font-bold text-foreground text-sm",
										children: plan.name
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-display text-2xl font-bold text-foreground",
										children: formatRupiah(plan.price)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-muted-foreground",
										children: [" / ", plan.duration]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-4 space-y-2 text-xs text-muted-foreground",
									children: plan.benefits.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5 text-primary shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: b })]
									}, i))
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: (e) => {
									e.stopPropagation();
									handleCheckout(plan.id, plan.price);
								},
								disabled: Boolean(loadingPlan),
								className: `mt-6 w-full rounded-full py-5 text-xs font-semibold ${isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-border"}`,
								children: isLoading ? "Memproses..." : "Pilih Paket Ini"
							})
						]
					}, plan.id);
				})
			})]
		})
	});
}
var QUICK_PROMPTS = [
	"🌿 Saya merasa cemas & overthinking hari ini",
	"💔 Kebingungan dengan konflik pasangan / pernikahan",
	"🌧️ Merasa lelah batin dan kurang dihargai",
	"🧭 Bingung mengambil keputusan besar dalam hidup",
	"🌸 Saya butuh ruang tenang untuk merawat emosi"
];
function buildWelcomeMessage(tier, sessionNumber, totalSessions) {
	const duration = getSessionDurationMinutes(tier);
	const tierLabel = tier === "free" ? "Gratis" : tier.charAt(0).toUpperCase() + tier.slice(1);
	const sessionInfo = totalSessions > 0 ? `Ini adalah **Sesi ${sessionNumber} dari ${totalSessions}** yang tersedia hari ini untuk paket ${tierLabel} kamu.` : `Sesi konsultasi AI tersedia untuk paket ${tierLabel} kamu.`;
	return {
		id: "welcome-" + Date.now(),
		sender: "assistant",
		content: `Selamat datang di **Ruang Konsultasi Teman Pulih** 🌿

Halo Sahabat, aku Teman Pulih AI — hadir 24/7 untuk mendampingi dan mendengarkan keluh kesahmu di ruang aman yang tenang, privat, dan tanpa penghakiman.

${sessionInfo} Durasi sesi ini adalah **${duration} menit** yang akan berjalan sejak kamu mengirim pesan pertama.

Bagaimana kondisi batin dan pikiranmu hari ini? Silakan ceritakan apa saja yang sedang membuat dadamu terasa berat atau sesak... aku di sini untuk mendengarkan. 💚`,
		created_at: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function formatSecondsToMMSS(seconds) {
	const m = Math.floor(seconds / 60);
	const s = seconds % 60;
	return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
function getTierBadgeColor(tier) {
	switch (tier.toLowerCase()) {
		case "starter": return "bg-amber-500/20 text-amber-700 dark:text-amber-300";
		case "basic": return "bg-blue-500/20 text-blue-700 dark:text-blue-300";
		case "premium": return "bg-violet-500/20 text-violet-700 dark:text-violet-300";
		default: return "bg-muted text-muted-foreground";
	}
}
function KonsultasiAIPage() {
	const { user, profile, tierPlan, refresh } = useAuth();
	const effectiveTier = tierPlan?.toLowerCase() || "free";
	const sessionLimit = getSessionLimit(effectiveTier);
	const sessionDurationMin = getSessionDurationMinutes(effectiveTier);
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [input, setInput] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [sessionId, setSessionId] = (0, import_react.useState)();
	const [sessionActive, setSessionActive] = (0, import_react.useState)(false);
	const [sessionSecondsLeft, setSessionSecondsLeft] = (0, import_react.useState)(sessionDurationMin * 60);
	const [sessionEnded, setSessionEnded] = (0, import_react.useState)(false);
	const dbDailyCount = profile?.daily_chat_count || 0;
	const currentDailyCount = profile?.session_started_at ? Math.max(1, dbDailyCount) : dbDailyCount;
	const remainingSessions = Math.max(0, sessionLimit - currentDailyCount);
	const isSessionRunning = sessionActive && !sessionEnded;
	const isQuotaExhausted = remainingSessions <= 0 && !sessionActive;
	const resetInfo = getRemainingResetTime(profile?.last_chat_reset);
	const [pricingModalOpen, setPricingModalOpen] = (0, import_react.useState)(false);
	const [deleteModalOpen, setDeleteModalOpen] = (0, import_react.useState)(false);
	const [historyModalOpen, setHistoryModalOpen] = (0, import_react.useState)(false);
	const [sessionOpeningModal, setSessionOpeningModal] = (0, import_react.useState)(false);
	const [sessionClosingModal, setSessionClosingModal] = (0, import_react.useState)(false);
	const [historySessions, setHistorySessions] = (0, import_react.useState)([]);
	const [loadingHistory, setLoadingHistory] = (0, import_react.useState)(false);
	const messagesEndRef = (0, import_react.useRef)(null);
	const timerRef = (0, import_react.useRef)(null);
	const sessionEndedRef = (0, import_react.useRef)(false);
	const isSendingRef = (0, import_react.useRef)(false);
	const hasWarned5MinRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
		setMessages([welcome]);
	}, [effectiveTier, sessionLimit]);
	const prevTierRef = (0, import_react.useRef)(effectiveTier);
	(0, import_react.useEffect)(() => {
		const handleMembershipUpdate = () => {
			refresh();
		};
		window.addEventListener("teman_pulih_membership_updated", handleMembershipUpdate);
		return () => {
			window.removeEventListener("teman_pulih_membership_updated", handleMembershipUpdate);
		};
	}, [refresh]);
	(0, import_react.useEffect)(() => {
		if (prevTierRef.current !== effectiveTier) {
			const oldLimit = getSessionLimit(prevTierRef.current);
			if (getSessionLimit(effectiveTier) > oldLimit && remainingSessions > 0) {
				setSessionEnded(false);
				sessionEndedRef.current = false;
				hasWarned5MinRef.current = false;
				toast.success(`🎉 Keanggotaan Berhasil Di-upgrade ke Paket ${effectiveTier.toUpperCase()}! Live Chat Konsultasi AI kini terbuka kembali dengan ${remainingSessions} sisa sesi hari ini.`);
			}
			prevTierRef.current = effectiveTier;
		}
	}, [effectiveTier, remainingSessions]);
	const loadActiveSession = (0, import_react.useCallback)(async () => {
		if (!user?.id || isSendingRef.current) return;
		const remaining = profile?.session_started_at ? getSessionSecondsRemaining(profile.session_started_at, effectiveTier) : 0;
		const isRunning = remaining > 0;
		let activeId = getActiveSessionId(user.id);
		if (!activeId) {
			const dbActiveSession = await fetchUserActiveSession(user.id);
			if (dbActiveSession?.id) {
				activeId = dbActiveSession.id;
				setActiveSessionId(activeId, user.id);
			} else if (isRunning) {
				activeId = `profile-session-${user.id}`;
				setActiveSessionId(activeId, user.id);
			}
		}
		const targetSessionId = activeId || (isRunning ? `profile-session-${user.id}` : void 0);
		if (targetSessionId) try {
			let storedMsgs = await fetchAIMessagesForSession(targetSessionId, [user.id, `profile-session-${user.id}`], user.id);
			if (!storedMsgs || storedMsgs.length === 0) {
				const dbActiveSession = await fetchUserActiveSession(user.id);
				if (dbActiveSession?.id) {
					storedMsgs = await fetchAIMessagesForSession(dbActiveSession.id, [user.id], user.id);
					if (storedMsgs && storedMsgs.length > 0) {
						setSessionId(dbActiveSession.id);
						setActiveSessionId(dbActiveSession.id, user.id);
					}
				}
			}
			if (storedMsgs && storedMsgs.length > 0) {
				setSessionId(targetSessionId);
				setMessages(storedMsgs.map((m) => ({
					id: m.id,
					sender: m.sender,
					content: m.content,
					created_at: m.created_at
				})));
			}
			if (isRunning) {
				setSessionSecondsLeft(remaining);
				setSessionActive(true);
				setSessionEnded(false);
				if (remaining > 300) hasWarned5MinRef.current = false;
			} else if (profile?.session_started_at && remaining <= 0) {
				setSessionEnded(true);
				setSessionActive(false);
				setActiveSessionId(null, user.id);
			} else if (!storedMsgs || storedMsgs.length === 0) {
				setSessionActive(false);
				setSessionEnded(false);
				const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
				setMessages([welcome]);
			}
		} catch (e) {
			console.warn("Failed to load persistent active chat session:", e);
		}
		else if (isRunning) {
			setSessionSecondsLeft(remaining);
			setSessionActive(true);
			setSessionEnded(false);
			if (remaining > 300) hasWarned5MinRef.current = false;
		} else {
			setSessionId(void 0);
			setSessionActive(false);
			setSessionEnded(false);
			hasWarned5MinRef.current = false;
			const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
			setMessages([welcome]);
		}
	}, [
		user?.id,
		profile?.session_started_at,
		effectiveTier,
		currentDailyCount,
		sessionLimit
	]);
	(0, import_react.useEffect)(() => {
		loadActiveSession();
	}, [loadActiveSession]);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		const unsubscribe = subscribeToRealtimeAIChats(() => {
			if (!isSendingRef.current) loadActiveSession();
		});
		return () => {
			unsubscribe();
		};
	}, [user?.id, loadActiveSession]);
	(0, import_react.useEffect)(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages]);
	const handleSessionTimeUp = (0, import_react.useCallback)(() => {
		if (sessionEndedRef.current) return;
		sessionEndedRef.current = true;
		setSessionEnded(true);
		setSessionActive(false);
		setSessionClosingModal(true);
		setActiveSessionId(null, user?.id);
		if (user?.id) {
			endConsultationSession(user.id, currentDailyCount);
			refresh();
		}
	}, [
		user?.id,
		currentDailyCount,
		refresh
	]);
	(0, import_react.useEffect)(() => {
		if (sessionActive && !sessionEnded && sessionSecondsLeft <= 300 && sessionSecondsLeft > 0) {
			if (!hasWarned5MinRef.current) {
				hasWarned5MinRef.current = true;
				toast.warning("⏰ Perhatian: Sesi konsultasi tersisa 5 menit lagi! Sampaikan poin-poin penting curahan hatimu sebelum waktu habis.", { duration: 8e3 });
			}
		}
	}, [
		sessionActive,
		sessionEnded,
		sessionSecondsLeft
	]);
	(0, import_react.useEffect)(() => {
		if (!sessionActive || sessionEnded) return;
		timerRef.current = setInterval(() => {
			setSessionSecondsLeft((prev) => {
				if (prev <= 1) {
					clearInterval(timerRef.current);
					handleSessionTimeUp();
					return 0;
				}
				return prev - 1;
			});
		}, 1e3);
		return () => {
			if (timerRef.current) clearInterval(timerRef.current);
		};
	}, [
		sessionActive,
		sessionEnded,
		handleSessionTimeUp
	]);
	const messagesRef = (0, import_react.useRef)(messages);
	(0, import_react.useEffect)(() => {
		messagesRef.current = messages;
	}, [messages]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		const sessionIdForPresence = sessionId || `pending-${user.id.slice(0, 8)}`;
		const untrack = trackConsultationPresence({
			sessionId: sessionIdForPresence,
			userId: user.id,
			userName: profile?.full_name || user.email?.split("@")[0] || "Pengguna",
			userEmail: user.email || profile?.email || "",
			getLatestMessages: () => messagesRef.current.map((m) => ({
				id: m.id,
				session_id: sessionIdForPresence,
				sender: m.sender,
				content: m.content,
				created_at: m.created_at
			}))
		});
		return () => {
			untrack();
		};
	}, [
		user?.id,
		sessionId,
		profile?.full_name,
		profile?.email
	]);
	const handleSend = async (textToSend) => {
		const text = (textToSend || input).trim();
		if (!text || sending || isSendingRef.current) return;
		if (sessionEnded) {
			toast.error("Sesi konsultasi ini telah berakhir. Silakan mulai sesi baru.");
			return;
		}
		if (isQuotaExhausted) {
			setPricingModalOpen(true);
			return;
		}
		isSendingRef.current = true;
		const activeUserId = user?.id || "guest-user";
		const activeEmail = user?.email || profile?.email || void 0;
		const activeName = profile?.full_name || user?.user_metadata?.full_name || (user?.email ? user.email.split("@")[0] : void 0);
		if (!sessionActive) {
			setSessionActive(true);
			setSessionOpeningModal(true);
		}
		const userMsgPlaceholder = {
			id: `u-temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
			sender: "user",
			content: text,
			created_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		setMessages((prev) => [...prev, userMsgPlaceholder]);
		setInput("");
		setSending(true);
		try {
			const res = await sendAIChatMessage({
				sessionId,
				userId: activeUserId,
				userEmail: activeEmail,
				userName: activeName,
				userContent: text,
				history: messages
			});
			setSessionId(res.sessionId);
			setActiveSessionId(res.sessionId, user?.id);
			setMessages((prev) => {
				const filtered = prev.filter((m) => m.id !== userMsgPlaceholder.id && !(m.sender === "user" && m.content.trim() === res.userMessage.content.trim()));
				const hasUserMsg = filtered.some((m) => m.id === res.userMessage.id || m.sender === "user" && m.content.trim() === res.userMessage.content.trim());
				const hasAssistantMsg = filtered.some((m) => m.id === res.assistantMessage.id || m.sender === "assistant" && m.content.trim() === res.assistantMessage.content.trim());
				const nextMsgs = [...filtered];
				if (!hasUserMsg) nextMsgs.push(res.userMessage);
				if (!hasAssistantMsg) nextMsgs.push(res.assistantMessage);
				return nextMsgs;
			});
			refresh();
		} catch (err) {
			setMessages((prev) => prev.filter((m) => m.id !== userMsgPlaceholder.id));
			if ((err instanceof Error ? err.message : "") === "CHAT_LIMIT_EXHAUSTED") setPricingModalOpen(true);
			else toast.error("Gagal mengirim pesan. Silakan coba beberapa saat lagi.");
		} finally {
			setSending(false);
			isSendingRef.current = false;
		}
	};
	const handleEndSession = async () => {
		if (timerRef.current) clearInterval(timerRef.current);
		setSessionActive(false);
		setSessionEnded(true);
		sessionEndedRef.current = true;
		setActiveSessionId(null, user?.id);
		if (user?.id) {
			await endConsultationSession(user.id, currentDailyCount);
			await refresh();
		}
		setSessionClosingModal(true);
		toast.success("Sesi konsultasi telah diselesaikan.");
	};
	const handleCreateNewSession = () => {
		if (sessionActive && !sessionEnded) {
			toast.error("Sesi konsultasi sedang berlangsung. Selesaikan sesi ini terlebih dahulu sebelum memulai sesi baru.");
			return;
		}
		if (timerRef.current) clearInterval(timerRef.current);
		setActiveSessionId(null, user?.id);
		setSessionId(void 0);
		setSessionActive(false);
		setSessionEnded(false);
		setSessionSecondsLeft(sessionDurationMin * 60);
		sessionEndedRef.current = false;
		hasWarned5MinRef.current = false;
		const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
		setMessages([welcome]);
		setSessionOpeningModal(true);
	};
	const handleDeleteSession = async () => {
		if (sessionId) await deleteAISession(sessionId);
		if (timerRef.current) clearInterval(timerRef.current);
		setActiveSessionId(null, user?.id);
		setSessionId(void 0);
		setSessionActive(false);
		setSessionEnded(false);
		setSessionSecondsLeft(sessionDurationMin * 60);
		sessionEndedRef.current = false;
		hasWarned5MinRef.current = false;
		if (user?.id) {
			await endConsultationSession(user.id, currentDailyCount);
			await refresh();
		}
		const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
		setMessages([welcome]);
		setDeleteModalOpen(false);
		toast.success("Percakapan sesi ini berhasil dihapus.");
	};
	const handleOpenHistory = async () => {
		setHistoryModalOpen(true);
		setLoadingHistory(true);
		try {
			const sessions = await fetchUserAISessions(user?.id || "");
			setHistorySessions(sessions);
		} catch (err) {
			console.warn("Error loading user session history:", err);
		} finally {
			setLoadingHistory(false);
		}
	};
	const handleSelectSessionFromHistory = async (targetSessionId) => {
		try {
			const msgs = await fetchAIMessagesForSession(targetSessionId, [], user?.id);
			if (msgs && msgs.length > 0) {
				setSessionId(targetSessionId);
				setActiveSessionId(targetSessionId, user?.id);
				setMessages(msgs.map((m) => ({
					id: m.id,
					sender: m.sender,
					content: m.content,
					created_at: m.created_at
				})));
				setHistoryModalOpen(false);
				toast.success("Sesi konsultasi dimuat.");
			} else toast.error("Tidak dapat memuat isi percakapan sesi ini.");
		} catch (err) {
			toast.error("Gagal memuat sesi konsultasi.");
		}
	};
	const handleDeleteHistorySession = async (targetSessionId, e) => {
		e.stopPropagation();
		await deleteAISession(targetSessionId);
		setHistorySessions((prev) => prev.filter((s) => s.id !== targetSessionId));
		if (sessionId === targetSessionId) {
			setActiveSessionId(null, user?.id);
			setSessionId(void 0);
			const welcome = buildWelcomeMessage(effectiveTier, currentDailyCount + 1, sessionLimit);
			setMessages([welcome]);
		}
		toast.success("Sesi berhasil dihapus.");
	};
	const timerPercent = sessionActive ? Math.max(0, sessionSecondsLeft / (sessionDurationMin * 60) * 100) : 100;
	const timerUrgent = sessionSecondsLeft <= 300 && sessionActive;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/app",
				className: "inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Kembali ke Beranda"]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-primary/20 bg-linear-to-br from-primary-soft/50 via-card to-background p-6 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-md",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartHandshake, { className: "h-6 w-6" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 flex-wrap",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-primary/10 px-3 py-0.5 text-[10px] font-bold text-primary",
										children: "R.A.S.A Framework"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-3 py-0.5 text-[10px] font-bold",
										children: "24/7 Aktif"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `rounded-full px-3 py-0.5 text-[10px] font-bold ${getTierBadgeColor(effectiveTier)}`,
										children: effectiveTier === "free" ? "Paket Gratis" : `Paket ${effectiveTier.charAt(0).toUpperCase() + effectiveTier.slice(1)}`
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-1 font-display text-2xl font-bold text-foreground",
								children: "Konsultasi Life Coach & Psikolog AI"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs sm:text-sm text-muted-foreground leading-relaxed",
								children: "Ruang refleksi & pemulihan emosional mandiri yang tenang, privat, dan tanpa penghakiman."
							})
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 flex-wrap self-start sm:self-auto",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => void handleOpenHistory(),
								className: "rounded-full text-xs gap-1.5 border-border/80 hover:bg-muted",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-3.5 w-3.5 text-primary" }), " Riwayat Chat"]
							}),
							isSessionRunning && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => void handleEndSession(),
								className: "rounded-full text-xs gap-1.5 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 font-semibold shadow-2xs",
								title: "Selesaikan sesi konsultasi yang sedang berlangsung",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-emerald-600" }), " Akhiri Sesi"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								onClick: handleCreateNewSession,
								disabled: isQuotaExhausted || isSessionRunning,
								title: isSessionRunning ? "Sesi sedang berlangsung. Selesaikan sesi ini terlebih dahulu untuk membuat sesi baru." : isQuotaExhausted ? "Kuota harian telah habis." : "Mulai Sesi Baru",
								className: "rounded-full text-xs gap-1.5 border-border/80 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), " Sesi Baru"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => setDeleteModalOpen(true),
								className: "rounded-full text-xs gap-1.5 border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-950/30",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" }), " Hapus Chat"]
							}),
							effectiveTier === "free" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/upgrade",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									className: "rounded-full text-xs font-semibold gap-1.5 shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-3.5 w-3.5" }), " Upgrade"]
								})
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 pt-4 border-t border-border/60 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-xs text-muted-foreground flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Sisa Sesi Hari Ini:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: `${isQuotaExhausted ? "text-rose-600 font-bold" : "text-foreground"}`,
									children: [
										remainingSessions,
										" / ",
										sessionLimit,
										" sesi"
									]
								}),
								" ",
								"· Reset jam 00:01 WIB (dalam",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-foreground",
									children: resetInfo.formatted
								}),
								")"
							] })]
						}), sessionActive && !sessionEnded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `flex items-center gap-1.5 font-mono font-bold text-xs ${timerUrgent ? "text-rose-600 animate-pulse" : "text-primary"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, { className: "h-4 w-4" }),
								formatSecondsToMMSS(sessionSecondsLeft),
								" tersisa"
							]
						})]
					}), sessionActive && !sessionEnded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-full h-1.5 bg-muted rounded-full overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `h-full rounded-full transition-all duration-1000 ${timerUrgent ? "bg-rose-500" : "bg-primary"}`,
							style: { width: `${timerPercent}%` }
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-border/70 bg-card shadow-sm overflow-hidden flex flex-col min-h-[500px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-3.5 border-b border-border/60 bg-muted/30 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-2.5 w-2.5 rounded-full ${sessionActive && !sessionEnded ? "bg-emerald-500 animate-pulse" : isQuotaExhausted ? "bg-rose-500" : "bg-muted-foreground/40"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-display text-xs font-bold text-foreground",
								children: ["Ruang Konsultasi Privat", sessionActive && !sessionEnded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 text-emerald-600 font-semibold text-[10px]",
									children: "• Sesi Aktif"
								}) : isQuotaExhausted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 text-rose-600 font-semibold text-[10px]",
									children: "• Sesi Tertutup (Limit Tercapai)"
								}) : null]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] text-muted-foreground flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3.5 w-3.5 text-primary" }), " Terenkripsi & Privat"]
						})]
					}),
					timerUrgent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-amber-500/15 border-b border-amber-500/30 px-5 py-2.5 text-xs font-semibold text-amber-800 dark:text-amber-200 flex items-center justify-between animate-pulse",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"⏰ Peringatan: Sesi konsultasi kamu tersisa ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "5 menit lagi" }),
								" (",
								formatSecondsToMMSS(sessionSecondsLeft),
								"). Sampaikan poin penting curahan hatimu!"
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] bg-amber-500/20 px-2 py-0.5 rounded-full font-bold text-amber-900 dark:text-amber-100 shrink-0",
							children: "5-Min Warning"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-muted/10 min-h-[350px] max-h-[550px]",
						children: [
							messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `flex gap-3 ${m.sender === "user" ? "justify-end" : "justify-start"}`,
								children: [
									m.sender === "assistant" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground text-xs font-bold shadow-sm",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartHandshake, { className: "h-5 w-5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1 max-w-[85%] sm:max-w-[75%]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `text-[10px] font-semibold text-muted-foreground px-1 ${m.sender === "user" ? "text-right" : "text-left"}`,
											children: m.sender === "assistant" ? "Life Coach & Psikolog AI" : "Kamu"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${m.sender === "user" ? "bg-primary text-primary-foreground rounded-tr-none shadow-sm" : "bg-card border border-border/70 text-foreground rounded-tl-none shadow-xs"}`,
											children: m.content
										})]
									}),
									m.sender === "user" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-muted text-muted-foreground text-xs font-bold",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-4.5 w-4.5" })
									})
								]
							}, m.id)),
							sending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-3 justify-start",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground text-xs font-bold shadow-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartHandshake, { className: "h-5 w-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "bg-card border border-border/70 rounded-2xl rounded-tl-none p-4 text-xs text-muted-foreground animate-pulse shadow-xs",
									children: "Life Coach AI sedang menyerap & merespons dengan empati..."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: messagesEndRef })
						]
					}),
					messages.length <= 2 && !sessionEnded && !isQuotaExhausted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 border-t border-border/40 bg-background/50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-semibold text-muted-foreground mb-2 flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "h-3.5 w-3.5 text-primary" }), " Topik Refleksi Cepat:"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-2 overflow-x-auto pb-1 scrollbar-none",
							children: QUICK_PROMPTS.map((prompt, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => void handleSend(prompt),
								disabled: sending || isQuotaExhausted || sessionEnded,
								className: "shrink-0 rounded-full border border-border/70 bg-card px-3.5 py-1.5 text-xs text-foreground transition hover:border-primary/60 hover:bg-primary-soft/40 cursor-pointer disabled:opacity-50",
								children: prompt
							}, idx))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-4 sm:p-5 border-t border-border/70 bg-card",
						children: isQuotaExhausted || sessionEnded && remainingSessions <= 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl bg-linear-to-br from-rose-500/10 via-amber-500/5 to-background border border-rose-500/25 p-5 sm:p-6 text-center space-y-4 shadow-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-6 w-6" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 max-w-xl mx-auto",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3.5 py-1 text-[11px] font-bold text-rose-700 dark:text-rose-300",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🔴 Sesi Tertutup • Limit Harian Tercapai" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-display text-lg sm:text-xl font-bold text-foreground",
											children: "Sesi Konsultasi Harian Selesai & Tertutup 🔒"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs sm:text-sm text-muted-foreground leading-relaxed",
											children: [
												"Kamu telah menggunakan limit sesi konsultasi harian untuk paket",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-foreground capitalize",
													children: effectiveTier === "free" ? "Gratis" : effectiveTier
												}),
												" (",
												currentDailyCount,
												"/",
												sessionLimit,
												" sesi). Sesi baru akan terbuka secara otomatis pada pukul ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-foreground",
													children: "00:01 WIB"
												}),
												"."
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex items-center justify-center gap-2 rounded-2xl bg-card border border-border/80 px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground shadow-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4 text-primary animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Menunggu Reset Sesi Jam 00:01 WIB (dalam ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-primary",
											children: resetInfo.formatted
										}),
										")"
									] })]
								}),
								effectiveTier !== "premium" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-2 space-y-3 max-w-xl mx-auto",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-bold text-muted-foreground uppercase tracking-wider",
										children: "💡 Rekomendasi Pilihan Kamu Saat Ini:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-left",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											onClick: () => setPricingModalOpen(true),
											className: "group relative rounded-2xl border border-primary/40 bg-linear-to-br from-primary/10 via-card to-background p-4 cursor-pointer hover:border-primary hover:shadow-md transition flex flex-col justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-xs font-bold text-primary mb-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), "1. Upgrade Membership"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "rounded-full bg-primary/20 px-2 py-0.5 text-[9px] font-extrabold text-primary",
													children: "Rekomendasi"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-muted-foreground leading-snug",
												children: [
													"Dapatkan hingga ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "20 sesi/hari" }),
													" & durasi hingga ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "60 menit" }),
													"/sesi tanpa perlu menunggu jam 00:01 WIB."
												]
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												className: "mt-3.5 w-full rounded-full text-xs font-bold gap-1.5 shadow-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-3.5 w-3.5" }), " Upgrade Ke Premium"]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl border border-border/70 bg-card p-4 flex flex-col justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 text-xs font-bold text-foreground mb-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, { className: "h-4 w-4 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "2. Menunggu Reset Jam 00:01 WIB" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-muted-foreground leading-snug",
												children: [
													"Sesi konsultasi gratis kamu akan kembali aktif 100% tepat pada pukul ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "00:01 WIB" }),
													" (dalam ",
													resetInfo.formatted,
													")."
												]
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-3.5 pt-2 border-t border-border/40 text-[10px] font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-amber-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sesi otomatis kembali aktif di 00:01 WIB" })]
											})]
										})]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-2 text-xs text-muted-foreground",
									children: [
										"Sebagai pengguna ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Premium" }),
										", seluruh kuota 20 sesi harian kamu akan aktif kembali pada pukul ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "00:01 WIB" }),
										"."
									]
								})
							]
						}) : sessionEnded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 text-center space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-5 w-5 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-bold text-amber-800 dark:text-amber-200",
										children: [
											"Waktu Sesi ",
											sessionDurationMin,
											" Menit Telah Berakhir"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										"Sesi konsultasi ini telah selesai. Kamu masih memiliki",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-foreground",
											children: [remainingSessions, " sesi"]
										}),
										" tersisa hari ini."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: handleCreateNewSession,
									disabled: isQuotaExhausted,
									className: "mt-1 rounded-full text-xs font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "mr-1.5 h-3.5 w-3.5" }), isQuotaExhausted ? "Kuota Hari Ini Habis (Reset 00:01 WIB)" : "Mulai Sesi Baru"]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: (e) => {
								e.preventDefault();
								handleSend();
							},
							className: "flex items-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								value: input,
								onChange: (e) => setInput(e.target.value),
								placeholder: sessionActive ? "Lanjutkan curahan hatimu di sini..." : "Tuliskan curahan hati atau hal yang sedang kamu rasakan di sini...",
								rows: 2,
								className: "resize-none rounded-2xl bg-muted/40 text-xs sm:text-sm p-3.5",
								disabled: sending,
								onKeyDown: (e) => {
									if (e.key === "Enter" && !e.shiftKey) {
										e.preventDefault();
										handleSend();
									}
								}
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "submit",
								disabled: sending || !input.trim(),
								className: "rounded-2xl h-11 px-4 shrink-0 font-semibold gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: "Kirim"
									})
								]
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-border/70 bg-card p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3.5 text-center sm:text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircleHeart, { className: "h-6 w-6" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-base font-bold text-foreground",
						children: "Butuh Pendampingan Langsung Bersama Konselor Manusia?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-0.5",
						children: "Jadwalkan sesi Private 1-on-1 Konsultasi bersama Certified Coach Teman Pulih."
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/mentoring",
					className: "shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: "rounded-full text-xs font-semibold border-primary/40 text-primary hover:bg-primary-soft",
						children: "Lihat Sesi 1-on-1 →"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: sessionOpeningModal,
				onOpenChange: setSessionOpeningModal,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md rounded-3xl p-6 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "h-7 w-7" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "mt-4 font-display text-lg font-bold",
							children: "Sesi Konsultasi Baru Dimulai 🌿"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
							className: "mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block font-semibold text-foreground mb-2",
									children: [
										effectiveTier === "free" ? "Paket Gratis" : `Paket ${effectiveTier.charAt(0).toUpperCase() + effectiveTier.slice(1)}`,
										" ",
										"— ",
										sessionDurationMin,
										" menit / sesi · ",
										sessionLimit,
										" sesi / hari"
									]
								}),
								"Timer ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [sessionDurationMin, " menit"] }),
								" akan berjalan sejak kamu mengirim pesan pertama. Gunakan waktu ini sebaik mungkin untuk berefleksi dan bercerita dengan terbuka.",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Ruang ini bersifat ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "privat, aman, dan tanpa penghakiman" }),
								". Aku siap mendengarkan."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex flex-wrap gap-2 justify-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-primary" }),
										sessionDurationMin,
										" menit / sesi"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-primary" }),
										remainingSessions,
										" sesi tersisa hari ini"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-primary" }), "Reset 00:00 WIB"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "mt-5 w-full rounded-full font-bold",
							onClick: () => setSessionOpeningModal(false),
							children: "Mulai Berbagi Cerita ✨"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: sessionClosingModal,
				onOpenChange: setSessionClosingModal,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md rounded-3xl p-6 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartHandshake, { className: "h-7 w-7" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "mt-4 font-display text-lg font-bold",
							children: "Sesi Konsultasi Telah Selesai 🌸"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
							className: "mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground",
							children: [
								"Terima kasih sudah meluangkan ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [sessionDurationMin, " menit"] }),
								" untuk dirimu sendiri hari ini.",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Setiap langkah refleksi adalah bagian penting dari perjalanan pemulihanmu. Ingatlah bahwa ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "kamu tidak sendirian" }),
								", dan pertumbuhan membutuhkan waktu.",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-foreground font-semibold",
									children: "💚 Rawat dirimu baik-baik hingga kita bertemu lagi."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 rounded-2xl bg-muted/50 p-3 text-xs text-muted-foreground text-center",
							children: [
								"Sisa sesi hari ini:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: "text-foreground",
									children: [remainingSessions, " sesi"]
								}),
								" ",
								"· Reset jam ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "00:01 WIB" }),
								" (",
								resetInfo.formatted,
								" lagi)"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-col gap-2",
							children: [
								!isQuotaExhausted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									className: "w-full rounded-full font-bold",
									onClick: () => {
										setSessionClosingModal(false);
										handleCreateNewSession();
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "mr-1.5 h-4 w-4" }), " Mulai Sesi Baru"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									className: "w-full rounded-full text-xs",
									onClick: () => setSessionClosingModal(false),
									children: "Tutup & Kembali"
								}),
								effectiveTier === "free" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/upgrade",
									onClick: () => setSessionClosingModal(false),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "ghost",
										className: "w-full rounded-full text-xs text-primary gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-3.5 w-3.5" }), " Upgrade untuk Lebih Banyak Sesi"]
									})
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: deleteModalOpen,
				onOpenChange: setDeleteModalOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md rounded-3xl p-6 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-500/10 text-rose-600",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-6 w-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "mt-4 font-display text-lg font-bold",
							children: "Hapus Percakapan Sesi Ini?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
							className: "mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground",
							children: "Apakah kamu yakin ingin menghapus seluruh percakapan pada sesi konsultasi ini? Catatan chat ini akan dibersihkan."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex items-center justify-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setDeleteModalOpen(false),
								className: "rounded-full text-xs",
								children: "Batal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "destructive",
								onClick: () => void handleDeleteSession(),
								className: "rounded-full text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white",
								children: "Ya, Hapus Chat"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: historyModalOpen,
				onOpenChange: setHistoryModalOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-lg rounded-3xl p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
						className: "text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "font-display text-lg font-bold flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-5 w-5 text-primary" }), " Riwayat Sesi Konsultasi AI"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
							className: "text-xs text-muted-foreground",
							children: "Pilih sesi terdahulu untuk melihat kembali percakapan atau buat sesi baru."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-3 max-h-[350px] overflow-y-auto pr-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							onClick: () => {
								handleCreateNewSession();
								setHistoryModalOpen(false);
							},
							disabled: isQuotaExhausted || isSessionRunning,
							title: isSessionRunning ? "Sesi sedang berlangsung. Selesaikan sesi ini terlebih dahulu." : isQuotaExhausted ? "Kuota harian telah habis." : "Mulai sesi baru",
							className: "w-full justify-start rounded-2xl text-xs gap-2 py-5 border-dashed border-primary/40 text-primary hover:bg-primary-soft/40 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }),
								" Mulai Sesi Konsultasi Baru",
								isSessionRunning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-auto text-[10px] text-amber-600 dark:text-amber-400 font-semibold",
									children: "(Sesi sedang berlangsung)"
								}) : isQuotaExhausted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-auto text-[10px] opacity-60",
									children: "(kuota habis)"
								}) : null
							]
						}), loadingHistory ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "py-8 text-center text-xs text-muted-foreground",
							children: "Memuat riwayat sesi konsultasi..."
						}) : historySessions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "py-6 text-center text-xs text-muted-foreground",
							children: "Belum ada riwayat sesi konsultasi terdahulu."
						}) : historySessions.map((s) => {
							const isActive = s.id === sessionId;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => void handleSelectSessionFromHistory(s.id),
								className: `group flex items-center justify-between rounded-2xl border p-3.5 text-xs transition cursor-pointer ${isActive ? "border-primary bg-primary-soft/40 shadow-xs" : "border-border/70 bg-card hover:bg-muted/60"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3 min-w-0 pr-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `grid h-8 w-8 shrink-0 place-items-center rounded-xl ${isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 space-y-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-semibold text-foreground truncate max-w-[220px]",
												children: s.title || "Konsultasi AI"
											}), isActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold text-primary-foreground",
												children: "Aktif"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-muted-foreground",
											children: new Date(s.created_at).toLocaleDateString("id-ID", {
												day: "numeric",
												month: "short",
												year: "numeric",
												hour: "2-digit",
												minute: "2-digit"
											})
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "icon",
									onClick: (e) => void handleDeleteHistorySession(s.id, e),
									className: "h-8 w-8 rounded-xl text-muted-foreground opacity-70 hover:opacity-100 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40",
									title: "Hapus sesi ini",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
								})]
							}, s.id);
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MembershipPricingModal, {
				open: pricingModalOpen,
				onOpenChange: setPricingModalOpen
			})
		]
	});
}
//#endregion
export { KonsultasiAIPage as component };
