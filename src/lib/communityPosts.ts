import { supabase } from "@/integrations/supabase/client";

export type CommunityPostItem = {
  id: string;
  user_id: string;
  content: string;
  is_anonymous: boolean;
  created_at: string;
};

/**
 * Fetch all community posts directly from Supabase.
 * All authenticated users can now read posts (RLS is open).
 */
export async function fetchCommunityPosts(): Promise<CommunityPostItem[]> {
  const { data, error } = await supabase
    .from("community_posts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    console.error("Failed to fetch community_posts:", error.message);
    return [];
  }

  return (data ?? []).map((p) => ({
    id: p.id,
    user_id: p.user_id,
    content: p.content,
    is_anonymous: p.is_anonymous ?? true,
    created_at: p.created_at,
  }));
}

/**
 * Send a new community post directly to Supabase.
 * All authenticated users can now create posts (RLS is open).
 */
export async function sendCommunityPost(
  userId: string,
  content: string,
  isAnonymous: boolean = true,
): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase.from("community_posts").insert({
    user_id: userId,
    content: content,
    is_anonymous: isAnonymous,
  });

  if (error) {
    console.error("community_posts insert error:", error.message);
    return { success: false, error: error.message };
  }

  return { success: true };
}
