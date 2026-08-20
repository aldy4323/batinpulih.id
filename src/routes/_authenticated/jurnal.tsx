import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Sparkles, ArrowRight, ArrowLeft, CheckCircle2, TrendingDown } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/jurnal")({
  head: () => ({
    meta: [
      { title: "Jurnal Emosi R.A.S.A — batinpulih.id" },
      {
        name: "description",
        content: "Metode terstruktur untuk mengenali, menerima, dan melepaskan emosi.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Jurnal Emosi R.A.S.A — batinpulih.id" },
      {
        property: "og:description",
        content: "Panduan menulis emosi empat langkah yang menenangkan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JurnalPage,
});

const MOODS = [
  {
    name: "Cemas",
    emoji: "😰",
    color: "border-amber-300 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  },
  {
    name: "Sedih",
    emoji: "🥺",
    color: "border-blue-300 bg-blue-50 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200",
  },
  {
    name: "Marah",
    emoji: "😡",
    color: "border-rose-300 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200",
  },
  {
    name: "Kesepian",
    emoji: "🌌",
    color:
      "border-indigo-300 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200",
  },
  {
    name: "Lelah",
    emoji: "😮‍💨",
    color:
      "border-purple-300 bg-purple-50 text-purple-900 dark:bg-purple-950/40 dark:text-purple-200",
  },
  {
    name: "Tenang",
    emoji: "🌿",
    color: "border-teal-300 bg-teal-50 text-teal-900 dark:bg-teal-950/40 dark:text-teal-200",
  },
];

const RASA_STEPS = [
  {
    letter: "R",
    title: "Rasakan",
    sub: "Recognize: Kenali & pilih emosi utama yang terasa di tubuhmu.",
  },
  {
    letter: "A",
    title: "Akui",
    sub: "Acknowledge: Akui seberapa kuat emosi itu tanpa menghakiminya.",
  },
  {
    letter: "S",
    title: "Selami",
    sub: "Soothe: Tuliskan isi pikiranmu berdasarkan pertanyaan pemandu.",
  },
  {
    letter: "A",
    title: "Alihkan",
    sub: "Act: Evaluasi kembali intensitas emosimu setelah menulis.",
  },
];

function JurnalPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [mood, setMood] = useState<string | null>(null);
  const [intensity, setIntensity] = useState(6);
  const [answer, setAnswer] = useState("");
  const [post, setPost] = useState(4);
  const [busy, setBusy] = useState(false);

  const { data: prompts } = useQuery({
    queryKey: ["journal-prompts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("journal_prompts").select("*");
      if (error) throw error;
      return data;
    },
  });

  // Map mood to available DB categories
  const getPrompt = () => {
    if (!mood || !prompts?.length) return null;
    const normMood = mood.toLowerCase();
    const mappedCategory =
      normMood === "kesepian" ? "sedih" : normMood === "lelah" ? "hampa" : normMood;
    const matches = prompts.filter(
      (p) => p.mood_category.toLowerCase() === mappedCategory.toLowerCase(),
    );
    if (matches.length > 0) {
      // Pick a random prompt from matched list for variety
      const idx = Math.floor(Math.random() * matches.length);
      return matches[idx];
    }
    return prompts[0];
  };

  const currentPrompt = getPrompt();

  const save = async () => {
    if (!mood) return;
    if (answer.trim().length > 4000) {
      toast.error("Tulisanmu terlalu panjang. Maksimal 4000 karakter.");
      return;
    }
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      toast.error("Sesi telah berakhir. Silakan login kembali.");
      setBusy(false);
      return;
    }

    const { error } = await supabase.from("mood_entries").insert({
      user_id: userData.user.id,
      initial_mood: mood,
      initial_intensity: intensity,
      journal_response: answer.trim() || null,
      post_intensity: post,
    });
    setBusy(false);

    if (error) {
      toast.error("Catatan belum tersimpan. Coba lagi, ya.");
      return;
    }
    toast.success("Catatan tersimpan rapat. Terima kasih sudah jujur pada dirimu sendiri.");
    navigate({ to: "/progres" });
  };

  const currentStepInfo = RASA_STEPS[step];
  const scoreDrop = intensity - post;

  return (
    <div className="space-y-6">
      {/* Header with R.A.S.A Progress Bar */}
      <header className="space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-primary">
          <span>Kerangka R.A.S.A · Langkah {step + 1} dari 4</span>
          <span>{currentStepInfo.letter}</span>
        </div>
        {/* Step Progress Bar */}
        <div className="grid grid-cols-4 gap-1.5">
          {RASA_STEPS.map((s, idx) => (
            <div
              key={s.letter}
              className={`h-2 rounded-full transition-all ${
                idx <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            {currentStepInfo.letter}. {currentStepInfo.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{currentStepInfo.sub}</p>
        </div>
      </header>

      {/* Step 1: Rasakan (Feel / Pick Mood) */}
      {step === 0 && (
        <section className="space-y-4">
          <p className="text-sm font-semibold text-foreground">
            Apa emosi yang paling kuat mendominasi pikiranmu saat ini?
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {MOODS.map((m) => {
              const selected = mood === m.name;
              return (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => setMood(m.name)}
                  className={`flex flex-col items-center justify-center rounded-3xl border-2 p-5 text-center transition-all ${
                    selected
                      ? "border-primary bg-primary-soft shadow-md scale-[1.02]"
                      : "border-border/70 bg-card hover:bg-muted"
                  }`}
                >
                  <span className="text-3xl">{m.emoji}</span>
                  <span className="mt-2 font-display text-sm font-bold text-foreground">
                    {m.name}
                  </span>
                </button>
              );
            })}
          </div>

          <Button
            disabled={!mood}
            onClick={() => setStep(1)}
            className="mt-4 w-full rounded-full py-6 text-base font-semibold"
          >
            Lanjut ke Akui <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </section>
      )}

      {/* Step 2: Akui (Acknowledge Intensity) */}
      {step === 1 && (
        <section className="space-y-5">
          <div className="rounded-3xl border border-border/70 bg-card p-6 text-center shadow-[var(--shadow-soft)]">
            <p className="text-sm text-muted-foreground">
              Seberapa kuat rasa <span className="font-bold text-foreground">{mood}</span> itu
              sekarang? (1–10)
            </p>
            <div className="my-4">
              <span className="font-display text-6xl font-black text-primary tabular-nums">
                {intensity}
              </span>
              <p className="mt-2 text-xs font-semibold text-muted-foreground">
                {intensity <= 3
                  ? "Ringan · Masih bisa dikendalikan"
                  : intensity <= 6
                    ? "Sedang · Mulai mengganggu pikiran"
                    : "Intens · Terasa sesak / cemas tinggi"}
              </p>
            </div>
            <Slider
              value={[intensity]}
              min={1}
              max={10}
              step={1}
              onValueChange={(v) => setIntensity(v[0])}
              className="mt-6"
            />
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setStep(0)}
              className="w-1/3 rounded-full py-6"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Kembali
            </Button>
            <Button
              onClick={() => setStep(2)}
              className="w-2/3 rounded-full py-6 text-base font-semibold"
            >
              Lanjut ke Selami <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </section>
      )}

      {/* Step 3: Selami (Deepen & Write) */}
      {step === 2 && (
        <section className="space-y-4">
          <div className="rounded-3xl bg-gradient-to-br from-lavender to-primary-soft p-5 text-foreground shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Sparkles className="h-4 w-4" /> Pertanyaan Pemandu (Refleksi)
            </div>
            <p className="mt-2 font-display text-base font-bold sm:text-lg">
              {currentPrompt?.question_text ??
                "Apa yang sebenarnya ingin dikatakan perasaan ini padamu? Apa yang paling kamu butuhkan?"}
            </p>
          </div>

          <Textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={4000}
            rows={8}
            placeholder="Tuliskan semuanya di sini. Tidak ada kata yang salah, tidak ada yang menilai…"
            className="rounded-2xl border-border/80 bg-card p-4 text-sm leading-relaxed focus:ring-2 focus:ring-primary"
          />
          <div className="flex justify-end text-xs text-muted-foreground">
            {answer.length} / 4000 karakter
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setStep(1)}
              className="w-1/3 rounded-full py-6"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Kembali
            </Button>
            <Button
              onClick={() => setStep(3)}
              className="w-2/3 rounded-full py-6 text-base font-semibold"
            >
              Lanjut ke Alihkan <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </section>
      )}

      {/* Step 4: Alihkan (Act & Post-Session Rating) */}
      {step === 3 && (
        <section className="space-y-5">
          <div className="rounded-3xl border border-border/70 bg-card p-6 text-center shadow-[var(--shadow-soft)]">
            <p className="text-sm text-muted-foreground">
              Setelah meluapkan isi kepalamu, seberapa kuat rasa itu sekarang?
            </p>
            <div className="my-4">
              <span className="font-display text-6xl font-black text-primary tabular-nums">
                {post}
              </span>
            </div>
            <Slider
              value={[post]}
              min={1}
              max={10}
              step={1}
              onValueChange={(v) => setPost(v[0])}
              className="mt-6"
            />
          </div>

          {/* Visual Score Comparison */}
          <div className="rounded-3xl border border-primary/20 bg-primary-soft/50 p-5 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Perubahan Skala Emosi
            </p>
            <div className="mt-2 flex items-center justify-center gap-4 font-display text-xl font-bold">
              <span className="text-muted-foreground">{intensity}</span>
              <ArrowRight className="h-5 w-5 text-primary" />
              <span className="text-primary">{post}</span>
            </div>
            {scoreDrop > 0 ? (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <TrendingDown className="h-4 w-4" /> Intensitasmu berkurang {scoreDrop} poin. Luar
                biasa!
              </p>
            ) : scoreDrop === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Intensitas emosimu tetap stabil. Tidak apa-apa, proses butuh waktu.
              </p>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">
                Emosi meningkat sedikit. Tarik nafas dan berikan dirimu pelukan hangat.
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setStep(2)}
              className="w-1/3 rounded-full py-6"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Kembali
            </Button>
            <Button
              onClick={save}
              disabled={busy}
              className="w-2/3 rounded-full py-6 text-base font-semibold"
            >
              <CheckCircle2 className="mr-2 h-5 w-5" /> {busy ? "Menyimpan…" : "Simpan Catatan"}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
