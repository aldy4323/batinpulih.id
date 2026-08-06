import { supabase } from "@/integrations/supabase/client";
import { registerSessionLocally, registerMessageLocally } from "@/lib/ai-session-store";

export type ChatMessage = {
  id: string;
  sender: "user" | "assistant";
  content: string;
  created_at: string;
};

export async function checkAndIncrementDailyChatLimit(userId: string): Promise<{
  allowed: boolean;
  tierPlan: string;
  dailyCount: number;
  remaining: number;
}> {
  const todayStr = new Date().toISOString().split("T")[0];

  try {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("tier_plan, tier_expires_at, daily_chat_count, last_chat_reset")
      .eq("id", userId)
      .single();

    if (error || !profile) {
      return { allowed: true, tierPlan: "free", dailyCount: 0, remaining: 5 };
    }

    // Check tier expiration
    let currentTier = profile.tier_plan || "free";
    if (
      currentTier !== "free" &&
      profile.tier_expires_at &&
      new Date(profile.tier_expires_at) < new Date()
    ) {
      currentTier = "free";
    }

    // Check auto-reset for daily chat count
    let currentCount = profile.daily_chat_count || 0;
    const lastReset = profile.last_chat_reset ? String(profile.last_chat_reset).split("T")[0] : "";

    if (lastReset !== todayStr) {
      currentCount = 0;
      await supabase
        .from("profiles")
        .update({ daily_chat_count: 0, last_chat_reset: todayStr })
        .eq("id", userId);
    }

    // Paid tiers are unlimited
    if (currentTier !== "free") {
      return { allowed: true, tierPlan: currentTier, dailyCount: currentCount, remaining: 999 };
    }

    // Free tier limit = 5 chats / day
    const DAILY_LIMIT = 5;
    if (currentCount >= DAILY_LIMIT) {
      return {
        allowed: false,
        tierPlan: "free",
        dailyCount: currentCount,
        remaining: 0,
      };
    }

    // Increment count
    const newCount = currentCount + 1;
    await supabase
      .from("profiles")
      .update({ daily_chat_count: newCount })
      .eq("id", userId);

    return {
      allowed: true,
      tierPlan: "free",
      dailyCount: newCount,
      remaining: DAILY_LIMIT - newCount,
    };
  } catch (err) {
    console.warn("Error checking daily chat limit:", err);
    return { allowed: true, tierPlan: "free", dailyCount: 0, remaining: 5 };
  }
}

export async function sendAIChatMessage({
  sessionId,
  userId,
  userEmail,
  userName,
  userContent,
}: {
  sessionId?: string;
  userId: string;
  userEmail?: string;
  userName?: string;
  userContent: string;
}): Promise<{
  sessionId: string;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
  dailyInfo: { allowed: boolean; remaining: number };
}> {
  // Validate UUID format for Supabase foreign key (fallback to guest UUID if invalid)
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const validUserId = uuidRegex.test(userId) ? userId : "00000000-0000-0000-0000-000000000000";

  // 1. Check daily chat limit
  const dailyCheck = await checkAndIncrementDailyChatLimit(validUserId);
  if (!dailyCheck.allowed) {
    throw new Error("CHAT_LIMIT_EXHAUSTED");
  }

  // Ensure profile row exists for validUserId so FK constraint passes
  try {
    const { data: existingProf } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", validUserId)
      .maybeSingle();

    if (!existingProf) {
      await supabase.from("profiles").upsert({
        id: validUserId,
        full_name: userName || (validUserId === "00000000-0000-0000-0000-000000000000" ? "Pengunjung / Guest" : "Pengguna Teman Pulih"),
        email: userEmail || (validUserId === "00000000-0000-0000-0000-000000000000" ? "guest@temanpulih.id" : "user@temanpulih.id"),
        tier_plan: "free",
      });
    }
  } catch (pErr) {
    console.warn("Profile upsert check warning:", pErr);
  }

  const nowIso = new Date().toISOString();
  let activeSessionId = sessionId;

  // 2. Try persisting or resolving session in Supabase
  if (!activeSessionId || !uuidRegex.test(activeSessionId)) {
    try {
      const { data: newSession, error: sErr } = await supabase
        .from("ai_chat_sessions")
        .insert({ user_id: validUserId, title: userContent.slice(0, 30) + "..." })
        .select("*")
        .single();

      if (!sErr && newSession) {
        activeSessionId = newSession.id;
      } else {
        console.warn("Could not insert ai_chat_session to Supabase:", sErr);
        activeSessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      }
    } catch (err) {
      console.warn("Exception inserting ai_chat_session:", err);
      activeSessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    }
  }

  // 3. Prepare & Try saving User Message to Supabase
  let userMsgObj: ChatMessage = {
    id: `u-${Date.now()}`,
    sender: "user",
    content: userContent,
    created_at: nowIso,
  };

  if (uuidRegex.test(activeSessionId)) {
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
      } else {
        console.warn("Could not save user message to Supabase:", uErr);
      }
    } catch (err) {
      console.warn("Exception saving user message to DB:", err);
    }
  }

  // 4. Fetch User Profile Summary & Knowledge Base for Context
  let clientName = userName || (validUserId === "00000000-0000-0000-0000-000000000000" ? "Pengunjung" : "Teman");
  let clientEmail = userEmail || (validUserId === "00000000-0000-0000-0000-000000000000" ? "guest@temanpulih.id" : "user@temanpulih.id");
  let clientSummary: string | null = null;
  let kbContext = "";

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
    console.warn("Exception fetching user profile context:", err);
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
    console.warn("Exception fetching AI Knowledge Base:", err);
  }

  // 5. Generate AI Response (Gemini API or R.A.S.A Engine)
  const assistantReplyText = await generateAIResponse({
    userText: userContent,
    clientName,
    clientSummary,
    kbContext,
  });

  // 6. Prepare & Try saving Assistant Message to Supabase
  let assistantMsgObj: ChatMessage = {
    id: `a-${Date.now()}`,
    sender: "assistant",
    content: assistantReplyText,
    created_at: new Date().toISOString(),
  };

  if (uuidRegex.test(activeSessionId)) {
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
      } else {
        console.warn("Could not save assistant message to Supabase:", aErr);
      }
    } catch (err) {
      console.warn("Exception saving assistant message to DB:", err);
    }
  }

  // 7. Universal persistent backup to mood_entries table in Supabase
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
    console.warn("mood_entries fallback write warning:", mErr);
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

    registerMessageLocally({
      id: userMsgObj.id,
      session_id: activeSessionId,
      sender: "user",
      content: userContent,
      created_at: userMsgObj.created_at,
    });

    registerMessageLocally({
      id: assistantMsgObj.id,
      session_id: activeSessionId,
      sender: "assistant",
      content: assistantReplyText,
      created_at: assistantMsgObj.created_at,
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
}: {
  userText: string;
  clientName: string;
  clientSummary?: string | null;
  kbContext?: string;
}): Promise<string> {
  const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (geminiApiKey) {
    try {
      const systemPrompt = `Kamu adalah Life Coach & Psikolog Emosional Profesional untuk aplikasi Teman Pulih.
Tugasmu adalah memberikan pendampingan emosional privat, hangat, penuh empati, tanpa penghakiman, dan suportif.
Selalu gunakan R.A.S.A Framework (Receive, Appreciate, Summarize, Action/Ask).

Nama Client: ${clientName}
${clientSummary ? `Ringkasan Riwayat Emosi Client: ${clientSummary}` : ""}
${kbContext ? `Pengetahuan & Panduan Konseling:\n${kbContext}` : ""}

Instruksi Bahasa: Bahasa Indonesia yang lembut, menenangkan, dan alami. Sapalah client dengan hangat. Jangan memberikan vonis medis/psikiatri resmi.`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemPrompt}\n\nPesan Client: "${userText}"` }],
              },
            ],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 600,
            },
          }),
        }
      );

      if (response.ok) {
        const json = await response.json();
        const candidate = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidate) return candidate.trim();
      }
    } catch (err) {
      console.warn("Gemini API call failed, falling back to R.A.S.A Framework Engine:", err);
    }
  }

  // Fallback: R.A.S.A Framework Simulation Engine
  return generateEmpatheticResponse(userText, clientName, clientSummary);
}

function generateEmpatheticResponse(userText: string, name: string, summary?: string | null): string {
  const lower = userText.toLowerCase();

  let receiveAppreciate = `Halo ${name}, terima kasih telah menyempatkan waktu untuk merawat emosimu hari ini. Saya di sini mendampingimu sebagai Life Coach & Psikolog emosionalmu dengan penuh kehangatan tanpa menghakimi. 🌿`;
  let summarize = `Saya memahami bahwa kamu sedang memikul beban berat terkait rasa cemas, konflik emosional, atau kebingungan yang sedang kamu rasakan.`;
  let actionAsk = `Mari kita ambil napas perlahan... Hembuskan dengan lembut. Menurutmu, langkah kecil apa yang bisa kita usahakan bersama untuk memberikan ruang tenang bagi hatimu saat ini?`;

  if (lower.includes("pernikahan") || lower.includes("suami") || lower.includes("istri") || lower.includes("cerai") || lower.includes("pasangan")) {
    summarize = `Tampaknya dinamika dalam hubungan pernikahanmu sedang memberikan tekanan emosional yang cukup dalam. Rasa bingung, luka, atau cemas dalam hubungan adalah hal yang sangat berat untuk dirasakan sendirian.`;
    actionAsk = `Sebagai langkah lanjutan pemulihan, jika kamu butuh analisis keputusan yang lebih mendalam bersama konselor manusia, kamu juga dapat menjadwalkan sesi **Private 1-on-1 Konsultasi** bersama Certified Coach Teman Pulih.`;
  } else if (lower.includes("selingkuh") || lower.includes("narsistik") || lower.includes("narsis") || lower.includes("trauma")) {
    summarize = `Menghadapi luka akibat perselingkuhan atau dinamika hubungan yang manipulatif (narsistik) menguras daya batin dan dapat memicu trauma mendalam.`;
    actionAsk = `Ingatlah bahwa kamu sangat berhak mendapatkan kedamaian jiwa. Memproses luka batin ini adalah bentuk keberanian dan kasih sayang terbaik pada diri sendiri.`;
  } else if (lower.includes("cemas") || lower.includes("takut") || lower.includes("panik") || lower.includes("overthinking") || lower.includes("lelah")) {
    summarize = `Kecemasan dan pikiran berlebihan (overthinking) yang kamu alami adalah sinyal alami bahwa batinmu butuh dipeluk dan ditenangkan saat ini.`;
    actionAsk = `Mari pelan-pelan kita uraikan kecemasan ini bersama. Jika kamu merasa sangat sesak atau panik, kamu juga bisa mengakses **Audio Penenangan SOS** di menu utama untuk relaksasi napas cepat.`;
  }

  return `${receiveAppreciate}\n\n${summarize}\n\n${actionAsk}`;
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

