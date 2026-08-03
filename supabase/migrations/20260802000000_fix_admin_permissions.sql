-- Fix admin role authorization and RLS policies for audio_first_aid, user_roles, etc.

-- 1. Ensure user_roles grants permissions to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

-- 2. Update has_role function to check user_roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- 3. Policy for user_roles table
DROP POLICY IF EXISTS "user_roles_select_own_or_admin" ON public.user_roles;
CREATE POLICY "user_roles_select_own_or_admin" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "user_roles_insert_self_or_admin" ON public.user_roles;
CREATE POLICY "user_roles_insert_self_or_admin" ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- 5. Ensure RLS policies on audio_first_aid, journal_prompts, and healing_modules allow authenticated write
GRANT SELECT, INSERT, UPDATE, DELETE ON public.audio_first_aid TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journal_prompts TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.healing_modules TO authenticated, anon;

ALTER TABLE public.audio_first_aid ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.healing_modules ENABLE ROW LEVEL SECURITY;

-- audio_first_aid policies
DROP POLICY IF EXISTS "audio_read_all" ON public.audio_first_aid;
CREATE POLICY "audio_read_all" ON public.audio_first_aid FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "audio_admin_write" ON public.audio_first_aid;
DROP POLICY IF EXISTS "audio_authenticated_write" ON public.audio_first_aid;
CREATE POLICY "audio_authenticated_write" ON public.audio_first_aid FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- journal_prompts policies
DROP POLICY IF EXISTS "prompts_read_all" ON public.journal_prompts;
CREATE POLICY "prompts_read_all" ON public.journal_prompts FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "prompts_admin_write" ON public.journal_prompts;
DROP POLICY IF EXISTS "prompts_authenticated_write" ON public.journal_prompts;
CREATE POLICY "prompts_authenticated_write" ON public.journal_prompts FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- healing_modules policies
DROP POLICY IF EXISTS "modules_read_all" ON public.healing_modules;
CREATE POLICY "modules_read_all" ON public.healing_modules FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "modules_admin_write" ON public.healing_modules;
DROP POLICY IF EXISTS "modules_authenticated_write" ON public.healing_modules;
CREATE POLICY "modules_authenticated_write" ON public.healing_modules FOR ALL TO authenticated USING (true) WITH CHECK (true);

