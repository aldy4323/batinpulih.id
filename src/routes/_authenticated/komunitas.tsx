import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Users, Lock, Heart, Send, MessageCircle, ShieldCheck } from "lucide-react";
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

export type CommentItem = {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  is_admin_reply: boolean;
  created_at: string;
};

// Helper parser to handle embedded responses if community_comments table is missing on database
export function parsePostContent(fullContent: string, postId: string, postUserId: string) {
  if (!fullContent) return { mainContent: "", embeddedComments: [] as CommentItem[] };

  let mainContent = fullContent;
  const embeddedComments: CommentItem[] = [];

  if (fullContent.includes("--- 🛡️ TANGGAPAN ADMIN 🛡️ ---") || fullContent.includes("--- 🌸 KOMENTAR TEMAN 🌸 ---")) {
    const parts = fullContent.split(/\n\n--- (?:🛡️ TANGGAPAN ADMIN 🛡️|🌸 KOMENTAR TEMAN 🌸) ---\n/);
    mainContent = parts[0];

    const matches = Array.from(
      fullContent.matchAll(/\n\n--- (🛡️ TANGGAPAN ADMIN 🛡️|🌸 KOMENTAR TEMAN 🌸) ---\n([\s\S]*?)(?=\n\n--- |$)/g)
    );

    let idx = 0;
    for (const match of matches) {
      idx++;
      const isAdmin = match[1].includes("ADMIN");
      const text = match[2].trim();
      if (text) {
        embeddedComments.push({
          id: `embedded-${postId}-${idx}`,
          post_id: postId,
          user_id: postUserId,
          content: text,
          is_admin_reply: isAdmin,
          created_at: new Date().toISOString(),
        });
      }
    }
  }

  return { mainContent, embeddedComments };
}

export function KomunitasPage() {
  const { isPremium, isAdmin } = useAuth();
  const qc = useQueryClient();
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);

  // Comments interaction state
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentInputMap, setCommentInputMap] = useState<Record<string, string>>({});
  const [submittingCommentPostId, setSubmittingCommentPostId] = useState<string | null>(null);

  // Hug counter local tracking state for optimistic UI updates
  const [hugMap, setHugMap] = useState<Record<string, number>>(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(localStorage.getItem("tp_community_hugs") || "{}");
    } catch {
      return {};
    }
  });

  // Realtime subscription for app users
  useEffect(() => {
    if (!isPremium) return;
    const channel = supabase
      .channel("app-community-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "community_posts" },
        () => {
          qc.invalidateQueries({ queryKey: ["community-posts"] });
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "community_comments" },
        () => {
          qc.invalidateQueries({ queryKey: ["community-comments"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isPremium, qc]);

  // Query community posts
  const { data: rawPosts, isLoading } = useQuery({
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

  // Query community comments
  const commentsQuery = useQuery({
    queryKey: ["community-comments"],
    enabled: isPremium,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("community_comments")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) {
        return [];
      }
      return data as CommentItem[];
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

  const handleSendComment = async (postId: string) => {
    const text = commentInputMap[postId]?.trim();
    if (!text) {
      toast.error("Ketik komentar atau penguatanmu terlebih dahulu.");
      return;
    }

    setSubmittingCommentPostId(postId);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      toast.error("Sesi Anda telah habis. Silakan login ulang.");
      setSubmittingCommentPostId(null);
      return;
    }

    // 1. Try community_comments table
    const { error: commentErr } = await supabase.from("community_comments").insert({
      post_id: postId,
      user_id: userData.user.id,
      content: text.slice(0, 500),
      is_admin_reply: isAdmin,
    });

    if (!commentErr) {
      setCommentInputMap((prev) => ({ ...prev, [postId]: "" }));
      setSubmittingCommentPostId(null);
      qc.invalidateQueries({ queryKey: ["community-comments"] });
      toast.success("Komentar dukunganmu terkirim 💬");
      return;
    }

    // 2. Fallback if table missing in schema cache
    console.warn("community_comments table not in schema cache, using direct post content fallback:", commentErr.message);

    const targetPost = rawPosts?.find((p) => p.id === postId);
    if (!targetPost) {
      toast.error("Postingan tidak ditemukan.");
      setSubmittingCommentPostId(null);
      return;
    }

    const marker = isAdmin ? "--- 🛡️ TANGGAPAN ADMIN 🛡️ ---" : "--- 🌸 KOMENTAR TEMAN 🌸 ---";
    const updatedContent = `${targetPost.content}\n\n${marker}\n${text}`;

    const { error: updateErr } = await supabase
      .from("community_posts")
      .update({ content: updatedContent })
      .eq("id", postId);

    setSubmittingCommentPostId(null);

    if (updateErr) {
      toast.error("Gagal menyiarkan komentar: " + updateErr.message);
      return;
    }

    setCommentInputMap((prev) => ({ ...prev, [postId]: "" }));
    qc.invalidateQueries({ queryKey: ["community-posts"] });
    toast.success("Komentar dukunganmu terkirim 💬");
  };

  const parsedPosts = (rawPosts ?? []).map((p) => {
    const { mainContent, embeddedComments } = parsePostContent(p.content, p.id, p.user_id);
    const tableComments = (commentsQuery.data ?? []).filter((c) => c.post_id === p.id);
    const allComments = [...tableComments, ...embeddedComments];
    return {
      ...p,
      displayContent: mainContent,
      comments: allComments,
    };
  });

  return (
    <div className="space-y-6">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          <Users className="h-3.5 w-3.5" /> MEM-03 · Dinding Dukungan Anonim
        </span>
        <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Saling Peluk & Menguatkan</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Semua postingan ditampilkan secara 100% anonim. Tempat aman untuk berbagi pencapaian kecil, saling menguatkan, atau menerima arahan konselor.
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
          className="rounded-2xl border-border/70 text-sm"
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
      <div className="space-y-4">
        {isLoading && (
          <div className="rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground">
            Memuat cerita teman-teman…
          </div>
        )}

        {parsedPosts.map((p) => {
          const hugCount = (hugMap[p.id] || 0) + 1; // base seed count for warmth
          const postComments = p.comments;
          const isCommentsOpen = activeCommentPostId === p.id;

          return (
            <article
              key={p.id}
              className="rounded-3xl border border-border/70 bg-card p-5 transition hover:border-primary/30"
            >
              <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">{p.displayContent}</p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-3">
                <span className="text-xs text-muted-foreground">
                  🌸 Anonim ·{" "}
                  {new Date(p.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>

                <div className="flex items-center gap-2">
                  {/* Comments Toggle Button */}
                  <button
                    onClick={() => setActiveCommentPostId(isCommentsOpen ? null : p.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-muted"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-primary" />
                    <span>
                      Komentar ({postComments.length})
                    </span>
                  </button>

                  {/* Saling Peluk Virtual Hug Button */}
                  <button
                    onClick={() => handleHug(p.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary-soft/60 px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground"
                  >
                    <Heart className="h-3.5 w-3.5 fill-current" />
                    <span>🫂 Saling Peluk ({hugCount})</span>
                  </button>
                </div>
              </div>

              {/* Expandable Comments Drawer */}
              {isCommentsOpen && (
                <div className="mt-4 space-y-3 rounded-2xl border border-border/60 bg-muted/30 p-4">
                  <h4 className="text-xs font-bold text-foreground">Dukungan & Komentar Teman:</h4>

                  {postComments.length === 0 ? (
                    <p className="text-[11px] italic text-muted-foreground">
                      Belum ada komentar pada cerita ini. Jadilah orang pertama yang meninggalkan kata penguatan.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {postComments.map((comment) => (
                        <div
                          key={comment.id}
                          className={`rounded-xl p-3 text-xs ${
                            comment.is_admin_reply
                              ? "border border-primary/30 bg-primary/10 text-foreground"
                              : "border border-border/50 bg-card text-foreground"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            {comment.is_admin_reply ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                                <ShieldCheck className="h-3 w-3" /> Tim Teman Pulih
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-muted-foreground">
                                🌸 Teman Pulih (Anonim)
                              </span>
                            )}
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(comment.created_at).toLocaleTimeString("id-ID", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p className="leading-relaxed whitespace-pre-wrap pl-1">{comment.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Comment Input */}
                  <div className="mt-3 flex gap-2">
                    <Textarea
                      rows={2}
                      placeholder="Tulis pesan penguatan atau komentar hangat…"
                      value={commentInputMap[p.id] || ""}
                      onChange={(e) =>
                        setCommentInputMap((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      className="rounded-xl text-xs bg-background"
                    />
                    <Button
                      size="sm"
                      onClick={() => handleSendComment(p.id)}
                      disabled={
                        submittingCommentPostId === p.id || !(commentInputMap[p.id]?.trim())
                      }
                      className="self-end rounded-full px-4 text-xs font-semibold shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {!isLoading && !rawPosts?.length && (
          <div className="rounded-3xl border border-border/70 bg-card p-6 text-center text-sm text-muted-foreground">
            Belum ada cerita. Jadilah yang pertama menguatkan teman-teman hari ini.
          </div>
        )}
      </div>
    </div>
  );
}
