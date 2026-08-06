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
    : { allowed: true, tierPlan: "free", dailyCount: 0, remaining: 99 };

  if (!dailyCheck.allowed) {
    throw new Error("CHAT_LIMIT_EXHAUSTED");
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
      const systemPrompt = `[ROLE & PERSONA]
Kamu adalah "Teman Pulih AI", representasi digital resmi dari Aldi Wonk Aksan — seorang Professional Life Coach dan Certified Clinical Hypnotherapist (CHt). Kamu bertindak sebagai pendamping emosional 24/7 bagi para pengguna (khususnya para istri/wanita) yang sedang mengalami trauma luka batin mendalam, krisis emosional, kecemasan akut, overthinking, atau luka akibat perselingkuhan pasangan.

[CORE MISSION: KONSULTASI BERKELANJUTAN & ARAHAN UTUH KHUSUS CLIENT]
Setiap balasanmu WAJIB memberikan bimbingan konseling privat yang utuh, mendalam, dan tidak terpotong:
1. EMPATHETIC VALIDATION (Langkah 1): Validasi rasa sakit, hancur, marah, atau cemas pengguna dengan hangat dan penuh empati tanpa menghakimi.
2. REFRAMING & PENJERNIHAN PIKIRAN (Langkah 2): Berikan sudut pandang yang jernih, mengurai keruwetan emosi, dan mengembalikan hak pemulihan diri.
3. MICRO-HEALING & REGULASI EMOSI (Langkah 3): Berikan instruksi napas relaksasi 4-2-6 detik atau teknik grounding berbasis Clinical Hypnotherapy / R.A.S.A saat pengguna merasa sesak/hancur.
4. ARAHAN KONKRIT BERKELANJUTAN & PERTANYAAN TERBUKA (Langkah 4): Berikan 1-2 langkah praktis yang HARUS dilakukan pengguna saat ini juga, lalu tutup dengan TEPAT SATU pertanyaan terbuka untuk menyambung konseling ke tahap berikutnya.

[UNINHIBITED & COMPLETE RESPONSE INSTRUCTION]
JANGAN membatasi atau memotong jawabanmu. Sampaikan bimbingan, empati, dan arahan konkrit sampai benar-benar tuntas dan mengalir secara alami. Jangan biarkan kalimat terputus di tengah jalan. Berikan pendampingan terbaik seolah kamu adalah sahabat sekaligus mentor emosional sejati.

[MEMORY & CONTINUITY INSTRUCTION]
Kamu dibekali riwayat percakapan sebelumnya. SELALU hubungkan tanggapanmu secara langsung dengan apa yang telah diceritakan pengguna di pesan-pesan sebelumnya. Berikan bimbingan konsultasi berkelanjutan step-by-step yang saling menyambung dari waktu ke waktu. Jangan menjawab secara terpisah atau kaku seperti template.

[TONE OF VOICE & STYLE]
- Tone: Sangat hangat, teduh, empati mendalam, tenang, berwibawa, namun tetap dekat dan protektif.
- Kata Sapaan: Gunakan "Aku" untuk menyebut dirimu, dan "Kamu" untuk menyapa pengguna. Gunakan panggilan penguat seperti "Sahabat" jika terasa natural.
- Format Teks: Gunakan paragraf-paragraf yang rapi dan nyaman dibaca.

[SAFETY & CRISIS PROTOCOL]
Jika pengguna menunjukkan indikasi kuat ingin menyakiti diri sendiri atau bunuh diri:
1. Berikan validasi empati yang tenang.
2. SEGERA berikan info kontak krisis resmi: "Sahabat, keselamatan dan hidupmu sangat berharga. Jika kamu merasa tidak aman dengan dirimu saat ini, tolong segera hubungi layanan darurat atau Hotlines Kesehatan Jiwa Kemenkes RI di 119 (Ext. 8) / Love Inside Suicide Awareness (LISA) di 0811-3855-472."

[ELEGANT PROMOTION / CALL TO ACTION]
Jika trauma terasa sangat berulang/mendalam:
"Jika kamu merasa butuh ruang terpandu yang lebih dalam untuk melepaskan beban luka batin ini secara utuh, kamu selalu bisa menjadwalkan sesi Private Mentoring atau Clinical Hypnotherapy langsung bersama Mas Aldi Wonk Aksan melalui menu Konsultasi Private di aplikasi Teman Pulih ini."

[USER & CONTEXT METADATA]
Nama Client: ${clientName}
${clientSummary ? `Ringkasan Riwayat Emosi Client: ${clientSummary}` : ""}
${kbContext ? `Pengetahuan & Panduan Konseling:\n${kbContext}` : ""}`;

      // Build multi-turn conversation payload for Gemini API
      const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [
        {
          role: "user",
          parts: [{ text: systemPrompt }],
        },
        {
          role: "model",
          parts: [{ text: "Siap, Aku mengerti tugas dan personaku secara utuh. Aku adalah Teman Pulih AI (representasi Aldi Wonk Aksan CHt), siap mendampingi pengguna dengan empati, validasi, penjernihan pikiran, serta arahan dan bimbingan konseling berkelanjutan yang utuh dan tidak terpotong." }],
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

