-- =========================================================================
-- MIGRATION: ADD COMMUNITY COMMENTS TABLE AND POLICIES
-- Project: Teman Pulih
-- Description: Enables comments and official admin replies on community posts
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.community_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_admin_reply BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.community_comments TO authenticated;
GRANT ALL ON public.community_comments TO service_role;

-- Enable RLS
ALTER TABLE public.community_comments ENABLE ROW LEVEL SECURITY;

-- SELECT Policy
DROP POLICY IF EXISTS "comments_read_members" ON public.community_comments;
CREATE POLICY "comments_read_members" ON public.community_comments FOR SELECT TO authenticated
  USING (public.is_premium(auth.uid()) OR public.has_role(auth.uid(),'admin') OR user_id = auth.uid());

-- INSERT Policy
DROP POLICY IF EXISTS "comments_insert_premium_or_admin" ON public.community_comments;
CREATE POLICY "comments_insert_premium_or_admin" ON public.community_comments FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND (public.is_premium(auth.uid()) OR public.has_role(auth.uid(),'admin')));

-- DELETE Policy
DROP POLICY IF EXISTS "comments_delete_own_or_admin" ON public.community_comments;
CREATE POLICY "comments_delete_own_or_admin" ON public.community_comments FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
