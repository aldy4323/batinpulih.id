import { supabase } from "@/integrations/supabase/client";

export type CommunityNotificationType = "comment" | "like" | "admin_reply";

export type CommunityNotificationItem = {
  id: string;
  type: CommunityNotificationType;
  postId: string;
  postSnippet: string;
  actorName: string;
  contentSnippet?: string;
  createdAt: string;
  isUnread: boolean;
};

const READ_IDS_KEY_PREFIX = "tp_community_notifs_read_ids_";
const LAST_READ_TIME_KEY_PREFIX = "tp_community_notifs_last_read_";

export function getReadNotifIds(userId: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(`${READ_IDS_KEY_PREFIX}${userId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function markNotifAsRead(userId: string, notifId: string): void {
  if (typeof window === "undefined" || !userId || !notifId) return;
  const current = getReadNotifIds(userId);
  if (!current.includes(notifId)) {
    current.push(notifId);
    localStorage.setItem(`${READ_IDS_KEY_PREFIX}${userId}`, JSON.stringify(current));
  }
}

export function markAllNotifsAsRead(userId: string, notifIds: string[]): void {
  if (typeof window === "undefined" || !userId) return;
  const current = getReadNotifIds(userId);
  const updated = Array.from(new Set([...current, ...notifIds]));
  localStorage.setItem(`${READ_IDS_KEY_PREFIX}${userId}`, JSON.stringify(updated));
  localStorage.setItem(`${LAST_READ_TIME_KEY_PREFIX}${userId}`, new Date().toISOString());
}

/**
 * Fetch all community notifications for the current user's posts.
 * Includes new comments, likes, and counselor replies from other users.
 */
export async function fetchUserCommunityNotifications(
  userId: string
): Promise<{ notifications: CommunityNotificationItem[]; unreadCount: number }> {
  if (!userId) return { notifications: [], unreadCount: 0 };

  // 1. Get user's own community posts
  const { data: userPosts, error: postsErr } = await supabase
    .from("community_posts")
    .select("id, content, created_at")
    .eq("user_id", userId);

  if (postsErr || !userPosts || userPosts.length === 0) {
    return { notifications: [], unreadCount: 0 };
  }

  const postMap = new Map<string, string>();
  for (const post of userPosts) {
    const snippet =
      post.content.length > 50 ? post.content.slice(0, 50) + "..." : post.content;
    postMap.set(post.id, snippet);
  }

  const postIds = Array.from(postMap.keys());
  const readIds = new Set(getReadNotifIds(userId));

  // 2. Fetch comments on user's posts by other users or admins
  const { data: comments, error: commentsErr } = await supabase
    .from("community_comments")
    .select("id, post_id, user_id, content, is_admin_reply, created_at")
    .in("post_id", postIds)
    .order("created_at", { ascending: false });

  if (commentsErr) {
    console.error("Error fetching notification comments:", commentsErr.message);
  }

  // 3. Fetch likes on user's posts by other users
  const { data: likes, error: likesErr } = await supabase
    .from("community_likes")
    .select("id, post_id, user_id, created_at")
    .in("post_id", postIds)
    .order("created_at", { ascending: false });

  if (likesErr) {
    console.error("Error fetching notification likes:", likesErr.message);
  }

  const items: CommunityNotificationItem[] = [];

  // Process comments
  if (comments) {
    for (const c of comments) {
      // Ignore user's own comments on their own post
      if (c.user_id === userId && !c.is_admin_reply) continue;

      const notifId = `comment-${c.id}`;
      const isUnread = !readIds.has(notifId);

      const type: CommunityNotificationType = c.is_admin_reply ? "admin_reply" : "comment";
      const actorName = c.is_admin_reply ? "Tim Teman Pulih (Konselor)" : "Seseorang di Komunitas";
      const contentSnippet = c.content.length > 60 ? c.content.slice(0, 60) + "..." : c.content;

      items.push({
        id: notifId,
        type,
        postId: c.post_id,
        postSnippet: postMap.get(c.post_id) || "postinganmu",
        actorName,
        contentSnippet,
        createdAt: c.created_at,
        isUnread,
      });
    }
  }

  // Process likes
  if (likes) {
    for (const l of likes) {
      // Ignore user's own likes on their own post
      if (l.user_id === userId) continue;

      const notifId = `like-${l.id}`;
      const isUnread = !readIds.has(notifId);

      items.push({
        id: notifId,
        type: "like",
        postId: l.post_id,
        postSnippet: postMap.get(l.post_id) || "postinganmu",
        actorName: "Seseorang di Komunitas",
        contentSnippet: undefined,
        createdAt: l.created_at,
        isUnread,
      });
    }
  }

  // Sort all notifications by newest first
  items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const unreadCount = items.filter((item) => item.isUnread).length;

  return {
    notifications: items,
    unreadCount,
  };
}
