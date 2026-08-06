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

const LOCAL_SESSIONS_KEY = "teman_pulih_ai_sessions_store_v2";
const LOCAL_MESSAGES_KEY = "teman_pulih_ai_messages_store_v2";

let broadcastChannel: BroadcastChannel | null = null;
if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  try {
    broadcastChannel = new BroadcastChannel("teman_pulih_ai_channel");
    broadcastChannel.onmessage = (event) => {
      if (event.data?.type === "chat_updated") {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("teman_pulih_ai_chat_updated"));
        }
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
      content: "Halo Siti, terima kasih telah menyempatkan waktu untuk merawat emosimu hari ini. Saya di sini mendampingimu sebagai Life Coach & Psikolog emosionalmu dengan penuh kehangatan tanpa menghakimi. 🌿\n\nSaya memahami bahwa dinamika komunikasi dalam hubungan pernikahanmu sedang memberikan tekanan emosional yang cukup dalam. Rasa bingung, luka, atau cemas dalam hubungan adalah hal yang sangat berat untuk dirasakan sendirian.\n\nMari kita ambil napas perlahan... Hembuskan dengan lembut. Menurutmu, langkah kecil apa yang bisa kita usahakan bersama untuk memberikan ruang tenang bagi hatimu saat ini?",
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
      content: "Halo Dian, terima kasih sudah mau jujur pada diri sendiri dan bercerita di sini. 🌿\n\nKelelahan batin yang kamu rasakan adalah sinyal bahwa daya emosionalmu sudah terlalu banyak terkuras. Sangat wajar jika kamu merasa terluka saat pengorbananmu terasa kurang dihargai.\n\nMari pelan-pelan kita uraikan beban ini. Ingatlah bahwa kamu sangat berhak mendapatkan kedamaian jiwa.",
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

export function registerSessionLocally(session: SessionWithProfile) {
  const current = getLocalSessions();
  const existingIdx = current.findIndex((s) => s.id === session.id);
  if (existingIdx >= 0) {
    current[existingIdx] = { ...current[existingIdx], ...session };
  } else {
    current.unshift(session);
  }
  saveLocalSessions(current);
  notifyAIChatUpdated();
}

export function registerMessageLocally(msg: ChatMessageRow) {
  const current = getLocalMessages();
  if (!current.some((m) => m.id === msg.id)) {
    current.push(msg);
    saveLocalMessages(current);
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

  // 3. Try fetching from Supabase DB
  try {
    const { data: dbSessions, error } = await supabase
      .from("ai_chat_sessions")
      .select("*, profiles(full_name, email, user_profile_summary)")
      .order("created_at", { ascending: false });

    if (!error && dbSessions && dbSessions.length > 0) {
      for (const s of dbSessions) {
        sessionMap.set(s.id, s as SessionWithProfile);
      }
    } else {
      // Fallback query without profiles join
      const { data: rawSessions } = await supabase
        .from("ai_chat_sessions")
        .select("*")
        .order("created_at", { ascending: false });

      if (rawSessions && rawSessions.length > 0) {
        const userIds = Array.from(new Set(rawSessions.map((r) => r.user_id)));
        const { data: userProfiles } = await supabase
          .from("profiles")
          .select("id, full_name, email, user_profile_summary")
          .in("id", userIds);

        const profMap = new Map((userProfiles || []).map((p) => [p.id, p]));

        for (const s of rawSessions) {
          const prof = profMap.get(s.user_id);
          sessionMap.set(s.id, {
            ...s,
            profiles: prof
              ? { full_name: prof.full_name, email: prof.email, user_profile_summary: prof.user_profile_summary }
              : { full_name: "Client", email: null, user_profile_summary: null },
          } as SessionWithProfile);
        }
      }
    }
  } catch (err) {
    console.warn("Supabase fetchAllAISessions error, using local fallback:", err);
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
            title: payload.userMessage ? payload.userMessage.slice(0, 30) + "..." : "Sesi Konsultasi AI",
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

// Fetch messages for a specific AI session
export async function fetchAIMessagesForSession(sessionId: string): Promise<ChatMessageRow[]> {
  const messagesMap = new Map<string, ChatMessageRow>();

  // 1. Check seed messages
  if (INITIAL_SEED_MESSAGES[sessionId]) {
    for (const m of INITIAL_SEED_MESSAGES[sessionId]) {
      messagesMap.set(m.id, m);
    }
  }

  // 2. Check local messages
  const localMsgs = getLocalMessages().filter((m) => m.session_id === sessionId);
  for (const m of localMsgs) {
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
          if (payload.sessionId === sessionId || m.id === sessionId) {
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
  all.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  return all;
}
