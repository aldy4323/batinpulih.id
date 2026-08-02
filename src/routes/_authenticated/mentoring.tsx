import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { MessageCircleHeart, CheckCircle2, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/mentoring")({
  head: () => ({
    meta: [
      { title: "Private 1-on-1 Konsultasi — Teman Pulih" },
      { name: "description", content: "Ajukan pendampingan privat 1-on-1 bersama pendamping pemulihan Teman Pulih." },
      { property: "og:title", content: "Private 1-on-1 Konsultasi — Teman Pulih" },
      { property: "og:description", content: "Pendampingan privat untuk pemulihan yang lebih dalam." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MentoringPage,
});

const CATEGORIES = [
  "Heartbreak / Perpisahan",
  "Kecemasan / Panic Attack",
  "Luka Batin Masa Lalu",
  "Overthinking & Sulit Tidur",
  "Lainnya",
];

const TIME_SLOTS = ["Pagi (09:00 - 12:00)", "Siang (13:00 - 16:00)", "Malam (19:00 - 21:00)"];

export function MentoringPage() {
  const qc = useQueryClient();
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[0]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const { data: leads } = useQuery({
    queryKey: ["my-leads"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mentoring_leads")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const submit = async () => {
    if (note.trim().length < 10) {
      toast.error("Ceritakan sedikit lebih banyak tentang situasi yang kamu hadapi (min. 10 karakter).");
      return;
    }
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      toast.error("Sesi telah berakhir. Silakan login kembali.");
      setBusy(false);
      return;
    }

    const fullNote = `[Kategori: ${category}] [Waktu: ${preferredTime}] ${note.trim()}`;

    const { error } = await supabase.from("mentoring_leads").insert({
      user_id: userData.user.id,
      note: fullNote.slice(0, 1000),
    });
    setBusy(false);

    if (error) {
      toast.error("Pengajuan belum terkirim. Coba lagi, ya.");
      return;
    }

    // Generate formatted WhatsApp URL
    const waText = encodeURIComponent(
      `Halo Tim Teman Pulih, saya ingin reservasi Konsultasi Privat 1-on-1.\n\n` +
        `• Kategori Kendala: ${category}\n` +
        `• Preferensi Waktu: ${preferredTime}\n` +
        `• Catatan Singkat: ${note.trim().slice(0, 200)}`,
    );
    const waUrl = `https://wa.me/6281234567890?text=${waText}`;

    setNote("");
    toast.success("Pengajuan terkirim rapat! Membuka WhatsApp Onboarding…");
    qc.invalidateQueries({ queryKey: ["my-leads"] });

    // Open WhatsApp in a new tab
    window.open(waUrl, "_blank");
  };

  return (
    <div className="space-y-6">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          <MessageCircleHeart className="h-3.5 w-3.5" /> MEM-02 · Private Mentoring Gateway
        </span>
        <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
          Butuh Bimbingan Private Konsultasi 1-on-1 Lebih Dalam?
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sesi konsultasi privat langsung bersama Professional Life Coach & Certified Clinical Hypnotherapist.
          Seluruh isi percakapan & data 100% rahasia dan aman.
        </p>
      </header>

      {/* Trust Badges */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-2xl border border-border/70 bg-card p-3">
          <ShieldCheck className="mx-auto h-4 w-4 text-primary" />
          <p className="mt-1 font-semibold">100% Confidential</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-3">
          <Sparkles className="mx-auto h-4 w-4 text-primary" />
          <p className="mt-1 font-semibold">Certified Coach</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-3">
          <MessageCircle className="mx-auto h-4 w-4 text-primary" />
          <p className="mt-1 font-semibold">WhatsApp Direct</p>
        </div>
      </div>

      {/* Pre-Consultation Screening Form */}
      <section className="space-y-4 rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6">
        <h2 className="font-display text-base font-bold text-foreground">
          Formulir Skrining Pra-Konsultasi
        </h2>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground">
            Pilih Kategori Kendala Utama:
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  category === c
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-border/60"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground">
            Preferensi Waktu Konsultasi:
          </label>
          <div className="flex flex-wrap gap-2">
            {TIME_SLOTS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPreferredTime(t)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  preferredTime === t
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-border/60"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground">
            Ceritakan singkat apa yang sedang kamu hadapi:
          </label>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={1000}
            rows={5}
            placeholder="Contoh: Saya kesulitan tidur dan terus teringat kenangan perpisahan 3 bulan lalu. Saya butuh bimbingan melepaskannya…"
            className="rounded-2xl"
          />
          <div className="flex justify-end text-[11px] text-muted-foreground">
            {note.length} / 1000 karakter
          </div>
        </div>

        <Button
          onClick={submit}
          disabled={busy}
          className="w-full rounded-full py-6 font-semibold text-base shadow-[var(--shadow-soft)]"
        >
          <MessageCircle className="mr-2 h-5 w-5" />
          {busy ? "Mengirim…" : "Ajukan & Connect ke WhatsApp Onboarding"}
        </Button>
      </section>

      {/* User's Previous Submissions */}
      {!!leads?.length && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold">Riwayat Pengajuanmu</h2>
          <div className="grid gap-3">
            {leads.map((l) => (
              <div key={l.id} className="rounded-2xl border border-border/70 bg-card p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    <CheckCircle2 className="h-4 w-4" /> Status: {l.status}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(l.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <p className="mt-2 leading-relaxed text-muted-foreground">{l.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

