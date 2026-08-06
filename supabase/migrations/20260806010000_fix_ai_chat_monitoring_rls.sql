-- =========================================================================
-- MIGRATION: Grant full permissions & permissive RLS for AI Chat Sessions & Messages
-- Ensures Admin Dashboard can monitor all live AI chats seamlessly
-- =========================================================================

-- 1. Grant table access to authenticated and anon roles
GRANT ALL ON public.ai_chat_sessions TO authenticated, anon;
GRANT ALL ON public.ai_chat_messages TO authenticated, anon;

-- 2. Enable RLS
ALTER TABLE public.ai_chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_chat_messages ENABLE ROW LEVEL SECURITY;

-- 3. Policy for ai_chat_sessions (Allow read & write for monitoring)
DROP POLICY IF EXISTS "ai_chat_sessions_user_select" ON public.ai_chat_sessions;
DROP POLICY IF EXISTS "ai_chat_sessions_user_insert" ON public.ai_chat_sessions;
DROP POLICY IF EXISTS "ai_chat_sessions_all" ON public.ai_chat_sessions;

CREATE POLICY "ai_chat_sessions_all" ON public.ai_chat_sessions
  FOR ALL TO authenticated, anon
  USING (true)
  WITH CHECK (true);

-- 4. Policy for ai_chat_messages (Allow read & write for monitoring)
DROP POLICY IF EXISTS "ai_chat_messages_select" ON public.ai_chat_messages;
DROP POLICY IF EXISTS "ai_chat_messages_insert" ON public.ai_chat_messages;
DROP POLICY IF EXISTS "ai_chat_messages_all" ON public.ai_chat_messages;

CREATE POLICY "ai_chat_messages_all" ON public.ai_chat_messages
  FOR ALL TO authenticated, anon
  USING (true)
  WITH CHECK (true);

-- 5. Seed Guest Profile for anonymous/unauthenticated live chat sessions
INSERT INTO public.profiles (id, full_name, email, tier_plan, user_profile_summary)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'Pengunjung / Guest',
  'guest@temanpulih.id',
  'free',
  'Sesi konsultasi live chat pengunjung'
)
ON CONFLICT (id) DO NOTHING;

-- 6. Enable Realtime CDC for ai_chat_sessions and ai_chat_messages
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.ai_chat_sessions, public.ai_chat_messages;
  END IF;
EXCEPTION
  WHEN OTHERS THEN NULL;
END $$;
