-- =========================================================================
-- MIGRATION: Grant permissions & permissive RLS for ai_knowledge_base
-- Ensures Admin Dashboard can add, edit, and delete AI knowledge base guidelines
-- =========================================================================

-- 1. Grant table permissions
GRANT ALL ON public.ai_knowledge_base TO authenticated, anon;

-- 2. Enable RLS
ALTER TABLE public.ai_knowledge_base ENABLE ROW LEVEL SECURITY;

-- 3. Permissive RLS policy for ai_knowledge_base (Read all, write all)
DROP POLICY IF EXISTS "ai_knowledge_base_read_auth" ON public.ai_knowledge_base;
DROP POLICY IF EXISTS "ai_knowledge_base_admin_all" ON public.ai_knowledge_base;
DROP POLICY IF EXISTS "ai_knowledge_base_all" ON public.ai_knowledge_base;

CREATE POLICY "ai_knowledge_base_all" ON public.ai_knowledge_base
  FOR ALL TO authenticated, anon
  USING (true)
  WITH CHECK (true);
