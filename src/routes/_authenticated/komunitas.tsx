import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Users, Lock, Heart, Send } from "lucide-react";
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

export function KomunitasPage() {
  const { isPremium } = useAuth();
  const qc = useQueryClient();
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);

  // Hug counter local tracking state for optimistic UI updates
  const [hugMap, setHugMap] = useState<Record<string, number>>(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(localStorage.getItem("tp_community_hugs") || "{}");
    } catch {
      return {};
    }
  });

  const { data: posts, isLoading } = useQuery({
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
        <div className="max-w-md rounded-3xl border border-primary/20 bg-card p-8 shadow-[var(--shadow-soft)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-lavender text-lavender-foreground">
            <Lock className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold">Dinding Dukungan Premium</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Ruang berbagi anonim "Saling Peluk" ini secara eksklusif dikurasi untuk anggota Premium agar tetap aman, bebas spam, dan penuh rasa hormat.
          </p>
          <a
            href="/mentoring"
            className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-110"
          >
            Buka Akses Komunitas Premium
          </a>
        </div>
      </div>
    );
  }

  const handleHug = (postId: string) => {
    const current = hugMap[postId] || 0;
    const updated = { ...hugMap, [postId]: current + 1 };
    setHugMap(updated);
    localStorage.setItem("tp_community_hugs", JSON.stringify(updated));
    toast.success("Pelukan hangatmu terkirim 🫂");
  };

  const submit = async () => {
    if (content.trim().length < 5) {
      toast.error("Tulis sedikit lebih panjang agar bermakna (min. 5 karakter).");
      return;
    }
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      toast.error("Sesi telah berakhir. Silakan login kembali.");
      setBusy(false);
      return;
    }

    const { error } = await supabase.from("community_posts").insert({
      user_id: userData.user.id,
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
    toast.success("Cerita & penguatanmu terkirim secara anonim 🌿");
  };

  return (
    <div className="space-y-6">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          <Users className="h-3.5 w-3.5" /> MEM-03 · Dinding Dukungan Anonim
        </span>
        <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Saling Peluk & Menguatkan</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Semua postingan ditampilkan secara 100% anonim. Tempat aman untuk berbagi pencapaian kecil atau sekadar meluapkan rasa lelah.
        </p>
      </header>

      {/* Post Form */}
      <section className="space-y-3 rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={800}
          rows={4}
          placeholder="Hari ini aku belajar bahwa tidak apa-apa jika belum sepenuhnya sembuh…"
          className="rounded-2xl border-border/70"
        />
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground">
            🔒 Otomatis Anonim · {content.length}/800
          </span>
          <Button
            onClick={submit}
            disabled={busy || content.trim().length < 5}
            className="rounded-full px-6 font-semibold"
          >
            <Send className="mr-2 h-4 w-4" /> {busy ? "Sending…" : "Bagikan Anonim"}
          </Button>
        </div>
      </section>

      {/* Community Posts Feed */}
      <div className="space-y-3">
        {isLoading && (
          <div className="rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground">
            Memuat cerita teman-teman…
          </div>
        )}

        {posts?.map((p) => {
          const hugCount = (hugMap[p.id] || 0) + 1; // base seed count for warmth
          return (
            <article
              key={p.id}
              className="rounded-3xl border border-border/70 bg-card p-5 transition hover:border-primary/30"
            >
              <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">{p.content}</p>

              <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-3">
                <span className="text-xs text-muted-foreground">
                  🌸 Anonim ·{" "}
                  {new Date(p.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>

                {/* Saling Peluk Virtual Hug Button */}
                <button
                  onClick={() => handleHug(p.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary-soft/60 px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground"
                >
                  <Heart className="h-3.5 w-3.5 fill-current" />
                  <span>🫂 Saling Peluk ({hugCount})</span>
                </button>
              </div>
            </article>
          );
        })}

        {!isLoading && !posts?.length && (
          <div className="rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground">
            Belum ada cerita. Jadilah yang pertama menguatkan teman-teman hari ini.
          </div>
        )}
      </div>
    </div>
  );
}

