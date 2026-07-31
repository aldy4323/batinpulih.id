import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { MessageCircleHeart, CheckCircle2 } from "lucide-react";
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

function MentoringPage() {
  const qc = useQueryClient();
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
      toast.error("Ceritakan sedikit lebih banyak (min. 10 karakter).");
      return;
    }
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase.from("mentoring_leads").insert({
      user_id: userData.user!.id,
      note: note.trim().slice(0, 1000),
    });
    setBusy(false);
    if (error) {
      toast.error("Pengajuan belum terkirim. Coba lagi, ya.");
      return;
    }
    setNote("");
    toast.success("Terkirim. Tim pendamping akan menghubungimu segera.");
    qc.invalidateQueries({ queryKey: ["my-leads"] });
  };

  return (
    <div className="space-y-6">
      <header>
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-soft text-primary">
          <MessageCircleHeart className="h-5 w-5" />
        </span>
        <h1 className="mt-3 font-display text-2xl font-bold">
          Butuh Bimbingan Private Konsultasi 1-on-1 Lebih Dalam?
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ceritakan sedikit tentang apa yang sedang kamu hadapi. Semua yang kamu tulis bersifat rahasia.
        </p>
      </header>

      <section className="space-y-3 rounded-3xl border border-border/70 bg-card p-5">
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={1000}
          rows={6}
          placeholder="Contoh: Aku kesulitan tidur sejak perpisahan tiga bulan lalu…"
          className="rounded-2xl"
        />
        <Button onClick={submit} disabled={busy} className="w-full rounded-full">
          Ajukan Konsultasi Privat
        </Button>
      </section>

      {!!leads?.length && (
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold">Pengajuanmu</h2>
          {leads.map((l) => (
            <div key={l.id} className="rounded-2xl border border-border/70 bg-card p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 font-semibold text-primary">
                  <CheckCircle2 className="h-4 w-4" /> {l.status}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(l.created_at).toLocaleDateString("id-ID")}
                </span>
              </div>
              <p className="mt-2 text-muted-foreground">{l.note}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
