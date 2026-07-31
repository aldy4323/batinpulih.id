import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Users, Lock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/komunitas")({
  head: () => ({
    meta: [
      { title: "Dinding Dukungan Komunitas — Teman Pulih" },
      { name: "description", content: "Ruang berbagi anonim antar perempuan yang sedang pulih. Saling menguatkan tanpa dihakimi." },
      { property: "og:title", content: "Dinding Dukungan Komunitas — Teman Pulih" },
      { property: "og:description", content: "Ruang berbagi anonim yang saling menguatkan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: KomunitasPage,
});

function KomunitasPage() {
  const { isPremium } = useAuth();
  const qc = useQueryClient();
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);

  const { data: posts } = useQuery({
    queryKey: ["community-posts"],
    enabled: isPremium,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("community_posts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });

  if (!isPremium) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-center">
        <div className="max-w-sm rounded-3xl border border-border/70 bg-card p-6">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-lavender text-lavender-foreground">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="mt-4 font-display text-xl font-bold">Dinding Dukungan Premium</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Ruang berbagi anonim ini tersedia untuk anggota Premium agar tetap aman dan terkurasi.
          </p>
        </div>
      </div>
    );
  }

  const submit = async () => {
    if (content.trim().length < 5) {
      toast.error("Tulis sedikit lebih panjang, ya.");
      return;
    }
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase.from("community_posts").insert({
      user_id: userData.user!.id,
      content: content.trim().slice(0, 800),
      is_anonymous: true,
    });
    setBusy(false);
    if (error) {
      toast.error("Belum terkirim. Coba lagi, ya.");
      return;
    }
    setContent("");
    qc.invalidateQueries({ queryKey: ["community-posts"] });
    toast.success("Ceritamu terkirim secara anonim.");
  };

  return (
    <div className="space-y-6">
      <header>
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-soft text-primary">
          <Users className="h-5 w-5" />
        </span>
        <h1 className="mt-3 font-display text-2xl font-bold">Dinding Dukungan</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Semua cerita ditampilkan anonim. Berbagilah sebanyak yang kamu nyaman.
        </p>
      </header>

      <section className="space-y-3 rounded-3xl border border-border/70 bg-card p-5">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={800}
          rows={4}
          placeholder="Hari ini aku belajar bahwa…"
          className="rounded-2xl"
        />
        <Button onClick={submit} disabled={busy} className="w-full rounded-full">
          Bagikan Anonim
        </Button>
      </section>

      <div className="space-y-3">
        {posts?.map((p) => (
          <article key={p.id} className="rounded-3xl border border-border/70 bg-card p-4">
            <p className="text-sm text-foreground">{p.content}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Anonim · {new Date(p.created_at).toLocaleDateString("id-ID")}
            </p>
          </article>
        ))}
        {!posts?.length && (
          <p className="text-sm text-muted-foreground">Belum ada cerita. Jadilah yang pertama menguatkan.</p>
        )}
      </div>
    </div>
  );
}
