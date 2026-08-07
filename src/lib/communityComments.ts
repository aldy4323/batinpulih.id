import { supabase } from "@/integrations/supabase/client";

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

/**
 * Fetch all community comments directly from Supabase.
 * Attaches user profiles for display names.
 */
export async function fetchCommunityComments(): Promise<CommunityCommentItem[]> {
  const { data, error } = await supabase
    .from("community_comments")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to fetch community_comments:", error.message);
    return [];
  }

  const allComments: CommunityCommentItem[] = (data ?? []).map((c) => ({
    id: c.id,
    post_id: c.post_id,
    user_id: c.user_id,
    content: c.content,
    is_admin_reply: c.is_admin_reply ?? false,
    created_at: c.created_at,
  }));

  // Attach profiles for distinct user_ids
  const userIds = Array.from(new Set(allComments.map((c) => c.user_id).filter(Boolean)));
  if (userIds.length > 0) {
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", userIds);

    const profileMap = new Map(profilesData?.map((p) => [p.id, p]));
    for (const comment of allComments) {
      if (comment.is_admin_reply) {
        comment.profiles = {
          full_name: "Tim Teman Pulih (Admin)",
          email: "admin@temanpulih.com",
        };
      } else {
        comment.profiles = profileMap.get(comment.user_id) || null;
      }
    }
  }

  return allComments;
}

/**
 * Send a community comment or admin reply directly to Supabase.
 */
export async function sendCommunityComment(
  postId: string,
  userId: string,
  content: string,
  isAdminReply: boolean
): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase.from("community_comments").insert({
    post_id: postId,
    user_id: userId,
    content: content,
    is_admin_reply: isAdminReply,
  });

  if (error) {
    console.error("community_comments insert error:", error.message);
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Delete a comment by ID from community_comments table.
 */
export async function deleteCommunityComment(commentId: string): Promise<boolean> {
  const { error } = await supabase.from("community_comments").delete().eq("id", commentId);
  if (error) {
    console.error("community_comments delete error:", error.message);
    return false;
  }
  return true;
}
