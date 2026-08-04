import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Users, Lock, Heart, Send, MessageCircle, ShieldCheck, Bell, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  fetchCommunityComments,
  sendCommunityComment,
  type CommunityCommentItem,
} from "@/lib/communityComments";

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
  const { isPremium, isAdmin, user } = useAuth();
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
          toast.success("Notifikasi: Ada tanggapan baru dari Tim Teman Pulih! 🛡️");
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "journal_prompts" },
        () => {
          qc.invalidateQueries({ queryKey: ["community-comments"] });
          toast.success("Notifikasi: Ada tanggapan baru dari Tim Teman Pulih! 🛡️");
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "mood_entries" },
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

  // Query community comments using unified fetcher
  const commentsQuery = useQuery({
    queryKey: ["community-comments"],
    enabled: isPremium,
    queryFn: async () => {
      return await fetchCommunityComments();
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
      content: content.trim().slice(0, 50000),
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

    const res = await sendCommunityComment(postId, userData.user.id, text, isAdmin);
    setSubmittingCommentPostId(null);

    if (!res.success) {
      toast.error("Gagal menyiarkan komentar: " + (res.error || ""));
      return;
    }

    setCommentInputMap((prev) => ({ ...prev, [postId]: "" }));
    qc.invalidateQueries({ queryKey: ["community-comments"] });
    toast.success("Komentar dukunganmu terkirim 💬");
  };

  const parsedPosts = (rawPosts ?? []).map((p) => {
    const postComments = (commentsQuery.data ?? []).filter((c) => c.post_id === p.id);
    const adminReplies = postComments.filter((c) => c.is_admin_reply);
    const lastAdminReply = adminReplies[adminReplies.length - 1];

    // Check if current post user has replied back after the last admin reply
    const hasUserRepliedAfterAdmin = lastAdminReply
      ? postComments.some(
          (c) =>
            !c.is_admin_reply &&
            c.user_id === p.user_id &&
            new Date(c.created_at).getTime() >= new Date(lastAdminReply.created_at).getTime()
        )
      : false;

    const isMyPost = user?.id === p.user_id;
    const needsUserReply = isMyPost && !!lastAdminReply && !hasUserRepliedAfterAdmin;

    return {
      ...p,
      displayContent: p.content,
      comments: postComments,
      adminReply: lastAdminReply,
      hasAdminReply: !!lastAdminReply,
      isMyPost,
      needsUserReply,
    };
  });

  const unrepliedAdminPosts = parsedPosts.filter((p) => p.needsUserReply);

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

      {/* Admin Reply Notification Banner for Users (Only visible if user hasn't replied back yet) */}
      {unrepliedAdminPosts.length > 0 && (
        <div className="flex items-start gap-3 rounded-3xl border border-primary/40 bg-primary/10 p-4.5 shadow-sm animate-fade-in">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Bell className="h-5 w-5 animate-bounce" />
          </div>
          <div className="flex-1 text-xs">
            <h3 className="font-display font-bold text-foreground text-sm flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-primary" /> Notifikasi Tanggapan Konselor
            </h3>
            <p className="mt-0.5 text-muted-foreground leading-relaxed">
              {unrepliedAdminPosts.length} cerita kamu telah mendapatkan tanggapan hangat & arahan dari Tim Teman Pulih. Lihat tanggapan langsung pada kartu postingan di bawah. Notifikasi ini akan otomatis hilang setelah kamu membalas pesan konselor.
            </p>
          </div>
        </div>
      )}

      {/* Post Form */}
      <section className="space-y-3 rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={50000}
          rows={6}
          placeholder="Hari ini aku belajar bahwa tidak apa-apa jika belum sepenuhnya sembuh…"
          className="rounded-2xl border-border/70 text-sm"
        />
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground">
            🔒 Otomatis Anonim · {content.length.toLocaleString("id-ID")}/50.000 karakter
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
          const adminReply = p.adminReply;

          return (
            <article
              key={p.id}
              className={`rounded-3xl border p-5 transition ${
                p.hasAdminReply
                  ? "border-primary/40 bg-card shadow-[0_4px_20px_-4px_rgba(20,184,166,0.12)]"
                  : "border-border/70 bg-card hover:border-primary/30"
              }`}
            >
              {/* Main User Post Content */}
              <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">{p.displayContent}</p>

              {/* Prominent Official Admin / Counselor Response Card directly on post */}
              {adminReply && (
                <div className="mt-4 rounded-2xl border border-primary/30 bg-primary/10 p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow-xs">
                      <ShieldCheck className="h-4 w-4" /> Tanggapan Tim Teman Pulih
                    </span>
                    <span className="text-[11px] text-muted-foreground font-medium">
                      Konselor & Tim Admin
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed font-medium text-foreground whitespace-pre-wrap pl-1">
                    {adminReply.content}
                  </p>
                </div>
              )}

              {/* Footer Actions */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-3">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  🌸 Anonim ·{" "}
                  {new Date(p.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                  })}
                  {p.isMyPost && (
                    <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      (Ceritaku)
                    </span>
                  )}
                </span>

                <div className="flex items-center gap-2">
                  {/* Comments Toggle Button */}
                  <button
                    onClick={() => setActiveCommentPostId(isCommentsOpen ? null : p.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      p.needsUserReply
                        ? "border-primary bg-primary text-primary-foreground shadow-sm animate-pulse"
                        : p.hasAdminReply
                        ? "border-primary/30 bg-primary-soft/40 text-primary hover:bg-primary-soft"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>
                      {p.needsUserReply ? "Balas Konselor 💬" : `Diskusi (${postComments.length})`}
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

              {/* Expandable Comments Drawer for User Comments */}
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
