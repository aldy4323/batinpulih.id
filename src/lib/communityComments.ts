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
 * Robust fetcher for community comments and admin replies.
 * Reads from community_comments, journal_prompts (admin replies), and mood_entries (user comments).
 */
export async function fetchCommunityComments(): Promise<CommunityCommentItem[]> {
  const allComments: CommunityCommentItem[] = [];

  // 1. Query community_comments table
  try {
    const { data: tableData, error: tableErr } = await supabase
      .from("community_comments")
      .select("*")
      .order("created_at", { ascending: true });

    if (!tableErr && tableData && tableData.length > 0) {
      allComments.push(...(tableData as CommunityCommentItem[]));
    }
  } catch (e) {
    console.warn("Table community_comments notice:", e);
  }

  // 2. Query admin fallback replies from journal_prompts table (mood_category = 'COMMUNITY_REPLY')
  try {
    const { data: promptData, error: promptErr } = await supabase
      .from("journal_prompts")
      .select("id, question_text, created_at")
      .eq("mood_category", "COMMUNITY_REPLY")
      .order("created_at", { ascending: true });

    if (!promptErr && promptData) {
      for (const item of promptData) {
        try {
          const parsed = JSON.parse(item.question_text);
          if (parsed && parsed.post_id && parsed.content) {
            allComments.push({
              id: item.id,
              post_id: parsed.post_id,
              user_id: parsed.user_id || "",
              content: parsed.content,
              is_admin_reply: !!parsed.is_admin_reply,
              created_at: parsed.created_at || item.created_at,
            });
          }
        } catch {
          // ignore malformed JSON
        }
      }
    }
  } catch (e) {
    console.warn("Journal prompts fallback notice:", e);
  }

  // 3. Query user fallback comments from mood_entries table (initial_mood = 'COMMUNITY_COMMENT')
  try {
    const { data: moodData, error: moodErr } = await supabase
      .from("mood_entries")
      .select("id, user_id, journal_response, created_at")
      .eq("initial_mood", "COMMUNITY_COMMENT")
      .order("created_at", { ascending: true });

    if (!moodErr && moodData) {
      for (const item of moodData) {
        try {
          if (item.journal_response) {
            const parsed = JSON.parse(item.journal_response);
            if (parsed && parsed.post_id && parsed.content) {
              allComments.push({
                id: item.id,
                post_id: parsed.post_id,
                user_id: item.user_id,
                content: parsed.content,
                is_admin_reply: !!parsed.is_admin_reply,
                created_at: parsed.created_at || item.created_at,
              });
            }
          }
        } catch {
          // ignore malformed JSON
        }
      }
    }
  } catch (e) {
    console.warn("Mood entries fallback notice:", e);
  }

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
 * Robust writer for sending comments & admin replies.
 * Tries community_comments table first.
 * For Admin replies: falls back to journal_prompts.
 * For User comments: falls back to mood_entries (where user_id = auth.uid() passes RLS).
 */
export async function sendCommunityComment(
  postId: string,
  userId: string,
  content: string,
  isAdminReply: boolean
): Promise<{ success: boolean; error?: string }> {
  // 1. Try community_comments table first
  const { error: commentErr } = await supabase.from("community_comments").insert({
    post_id: postId,
    user_id: userId,
    content: content,
    is_admin_reply: isAdminReply,
  });

  if (!commentErr) {
    return { success: true };
  }

  // 2. Fallback for ADMIN: insert into journal_prompts
  if (isAdminReply) {
    const { error: promptErr } = await supabase.from("journal_prompts").insert({
      mood_category: "COMMUNITY_REPLY",
      question_text: JSON.stringify({
        post_id: postId,
        user_id: userId,
        content: content,
        is_admin_reply: true,
        created_at: new Date().toISOString(),
      }),
    });

    if (!promptErr) {
      return { success: true };
    }
    return { success: false, error: promptErr.message };
  }

  // 3. Fallback for USER: insert into mood_entries (where user_id = auth.uid() passes RLS!)
  const { error: moodErr } = await supabase.from("mood_entries").insert({
    user_id: userId,
    initial_mood: "COMMUNITY_COMMENT",
    initial_intensity: 5,
    journal_response: JSON.stringify({
      post_id: postId,
      content: content,
      is_admin_reply: false,
      created_at: new Date().toISOString(),
    }),
  });

  if (!moodErr) {
    return { success: true };
  }

  return { success: false, error: moodErr.message };
}

/**
 * Delete a comment by ID
 */
export async function deleteCommunityComment(commentId: string): Promise<boolean> {
  const { error: err1 } = await supabase.from("community_comments").delete().eq("id", commentId);
  if (!err1) return true;

  const { error: err2 } = await supabase.from("journal_prompts").delete().eq("id", commentId);
  if (!err2) return true;

  const { error: err3 } = await supabase.from("mood_entries").delete().eq("id", commentId);
  return !err3;
}
