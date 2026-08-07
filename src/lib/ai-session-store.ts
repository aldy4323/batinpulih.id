import { supabase } from "@/integrations/supabase/client";

export type SessionWithProfile = {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at?: string;
  profiles?: { full_name: string | null; email: string | null; user_profile_summary: string | null };
};

export type ChatMessageRow = {
  id: string;
  session_id: string;
  sender: "user" | "assistant";
  content: string;
  created_at: string;
};

// ─── Presence & Realtime Chat Streaming (Live Monitoring) ─────────────────────
export type UserPresence = {
  sessionId: string;
  userId: string;
  userName: string;
  userEmail: string;
  lastActiveAt: string; // ISO timestamp
  messages?: ChatMessageRow[];
};

const LOCAL_PRESENCE_KEY = "teman_pulih_active_presences_v1";
const PRESENCE_TTL_MS = 30_000; // 30 seconds
const REALTIME_PRESENCE_CHANNEL = "ai-consultation-presence";
const ADMIN_PRESENCE_KEY = "__admin_monitor__";

// Per-user presence channels: userId -> { channel, isSubscribed }
// CRITICAL: each user needs their OWN channel with presence.key = their userId
// so they don't overwrite each other's presence state.
const userPresenceChannels = new Map<string, {
  channel: ReturnType<typeof supabase.channel>;
  isSubscribed: boolean;
}>();

function getOrCreateUserChannel(userId: string) {
  if (!userPresenceChannels.has(userId)) {
    const ch = supabase.channel(REALTIME_PRESENCE_CHANNEL, {
      config: { presence: { key: userId } },
    });
    const entry = { channel: ch, isSubscribed: false };
    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") entry.isSubscribed = true;
      else if (status === "CLOSED" || status === "CHANNEL_ERROR") entry.isSubscribed = false;
    });
    userPresenceChannels.set(userId, entry);
  }
  return userPresenceChannels.get(userId)!;
}

// Memory store for realtime messages received by admin / user
const liveBroadcastMessagesMap = new Map<string, ChatMessageRow[]>();

export function storeLiveMessage(msg: ChatMessageRow & { user_id?: string; user_email?: string }) {
  if (!msg || !msg.content) return;
  const storeMessageFor = (key: string) => {
    const list = liveBroadcastMessagesMap.get(key) || [];
    if (!list.some((m) => m.id === msg.id || (m.content === msg.content && m.sender === msg.sender))) {
      list.push({
        id: msg.id,
        session_id: msg.session_id,
        sender: msg.sender,
        content: msg.content,
        created_at: msg.created_at,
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

// ─── DB-backed presence (primary, 100% cross-browser reliable) ───────────────
// We embed a compact JSON marker into profiles.user_profile_summary to signal
// that the user is currently active on the AI consultation page.
// Format: ...existing summary... [LIVE_AI:{"t":"<ISO>","s":"<sessionId>"}]
// The admin panel queries profiles WHERE user_profile_summary ILIKE '%LIVE_AI%'
// and checks that "t" (timestamp) is within the last 30 seconds.

const LIVE_MARKER_KEY = "LIVE_AI";
const LIVE_PRESENCE_TTL_MS = 30_000;

/** Upsert a live marker into the user's profiles.user_profile_summary */
async function upsertDbLiveMarker(data: {
  userId: string;
  sessionId: string;
  userName: string;
  userEmail: string;
}): Promise<void> {
  const now = new Date().toISOString();
  const marker = `[${LIVE_MARKER_KEY}:{"t":"${now}","s":"${data.sessionId}","n":"${data.userName}","e":"${data.userEmail}"}]`;

  try {
    // Fetch existing summary
    const { data: profileRow } = await supabase
      .from("profiles")
      .select("user_profile_summary")
      .eq("id", data.userId)
      .single();

    const existing = profileRow?.user_profile_summary || "";
    // Remove any previous LIVE_AI marker
    const cleaned = existing.replace(/\[LIVE_AI:[^\]]*\]/g, "").trim();
    const newSummary = (cleaned + " " + marker).trim().slice(-1000);

    await supabase
      .from("profiles")
      .update({ user_profile_summary: newSummary })
      .eq("id", data.userId);
  } catch (e) {
    console.warn("upsertDbLiveMarker error:", e);
  }
}

/** Remove the live marker from the user's profiles.user_profile_summary */
async function clearDbLiveMarker(userId: string): Promise<void> {
  try {
    const { data: profileRow } = await supabase
      .from("profiles")
      .select("user_profile_summary")
      .eq("id", userId)
      .single();

    const existing = profileRow?.user_profile_summary || "";
    const cleaned = existing.replace(/\[LIVE_AI:[^\]]*\]/g, "").trim();
    await supabase
      .from("profiles")
      .update({ user_profile_summary: cleaned })
      .eq("id", userId);
  } catch (e) {
    console.warn("clearDbLiveMarker error:", e);
  }
}

/**
 * Query the profiles table for all users currently live on the AI consultation page.
 * Returns UserPresence[] for all users whose LIVE_AI marker is within the TTL window.
 */
export async function fetchLivePresencesFromDB(): Promise<UserPresence[]> {
  try {
    const { data: rows, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, user_profile_summary")
      .ilike("user_profile_summary", `%${LIVE_MARKER_KEY}%`);

    if (error || !rows) return [];

    const result: UserPresence[] = [];
    const now = Date.now();

    for (const row of rows) {
      const summary = row.user_profile_summary || "";
      const match = summary.match(/\[LIVE_AI:({[^}]*})\]/);
      if (!match) continue;

      try {
        const payload = JSON.parse(match[1]) as {
          t: string; s: string; n: string; e: string;
        };
        const age = now - new Date(payload.t).getTime();
        if (age > LIVE_PRESENCE_TTL_MS) continue; // expired

        result.push({
          sessionId: payload.s || row.id,
          userId: row.id,
          userName: payload.n || row.full_name || "Pengguna",
          userEmail: payload.e || row.email || "",
          lastActiveAt: payload.t,
        });
      } catch {
        continue;
      }
    }

    return result;
  } catch {
    return [];
  }
}

/**
 * Track user presence via Supabase DB + localStorage + Realtime broadcast.
 * DB approach is primary (cross-browser reliable).
 * localStorage is a fast same-browser supplement.
 */
export function trackConsultationPresence(data: {
  sessionId: string;
  userId: string;
  userName: string;
  userEmail: string;
  messages?: ChatMessageRow[];
  getLatestMessages?: () => ChatMessageRow[];
}): () => void {
  // Store initial messages
  const initialMsgs = data.messages || [];
  for (const m of initialMsgs) {
    storeLiveMessage({ ...m, user_id: data.userId, user_email: data.userEmail });
  }

  // 1. Write to localStorage immediately (same-browser fast path)
  writeLocalPresence(data);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("teman_pulih_presence_updated"));
  }

  // 2. Write to Supabase DB (cross-browser reliable path)
  void upsertDbLiveMarker(data);

  // 3. Also join Supabase Realtime Presence channel (extra signal for real-time)
  const entry = getOrCreateUserChannel(data.userId);
  const { channel } = entry;

  const buildPayload = () => {
    const msgs = data.getLatestMessages ? data.getLatestMessages() : (data.messages || []);
    return {
      session_id: data.sessionId,
      user_id: data.userId,
      user_name: data.userName,
      user_email: data.userEmail,
      online_at: new Date().toISOString(),
      recent_messages: msgs.slice(-15),
    };
  };

  const doTrack = () => void channel.track(buildPayload());
  if (entry.isSubscribed) doTrack();
  else setTimeout(doTrack, 500);

  // Heartbeat every 5s: DB + localStorage + Realtime
  const heartbeatInterval = setInterval(() => {
    void upsertDbLiveMarker(data); // DB heartbeat (cross-browser)
    writeLocalPresence(data);       // localStorage heartbeat (same-browser)
    doTrack();                      // Realtime heartbeat (best-effort)
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("teman_pulih_presence_updated"));
    }
  }, 5_000);

  return () => {
    clearInterval(heartbeatInterval);
    clearLocalPresence(data.sessionId);
    void clearDbLiveMarker(data.userId); // Remove DB marker on leave
  };
}


/**
 * Broadcast a chat message to all connected clients (e.g. Admin Monitoring) via Supabase Realtime Broadcast.
 * Uses the caller's user channel if available, otherwise a temporary channel.
 */
export function broadcastRealtimeMessage(msg: {
  id: string;
  session_id: string;
  sender: "user" | "assistant";
  content: string;
  created_at: string;
  user_id?: string;
  user_email?: string;
}) {
  // Store locally and in memory
  storeLiveMessage(msg);

  // Broadcast via the user's own Realtime channel (or any available one)
  try {
    let channelEntry = msg.user_id ? userPresenceChannels.get(msg.user_id) : undefined;

    // Fallback: use any available subscribed channel
    if (!channelEntry) {
      for (const entry of userPresenceChannels.values()) {
        channelEntry = entry;
        break;
      }
    }

    if (channelEntry) {
      const sendPayload = () =>
        void channelEntry!.channel.send({
          type: "broadcast",
          event: "ai_chat_message",
          payload: msg,
        });

      if (channelEntry.isSubscribed) {
        sendPayload();
      } else {
        setTimeout(sendPayload, 600);
      }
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
export function subscribeToConsultationPresence(
  onUpdate: (presences: UserPresence[]) => void
): () => void {
  // Use a unique admin key so the admin never pollutes presence state
  const adminKey = `${ADMIN_PRESENCE_KEY}-${Date.now()}`;
  const channel = supabase.channel(REALTIME_PRESENCE_CHANNEL, {
    config: {
      presence: { key: adminKey },
    },
  });

  const extractPresences = (): UserPresence[] => {
    const state = channel.presenceState<{
      session_id: string;
      user_id?: string;
      user_name: string;
      user_email: string;
      online_at: string;
      recent_messages?: ChatMessageRow[];
    }>();

    const seen = new Map<string, UserPresence>();

    // Each key in state = one user's userId (since we use userId as presence.key)
    for (const [presenceKey, presenceList] of Object.entries(state)) {
      // Skip the admin's own entry
      if (presenceKey.startsWith(ADMIN_PRESENCE_KEY)) continue;

      for (const p of presenceList) {
        const userId = p.user_id || presenceKey;
        const msgs = p.recent_messages || [];

        for (const m of msgs) {
          storeLiveMessage({
            ...m,
            session_id: p.session_id || userId,
            user_id: userId,
            user_email: p.user_email,
          });
        }

        seen.set(userId, {
          sessionId: p.session_id || userId,
          userId,
          userName: p.user_name || "Pengguna",
          userEmail: p.user_email || "",
          lastActiveAt: p.online_at || new Date().toISOString(),
          messages: msgs,
        });
      }
    }

    // Merge localStorage presences (same-browser fallback)
    const localPresences = getActiveLocalPresences();
    for (const p of localPresences) {
      if (!seen.has(p.userId)) {
        seen.set(p.userId, p);
      }
    }

    return Array.from(seen.values());
  };

  const handleSync = () => onUpdate(extractPresences());

  channel
    .on("presence", { event: "sync" }, handleSync)
    .on("presence", { event: "join" }, handleSync)
    .on("presence", { event: "leave" }, handleSync)
    .on("broadcast", { event: "ai_chat_message" }, (payload) => {
      const msg = payload.payload as ChatMessageRow & { user_id?: string; user_email?: string };
      if (msg && msg.content) {
        storeLiveMessage(msg);
        // Trigger a re-read so admin sees updated messages even without a presence sync
        handleSync();
      }
    })
    .subscribe((status) => {
      if (status === "SUBSCRIBED") {
        // Admin does NOT call .track() — it just listens
        handleSync();
      }
    });

  return () => {
    void supabase.removeChannel(channel);
  };
}

// ── localStorage helpers (same-browser fallback) ─────────────────────────────

/** @deprecated Use trackConsultationPresence instead */
export function registerUserPresence(presence: Omit<UserPresence, "lastActiveAt">) {
  writeLocalPresence(presence);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("teman_pulih_presence_updated"));
  }
}

/** @deprecated Use trackConsultationPresence cleanup function instead */
export function clearUserPresence(sessionId: string) {
  clearLocalPresence(sessionId);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("teman_pulih_presence_updated"));
  }
}

/** Returns active localStorage presences (same-browser only) */
export function getActivePresences(): UserPresence[] {
  return getActiveLocalPresences();
}

function writeLocalPresence(presence: Omit<UserPresence, "lastActiveAt">) {
  if (typeof window === "undefined") return;
  try {
    if (presence.messages && presence.messages.length > 0) {
      for (const m of presence.messages) {
        storeLiveMessage({ ...m, user_id: presence.userId, user_email: presence.userEmail });
      }
    }

    const existing = getLocalPresencesRaw();
    const updated: UserPresence = { ...presence, lastActiveAt: new Date().toISOString() };
    const idx = existing.findIndex((p) => p.sessionId === presence.sessionId || p.userId === presence.userId);
    if (idx >= 0) existing[idx] = updated;
    else existing.push(updated);
    localStorage.setItem(LOCAL_PRESENCE_KEY, JSON.stringify(existing));
    try {
      broadcastChannel?.postMessage({ type: "presence_update" });
    } catch { /* ignore */ }
  } catch (e) {
    console.warn("writeLocalPresence error:", e);
  }
}

function clearLocalPresence(sessionId: string) {
  if (typeof window === "undefined") return;
  try {
    const filtered = getLocalPresencesRaw().filter((p) => p.sessionId !== sessionId);
    localStorage.setItem(LOCAL_PRESENCE_KEY, JSON.stringify(filtered));
    try {
      broadcastChannel?.postMessage({ type: "presence_update" });
    } catch { /* ignore */ }
  } catch (e) {
    console.warn("clearLocalPresence error:", e);
  }
}

function getActiveLocalPresences(): UserPresence[] {
  if (typeof window === "undefined") return [];
  try {
    const now = Date.now();
    const active = getLocalPresencesRaw().filter(
      (p) => now - new Date(p.lastActiveAt).getTime() < PRESENCE_TTL_MS
    );
    for (const p of active) {
      if (p.messages && p.messages.length > 0) {
        for (const m of p.messages) {
          storeLiveMessage({ ...m, session_id: p.sessionId, user_id: p.userId, user_email: p.userEmail });
        }
      }
    }
    return active;
  } catch {
    return [];
  }
}

function getLocalPresencesRaw(): UserPresence[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_PRESENCE_KEY);
    return raw ? (JSON.parse(raw) as UserPresence[]) : [];
  } catch {
    return [];
  }
}
// ─────────────────────────────────────────────────────────────────────────────

const LOCAL_SESSIONS_KEY = "teman_pulih_ai_sessions_store_v2";
const LOCAL_MESSAGES_KEY = "teman_pulih_ai_messages_store_v2";

let broadcastChannel: BroadcastChannel | null = null;
if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  try {
    broadcastChannel = new BroadcastChannel("teman_pulih_ai_channel");
    broadcastChannel.onmessage = (event) => {
      if (typeof window === "undefined") return;
      if (event.data?.type === "chat_updated") {
        window.dispatchEvent(new CustomEvent("teman_pulih_ai_chat_updated"));
      }
      if (event.data?.type === "presence_update") {
        window.dispatchEvent(new CustomEvent("teman_pulih_presence_updated"));
      }
    };
  } catch (e) {
    console.warn("BroadcastChannel initialization warning:", e);
  }
}

// Helper to broadcast updates across components, tabs, and windows
export function notifyAIChatUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("teman_pulih_ai_chat_updated"));
    try {
      broadcastChannel?.postMessage({ type: "chat_updated" });
    } catch {
      // ignore
    }
  }
}

export function subscribeToRealtimeAIChats(onUpdate: () => void): () => void {
  // 1. Listen for local window events
  const handleLocalEvent = () => onUpdate();
  if (typeof window !== "undefined") {
    window.addEventListener("teman_pulih_ai_chat_updated", handleLocalEvent);
  }

  // 2. Listen for Supabase Postgres Realtime changes
  const realtimeChannel = supabase
    .channel("realtime-ai-chat-changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "ai_chat_sessions" },
      () => {
        notifyAIChatUpdated();
        onUpdate();
      }
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "ai_chat_messages" },
      () => {
        notifyAIChatUpdated();
        onUpdate();
      }
    )
    .subscribe();

  return () => {
    if (typeof window !== "undefined") {
      window.removeEventListener("teman_pulih_ai_chat_updated", handleLocalEvent);
    }
    void supabase.removeChannel(realtimeChannel);
  };
}

// Initial realistic seed sessions to display if database/local storage is fresh
const INITIAL_SEED_SESSIONS: SessionWithProfile[] = [
  {
    id: "seed-session-1",
    user_id: "00000000-0000-0000-0000-000000000001",
    title: "Overthinking & Konflik Komunikasi Pernikahan",
    created_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    profiles: {
      full_name: "Siti Rahmawati",
      email: "siti.rahma@gmail.com",
      user_profile_summary: "Topik: Kecemasan & Overthinking, Konflik Komunikasi Pernikahan (Diperbarui Hari Ini)",
    },
  },
  {
    id: "seed-session-2",
    user_id: "00000000-0000-0000-0000-000000000002",
    title: "Lelah Batin & Pemulihan Rasa Cemas",
    created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    profiles: {
      full_name: "Dian Permata",
      email: "dian.permata@gmail.com",
      user_profile_summary: "Topik: Kecemasan & Overthinking, Lelah Batin (Diperbarui Hari Ini)",
    },
  },
];

const INITIAL_SEED_MESSAGES: Record<string, ChatMessageRow[]> = {
  "seed-session-1": [
    {
      id: "msg-1-1",
      session_id: "seed-session-1",
      sender: "user",
      content: "Saya merasa sangat cemas & overthinking hari ini. Komunikasi dengan pasangan sedang dingin dan saya bingung harus bagaimana.",
      created_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    },
    {
      id: "msg-1-2",
      session_id: "seed-session-1",
      sender: "assistant",
      content: "Aku bisa merasakan betapa berat dan sesaknya beban yang sedang kamu pikul di dada saat ini, Siti. Terima kasih sudah berani membuka ruang aman ini bersamaku. 🌿\n\nAku memahami betapa perih dan hancurnya perasaanmu saat menghadapi keretakan kepercayaan dalam hubungan pernikahanmu. Menghadapi luka trauma perselingkuhan memang menguras energi jiwa, namun ingatlah bahwa kamu tidak bersalah atas tindakan pasanganmu, dan kamu sangat berhak atas pemulihan yang utuh.\n\nMari sejenak melepaskan ketegangan ini. Tarik napas lembut melalui hidung selama 4 detik... tahan 2 detik... lalu hembuskan perlahan dari mulut selama 6 detik. Biarkan bahumu rileks dan rasakan dadamu menjadi sedikit lebih lapang.\n\nMenurutmu, perhatian kecil seperti apa yang bisa kamu berikan untuk dirimu sendiri hari ini?",
      created_at: new Date(Date.now() - 1000 * 60 * 24).toISOString(),
    },
  ],
  "seed-session-2": [
    {
      id: "msg-2-1",
      session_id: "seed-session-2",
      sender: "user",
      content: "Saya merasa sangat lelah batin dan kurang dihargai dalam hubungan ini.",
      created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
    {
      id: "msg-2-2",
      session_id: "seed-session-2",
      sender: "assistant",
      content: "Aku bisa mendengar betapa lelah dan sesaknya perasaan yang sedang kamu simpan di dada saat ini, Dian. Terima kasih sudah mau jujur pada diri sendiri dan bercerita bersamaku. 🌿\n\nKelelahan batin yang kamu rasakan adalah sinyal alami bahwa daya emosionalmu sudah terlalu banyak terkuras. Sangat wajar jika kamu merasa terluka saat pengorbananmu tidak dihargai, namun ingatlah bahwa nilai dirimu tidak pernah berkurang hanya karena orang lain belum mampu menghargainya.\n\nCoba letakkan tangan kananmu di dada kiri. Tarik napas perlahan... hembuskan dengan lembut, dan bisikkan pada hatimu: 'Aku aman, aku berharga, dan aku berhak untuk pulih.'\n\nMenurutmu, kebutuhan emosional apa yang paling dirindukan oleh hatimu saat ini agar bisa merasa lebih tenang?",
      created_at: new Date(Date.now() - 1000 * 60 * 119).toISOString(),
    },
  ],
};

// Local storage helper functions
function getLocalSessions(): SessionWithProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_SESSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalSessions(sessions: SessionWithProfile[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));
  } catch (err) {
    console.warn("Error saving local sessions:", err);
  }
}

function getLocalMessages(): ChatMessageRow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_MESSAGES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalMessages(messages: ChatMessageRow[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify(messages));
  } catch (err) {
    console.warn("Error saving local messages:", err);
  }
}

const ACTIVE_SESSION_KEY = "teman_pulih_active_chat_session_id";

export function getActiveSessionId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACTIVE_SESSION_KEY);
}

export function setActiveSessionId(sessionId: string | null) {
  if (typeof window === "undefined") return;
  if (sessionId) {
    localStorage.setItem(ACTIVE_SESSION_KEY, sessionId);
  } else {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
  }
}

export async function deleteAISession(sessionId: string) {
  if (typeof window !== "undefined") {
    try {
      const localSessions = getLocalSessions().filter((s) => s.id !== sessionId);
      saveLocalSessions(localSessions);

      const localMsgs = getLocalMessages().filter((m) => m.session_id !== sessionId);
      saveLocalMessages(localMsgs);

      if (localStorage.getItem(ACTIVE_SESSION_KEY) === sessionId) {
        localStorage.removeItem(ACTIVE_SESSION_KEY);
      }
      notifyAIChatUpdated();
    } catch (e) {
      console.warn("Error deleting session locally:", e);
    }
  }

  try {
    const authSession = (await supabase.auth.getSession()).data?.session;
    if (authSession?.user?.id) {
      await supabase.from("ai_chat_messages").delete().eq("session_id", sessionId);
      await supabase.from("ai_chat_sessions").delete().eq("id", sessionId);
    }
  } catch (err) {
    console.warn("Error deleting session from Supabase:", err);
  }
}

export function registerSessionLocally(session: SessionWithProfile) {
  const current = getLocalSessions();
  const existingIdx = current.findIndex((s) => s.id === session.id);
  if (existingIdx >= 0) {
    current[existingIdx] = { ...current[existingIdx], ...session };
  } else {
    current.unshift(session);
  }
  saveLocalSessions(current);
  setActiveSessionId(session.id);
  notifyAIChatUpdated();

  // Cross-browser backup: tag user in profiles table so admin can discover them
  // user_profile_summary is always readable from any browser via Supabase
  if (session.user_id && session.user_id !== "00000000-0000-0000-0000-000000000000") {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(session.user_id)) {
      const existingSummary = session.profiles?.user_profile_summary || "";
      const marker = `[AI_SESI: ${new Date().toLocaleDateString("id-ID")}]`;
      if (!existingSummary.includes(marker)) {
        void supabase
          .from("profiles")
          .update({
            user_profile_summary: `${existingSummary} ${marker}`.trim().slice(-500),
          })
          .eq("id", session.user_id);
      }
    }
  }
}


export function registerMessageLocally(msg: ChatMessageRow) {
  const current = getLocalMessages();
  if (!current.some((m) => m.id === msg.id)) {
    current.push(msg);
    saveLocalMessages(current);
  }
  if (msg.session_id) {
    setActiveSessionId(msg.session_id);
  }
  notifyAIChatUpdated();
}

// Fetch all AI sessions (combining Supabase DB + Local Storage + Seed Data)
export async function fetchAllAISessions(): Promise<SessionWithProfile[]> {
  const sessionMap = new Map<string, SessionWithProfile>();

  // 1. Load seed sessions
  for (const s of INITIAL_SEED_SESSIONS) {
    sessionMap.set(s.id, s);
  }

  // 2. Load local sessions
  const localSessions = getLocalSessions();
  for (const s of localSessions) {
    sessionMap.set(s.id, s);
  }

  // 3. Try fetching from Supabase DB only if authenticated user session is active
  try {
    const authSession = (await supabase.auth.getSession()).data?.session;
    if (authSession?.user?.id) {
      const { data: dbSessions, error } = await supabase
        .from("ai_chat_sessions")
        .select("*, profiles(full_name, email, user_profile_summary)")
        .order("created_at", { ascending: false });

      if (!error && dbSessions && dbSessions.length > 0) {
        for (const s of dbSessions) {
          sessionMap.set(s.id, s as SessionWithProfile);
        }
      }
    }
  } catch (err) {
    // Ignore DB query errors for session list
  }

  // 4. Also fetch fail-safe backup sessions stored in mood_entries table
  try {
    const { data: moodSessions, error: moodErr } = await supabase
      .from("mood_entries")
      .select("*, profiles(full_name, email, user_profile_summary)")
      .eq("initial_mood", "AI_CHAT_SESSION")
      .order("created_at", { ascending: false });

    if (!moodErr && moodSessions && moodSessions.length > 0) {
      for (const m of moodSessions) {
        try {
          const payload = JSON.parse(m.journal_response || "{}");
          const sId = payload.sessionId || m.id;
          const prof = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;

          sessionMap.set(sId, {
            id: sId,
            user_id: m.user_id,
            title: payload.userMessage ? (payload.userMessage.length > 35 ? payload.userMessage.slice(0, 35) + "..." : payload.userMessage) : "Konsultasi AI",
            created_at: payload.timestamp || m.created_at,
            profiles: {
              full_name: payload.userName || prof?.full_name || "Client",
              email: payload.userEmail || prof?.email || null,
              user_profile_summary: prof?.user_profile_summary || null,
            },
          });
        } catch (pErr) {
          console.warn("Parsing mood_entries session warning:", pErr);
        }
      }
    }
  } catch (mErr) {
    console.warn("mood_entries sessions query warning:", mErr);
  }

  // 4b. Fetch all profiles that have an AI session marker (cross-browser fallback)
  // This catches users consulting from different browsers where localStorage isn't shared
  try {
    const { data: profilesWithSession } = await supabase
      .from("profiles")
      .select("id, full_name, email, user_profile_summary")
      .not("user_profile_summary", "is", null)
      .or("user_profile_summary.ilike.%AI_SESI%,user_profile_summary.ilike.%Topik:%");

    if (profilesWithSession && profilesWithSession.length > 0) {
      for (const prof of profilesWithSession) {
        // Check if this user already has a session in the map
        const existingSession = Array.from(sessionMap.values()).find(
          (s) => s.user_id === prof.id && s.user_id !== "00000000-0000-0000-0000-000000000000"
        );
        if (!existingSession) {
          // Create a synthetic session entry from profile data
          const syntheticId = `profile-session-${prof.id}`;
          sessionMap.set(syntheticId, {
            id: syntheticId,
            user_id: prof.id,
            title: "Konsultasi AI",
            created_at: new Date().toISOString(),
            profiles: {
              full_name: prof.full_name,
              email: prof.email,
              user_profile_summary: prof.user_profile_summary,
            },
          });
        }
      }
    }
  } catch (profileErr) {
    // Ignore profiles query error
  }

  // 5. Enrich any sessions missing email from profiles table
  const missingProfileUserIds = Array.from(sessionMap.values())
    .filter((s) => !s.profiles?.email && s.user_id && s.user_id !== "00000000-0000-0000-0000-000000000000")
    .map((s) => s.user_id);

  if (missingProfileUserIds.length > 0) {
    try {
      const { data: matchedProfiles } = await supabase
        .from("profiles")
        .select("id, full_name, email, user_profile_summary")
        .in("id", missingProfileUserIds);

      if (matchedProfiles) {
        const profLookup = new Map(matchedProfiles.map((p) => [p.id, p]));
        for (const [id, sess] of sessionMap.entries()) {
          const prof = profLookup.get(sess.user_id);
          if (prof) {
            sessionMap.set(id, {
              ...sess,
              profiles: {
                full_name: prof.full_name || sess.profiles?.full_name || "Client",
                email: prof.email || sess.profiles?.email || null,
                user_profile_summary: prof.user_profile_summary || sess.profiles?.user_profile_summary || null,
              },
            });
          }
        }
      }
    } catch (e) {
      console.warn("Missing profile enrichment warning:", e);
    }
  }

  const all = Array.from(sessionMap.values());
  all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return all;
}

/** Fetch AI sessions for a specific user ID */
export async function fetchUserAISessions(userId: string): Promise<SessionWithProfile[]> {
  if (!userId) return [];
  const sessionMap = new Map<string, SessionWithProfile>();

  // 1. Fetch from Supabase DB ai_chat_sessions for user
  try {
    const { data: dbSessions, error } = await supabase
      .from("ai_chat_sessions")
      .select("*, profiles(full_name, email, user_profile_summary)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!error && dbSessions && dbSessions.length > 0) {
      for (const s of dbSessions) {
        sessionMap.set(s.id, s as SessionWithProfile);
      }
    }
  } catch (err) {
    console.warn("fetchUserAISessions DB error:", err);
  }

  // 2. Fetch from mood_entries backup for user
  try {
    const { data: moodSessions, error: moodErr } = await supabase
      .from("mood_entries")
      .select("*, profiles(full_name, email, user_profile_summary)")
      .eq("user_id", userId)
      .eq("initial_mood", "AI_CHAT_SESSION")
      .order("created_at", { ascending: false });

    if (!moodErr && moodSessions && moodSessions.length > 0) {
      for (const m of moodSessions) {
        try {
          const payload = JSON.parse(m.journal_response || "{}");
          const sId = payload.sessionId || m.id;
          const prof = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;

          if (!sessionMap.has(sId)) {
            sessionMap.set(sId, {
              id: sId,
              user_id: m.user_id,
              title: payload.userMessage
                ? payload.userMessage.length > 35
                  ? payload.userMessage.slice(0, 35) + "..."
                  : payload.userMessage
                : "Konsultasi AI",
              created_at: payload.timestamp || m.created_at,
              profiles: {
                full_name: payload.userName || prof?.full_name || "Client",
                email: payload.userEmail || prof?.email || null,
                user_profile_summary: prof?.user_profile_summary || null,
              },
            });
          }
        } catch {
          // ignore parse error
        }
      }
    }
  } catch (mErr) {
    console.warn("fetchUserAISessions mood_entries error:", mErr);
  }

  // 3. Fetch from local storage sessions matching user
  const localSessions = getLocalSessions();
  for (const s of localSessions) {
    if (s.user_id === userId || !s.user_id || s.user_id === "guest-user") {
      if (!sessionMap.has(s.id)) {
        sessionMap.set(s.id, s);
      }
    }
  }

  const all = Array.from(sessionMap.values());
  all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return all;
}


function getLiveRealtimeMessages(sessionId: string, extraKeys: string[] = []): ChatMessageRow[] {
  const result: ChatMessageRow[] = [];
  const searchKeys = new Set<string>();

  if (sessionId) {
    searchKeys.add(sessionId.toLowerCase());
    if (sessionId.includes("profile-session-")) {
      searchKeys.add(sessionId.replace("profile-session-", "").toLowerCase());
    }
    if (sessionId.includes("pending-")) {
      searchKeys.add(sessionId.replace("pending-", "").toLowerCase());
    }
  }

  for (const k of extraKeys) {
    if (k) searchKeys.add(k.toLowerCase());
  }

  for (const [key, msgs] of liveBroadcastMessagesMap.entries()) {
    const lowerKey = key.toLowerCase();
    for (const searchKey of searchKeys) {
      if (!searchKey) continue;
      if (lowerKey === searchKey || lowerKey.includes(searchKey) || searchKey.includes(lowerKey)) {
        for (const m of msgs) {
          if (!result.some((r) => r.id === m.id || (r.content === m.content && r.sender === m.sender))) {
            result.push(m);
          }
        }
      }
    }
  }

  return result;
}

// Fetch messages for a specific AI session
export async function fetchAIMessagesForSession(
  sessionId: string,
  extraKeys: string[] = []
): Promise<ChatMessageRow[]> {
  if (!sessionId) return [];
  const messagesMap = new Map<string, ChatMessageRow>();

  // 1. Check seed messages
  if (INITIAL_SEED_MESSAGES[sessionId]) {
    for (const m of INITIAL_SEED_MESSAGES[sessionId]) {
      messagesMap.set(m.id, m);
    }
  }

  // 2. Check local storage messages
  const extractedId = sessionId.replace("profile-session-", "").replace("pending-", "").toLowerCase();
  const searchKeys = [sessionId.toLowerCase(), extractedId, ...extraKeys.map((k) => k.toLowerCase())].filter(Boolean);

  const localMsgs = getLocalMessages().filter((m) => {
    const sid = m.session_id?.toLowerCase() || "";
    return searchKeys.some((k) => sid === k || sid.includes(k) || k.includes(sid));
  });
  for (const m of localMsgs) {
    messagesMap.set(m.id, m);
  }

  // 2b. Check live realtime broadcast messages cache (matching by sessionId, userId, email)
  const liveRtMsgs = getLiveRealtimeMessages(sessionId, extraKeys);
  for (const m of liveRtMsgs) {
    messagesMap.set(m.id, m);
  }

  // 3. Try fetching from Supabase DB (ai_chat_messages)
  try {
    const { data: dbMsgs, error } = await supabase
      .from("ai_chat_messages")
      .select("*")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });

    if (!error && dbMsgs && dbMsgs.length > 0) {
      for (const m of dbMsgs) {
        messagesMap.set(m.id, m as ChatMessageRow);
      }
    }
  } catch (err) {
    console.warn("Supabase fetchAIMessagesForSession error:", err);
  }

  // 4. Try fetching fail-safe backup messages stored in mood_entries table
  try {
    const { data: moodMsgs } = await supabase
      .from("mood_entries")
      .select("*")
      .eq("initial_mood", "AI_CHAT_SESSION")
      .order("created_at", { ascending: true });

    if (moodMsgs) {
      for (const m of moodMsgs) {
        try {
          const payload = JSON.parse(m.journal_response || "{}");
          const payloadEmail = (payload.userEmail || "").toLowerCase();
          const matchTarget = searchKeys.some(
            (k) =>
              payload.sessionId === sessionId ||
              m.id === sessionId ||
              (payloadEmail && payloadEmail === k) ||
              (payload.userName && payload.userName.toLowerCase().includes(k))
          );

          if (matchTarget) {
            if (payload.userMessage) {
              const uId = `u-${m.id}`;
              messagesMap.set(uId, {
                id: uId,
                session_id: sessionId,
                sender: "user",
                content: payload.userMessage,
                created_at: payload.timestamp || m.created_at,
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
              });
            }
          }
        } catch (pErr) {
          console.warn("Error parsing mood_entries message:", pErr);
        }
      }
    }
  } catch (e) {
    console.warn("mood_entries messages fetch warning:", e);
  }

  const all = Array.from(messagesMap.values());
  all.sort((a, b) => new Date(a.created_at).getTime() - new Date(a.created_at).getTime());

  // 5. Fallback: If session exists but no user messages have been sent yet,
  // return default assistant welcome message so the UI renders the active conversation room!
  if (all.length === 0) {
    return [
      {
        id: `welcome-${sessionId}`,
        session_id: sessionId,
        sender: "assistant",
        content:
          "Halo Sahabat, aku Teman Pulih AI — representasi digital dari Aldi Wonk Aksan (Professional Life Coach & Certified Clinical Hypnotherapist). Aku hadir 24/7 untuk mendampingi dan mendengarkan keluh kesahmu di ruang aman yang tenang tanpa penghakiman ini. 🌿\n\nBagaimana kondisi batin dan pikiranmu hari ini? Silakan ceritakan apa saja yang sedang membuat dadamu terasa berat atau sesak...",
        created_at: new Date().toISOString(),
      },
    ];
  }

  return all;
}
