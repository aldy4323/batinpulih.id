import { supabase } from "@/integrations/supabase/client";
import { registerSessionLocally, registerMessageLocally, broadcastRealtimeMessage } from "@/lib/ai-session-store";
import { checkAndExpireUserMembership } from "@/lib/mayar";

export type ChatMessage = {
  id: string;
  sender: "user" | "assistant";
  content: string;
  created_at: string;
};

// ── Tier configuration ──────────────────────────────────────────────────────
export const TIER_SESSION_LIMITS: Record<string, number> = {
  free: 1,
  starter: 5,
  basic: 10,
  premium: 20,
};

export const TIER_SESSION_DURATION_MINUTES: Record<string, number> = {
  free: 30,
  starter: 45,
  basic: 60,
  premium: 90,
};

export function getSessionLimit(tier: string): number {
  return TIER_SESSION_LIMITS[tier.toLowerCase()] ?? 2;
}

export function getSessionDurationMinutes(tier: string): number {
  return TIER_SESSION_DURATION_MINUTES[tier.toLowerCase()] ?? 30;
}

// ── WIB (UTC+7) 00:01 reset helper ───────────────────────────────────────
export function getNextMidnightWIB(): Date {
  // WIB = UTC+7
  const now = new Date();
  const wibOffset = 7 * 60; // minutes
  const wibNow = new Date(now.getTime() + wibOffset * 60 * 1000);
  
  // Target 00:01:00 WIB
  let resetWib = new Date(
    Date.UTC(wibNow.getUTCFullYear(), wibNow.getUTCMonth(), wibNow.getUTCDate(), 0, 1, 0)
  );

  // If already past 00:01 WIB today, set target to 00:01 WIB tomorrow
  if (wibNow.getTime() >= resetWib.getTime()) {
    resetWib = new Date(
      Date.UTC(wibNow.getUTCFullYear(), wibNow.getUTCMonth(), wibNow.getUTCDate() + 1, 0, 1, 0)
    );
  }

  // Convert back to UTC
  return new Date(resetWib.getTime() - wibOffset * 60 * 1000);
}

export function isNewDayWIB(lastReset?: string | null): boolean {
  if (!lastReset) return true;
  const lastTime = new Date(lastReset).getTime();
  if (isNaN(lastTime)) return true;

  const wibOffset = 7 * 60 * 60 * 1000; // 7 hours in ms
  const nowWIB = new Date(Date.now() + wibOffset);
  const lastWIB = new Date(lastTime + wibOffset);

  return (
    nowWIB.getUTCFullYear() !== lastWIB.getUTCFullYear() ||
    nowWIB.getUTCMonth() !== lastWIB.getUTCMonth() ||
    nowWIB.getUTCDate() !== lastWIB.getUTCDate()
  );
}

export function getRemainingResetTime(_lastReset?: string | null): { hours: number; minutes: number; formatted: string } {
  const nextMidnight = getNextMidnightWIB();
  const remainingMs = Math.max(0, nextMidnight.getTime() - Date.now());

  const hours = Math.floor(remainingMs / (1000 * 60 * 60));
  const minutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));

  if (hours === 0 && minutes === 0) {
    return { hours: 0, minutes: 0, formatted: "kurang dari 1 menit" };
  }
  if (hours === 0) {
    return { hours: 0, minutes, formatted: `${minutes} menit` };
  }
  return { hours, minutes, formatted: `${hours} jam ${minutes} menit` };
}

// ── Session time remaining ────────────────────────────────────────────────
export function getSessionSecondsRemaining(sessionStartedAt?: string | null, tier = "free"): number {
  if (!sessionStartedAt) return getSessionDurationMinutes(tier) * 60;
  const startTime = new Date(sessionStartedAt).getTime();
  if (isNaN(startTime)) return getSessionDurationMinutes(tier) * 60;
  const durationMs = getSessionDurationMinutes(tier) * 60 * 1000;
  const elapsed = Date.now() - startTime;
  return Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
}

export function isSessionExpired(sessionStartedAt?: string | null, tier = "free"): boolean {
  return getSessionSecondsRemaining(sessionStartedAt, tier) <= 0;
}

// ── Daily chat limit check & session management ───────────────────────────
export async function checkAndIncrementDailyChatLimit(userId: string): Promise<{
  allowed: boolean;
  tierPlan: string;
  dailyCount: number;
  remaining: number;
  lastResetIso?: string;
  isSessionActive?: boolean;
}> {
  const nowIso = new Date().toISOString();

  try {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("tier_plan, tier_expires_at, membership_expires_at, membership_status, daily_chat_count, last_chat_reset, session_started_at")
      .eq("id", userId)
      .single();

    if (error || !profile) {
      return { allowed: true, tierPlan: "free", dailyCount: 0, remaining: getSessionLimit("free"), lastResetIso: nowIso };
    }

    // Check tier expiration
    let currentTier = (profile.tier_plan || "free").toLowerCase();
    const expiresAt = profile.tier_expires_at || profile.membership_expires_at;
    if (
      (currentTier !== "free" || profile.membership_status === "premium") &&
      expiresAt &&
      new Date(expiresAt) <= new Date()
    ) {
      currentTier = "free";
      void checkAndExpireUserMembership(userId);
    }

    let currentCount = profile.daily_chat_count || 0;
    let lastResetIso = profile.last_chat_reset || "";

    // Reset if new day in WIB
    if (isNewDayWIB(lastResetIso)) {
      currentCount = 0;
      lastResetIso = nowIso;
      await supabase
        .from("profiles")
        .update({ daily_chat_count: 0, last_chat_reset: nowIso, session_started_at: null })
        .eq("id", userId);
    }

    const limit = getSessionLimit(currentTier);

    // If session_started_at is set, ensure daily_chat_count in DB is at least 1 for this active session
    if (profile.session_started_at && currentCount === 0) {
      currentCount = 1;
      await supabase
        .from("profiles")
        .update({ daily_chat_count: 1 })
        .eq("id", userId);
    }

    // Check if user currently has an unexpired active session running
    let isSessionActive = false;
    if (profile.session_started_at) {
      const remainingSecs = getSessionSecondsRemaining(profile.session_started_at, currentTier);
      if (remainingSecs > 0) {
        isSessionActive = true;
      } else {
        // Session expired, clear session_started_at
        await supabase
          .from("profiles")
          .update({ session_started_at: null })
          .eq("id", userId);
      }
    }

    // If an active session is currently running, allowed = true
    if (isSessionActive) {
      return {
        allowed: true,
        tierPlan: currentTier,
        dailyCount: currentCount,
        remaining: Math.max(0, limit - currentCount),
        lastResetIso,
        isSessionActive: true,
      };
    }

    // If no active session, check if user reached daily limit
    if (currentCount >= limit) {
      return {
        allowed: false,
        tierPlan: currentTier,
        dailyCount: currentCount,
        remaining: 0,
        lastResetIso,
        isSessionActive: false,
      };
    }

    return {
      allowed: true,
      tierPlan: currentTier,
      dailyCount: currentCount,
      remaining: limit - currentCount,
      lastResetIso,
      isSessionActive: false,
    };
  } catch (err) {
    console.warn("Error checking daily session limit:", err);
    return { allowed: true, tierPlan: "free", dailyCount: 0, remaining: getSessionLimit("free"), lastResetIso: nowIso };
  }
}

/** Mark session start — called once on first message of a new session */
export async function startConsultationSession(userId: string): Promise<void> {
  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("daily_chat_count, last_chat_reset, session_started_at")
      .eq("id", userId)
      .single();

    let currentCount = profile?.daily_chat_count || 0;
    const lastReset = profile?.last_chat_reset;

    if (isNewDayWIB(lastReset)) {
      currentCount = 0;
    }

    // Ensure count increases if not already counted for this session
    const nextCount = profile?.session_started_at ? Math.max(1, currentCount) : currentCount + 1;

    await supabase
      .from("profiles")
      .update({
        session_started_at: new Date().toISOString(),
        daily_chat_count: nextCount,
        last_chat_reset: new Date().toISOString(),
      })
      .eq("id", userId);
  } catch (err) {
    console.warn("Could not mark session start:", err);
  }
}

/** End session — clear session_started_at */
export async function endConsultationSession(userId: string, _currentCount?: number): Promise<void> {
  try {
    await supabase
      .from("profiles")
      .update({
        session_started_at: null,
      })
      .eq("id", userId);
  } catch (err) {
    console.warn("Could not end session:", err);
  }
}

export async function sendAIChatMessage({
  sessionId,
  userId,
  userEmail,
  userName,
  userContent,
  history = [],
}: {
  sessionId?: string;
  userId: string;
  userEmail?: string;
  userName?: string;
  userContent: string;
  history?: ChatMessage[];
}): Promise<{
  sessionId: string;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
  dailyInfo: { allowed: boolean; remaining: number };
}> {
  // Validate UUID format for Supabase foreign key (fallback to guest UUID if invalid)
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const isRealUser = uuidRegex.test(userId) && userId !== "00000000-0000-0000-0000-000000000000";
  const validUserId = isRealUser ? userId : "00000000-0000-0000-0000-000000000000";

  // 1. Check daily chat limit
  const dailyCheck = isRealUser 
    ? await checkAndIncrementDailyChatLimit(validUserId)
    : { allowed: true, tierPlan: "free", dailyCount: 0, remaining: 99, isSessionActive: true };

  if (!dailyCheck.allowed) {
    throw new Error("CHAT_LIMIT_EXHAUSTED");
  }

  // If this message starts a new session, record session start server-side
  if (isRealUser && !dailyCheck.isSessionActive) {
    await startConsultationSession(validUserId);
  }

  // Ensure profile row exists for real users
  if (isRealUser) {
    try {
      const { data: existingProf } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", validUserId)
        .maybeSingle();

      if (!existingProf) {
        await supabase.from("profiles").upsert({
          id: validUserId,
          full_name: userName || "Pengguna Teman Pulih",
          email: userEmail || "user@temanpulih.id",
          tier_plan: "free",
        });
      }
    } catch (pErr) {
      // Ignore if profiles table missing column
    }
  }

  const nowIso = new Date().toISOString();
  let activeSessionId = sessionId;

  // 2. Try persisting or resolving session in Supabase if table exists & user is real
  if (isRealUser && (!activeSessionId || !uuidRegex.test(activeSessionId))) {
    try {
      const { data: newSession, error: sErr } = await supabase
        .from("ai_chat_sessions")
        .insert({ user_id: validUserId, title: userContent.slice(0, 30) + "..." })
        .select("*")
        .single();

      if (!sErr && newSession) {
        activeSessionId = newSession.id;
      } else {
        activeSessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      }
    } catch (err) {
      activeSessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    }
  } else if (!activeSessionId) {
    activeSessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  // 3. Prepare & Try saving User Message to Supabase
  let userMsgObj: ChatMessage = {
    id: `u-${Date.now()}`,
    sender: "user",
    content: userContent,
    created_at: nowIso,
  };

  if (isRealUser && activeSessionId && uuidRegex.test(activeSessionId)) {
    try {
      const { data: userMsg, error: uErr } = await supabase
        .from("ai_chat_messages")
        .insert({
          session_id: activeSessionId,
          sender: "user",
          content: userContent,
        })
        .select("*")
        .single();

      if (!uErr && userMsg) {
        userMsgObj = userMsg as ChatMessage;
      }
    } catch (err) {
      // Ignore DB write error
    }
  }

  // 4. Fetch User Profile Summary & Knowledge Base for Context
  let clientName = userName || (isRealUser ? "Teman" : "Sahabat");
  let clientEmail = userEmail || "user@temanpulih.id";
  let clientSummary: string | null = null;
  let kbContext = "";

  if (isRealUser) {
    try {
      const { data: prof } = await supabase
        .from("profiles")
        .select("full_name, email, user_profile_summary")
        .eq("id", validUserId)
        .maybeSingle();

      if (prof?.full_name) clientName = prof.full_name;
      if (prof?.email) clientEmail = prof.email;
      if (prof?.user_profile_summary) clientSummary = prof.user_profile_summary;
    } catch (err) {
      // Ignore profile fetch error
    }
  }

  try {
    const { data: kbItems } = await supabase
      .from("ai_knowledge_base")
      .select("title, content")
      .eq("is_active", true)
      .limit(3);

    if (kbItems && kbItems.length > 0) {
      kbContext = kbItems.map((k) => `[${k.title}]: ${k.content}`).join("\n");
    }
  } catch (err) {
    // Ignore KB table missing
  }

  // 5. Generate AI Response (Gemini API with multi-turn conversation history or R.A.S.A Engine)
  const assistantReplyText = await generateAIResponse({
    userText: userContent,
    clientName,
    clientSummary,
    kbContext,
    history,
  });

  // 6. Prepare & Try saving Assistant Message to Supabase
  let assistantMsgObj: ChatMessage = {
    id: `a-${Date.now()}`,
    sender: "assistant",
    content: assistantReplyText,
    created_at: new Date().toISOString(),
  };

  if (isRealUser && uuidRegex.test(activeSessionId)) {
    try {
      const { data: assistantMsg, error: aErr } = await supabase
        .from("ai_chat_messages")
        .insert({
          session_id: activeSessionId,
          sender: "assistant",
          content: assistantReplyText,
        })
        .select("*")
        .single();

      if (!aErr && assistantMsg) {
        assistantMsgObj = assistantMsg as ChatMessage;
      }
    } catch (err) {
      // Ignore DB write error
    }
  }

  // 7. Universal persistent backup to mood_entries table in Supabase if logged in
  if (isRealUser) {
    try {
      const backupPayload = JSON.stringify({
        sessionId: activeSessionId,
        userName: clientName,
        userEmail: clientEmail,
        userMessage: userContent,
        assistantMessage: assistantReplyText,
        timestamp: nowIso,
      });

      const currentAuthUser = (await supabase.auth.getUser()).data?.user;
      if (currentAuthUser?.id) {
        await supabase.from("mood_entries").insert({
          user_id: currentAuthUser.id,
          initial_mood: "AI_CHAT_SESSION",
          initial_intensity: 5,
          journal_response: backupPayload,
        });
      }
    } catch (mErr) {
      // Ignore fallback write error
    }
  }

  // 8. Register session and messages in local session store for instant dashboard sync
  try {
    registerSessionLocally({
      id: activeSessionId,
      user_id: validUserId,
      title: userContent.slice(0, 30) + "...",
      created_at: nowIso,
      profiles: {
        full_name: clientName,
        email: clientEmail,
        user_profile_summary: clientSummary,
      },
    });

    broadcastRealtimeMessage({
      id: userMsgObj.id,
      session_id: activeSessionId,
      sender: "user",
      content: userContent,
      created_at: userMsgObj.created_at,
      user_id: validUserId,
      user_email: clientEmail,
    });

    broadcastRealtimeMessage({
      id: assistantMsgObj.id,
      session_id: activeSessionId,
      sender: "assistant",
      content: assistantReplyText,
      created_at: assistantMsgObj.created_at,
      user_id: validUserId,
      user_email: clientEmail,
    });
  } catch (storeErr) {
    console.warn("Local session store registration warning:", storeErr);
  }

  // 9. Background update client profile summary (Memory & Context Awareness)
  void updateClientProfileSummary(validUserId, userContent, clientSummary);

  return {
    sessionId: activeSessionId,
    userMessage: userMsgObj,
    assistantMessage: assistantMsgObj,
    dailyInfo: { allowed: dailyCheck.allowed, remaining: dailyCheck.remaining },
  };
}

async function generateAIResponse({
  userText,
  clientName,
  clientSummary,
  kbContext,
  history = [],
}: {
  userText: string;
  clientName: string;
  clientSummary?: string | null;
  kbContext?: string;
  history?: ChatMessage[];
}): Promise<string> {
  const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || (import.meta.env as Record<string, string | undefined>).GEMINI_API_KEY;

  if (geminiApiKey) {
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

      // Build multi-turn conversation payload for Gemini API
      const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [
        {
          role: "user",
          parts: [{ text: systemPrompt }],
        },
        {
          role: "model",
          parts: [{ text: "Siap, Aku memahami seluruh instruksi, filosofi, area keahlian, kerangka respon 3 langkah, dan batasan respons sebagai Professional Life Coach. Aku siap mendampingi klien." }],
        },
      ];

      // Append past chat history (up to last 10 turns for strong memory)
      const pastMessages = (history || []).filter((m) => m.id !== "welcome").slice(-10);
      for (const msg of pastMessages) {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.content }],
        });
      }

      // Append current user message
      contents.push({
        role: "user",
        parts: [{ text: userText }],
      });

      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(geminiApiKey)}`;
      const headers: Record<string, string> = { "Content-Type": "application/json" };

      const response = await fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 4096,
          },
        }),
      });

      if (response.ok) {
        const json = await response.json();
        const candidate = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidate) return candidate.trim();
      } else {
        const errJson = await response.json().catch(() => ({}));
        console.warn("Gemini API call returned non-OK status:", response.status, errJson);
      }
    } catch (err) {
      console.warn("Gemini API call failed, falling back to R.A.S.A Framework Engine:", err);
    }
  } else {
    console.warn("VITE_GEMINI_API_KEY is not defined. Using R.A.S.A Framework Simulation Engine.");
  }

  // Fallback: R.A.S.A Framework Simulation Engine (Teman Pulih AI Persona)
  return generateEmpatheticResponse(userText, clientName, clientSummary);
}

function generateEmpatheticResponse(userText: string, name: string, summary?: string | null): string {
  const lower = userText.toLowerCase();

  // Safety & Crisis Protocol check
  const crisisKeywords = ["bunuh diri", "menyakiti diri", "akhiri hidup", "tidak kuat hidup", "ingin mati", "putus asa ekstrem"];
  if (crisisKeywords.some((kw) => lower.includes(kw))) {
    return `Aku bisa merasakan betapa berat, gelap, dan sesaknya beban yang sedang kamu pikul di dada saat ini. Terima kasih sudah mau bertahan dan menyampaikan rasa ini kepadaku.

Sahabat, keselamatan dan hidupmu sangat berharga. Jika kamu merasa tidak aman dengan dirimu saat ini, tolong segera hubungi layanan darurat atau Hotlines Kesehatan Jiwa Kemenkes RI di 119 (Ext. 8) / Love Inside Suicide Awareness (LISA) di 0811-3855-472.

Aku di sini tetap bersamamu di ruang aman ini. Maukah kamu mengambil satu napas pelan bersama Aku dan bercerita hal terkecil apa yang bisa Aku bantu tenangkan saat ini?`;
  }

  // Contextual Branching based on User Input Intent
  let valStep = "";
  let reframingStep = "";
  let groundingStep = "";
  let questionStep = "";

  if (lower.includes("marah") || lower.includes("emosi") || lower.includes("kesal") || lower.includes("benci") || lower.includes("dendam") || lower.includes("jengkel")) {
    valStep = `Aku sangat memahami betapa membakarnya rasa marah dan gejolak emosi di dalam dadamu saat ini, ${name}. Marah adalah reaksi yang sangat manusiawi saat batas dirimu dilanggar atau saat kamu merasa disakiti.`;
    reframingStep = `Kemarahanmu hadir untuk memberi tahu bahwa ada bagian dari dirimu yang terluka dan butuh dilindungi. Kamu tidak perlu menekan rasa marah ini, namun izinkan diri untuk menyalurkannya tanpa melukai kedamaian batinmu sendiri.`;
    groundingStep = `Saat emosi memuncak, coba tunda setiap keputusan atau balasan verbal. Tarik napas dalam melalui hidung selama 4 detik, tahan 2 detik, lalu hembuskan napas kuat dari mulut seolah melepaskan uap panas dari dadamu. Lakukan 3 kali.`;
    questionStep = `Jika kita melihat di balik rasa marahmu saat ini, rasa sakit atau kekecewaan apa yang sebenarnya paling ingin didengarkan dan dipeluk dari hatimu?`;
  } else if (lower.includes("selingkuh") || lower.includes("trauma") || lower.includes("suami") || lower.includes("pasangan") || lower.includes("pernikahan") || lower.includes("cerai")) {
    valStep = `Aku memahami betapa perih dan hancurnya perasaanmu saat menghadapi keretakan kepercayaan dalam hubungan pernikahanmu, ${name}.`;
    reframingStep = `Menghadapi rasa sakit dari perselingkuhan atau konflik mendalam memang sangat menguras energi jiwa. Ingatlah bahwa kamu tidak bersalah atas tindakan pasanganmu, dan kamu sangat berhak mendapatkan pemulihan batin yang utuh.`;
    groundingStep = `Coba letakkan tangan kananmu di dada kiri. Tarik napas perlahan... hembuskan dengan lembut, dan katakan pada dirimu sendiri: "Aku aman, aku berharga, dan aku berhak untuk pulih."`;
    questionStep = `Menurutmu, perhatian kecil seperti apa yang bisa kamu berikan untuk merawat dirimu sendiri hari ini?\n\n*Catatan:* Jika kamu merasa butuh ruang terpandu yang lebih dalam untuk melepaskan beban luka batin ini secara utuh, kamu selalu bisa menjadwalkan sesi Private Mentoring atau Clinical Hypnotherapy langsung bersama Mas Aldi Wonk Aksan melalui menu Konsultasi Private di aplikasi Teman Pulih ini.`;
  } else if (lower.includes("cemas") || lower.includes("panik") || lower.includes("overthinking") || lower.includes("takut") || lower.includes("khawatir")) {
    valStep = `Aku bisa mendengar betapa bising dan melelahkannya pikiran yang sedang berputar di kepalamu saat ini, ${name}.`;
    reframingStep = `Overthinking dan kecemasan berlebih adalah sinyal bahwa pikiran sadarmu sedang berusaha keras melindungi dari rasa takut yang belum tersalurkan. Kamu tidak perlu menyelesaikan seluruh masalah hidupmu sekaligus hari ini.`;
    groundingStep = `Mari sejenak melepaskan ketegangan ini. Fokuskan perhatian pada pijakan kakimu di lantai. Tarik napas lembut 4 detik, tahan 2 detik, lalu hembuskan perlahan 6 detik. Biarkan bahumu rileks.`;
    questionStep = `Langkah kecil terkecil apa yang bisa kita ambil bersama saat ini untuk menghentikan putaran pikiran berlebih itu?`;
  } else if (lower.includes("sedih") || lower.includes("menangis") || lower.includes("hampa") || lower.includes("kecewa") || lower.includes("lelah") || lower.includes("sepi")) {
    valStep = `Aku bisa merasakan betapa dalamnya rasa sedih dan kelelahan batin yang sedang kamu simpan di dada saat ini, ${name}.`;
    reframingStep = `Menangis atau merasa lelah adalah bukti bahwa kamu sudah bertahan sangat kuat hingga detik ini. Mengakui kesedihan bukanlah tanda kelemahan, melainkan awal dari proses pemulihan jiwamu.`;
    groundingStep = `Usap dadamu dengan lembut. Napas pelan-pelan... Biarkan rasa sedih itu mengalir tanpa perlu kamu tahan atau lawan saat ini.`;
    questionStep = `Menurutmu, kata-kata penguatan seperti apa yang paling dirindukan oleh jiwamu untuk didengar saat ini?`;
  } else {
    // General Empathetic Response
    valStep = `Aku mendengar dan merasakan betul apa yang sedang kamu sampaikan di ruang aman ini, ${name}. Terima kasih sudah mau terbuka bersamaku.`;
    reframingStep = `Setiap emosi yang hadir dalam hidupmu—baik itu cemas, bingung, marah, atau lelah—memiliki pesan penting tentang apa yang saat ini butuh kamu rawat. Kamu berhak berproses sesuai kecepatan dirimu sendiri.`;
    groundingStep = `Mari sejenak melepaskan ketegangan. Tarik napas lembut melalui hidung selama 4 detik, tahan 2 detik, lalu hembuskan perlahan dari mulut selama 6 detik.`;
    questionStep = `Menurutmu, ruang tenang atau bentuk perhatian seperti apa yang paling dibutuhkan oleh hatimu saat ini?`;
  }

  return `${valStep}\n\n${reframingStep}\n\n${groundingStep}\n\n${questionStep}`;
}

async function updateClientProfileSummary(userId: string, latestInput: string, currentSummary?: string | null) {
  try {
    const lower = latestInput.toLowerCase();
    const topics: string[] = [];

    if (lower.includes("pernikahan") || lower.includes("suami") || lower.includes("istri")) topics.push("Konflik Pernikahan");
    if (lower.includes("selingkuh")) topics.push("Pola Perselingkuhan");
    if (lower.includes("narsistik") || lower.includes("narsis")) topics.push("Indikasi Pasangan Narsistik");
    if (lower.includes("cemas") || lower.includes("panik") || lower.includes("overthinking")) topics.push("Kecemasan & Overthinking");

    if (topics.length === 0) return;

    const existing = currentSummary ? currentSummary + " | " : "";
    const updatedSummary = `${existing}Topik: ${topics.join(", ")} (Diperbarui ${new Date().toLocaleDateString("id-ID")})`;

    await supabase
      .from("profiles")
      .update({ user_profile_summary: updatedSummary.slice(-500) })
      .eq("id", userId);
  } catch (err) {
    console.warn("Could not update user profile summary:", err);
  }
}

