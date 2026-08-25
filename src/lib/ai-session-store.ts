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
  user_id?: string;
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

const LOCAL_PRESENCE_KEY = "batin_pulih_active_presences_v1";
const PRESENCE_TTL_MS = 30_000; // 30 seconds
const REALTIME_PRESENCE_CHANNEL = "ai-consultation-presence";
const ADMIN_PRESENCE_KEY = "__admin_monitor__";

// Per-user presence channels: userId -> { channel, isSubscribed, onSubscribedListeners }
// CRITICAL: each user needs their OWN channel with presence.key = their userId
// so they don't overwrite each other's presence state.
const userPresenceChannels = new Map<string, {
  channel: ReturnType<typeof supabase.channel>;
  isSubscribed: boolean;
  onSubscribedListeners: Set<() => void>;
}>();

function getOrCreateUserChannel(userId: string) {
  if (!userPresenceChannels.has(userId)) {
    const ch = supabase.channel(REALTIME_PRESENCE_CHANNEL);
    const entry = {
      channel: ch,
      isSubscribed: false,
      onSubscribedListeners: new Set<() => void>(),
    };
    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        entry.isSubscribed = true;
        entry.onSubscribedListeners.forEach((cb) => {
          try { cb(); } catch { /* ignore */ }
        });
      } else if (status === "CLOSED" || status === "CHANNEL_ERROR") {
        entry.isSubscribed = false;
      }
    });
    userPresenceChannels.set(userId, entry);
  }
  return userPresenceChannels.get(userId)!;
}

// Memory store for realtime messages received by admin / user
const liveBroadcastMessagesMap = new Map<string, ChatMessageRow[]>();

export function storeLiveMessage(msg: ChatMessageRow & { user_id?: string; user_email?: string }) {
  if (!msg || !msg.content) return;
  // Ignore temporary optimistic placeholder messages (e.g. u-temp-...) from persistent store
  if (msg.id && (msg.id.startsWith("u-temp") || msg.id.includes("-temp-"))) return;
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

// ─── Supabase Realtime & DB Presence Fallback ───────────────

/**
 * DB activity fallback for live presences.
 * Queries recent messages sent in the last 10 minutes to detect active consultations
 * even if WebSocket connectivity is delayed or isolated across browser contexts.
 */
export async function fetchLivePresencesFromDB(): Promise<UserPresence[]> {
  try {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { data: recentMsgs, error: msgErr } = await supabase
      .from("ai_chat_messages")
      .select("session_id, sender, content, created_at")
      .gte("created_at", tenMinutesAgo)
      .order("created_at", { ascending: false });

    if (msgErr || !recentMsgs || recentMsgs.length === 0) return [];

    const sessionIds = Array.from(new Set(recentMsgs.map((m) => m.session_id)));
    const { data: dbSessions, error: sErr } = await supabase
      .from("ai_chat_sessions")
      .select("id, user_id, profiles(full_name, email, user_profile_summary)")
      .in("id", sessionIds);

    if (sErr || !dbSessions || dbSessions.length === 0) return [];

    const presences: UserPresence[] = [];
    for (const session of dbSessions) {
      const prof = Array.isArray(session.profiles) ? session.profiles[0] : session.profiles;
      const msgsForSession = recentMsgs.filter((m) => m.session_id === session.id);
      const latestMsg = msgsForSession[0];
      presences.push({
        sessionId: session.id,
        userId: session.user_id,
        userName: prof?.full_name || prof?.email?.split("@")[0] || "Pengguna",
        userEmail: prof?.email || "",
        lastActiveAt: latestMsg?.created_at || new Date().toISOString(),
        messages: msgsForSession as ChatMessageRow[],
      });
    }
    return presences;
  } catch (err) {
    console.warn("fetchLivePresencesFromDB warning:", err);
    return [];
  }
}

/**
 * Track user presence via Supabase Realtime Channel + localStorage.
 * Uses WebSockets in memory with immediate callback on channel subscription.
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
    window.dispatchEvent(new CustomEvent("batin_pulih_presence_updated"));
    window.dispatchEvent(new CustomEvent("teman_pulih_presence_updated"));
  }

  // 2. Join Supabase Realtime Presence channel (WebSocket in-memory)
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

  const doTrack = () => {
    try {
      void channel.track(buildPayload());
    } catch (e) {
      console.warn("channel.track warning:", e);
    }
  };

  if (entry.isSubscribed) {
    doTrack();
  }
  entry.onSubscribedListeners.add(doTrack);
  const t1 = setTimeout(doTrack, 300);
  const t2 = setTimeout(doTrack, 1000);

  // Heartbeat every 10s: localStorage + Realtime channel
  const heartbeatInterval = setInterval(() => {
    writeLocalPresence(data);       // localStorage heartbeat (same-browser)
    doTrack();                      // Realtime heartbeat (in-memory WebSocket)
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("batin_pulih_presence_updated"));
      window.dispatchEvent(new CustomEvent("teman_pulih_presence_updated"));
    }
  }, 10_000);

  return () => {
    entry.onSubscribedListeners.delete(doTrack);
    clearTimeout(t1);
    clearTimeout(t2);
    clearInterval(heartbeatInterval);
    clearLocalPresence(data.sessionId);
    try {
      void channel.untrack();
    } catch { /* ignore */ }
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
 * Used by the admin monitoring panel.
 * Returns a cleanup function.
 */
export function subscribeToConsultationPresence(
  onUpdate: (presences: UserPresence[]) => void
): () => void {
  const channel = supabase.channel(REALTIME_PRESENCE_CHANNEL);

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

    for (const [presenceKey, presenceList] of Object.entries(state)) {
      for (const p of presenceList) {
        if (!p || (!p.user_id && !p.user_email)) continue;
        const userId = p.user_id || p.user_email || presenceKey;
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
      if (p.userId && !seen.has(p.userId)) {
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
        handleSync();
      }
    })
    .subscribe((status) => {
      if (status === "SUBSCRIBED") {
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
    window.dispatchEvent(new CustomEvent("batin_pulih_presence_updated"));
    window.dispatchEvent(new CustomEvent("teman_pulih_presence_updated"));
  }
}

/** @deprecated Use trackConsultationPresence cleanup function instead */
export function clearUserPresence(sessionId: string) {
  clearLocalPresence(sessionId);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("batin_pulih_presence_updated"));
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
    broadcastChannel = new BroadcastChannel("batin_pulih_ai_channel");
    broadcastChannel.onmessage = (event) => {
      if (typeof window === "undefined") return;
      if (event.data?.type === "chat_updated") {
        window.dispatchEvent(new CustomEvent("batin_pulih_ai_chat_updated"));
      }
      if (event.data?.type === "presence_update") {
        window.dispatchEvent(new CustomEvent("batin_pulih_presence_updated"));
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

  // 2. Listen for Supabase Postgres Realtime & Broadcast changes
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
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "mood_entries" },
      () => {
        notifyAIChatUpdated();
        onUpdate();
      }
    )
    .on("broadcast", { event: "ai_chat_message" }, (payload) => {
      const msg = payload.payload as ChatMessageRow & { user_id?: string; user_email?: string };
      if (msg && msg.content) {
        storeLiveMessage(msg);
        notifyAIChatUpdated();
        onUpdate();
      }
    })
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
function getLocalSessions(userId?: string): SessionWithProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_SESSIONS_KEY);
    const sessions: SessionWithProfile[] = raw ? JSON.parse(raw) : [];
    if (userId) {
      return sessions.filter((s) => s.user_id === userId);
    }
    return sessions;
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

function getLocalMessages(userId?: string): ChatMessageRow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_MESSAGES_KEY);
    const msgs: ChatMessageRow[] = raw ? JSON.parse(raw) : [];
    if (userId) {
      return msgs.filter((m) => m.user_id === userId);
    }
    return msgs;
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

const ACTIVE_SESSION_KEY = "batin_pulih_active_chat_session_id";

export function getActiveSessionId(userId?: string): string | null {
  if (typeof window === "undefined") return null;
  if (userId) {
    const userKey = `${ACTIVE_SESSION_KEY}_${userId}`;
    return localStorage.getItem(userKey);
  }
  return localStorage.getItem(ACTIVE_SESSION_KEY);
}

export function setActiveSessionId(sessionId: string | null, userId?: string) {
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
  } else {
    if (sessionId) {
      localStorage.setItem(ACTIVE_SESSION_KEY, sessionId);
    } else {
      localStorage.removeItem(ACTIVE_SESSION_KEY);
    }
  }
}

export async function deleteAISession(sessionId: string) {
  if (sessionId) {
    liveBroadcastMessagesMap.delete(sessionId);
    liveBroadcastMessagesMap.delete(sessionId.toLowerCase());
    clearLocalPresence(sessionId);
  }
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
  if (!msg || !msg.content) return;
  // Ignore temporary optimistic placeholder messages
  if (msg.id && (msg.id.startsWith("u-temp") || msg.id.includes("-temp-"))) return;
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

  // 3. Fetch from local storage sessions matching user strictly
  const localSessions = getLocalSessions(userId);
  for (const s of localSessions) {
    if (s.user_id === userId) {
      if (!sessionMap.has(s.id)) {
        sessionMap.set(s.id, s);
      }
    }
  }

  const all = Array.from(sessionMap.values());
  all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return all;
}

/** Fetch the latest active AI session for a specific user ID across database and local cache */
export async function fetchUserActiveSession(userId: string): Promise<SessionWithProfile | null> {
  if (!userId) return null;
  const sessions = await fetchUserAISessions(userId);
  if (sessions && sessions.length > 0) {
    return sessions[0];
  }
  return null;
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
  extraKeys: string[] = [],
  userId?: string
): Promise<ChatMessageRow[]> {
  if (!sessionId) return [];
  const messagesMap = new Map<string, ChatMessageRow>();

  // 1. Seed messages: ONLY load seed messages if NO userId is specified (e.g. admin view)
  if (!userId && INITIAL_SEED_MESSAGES[sessionId]) {
    for (const m of INITIAL_SEED_MESSAGES[sessionId]) {
      messagesMap.set(m.id, m);
    }
  }

  // 2. Check local storage messages for this user
  const extractedId = sessionId.replace("profile-session-", "").replace("pending-", "").toLowerCase();
  const searchKeys = [sessionId.toLowerCase(), extractedId, ...extraKeys.map((k) => k.toLowerCase())].filter(Boolean);

  const localMsgs = getLocalMessages(userId).filter((m) => {
    const sid = m.session_id?.toLowerCase() || "";
    const matchesSession = searchKeys.some((k) => sid === k || sid.includes(k) || k.includes(sid));
    if (!matchesSession) return false;
    if (userId && m.user_id && m.user_id !== userId) return false;
    return true;
  });
  for (const m of localMsgs) {
    messagesMap.set(m.id, m);
  }

  // 2b. Check live realtime broadcast messages cache (matching by sessionId, userId, email)
  const liveRtMsgs = getLiveRealtimeMessages(sessionId, extraKeys);
  for (const m of liveRtMsgs) {
    if (userId && m.user_id && m.user_id !== userId) continue;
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

    if (userId) {
      const { data: userSessions } = await supabase
        .from("ai_chat_sessions")
        .select("id")
        .eq("user_id", userId);

      if (userSessions && userSessions.length > 0) {
        const sessionIds = userSessions.map((s) => s.id);
        const { data: allUserDbMsgs } = await supabase
          .from("ai_chat_messages")
          .select("*")
          .in("session_id", sessionIds)
          .order("created_at", { ascending: true });

        if (allUserDbMsgs) {
          for (const m of allUserDbMsgs) {
            messagesMap.set(m.id, m as ChatMessageRow);
          }
        }
      }
    }
  } catch (err) {
    console.warn("Supabase fetchAIMessagesForSession error:", err);
  }

  // 4. Try fetching fail-safe backup messages stored in mood_entries table
  try {
    let moodQuery = supabase
      .from("mood_entries")
      .select("*")
      .eq("initial_mood", "AI_CHAT_SESSION");

    if (userId) {
      moodQuery = moodQuery.eq("user_id", userId);
    }

    const { data: moodMsgs } = await moodQuery.order("created_at", { ascending: true });

    if (moodMsgs) {
      for (const m of moodMsgs) {
        try {
          const payload = JSON.parse(m.journal_response || "{}");
          const matchesSession = payload.sessionId === sessionId || m.id === sessionId || (Boolean(userId) && m.user_id === userId);

          if (matchesSession) {
            if (payload.userMessage) {
              const uId = `u-${m.id}`;
              messagesMap.set(uId, {
                id: uId,
                session_id: sessionId,
                sender: "user",
                content: payload.userMessage,
                created_at: payload.timestamp || m.created_at,
                user_id: m.user_id,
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
                user_id: m.user_id,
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
  all.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  // Deduplicate messages with identical sender and content
  const deduped: ChatMessageRow[] = [];
  for (const msg of all) {
    const isTemp = msg.id.startsWith("u-temp") || msg.id.includes("-temp-");
    const existingIndex = deduped.findIndex(
      (existing) =>
        existing.sender === msg.sender &&
        existing.content.trim() === msg.content.trim()
    );

    if (existingIndex >= 0) {
      const existingIsTemp = deduped[existingIndex].id.startsWith("u-temp") || deduped[existingIndex].id.includes("-temp-");
      if (existingIsTemp && !isTemp) {
        deduped[existingIndex] = msg;
      }
    } else {
      deduped.push(msg);
    }
  }

  // 5. Fallback for non-user view (e.g. Admin or preview) when session exists but has no messages
  if (deduped.length === 0 && !userId) {
    return [
      {
        id: `welcome-${sessionId}`,
        session_id: sessionId,
        sender: "assistant",
        content:
          "Halo Sahabat, aku **Batin Pulih AI**. Aku hadir 24/7 untuk mendampingi dan mendengarkan keluh kesahmu di ruang aman yang tenang. 🌿\n\nBagaimana kondisi batin dan pikiranmu hari ini? Silakan ceritakan apa saja yang sedang membuat dadamu terasa berat atau sesak...",
        created_at: new Date().toISOString(),
      },
    ];
  }

  return deduped;
}
