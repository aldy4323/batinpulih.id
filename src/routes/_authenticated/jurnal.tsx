import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/jurnal")({
  head: () => ({
    meta: [
      { title: "Jurnal Emosi R.A.S.A — Teman Pulih" },
      { name: "description", content: "Tulis emosimu dengan panduan R.A.S.A: Rasakan, Akui, Selami, Alihkan." },
      { property: "og:title", content: "Jurnal Emosi R.A.S.A — Teman Pulih" },
      { property: "og:description", content: "Panduan menulis emosi empat langkah yang menenangkan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JurnalPage,
});

const MOODS = ["Cemas", "Sedih", "Marah", "Kesepian", "Lelah", "Tenang"];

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

  const prompt =
    prompts?.find((p) => p.mood_category.toLowerCase() === (mood ?? "").toLowerCase()) ?? prompts?.[0];

  const save = async () => {
    if (!mood) return;
    if (answer.trim().length > 4000) {
      toast.error("Tulisanmu terlalu panjang. Maksimal 4000 karakter.");
      return;
    }
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase.from("mood_entries").insert({
      user_id: userData.user!.id,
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
    toast.success("Tersimpan. Terima kasih sudah jujur pada dirimu sendiri.");
    navigate({ to: "/progres" });
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Langkah {step + 1} dari 4 · Kerangka R.A.S.A
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">
          {["Rasakan", "Akui", "Selami", "Alihkan"][step]}
        </h1>
      </header>

      {step === 0 && (
        <section className="space-y-4">
          <p className="text-sm text-muted-foreground">Apa emosi yang paling terasa saat ini?</p>
          <div className="grid grid-cols-3 gap-2">
            {MOODS.map((m) => (
              <button
                key={m}
                onClick={() => setMood(m)}
                className={`rounded-2xl border px-3 py-4 text-sm font-semibold transition ${
                  mood === m
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <Button disabled={!mood} onClick={() => setStep(1)} className="w-full rounded-full">
            Lanjut
          </Button>
        </section>
      )}

      {step === 1 && (
        <section className="space-y-5">
          <p className="text-sm text-muted-foreground">
            Seberapa kuat rasa {mood?.toLowerCase()} itu sekarang? (1–10)
          </p>
          <div className="rounded-3xl border border-border/70 bg-card p-6 text-center">
            <p className="font-display text-5xl font-black text-primary">{intensity}</p>
            <Slider
              value={[intensity]}
              min={1}
              max={10}
              step={1}
              onValueChange={(v) => setIntensity(v[0])}
              className="mt-6"
            />
          </div>
          <Button onClick={() => setStep(2)} className="w-full rounded-full">
            Lanjut
          </Button>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-4">
          <div className="rounded-3xl bg-lavender p-5 text-lavender-foreground">
            <p className="text-sm font-semibold">
              {prompt?.question_text ?? "Apa yang sebenarnya ingin dikatakan perasaan ini padamu?"}
            </p>
          </div>
          <Textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={4000}
            rows={8}
            placeholder="Tulis sejujurnya. Tidak ada yang menilai di sini…"
            className="rounded-2xl"
          />
          <Button onClick={() => setStep(3)} className="w-full rounded-full">
            Lanjut
          </Button>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-5">
          <p className="text-sm text-muted-foreground">
            Setelah menulis, seberapa kuat rasa itu sekarang?
          </p>
          <div className="rounded-3xl border border-border/70 bg-card p-6 text-center">
            <p className="font-display text-5xl font-black text-primary">{post}</p>
            <Slider value={[post]} min={1} max={10} step={1} onValueChange={(v) => setPost(v[0])} className="mt-6" />
          </div>
          <Button onClick={save} disabled={busy} className="w-full rounded-full">
            Simpan Catatan
          </Button>
        </section>
      )}
    </div>
  );
}
