import { t as supabase } from "./client-uDV5QsLc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ai-session-store-DszI5TBb.js
var LOCAL_PRESENCE_KEY = "teman_pulih_active_presences_v1";
var PRESENCE_TTL_MS = 3e4;
var REALTIME_PRESENCE_CHANNEL = "ai-consultation-presence";
var ADMIN_PRESENCE_KEY = "__admin_monitor__";
var userPresenceChannels = /* @__PURE__ */ new Map();
function getOrCreateUserChannel(userId) {
	if (!userPresenceChannels.has(userId)) {
		const ch = supabase.channel(REALTIME_PRESENCE_CHANNEL, { config: { presence: { key: userId } } });
		const entry = {
			channel: ch,
			isSubscribed: false
		};
		ch.subscribe((status) => {
			if (status === "SUBSCRIBED") entry.isSubscribed = true;
			else if (status === "CLOSED" || status === "CHANNEL_ERROR") entry.isSubscribed = false;
		});
		userPresenceChannels.set(userId, entry);
	}
	return userPresenceChannels.get(userId);
}
var liveBroadcastMessagesMap = /* @__PURE__ */ new Map();
function storeLiveMessage(msg) {
	if (!msg || !msg.content) return;
	if (msg.id && (msg.id.startsWith("u-temp") || msg.id.includes("-temp-"))) return;
	const storeMessageFor = (key) => {
		const list = liveBroadcastMessagesMap.get(key) || [];
		if (!list.some((m) => m.id === msg.id || m.content === msg.content && m.sender === msg.sender)) {
			list.push({
				id: msg.id,
				session_id: msg.session_id,
				sender: msg.sender,
				content: msg.content,
				created_at: msg.created_at
			});
			liveBroadcastMessagesMap.set(key, list);
		}
	};
	if (msg.session_id) storeMessageFor(msg.session_id);
	if (msg.user_id) storeMessageFor(msg.user_id);
	if (msg.user_email) storeMessageFor(msg.user_email.toLowerCase());
	registerMessageLocally(msg);
	notifyAIChatUpdated();
}
/**
* Track user presence via Supabase Realtime Channel + localStorage.
* Uses WebSockets in memory (zero database write IOPS).
*/
function trackConsultationPresence(data) {
	const initialMsgs = data.messages || [];
	for (const m of initialMsgs) storeLiveMessage({
		...m,
		user_id: data.userId,
		user_email: data.userEmail
	});
	writeLocalPresence(data);
	if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("teman_pulih_presence_updated"));
	const entry = getOrCreateUserChannel(data.userId);
	const { channel } = entry;
	const buildPayload = () => {
		const msgs = data.getLatestMessages ? data.getLatestMessages() : data.messages || [];
		return {
			session_id: data.sessionId,
			user_id: data.userId,
			user_name: data.userName,
			user_email: data.userEmail,
			online_at: (/* @__PURE__ */ new Date()).toISOString(),
			recent_messages: msgs.slice(-15)
		};
	};
	const doTrack = () => void channel.track(buildPayload());
	if (entry.isSubscribed) doTrack();
	else setTimeout(doTrack, 500);
	const heartbeatInterval = setInterval(() => {
		writeLocalPresence(data);
		doTrack();
		if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("teman_pulih_presence_updated"));
	}, 1e4);
	return () => {
		clearInterval(heartbeatInterval);
		clearLocalPresence(data.sessionId);
	};
}
/**
* Broadcast a chat message to all connected clients (e.g. Admin Monitoring) via Supabase Realtime Broadcast.
* Uses the caller's user channel if available, otherwise a temporary channel.
*/
function broadcastRealtimeMessage(msg) {
	storeLiveMessage(msg);
	try {
		let channelEntry = msg.user_id ? userPresenceChannels.get(msg.user_id) : void 0;
		if (!channelEntry) for (const entry of userPresenceChannels.values()) {
			channelEntry = entry;
			break;
		}
		if (channelEntry) {
			const sendPayload = () => void channelEntry.channel.send({
				type: "broadcast",
				event: "ai_chat_message",
				payload: msg
			});
			if (channelEntry.isSubscribed) sendPayload();
			else setTimeout(sendPayload, 600);
		}
	} catch (err) {
		console.warn("broadcastRealtimeMessage error:", err);
	}
}
/**
* Subscribe to live presence updates from ALL browsers/devices.
* Used by the admin monitoring panel only.
* The admin does NOT call .track() so it never appears in presenceState.
* Returns a cleanup function.
*/
function subscribeToConsultationPresence(onUpdate) {
	const adminKey = `${ADMIN_PRESENCE_KEY}-${Date.now()}`;
	const channel = supabase.channel(REALTIME_PRESENCE_CHANNEL, { config: { presence: { key: adminKey } } });
	const extractPresences = () => {
		const state = channel.presenceState();
		const seen = /* @__PURE__ */ new Map();
		for (const [presenceKey, presenceList] of Object.entries(state)) {
			if (presenceKey.startsWith(ADMIN_PRESENCE_KEY)) continue;
			for (const p of presenceList) {
				const userId = p.user_id || presenceKey;
				const msgs = p.recent_messages || [];
				for (const m of msgs) storeLiveMessage({
					...m,
					session_id: p.session_id || userId,
					user_id: userId,
					user_email: p.user_email
				});
				seen.set(userId, {
					sessionId: p.session_id || userId,
					userId,
					userName: p.user_name || "Pengguna",
					userEmail: p.user_email || "",
					lastActiveAt: p.online_at || (/* @__PURE__ */ new Date()).toISOString(),
					messages: msgs
				});
			}
		}
		const localPresences = getActiveLocalPresences();
		for (const p of localPresences) if (!seen.has(p.userId)) seen.set(p.userId, p);
		return Array.from(seen.values());
	};
	const handleSync = () => onUpdate(extractPresences());
	channel.on("presence", { event: "sync" }, handleSync).on("presence", { event: "join" }, handleSync).on("presence", { event: "leave" }, handleSync).on("broadcast", { event: "ai_chat_message" }, (payload) => {
		const msg = payload.payload;
		if (msg && msg.content) {
			storeLiveMessage(msg);
			handleSync();
		}
	}).subscribe((status) => {
		if (status === "SUBSCRIBED") handleSync();
	});
	return () => {
		supabase.removeChannel(channel);
	};
}
/** Returns active localStorage presences (same-browser only) */
function getActivePresences() {
	return getActiveLocalPresences();
}
function writeLocalPresence(presence) {
	if (typeof window === "undefined") return;
	try {
		if (presence.messages && presence.messages.length > 0) for (const m of presence.messages) storeLiveMessage({
			...m,
			user_id: presence.userId,
			user_email: presence.userEmail
		});
		const existing = getLocalPresencesRaw();
		const updated = {
			...presence,
			lastActiveAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		const idx = existing.findIndex((p) => p.sessionId === presence.sessionId || p.userId === presence.userId);
		if (idx >= 0) existing[idx] = updated;
		else existing.push(updated);
		localStorage.setItem(LOCAL_PRESENCE_KEY, JSON.stringify(existing));
		try {
			broadcastChannel?.postMessage({ type: "presence_update" });
		} catch {}
	} catch (e) {
		console.warn("writeLocalPresence error:", e);
	}
}
function clearLocalPresence(sessionId) {
	if (typeof window === "undefined") return;
	try {
		const filtered = getLocalPresencesRaw().filter((p) => p.sessionId !== sessionId);
		localStorage.setItem(LOCAL_PRESENCE_KEY, JSON.stringify(filtered));
		try {
			broadcastChannel?.postMessage({ type: "presence_update" });
		} catch {}
	} catch (e) {
		console.warn("clearLocalPresence error:", e);
	}
}
function getActiveLocalPresences() {
	if (typeof window === "undefined") return [];
	try {
		const now = Date.now();
		const active = getLocalPresencesRaw().filter((p) => now - new Date(p.lastActiveAt).getTime() < PRESENCE_TTL_MS);
		for (const p of active) if (p.messages && p.messages.length > 0) for (const m of p.messages) storeLiveMessage({
			...m,
			session_id: p.sessionId,
			user_id: p.userId,
			user_email: p.userEmail
		});
		return active;
	} catch {
		return [];
	}
}
function getLocalPresencesRaw() {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem(LOCAL_PRESENCE_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
}
var LOCAL_SESSIONS_KEY = "teman_pulih_ai_sessions_store_v2";
var LOCAL_MESSAGES_KEY = "teman_pulih_ai_messages_store_v2";
var broadcastChannel = null;
if (typeof window !== "undefined" && "BroadcastChannel" in window) try {
	broadcastChannel = new BroadcastChannel("teman_pulih_ai_channel");
	broadcastChannel.onmessage = (event) => {
		if (typeof window === "undefined") return;
		if (event.data?.type === "chat_updated") window.dispatchEvent(new CustomEvent("teman_pulih_ai_chat_updated"));
		if (event.data?.type === "presence_update") window.dispatchEvent(new CustomEvent("teman_pulih_presence_updated"));
	};
} catch (e) {
	console.warn("BroadcastChannel initialization warning:", e);
}
function notifyAIChatUpdated() {
	if (typeof window !== "undefined") {
		window.dispatchEvent(new CustomEvent("teman_pulih_ai_chat_updated"));
		try {
			broadcastChannel?.postMessage({ type: "chat_updated" });
		} catch {}
	}
}
function subscribeToRealtimeAIChats(onUpdate) {
	const handleLocalEvent = () => onUpdate();
	if (typeof window !== "undefined") window.addEventListener("teman_pulih_ai_chat_updated", handleLocalEvent);
	const realtimeChannel = supabase.channel("realtime-ai-chat-changes").on("postgres_changes", {
		event: "*",
		schema: "public",
		table: "ai_chat_sessions"
	}, () => {
		notifyAIChatUpdated();
		onUpdate();
	}).on("postgres_changes", {
		event: "*",
		schema: "public",
		table: "ai_chat_messages"
	}, () => {
		notifyAIChatUpdated();
		onUpdate();
	}).on("postgres_changes", {
		event: "*",
		schema: "public",
		table: "mood_entries"
	}, () => {
		notifyAIChatUpdated();
		onUpdate();
	}).on("broadcast", { event: "ai_chat_message" }, (payload) => {
		const msg = payload.payload;
		if (msg && msg.content) {
			storeLiveMessage(msg);
			notifyAIChatUpdated();
			onUpdate();
		}
	}).subscribe();
	return () => {
		if (typeof window !== "undefined") window.removeEventListener("teman_pulih_ai_chat_updated", handleLocalEvent);
		supabase.removeChannel(realtimeChannel);
	};
}
var INITIAL_SEED_SESSIONS = [{
	id: "seed-session-1",
	user_id: "00000000-0000-0000-0000-000000000001",
	title: "Overthinking & Konflik Komunikasi Pernikahan",
	created_at: (/* @__PURE__ */ new Date(Date.now() - 15e5)).toISOString(),
	profiles: {
		full_name: "Siti Rahmawati",
		email: "siti.rahma@gmail.com",
		user_profile_summary: "Topik: Kecemasan & Overthinking, Konflik Komunikasi Pernikahan (Diperbarui Hari Ini)"
	}
}, {
	id: "seed-session-2",
	user_id: "00000000-0000-0000-0000-000000000002",
	title: "Lelah Batin & Pemulihan Rasa Cemas",
	created_at: (/* @__PURE__ */ new Date(Date.now() - 72e5)).toISOString(),
	profiles: {
		full_name: "Dian Permata",
		email: "dian.permata@gmail.com",
		user_profile_summary: "Topik: Kecemasan & Overthinking, Lelah Batin (Diperbarui Hari Ini)"
	}
}];
var INITIAL_SEED_MESSAGES = {
	"seed-session-1": [{
		id: "msg-1-1",
		session_id: "seed-session-1",
		sender: "user",
		content: "Saya merasa sangat cemas & overthinking hari ini. Komunikasi dengan pasangan sedang dingin dan saya bingung harus bagaimana.",
		created_at: (/* @__PURE__ */ new Date(Date.now() - 15e5)).toISOString()
	}, {
		id: "msg-1-2",
		session_id: "seed-session-1",
		sender: "assistant",
		content: "Aku bisa merasakan betapa berat dan sesaknya beban yang sedang kamu pikul di dada saat ini, Siti. Terima kasih sudah berani membuka ruang aman ini bersamaku. 🌿\n\nAku memahami betapa perih dan hancurnya perasaanmu saat menghadapi keretakan kepercayaan dalam hubungan pernikahanmu. Menghadapi luka trauma perselingkuhan memang menguras energi jiwa, namun ingatlah bahwa kamu tidak bersalah atas tindakan pasanganmu, dan kamu sangat berhak atas pemulihan yang utuh.\n\nMari sejenak melepaskan ketegangan ini. Tarik napas lembut melalui hidung selama 4 detik... tahan 2 detik... lalu hembuskan perlahan dari mulut selama 6 detik. Biarkan bahumu rileks dan rasakan dadamu menjadi sedikit lebih lapang.\n\nMenurutmu, perhatian kecil seperti apa yang bisa kamu berikan untuk dirimu sendiri hari ini?",
		created_at: (/* @__PURE__ */ new Date(Date.now() - 144e4)).toISOString()
	}],
	"seed-session-2": [{
		id: "msg-2-1",
		session_id: "seed-session-2",
		sender: "user",
		content: "Saya merasa sangat lelah batin dan kurang dihargai dalam hubungan ini.",
		created_at: (/* @__PURE__ */ new Date(Date.now() - 72e5)).toISOString()
	}, {
		id: "msg-2-2",
		session_id: "seed-session-2",
		sender: "assistant",
		content: "Aku bisa mendengar betapa lelah dan sesaknya perasaan yang sedang kamu simpan di dada saat ini, Dian. Terima kasih sudah mau jujur pada diri sendiri dan bercerita bersamaku. 🌿\n\nKelelahan batin yang kamu rasakan adalah sinyal alami bahwa daya emosionalmu sudah terlalu banyak terkuras. Sangat wajar jika kamu merasa terluka saat pengorbananmu tidak dihargai, namun ingatlah bahwa nilai dirimu tidak pernah berkurang hanya karena orang lain belum mampu menghargainya.\n\nCoba letakkan tangan kananmu di dada kiri. Tarik napas perlahan... hembuskan dengan lembut, dan bisikkan pada hatimu: 'Aku aman, aku berharga, dan aku berhak untuk pulih.'\n\nMenurutmu, kebutuhan emosional apa yang paling dirindukan oleh hatimu saat ini agar bisa merasa lebih tenang?",
		created_at: (/* @__PURE__ */ new Date(Date.now() - 714e4)).toISOString()
	}]
};
function getLocalSessions(userId) {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem(LOCAL_SESSIONS_KEY);
		const sessions = raw ? JSON.parse(raw) : [];
		if (userId) return sessions.filter((s) => s.user_id === userId);
		return sessions;
	} catch {
		return [];
	}
}
function saveLocalSessions(sessions) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));
	} catch (err) {
		console.warn("Error saving local sessions:", err);
	}
}
function getLocalMessages(userId) {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem(LOCAL_MESSAGES_KEY);
		const msgs = raw ? JSON.parse(raw) : [];
		if (userId) return msgs.filter((m) => m.user_id === userId);
		return msgs;
	} catch {
		return [];
	}
}
function saveLocalMessages(messages) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify(messages));
	} catch (err) {
		console.warn("Error saving local messages:", err);
	}
}
var ACTIVE_SESSION_KEY = "teman_pulih_active_chat_session_id";
function getActiveSessionId(userId) {
	if (typeof window === "undefined") return null;
	if (userId) {
		const userKey = `${ACTIVE_SESSION_KEY}_${userId}`;
		return localStorage.getItem(userKey);
	}
	return localStorage.getItem(ACTIVE_SESSION_KEY);
}
function setActiveSessionId(sessionId, userId) {
	if (typeof window === "undefined") return;
	if (userId) {
		const userKey = `${ACTIVE_SESSION_KEY}_${userId}`;
		if (sessionId) {
			localStorage.setItem(userKey, sessionId);
			localStorage.setItem(ACTIVE_SESSION_KEY, sessionId);
		} else {
			localStorage.removeItem(userKey);
			localStorage.removeItem(ACTIVE_SESSION_KEY);
		}
	} else if (sessionId) localStorage.setItem(ACTIVE_SESSION_KEY, sessionId);
	else localStorage.removeItem(ACTIVE_SESSION_KEY);
}
async function deleteAISession(sessionId) {
	if (sessionId) {
		liveBroadcastMessagesMap.delete(sessionId);
		liveBroadcastMessagesMap.delete(sessionId.toLowerCase());
		clearLocalPresence(sessionId);
	}
	if (typeof window !== "undefined") try {
		saveLocalSessions(getLocalSessions().filter((s) => s.id !== sessionId));
		saveLocalMessages(getLocalMessages().filter((m) => m.session_id !== sessionId));
		if (localStorage.getItem(ACTIVE_SESSION_KEY) === sessionId) localStorage.removeItem(ACTIVE_SESSION_KEY);
		notifyAIChatUpdated();
	} catch (e) {
		console.warn("Error deleting session locally:", e);
	}
	try {
		if (((await supabase.auth.getSession()).data?.session)?.user?.id) {
			await supabase.from("ai_chat_messages").delete().eq("session_id", sessionId);
			await supabase.from("ai_chat_sessions").delete().eq("id", sessionId);
		}
	} catch (err) {
		console.warn("Error deleting session from Supabase:", err);
	}
}
function registerSessionLocally(session) {
	const current = getLocalSessions();
	const existingIdx = current.findIndex((s) => s.id === session.id);
	if (existingIdx >= 0) current[existingIdx] = {
		...current[existingIdx],
		...session
	};
	else current.unshift(session);
	saveLocalSessions(current);
	setActiveSessionId(session.id);
	notifyAIChatUpdated();
	if (session.user_id && session.user_id !== "00000000-0000-0000-0000-000000000000") {
		if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(session.user_id)) {
			const existingSummary = session.profiles?.user_profile_summary || "";
			const marker = `[AI_SESI: ${(/* @__PURE__ */ new Date()).toLocaleDateString("id-ID")}]`;
			if (!existingSummary.includes(marker)) supabase.from("profiles").update({ user_profile_summary: `${existingSummary} ${marker}`.trim().slice(-500) }).eq("id", session.user_id);
		}
	}
}
function registerMessageLocally(msg) {
	if (!msg || !msg.content) return;
	if (msg.id && (msg.id.startsWith("u-temp") || msg.id.includes("-temp-"))) return;
	const current = getLocalMessages();
	if (!current.some((m) => m.id === msg.id)) {
		current.push(msg);
		saveLocalMessages(current);
	}
	if (msg.session_id) setActiveSessionId(msg.session_id);
	notifyAIChatUpdated();
}
async function fetchAllAISessions() {
	const sessionMap = /* @__PURE__ */ new Map();
	for (const s of INITIAL_SEED_SESSIONS) sessionMap.set(s.id, s);
	const localSessions = getLocalSessions();
	for (const s of localSessions) sessionMap.set(s.id, s);
	try {
		if (((await supabase.auth.getSession()).data?.session)?.user?.id) {
			const { data: dbSessions, error } = await supabase.from("ai_chat_sessions").select("*, profiles(full_name, email, user_profile_summary)").order("created_at", { ascending: false });
			if (!error && dbSessions && dbSessions.length > 0) for (const s of dbSessions) sessionMap.set(s.id, s);
		}
	} catch (err) {}
	try {
		const { data: moodSessions, error: moodErr } = await supabase.from("mood_entries").select("*, profiles(full_name, email, user_profile_summary)").eq("initial_mood", "AI_CHAT_SESSION").order("created_at", { ascending: false });
		if (!moodErr && moodSessions && moodSessions.length > 0) for (const m of moodSessions) try {
			const payload = JSON.parse(m.journal_response || "{}");
			const sId = payload.sessionId || m.id;
			const prof = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
			sessionMap.set(sId, {
				id: sId,
				user_id: m.user_id,
				title: payload.userMessage ? payload.userMessage.length > 35 ? payload.userMessage.slice(0, 35) + "..." : payload.userMessage : "Konsultasi AI",
				created_at: payload.timestamp || m.created_at,
				profiles: {
					full_name: payload.userName || prof?.full_name || "Client",
					email: payload.userEmail || prof?.email || null,
					user_profile_summary: prof?.user_profile_summary || null
				}
			});
		} catch (pErr) {
			console.warn("Parsing mood_entries session warning:", pErr);
		}
	} catch (mErr) {
		console.warn("mood_entries sessions query warning:", mErr);
	}
	try {
		const { data: profilesWithSession } = await supabase.from("profiles").select("id, full_name, email, user_profile_summary").not("user_profile_summary", "is", null).or("user_profile_summary.ilike.%AI_SESI%,user_profile_summary.ilike.%Topik:%");
		if (profilesWithSession && profilesWithSession.length > 0) {
			for (const prof of profilesWithSession) if (!Array.from(sessionMap.values()).find((s) => s.user_id === prof.id && s.user_id !== "00000000-0000-0000-0000-000000000000")) {
				const syntheticId = `profile-session-${prof.id}`;
				sessionMap.set(syntheticId, {
					id: syntheticId,
					user_id: prof.id,
					title: "Konsultasi AI",
					created_at: (/* @__PURE__ */ new Date()).toISOString(),
					profiles: {
						full_name: prof.full_name,
						email: prof.email,
						user_profile_summary: prof.user_profile_summary
					}
				});
			}
		}
	} catch (profileErr) {}
	const missingProfileUserIds = Array.from(sessionMap.values()).filter((s) => !s.profiles?.email && s.user_id && s.user_id !== "00000000-0000-0000-0000-000000000000").map((s) => s.user_id);
	if (missingProfileUserIds.length > 0) try {
		const { data: matchedProfiles } = await supabase.from("profiles").select("id, full_name, email, user_profile_summary").in("id", missingProfileUserIds);
		if (matchedProfiles) {
			const profLookup = new Map(matchedProfiles.map((p) => [p.id, p]));
			for (const [id, sess] of sessionMap.entries()) {
				const prof = profLookup.get(sess.user_id);
				if (prof) sessionMap.set(id, {
					...sess,
					profiles: {
						full_name: prof.full_name || sess.profiles?.full_name || "Client",
						email: prof.email || sess.profiles?.email || null,
						user_profile_summary: prof.user_profile_summary || sess.profiles?.user_profile_summary || null
					}
				});
			}
		}
	} catch (e) {
		console.warn("Missing profile enrichment warning:", e);
	}
	const all = Array.from(sessionMap.values());
	all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
	return all;
}
/** Fetch AI sessions for a specific user ID */
async function fetchUserAISessions(userId) {
	if (!userId) return [];
	const sessionMap = /* @__PURE__ */ new Map();
	try {
		const { data: dbSessions, error } = await supabase.from("ai_chat_sessions").select("*, profiles(full_name, email, user_profile_summary)").eq("user_id", userId).order("created_at", { ascending: false });
		if (!error && dbSessions && dbSessions.length > 0) for (const s of dbSessions) sessionMap.set(s.id, s);
	} catch (err) {
		console.warn("fetchUserAISessions DB error:", err);
	}
	try {
		const { data: moodSessions, error: moodErr } = await supabase.from("mood_entries").select("*, profiles(full_name, email, user_profile_summary)").eq("user_id", userId).eq("initial_mood", "AI_CHAT_SESSION").order("created_at", { ascending: false });
		if (!moodErr && moodSessions && moodSessions.length > 0) for (const m of moodSessions) try {
			const payload = JSON.parse(m.journal_response || "{}");
			const sId = payload.sessionId || m.id;
			const prof = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
			if (!sessionMap.has(sId)) sessionMap.set(sId, {
				id: sId,
				user_id: m.user_id,
				title: payload.userMessage ? payload.userMessage.length > 35 ? payload.userMessage.slice(0, 35) + "..." : payload.userMessage : "Konsultasi AI",
				created_at: payload.timestamp || m.created_at,
				profiles: {
					full_name: payload.userName || prof?.full_name || "Client",
					email: payload.userEmail || prof?.email || null,
					user_profile_summary: prof?.user_profile_summary || null
				}
			});
		} catch {}
	} catch (mErr) {
		console.warn("fetchUserAISessions mood_entries error:", mErr);
	}
	const localSessions = getLocalSessions(userId);
	for (const s of localSessions) if (s.user_id === userId) {
		if (!sessionMap.has(s.id)) sessionMap.set(s.id, s);
	}
	const all = Array.from(sessionMap.values());
	all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
	return all;
}
/** Fetch the latest active AI session for a specific user ID across database and local cache */
async function fetchUserActiveSession(userId) {
	if (!userId) return null;
	const sessions = await fetchUserAISessions(userId);
	if (sessions && sessions.length > 0) return sessions[0];
	return null;
}
function getLiveRealtimeMessages(sessionId, extraKeys = []) {
	const result = [];
	const searchKeys = /* @__PURE__ */ new Set();
	if (sessionId) {
		searchKeys.add(sessionId.toLowerCase());
		if (sessionId.includes("profile-session-")) searchKeys.add(sessionId.replace("profile-session-", "").toLowerCase());
		if (sessionId.includes("pending-")) searchKeys.add(sessionId.replace("pending-", "").toLowerCase());
	}
	for (const k of extraKeys) if (k) searchKeys.add(k.toLowerCase());
	for (const [key, msgs] of liveBroadcastMessagesMap.entries()) {
		const lowerKey = key.toLowerCase();
		for (const searchKey of searchKeys) {
			if (!searchKey) continue;
			if (lowerKey === searchKey || lowerKey.includes(searchKey) || searchKey.includes(lowerKey)) {
				for (const m of msgs) if (!result.some((r) => r.id === m.id || r.content === m.content && r.sender === m.sender)) result.push(m);
			}
		}
	}
	return result;
}
async function fetchAIMessagesForSession(sessionId, extraKeys = [], userId) {
	if (!sessionId) return [];
	const messagesMap = /* @__PURE__ */ new Map();
	if (!userId && INITIAL_SEED_MESSAGES[sessionId]) for (const m of INITIAL_SEED_MESSAGES[sessionId]) messagesMap.set(m.id, m);
	const extractedId = sessionId.replace("profile-session-", "").replace("pending-", "").toLowerCase();
	const searchKeys = [
		sessionId.toLowerCase(),
		extractedId,
		...extraKeys.map((k) => k.toLowerCase())
	].filter(Boolean);
	const localMsgs = getLocalMessages(userId).filter((m) => {
		const sid = m.session_id?.toLowerCase() || "";
		if (!searchKeys.some((k) => sid === k || sid.includes(k) || k.includes(sid))) return false;
		if (userId && m.user_id && m.user_id !== userId) return false;
		return true;
	});
	for (const m of localMsgs) messagesMap.set(m.id, m);
	const liveRtMsgs = getLiveRealtimeMessages(sessionId, extraKeys);
	for (const m of liveRtMsgs) {
		if (userId && m.user_id && m.user_id !== userId) continue;
		messagesMap.set(m.id, m);
	}
	try {
		const { data: dbMsgs, error } = await supabase.from("ai_chat_messages").select("*").eq("session_id", sessionId).order("created_at", { ascending: true });
		if (!error && dbMsgs && dbMsgs.length > 0) for (const m of dbMsgs) messagesMap.set(m.id, m);
		if (userId) {
			const { data: userSessions } = await supabase.from("ai_chat_sessions").select("id").eq("user_id", userId);
			if (userSessions && userSessions.length > 0) {
				const sessionIds = userSessions.map((s) => s.id);
				const { data: allUserDbMsgs } = await supabase.from("ai_chat_messages").select("*").in("session_id", sessionIds).order("created_at", { ascending: true });
				if (allUserDbMsgs) for (const m of allUserDbMsgs) messagesMap.set(m.id, m);
			}
		}
	} catch (err) {
		console.warn("Supabase fetchAIMessagesForSession error:", err);
	}
	try {
		let moodQuery = supabase.from("mood_entries").select("*").eq("initial_mood", "AI_CHAT_SESSION");
		if (userId) moodQuery = moodQuery.eq("user_id", userId);
		const { data: moodMsgs } = await moodQuery.order("created_at", { ascending: true });
		if (moodMsgs) for (const m of moodMsgs) try {
			const payload = JSON.parse(m.journal_response || "{}");
			if (payload.sessionId === sessionId || m.id === sessionId || Boolean(userId) && m.user_id === userId) {
				if (payload.userMessage) {
					const uId = `u-${m.id}`;
					messagesMap.set(uId, {
						id: uId,
						session_id: sessionId,
						sender: "user",
						content: payload.userMessage,
						created_at: payload.timestamp || m.created_at,
						user_id: m.user_id
					});
				}
				if (payload.assistantMessage) {
					const aId = `a-${m.id}`;
					messagesMap.set(aId, {
						id: aId,
						session_id: sessionId,
						sender: "assistant",
						content: payload.assistantMessage,
						created_at: payload.timestamp || m.created_at,
						user_id: m.user_id
					});
				}
			}
		} catch (pErr) {
			console.warn("Error parsing mood_entries message:", pErr);
		}
	} catch (e) {
		console.warn("mood_entries messages fetch warning:", e);
	}
	const all = Array.from(messagesMap.values());
	all.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
	const deduped = [];
	for (const msg of all) {
		const isTemp = msg.id.startsWith("u-temp") || msg.id.includes("-temp-");
		const existingIndex = deduped.findIndex((existing) => existing.sender === msg.sender && existing.content.trim() === msg.content.trim());
		if (existingIndex >= 0) {
			if ((deduped[existingIndex].id.startsWith("u-temp") || deduped[existingIndex].id.includes("-temp-")) && !isTemp) deduped[existingIndex] = msg;
		} else deduped.push(msg);
	}
	if (deduped.length === 0 && !userId) return [{
		id: `welcome-${sessionId}`,
		session_id: sessionId,
		sender: "assistant",
		content: "Halo Sahabat, aku Teman Pulih AI — representasi digital dari Aldi Wonk Aksan (Professional Life Coach & Certified Clinical Hypnotherapist). Aku hadir 24/7 untuk mendampingi dan mendengarkan keluh kesahmu di ruang aman yang tenang tanpa penghakiman ini. 🌿\n\nBagaimana kondisi batin dan pikiranmu hari ini? Silakan ceritakan apa saja yang sedang membuat dadamu terasa berat atau sesak...",
		created_at: (/* @__PURE__ */ new Date()).toISOString()
	}];
	return deduped;
}
//#endregion
export { fetchUserAISessions as a, getActiveSessionId as c, subscribeToConsultationPresence as d, subscribeToRealtimeAIChats as f, fetchAllAISessions as i, registerSessionLocally as l, deleteAISession as n, fetchUserActiveSession as o, trackConsultationPresence as p, fetchAIMessagesForSession as r, getActivePresences as s, broadcastRealtimeMessage as t, setActiveSessionId as u };
