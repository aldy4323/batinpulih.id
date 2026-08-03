import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldAlert, Trash2, Search, MessageSquare, Send, CornerDownRight, CheckCircle2, RefreshCw, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type CommunityCommentItem = {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  is_admin_reply: boolean;
  created_at: string;
  profiles?: {
    full_name: string | null;
    email: string | null;
  } | null;
};

export type CommunityPostItem = {
  id: string;
  user_id: string;
  content: string;
  raw_content?: string;
  is_anonymous: boolean;
  created_at: string;
  profiles?: {
    full_name: string | null;
    email: string | null;
  } | null;
  comments?: CommunityCommentItem[];
};

// Helper parser to handle embedded responses if community_comments table is missing on database
export function parsePostContent(fullContent: string, postId: string, postUserId: string) {
  if (!fullContent) return { mainContent: "", embeddedComments: [] as CommunityCommentItem[] };

  let mainContent = fullContent;
  const embeddedComments: CommunityCommentItem[] = [];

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
          profiles: isAdmin
            ? { full_name: "Tim Teman Pulih (Admin)", email: "admin@temanpulih.com" }
            : { full_name: "Teman Pulih", email: "user@temanpulih.com" },
        });
      }
    }
  }

  return { mainContent, embeddedComments };
}

export function CommunityModeration() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [submittingReplyPostId, setSubmittingReplyPostId] = useState<string | null>(null);
  const [deleteConfirmPost, setDeleteConfirmPost] = useState<CommunityPostItem | null>(null);

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel("admin-community-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "community_posts" },
        () => {
          qc.invalidateQueries({ queryKey: ["admin-community-posts"] });
          qc.invalidateQueries({ queryKey: ["admin-badge-posts"] });
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "community_comments" },
        () => {
          qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [qc]);

  // Robust 2-step query for community posts and author profiles
  const postsQuery = useQuery({
    queryKey: ["admin-community-posts"],
    queryFn: async () => {
      const { data: postsData, error: postsErr } = await supabase
        .from("community_posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (postsErr) throw postsErr;
      if (!postsData || postsData.length === 0) return [];

      const userIds = Array.from(new Set(postsData.map((p) => p.user_id)));
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", userIds);

      const profileMap = new Map(profilesData?.map((p) => [p.id, p]));

      return postsData.map((p) => {
        const { mainContent } = parsePostContent(p.content, p.id, p.user_id);
        return {
          ...p,
          raw_content: p.content,
          content: mainContent,
          profiles: profileMap.get(p.user_id) || null,
        };
      }) as CommunityPostItem[];
    },
  });

  // Query comments from community_comments table if available
  const commentsQuery = useQuery({
    queryKey: ["admin-community-comments"],
    queryFn: async () => {
      const { data: commentsData, error: commentsErr } = await supabase
        .from("community_comments")
        .select("*")
        .order("created_at", { ascending: true });

      if (commentsErr) {
        return [];
      }
      if (!commentsData || commentsData.length === 0) return [];

      const userIds = Array.from(new Set(commentsData.map((c) => c.user_id)));
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", userIds);

      const profileMap = new Map(profilesData?.map((p) => [p.id, p]));

      return commentsData.map((c) => ({
        ...c,
        profiles: profileMap.get(c.user_id) || null,
      })) as CommunityCommentItem[];
    },
  });

  // Combine comments from database table AND embedded content responses
  const postsWithComments = (postsQuery.data ?? []).map((post) => {
    const tableComments = (commentsQuery.data ?? []).filter((c) => c.post_id === post.id);
    const { embeddedComments } = parsePostContent(post.raw_content || post.content, post.id, post.user_id);
    const allComments = [...tableComments, ...embeddedComments];
    return { ...post, comments: allComments };
  });

  const deletePost = async (id: string) => {
    const { error } = await supabase.from("community_posts").delete().eq("id", id);
    if (error) {
      toast.error("Gagal menghapus postingan: " + error.message);
      return;
    }
    toast.success("Postingan berhasil dihapus dari Dinding Komunitas.");
    setDeleteConfirmPost(null);
    qc.invalidateQueries({ queryKey: ["admin-community-posts"] });
    qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
  };

  const deleteComment = async (commentId: string, postId?: string) => {
    if (commentId.startsWith("embedded-") && postId) {
      // Remove embedded comment from raw_content
      const targetPost = postsQuery.data?.find((p) => p.id === postId);
      if (targetPost?.raw_content) {
        const cleanedContent = targetPost.raw_content.replace(
          /\n\n--- (?:🛡️ TANGGAPAN ADMIN 🛡️|🌸 KOMENTAR TEMAN 🌸) ---\n[\s\S]*?(?=\n\n--- |$)/,
          ""
        );
        await supabase.from("community_posts").update({ content: cleanedContent }).eq("id", postId);
        toast.success("Komentar berhasil dihapus.");
        qc.invalidateQueries({ queryKey: ["admin-community-posts"] });
        return;
      }
    }

    const { error } = await supabase.from("community_comments").delete().eq("id", commentId);
    if (error) {
      toast.error("Gagal menghapus komentar: " + error.message);
      return;
    }
    toast.success("Komentar berhasil dihapus.");
    qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
  };

  const submitAdminReply = async (postId: string) => {
    const text = replyTextMap[postId]?.trim();
    if (!text) {
      toast.error("Tulis pesan tanggapan admin terlebih dahulu.");
      return;
    }

    setSubmittingReplyPostId(postId);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      toast.error("Sesi admin tidak ditemukan. Silakan re-login.");
      setSubmittingReplyPostId(null);
      return;
    }

    // 1. Try community_comments table first
    const { error: commentErr } = await supabase.from("community_comments").insert({
      post_id: postId,
      user_id: userData.user.id,
      content: text,
      is_admin_reply: true,
    });

    if (!commentErr) {
      toast.success("Tanggapan Admin berhasil dikirim ke postingan ini! 🛡️");
      setReplyTextMap((prev) => ({ ...prev, [postId]: "" }));
      setSubmittingReplyPostId(null);
      qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
      qc.invalidateQueries({ queryKey: ["admin-community-posts"] });
      qc.invalidateQueries({ queryKey: ["community-posts"] });
      qc.invalidateQueries({ queryKey: ["community-comments"] });
      return;
    }

    // 2. Fallback if table missing in schema cache: append structured reply directly to community_posts content
    console.warn("community_comments table not in schema cache, using direct post content fallback:", commentErr.message);

    const targetPost = postsQuery.data?.find((p) => p.id === postId);
    if (!targetPost) {
      toast.error("Postingan tidak ditemukan.");
      setSubmittingReplyPostId(null);
      return;
    }

    const updatedContent = `${targetPost.raw_content || targetPost.content}\n\n--- 🛡️ TANGGAPAN ADMIN 🛡️ ---\n${text}`;

    const { error: updateErr } = await supabase
      .from("community_posts")
      .update({ content: updatedContent })
      .eq("id", postId);

    setSubmittingReplyPostId(null);

    if (updateErr) {
      toast.error("Gagal mengirim tanggapan admin: " + updateErr.message);
      return;
    }

    toast.success("Tanggapan Admin berhasil dikirim & disimpan! 🛡️");
    setReplyTextMap((prev) => ({ ...prev, [postId]: "" }));
    qc.invalidateQueries({ queryKey: ["admin-community-posts"] });
    qc.invalidateQueries({ queryKey: ["community-posts"] });
  };

  const filteredPosts = postsWithComments.filter((p) => {
    const matchesContent = p.content.toLowerCase().includes(search.toLowerCase());
    const matchesEmail = (p.profiles?.email?.toLowerCase() ?? "").includes(search.toLowerCase());
    const matchesName = (p.profiles?.full_name?.toLowerCase() ?? "").includes(search.toLowerCase());
    const matchesComment = (p.comments ?? []).some((c) => c.content.toLowerCase().includes(search.toLowerCase()));
    return matchesContent || matchesEmail || matchesName || matchesComment;
  });

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-bold text-foreground">
              Moderasi & Tanggapan Dinding Komunitas
            </h2>
            <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Realtime Sync
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Setiap kali pengguna membuat postingan, postingan akan muncul secara otomatis di sini untuk ditanggapi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari postingan, komentar, atau pengirim…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-2xl pl-10"
            />
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              qc.invalidateQueries({ queryKey: ["admin-community-posts"] });
              qc.invalidateQueries({ queryKey: ["admin-community-comments"] });
            }}
            className="rounded-2xl shrink-0"
            title="Refresh postingan"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Error state display */}
      {postsQuery.isError && (
        <div className="rounded-3xl border border-destructive/30 bg-destructive/10 p-6 text-center text-xs text-destructive">
          <AlertCircle className="mx-auto h-6 w-6 mb-2" />
          <p className="font-bold">Gagal memuat data postingan komunitas.</p>
          <p className="mt-1 opacity-80">{String(postsQuery.error)}</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => postsQuery.refetch()}
            className="mt-3 rounded-full text-xs"
          >
            Coba Memuat Ulang
          </Button>
        </div>
      )}

      {/* Posts & Moderation List */}
      <div className="space-y-4">
        {postsQuery.isLoading && (
          <div className="rounded-3xl border border-border/70 bg-card p-8 text-center text-xs text-muted-foreground">
            <RefreshCw className="mx-auto h-5 w-5 animate-spin text-primary mb-2" />
            Memuat postingan dan diskusi komunitas…
          </div>
        )}

        {!postsQuery.isLoading && !postsQuery.isError && filteredPosts.length === 0 && (
          <div className="rounded-3xl border border-border/70 bg-card p-8 text-center text-xs text-muted-foreground">
            Belum ada postingan komunitas. Pengguna yang memposting di aplikasi akan otomatis langsung muncul di sini.
          </div>
        )}

        {!postsQuery.isLoading &&
          !postsQuery.isError &&
          filteredPosts.map((post) => {
            const isExpanded = expandedPostId === post.id;
            const commentsCount = post.comments?.length ?? 0;
            const hasAdminReply = post.comments?.some((c) => c.is_admin_reply);

            return (
              <div
                key={post.id}
                className="rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)] transition"
              >
                {/* Post Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-foreground">
                      {post.profiles?.full_name || "Pengguna Teman Pulih"}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      ({post.profiles?.email || "No Email"})
                    </span>
                    <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold text-primary">
                      {post.is_anonymous ? "🌸 ANONIM DI APP" : "PUBLIK"}
                    </span>
                    {hasAdminReply && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Ditanggapi Admin
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(post.created_at).toLocaleString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteConfirmPost(post)}
                      className="h-8 rounded-full px-3 text-[11px]"
                    >
                      <Trash2 className="mr-1 h-3.5 w-3.5" /> Hapus Post
                    </Button>
                  </div>
                </div>

                {/* Post Content */}
                <div className="my-3 text-xs leading-relaxed text-foreground whitespace-pre-wrap">
                  {post.content}
                </div>

                {/* Expand Comments & Reply Toggle Button */}
                <div className="flex items-center justify-between border-t border-border/40 pt-3">
                  <button
                    onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition hover:underline"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>
                      {commentsCount === 0
                        ? "💬 Tanggapi Posting Ini (Belum Ada Komentar)"
                        : `💬 Lihat & Tanggapi Diskusi (${commentsCount} Komentar)`}
                    </span>
                  </button>
                </div>

                {/* Comments & Admin Reply Section */}
                {isExpanded && (
                  <div className="mt-4 space-y-3 rounded-2xl border border-border/60 bg-muted/30 p-4">
                    <h4 className="font-display text-xs font-bold text-foreground">
                      Diskusi & Tanggapan Pengguna:
                    </h4>

                    {commentsCount === 0 ? (
                      <p className="text-[11px] italic text-muted-foreground">
                        Belum ada tanggapan atau komentar pada postingan ini. Berikan tanggapan admin pertama di bawah.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {post.comments?.map((comment) => (
                          <div
                            key={comment.id}
                            className={`rounded-xl p-3 text-xs transition ${
                              comment.is_admin_reply
                                ? "border border-primary/30 bg-primary/10 text-foreground"
                                : "border border-border/60 bg-card text-foreground"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-1.5">
                                {comment.is_admin_reply ? (
                                  <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                                    🛡️ TANGGAPAN ADMIN
                                  </span>
                                ) : (
                                  <span className="font-semibold text-foreground">
                                    {comment.profiles?.full_name || comment.profiles?.email || "User"}
                                  </span>
                                )}
                                <span className="text-[10px] text-muted-foreground">
                                  •{" "}
                                  {new Date(comment.created_at).toLocaleTimeString("id-ID", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>

                              <button
                                onClick={() => deleteComment(comment.id, post.id)}
                                className="text-[10px] text-destructive hover:underline"
                                title="Hapus komentar ini"
                              >
                                Hapus
                              </button>
                            </div>
                            <p className="leading-relaxed whitespace-pre-wrap pl-1">{comment.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Admin Reply Form */}
                    <div className="mt-4 border-t border-border/50 pt-3">
                      <label className="block text-[11px] font-semibold text-foreground mb-1">
                        <CornerDownRight className="inline h-3.5 w-3.5 text-primary mr-1" />
                        Tanggapi Posting Ini (Sebagai Admin/Konselor):
                      </label>
                      <Textarea
                        rows={3}
                        placeholder="Tulis pesan penguatan atau tanggapan resmi dari Admin Teman Pulih…"
                        value={replyTextMap[post.id] || ""}
                        onChange={(e) =>
                          setReplyTextMap((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        className="rounded-xl text-xs bg-background"
                      />
                      <div className="mt-2 flex justify-end">
                        <Button
                          size="sm"
                          onClick={() => submitAdminReply(post.id)}
                          disabled={
                            submittingReplyPostId === post.id || !(replyTextMap[post.id]?.trim())
                          }
                          className="rounded-full px-5 text-xs font-semibold"
                        >
                          <Send className="mr-1.5 h-3.5 w-3.5" />
                          {submittingReplyPostId === post.id ? "Mengirim…" : "Kirim Tanggapan Admin"}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
      </div>

      {/* Delete Post Confirmation Dialog */}
      {deleteConfirmPost && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-destructive font-display font-bold text-base">
              <ShieldAlert className="h-5 w-5" /> Moderasi: Hapus Postingan Ini?
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Postingan beserta seluruh komentar di dalamnya akan dihapus secara permanen dari Dinding Dukungan Komunitas:
            </p>

            <div className="my-4 rounded-2xl border border-border/70 bg-muted/40 p-4 text-xs italic text-foreground whitespace-pre-wrap">
              "{deleteConfirmPost.content}"
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleteConfirmPost(null)} className="rounded-full">
                Batal
              </Button>
              <Button variant="destructive" onClick={() => deletePost(deleteConfirmPost.id)} className="rounded-full">
                Ya, Hapus Postingan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
