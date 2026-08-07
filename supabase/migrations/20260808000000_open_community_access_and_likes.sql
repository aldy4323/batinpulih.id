-- =========================================================================
-- MIGRATION: OPEN COMMUNITY ACCESS TO ALL USERS & ADD COMMUNITY LIKES
-- Project: Teman Pulih
-- Description:
--   1. Allow all authenticated users (Free & Premium) to read and insert
--      community_posts and community_comments.
--   2. Add community_likes table for global like/peluk counts across members.
-- =========================================================================

-- 1. Create community_likes table if not exists
CREATE TABLE IF NOT EXISTS public.community_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT community_likes_post_user_unique UNIQUE (post_id, user_id)
);

-- Grants for community_likes
GRANT SELECT, INSERT, DELETE ON public.community_likes TO authenticated;
GRANT ALL ON public.community_likes TO service_role;

-- Enable RLS on community_likes
ALTER TABLE public.community_likes ENABLE ROW LEVEL SECURITY;

-- SELECT policy: all authenticated users can view likes
DROP POLICY IF EXISTS "likes_read_all" ON public.community_likes;
CREATE POLICY "likes_read_all" ON public.community_likes FOR SELECT TO authenticated
  USING (true);

-- INSERT policy: user can like a post on their own behalf
DROP POLICY IF EXISTS "likes_insert_own" ON public.community_likes;
CREATE POLICY "likes_insert_own" ON public.community_likes FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- DELETE policy: user can unlike their own like
DROP POLICY IF EXISTS "likes_delete_own" ON public.community_likes;
CREATE POLICY "likes_delete_own" ON public.community_likes FOR DELETE TO authenticated
  USING (user_id = auth.uid());


-- 2. Update community_posts RLS Policies (Allow Free & Premium users)

-- SELECT: any authenticated user can read all posts
DROP POLICY IF EXISTS "posts_read_members" ON public.community_posts;
CREATE POLICY "posts_read_members" ON public.community_posts FOR SELECT TO authenticated
  USING (true);

-- INSERT: any authenticated user can create posts (as user_id = auth.uid())
DROP POLICY IF EXISTS "posts_insert_premium" ON public.community_posts;
DROP POLICY IF EXISTS "posts_insert_all_users" ON public.community_posts;
CREATE POLICY "posts_insert_all_users" ON public.community_posts FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- DELETE: owner or admin can delete post
DROP POLICY IF EXISTS "posts_delete_own_or_admin" ON public.community_posts;
CREATE POLICY "posts_delete_own_or_admin" ON public.community_posts FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));


-- 3. Update community_comments RLS Policies (Allow Free & Premium users)

-- SELECT: any authenticated user can read comments
DROP POLICY IF EXISTS "comments_read_members" ON public.community_comments;
CREATE POLICY "comments_read_members" ON public.community_comments FOR SELECT TO authenticated
  USING (true);

-- INSERT: any authenticated user can add comments (as user_id = auth.uid())
DROP POLICY IF EXISTS "comments_insert_premium_or_admin" ON public.community_comments;
DROP POLICY IF EXISTS "comments_insert_all_users" ON public.community_comments;
CREATE POLICY "comments_insert_all_users" ON public.community_comments FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- DELETE: owner or admin can delete comment
DROP POLICY IF EXISTS "comments_delete_own_or_admin" ON public.community_comments;
CREATE POLICY "comments_delete_own_or_admin" ON public.community_comments FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
