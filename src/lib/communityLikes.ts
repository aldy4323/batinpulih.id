import { supabase } from "@/integrations/supabase/client";

export type CommunityLikeInfo = {
  count: number;
  userLiked: boolean;
};

export type CommunityLikesMap = Record<string, CommunityLikeInfo>;

/**
 * Fetch all likes count and user liked status for community posts.
 */
export async function fetchCommunityLikes(currentUserId?: string): Promise<CommunityLikesMap> {
  const result: CommunityLikesMap = {};

  const { data, error } = await supabase
    .from("community_likes")
    .select("post_id, user_id");

  if (error) {
    console.error("Failed to fetch community_likes:", error.message);
    return result;
  }

  if (data) {
    for (const row of data) {
      if (!result[row.post_id]) {
        result[row.post_id] = { count: 0, userLiked: false };
      }
      result[row.post_id].count += 1;
      if (currentUserId && row.user_id === currentUserId) {
        result[row.post_id].userLiked = true;
      }
    }
  }

  return result;
}

/**
 * Toggle like/hug status for a community post.
 */
export async function toggleCommunityLike(
  postId: string,
  userId: string,
  userLiked: boolean
): Promise<{ success: boolean; isLiked: boolean; error?: string }> {
  try {
    if (userLiked) {
      // Remove like
      const { error } = await supabase
        .from("community_likes")
        .delete()
        .eq("post_id", postId)
        .eq("user_id", userId);

      if (error) {
        console.error("community_likes delete error:", error.message);
        return { success: false, isLiked: true, error: error.message };
      }
      return { success: true, isLiked: false };
    } else {
      // Add like
      const { error } = await supabase
        .from("community_likes")
        .insert({ post_id: postId, user_id: userId });

      if (error) {
        console.error("community_likes insert error:", error.message);
        return { success: false, isLiked: false, error: error.message };
      }
      return { success: true, isLiked: true };
    }
  } catch (err: any) {
    return { success: false, isLiked: userLiked, error: err.message };
  }
}
