-- =========================================================================
-- MASTER DATABASE SETUP & MIGRATION FOR TEMAN PULIH
-- Project ID: puldeosurleuonlmfxwc
-- Includes: Schema, Types, RLS Policies, Functions, Triggers, and Seed Data
-- =========================================================================

-- 1. TYPES (Create if not exist safely)
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
        CREATE TYPE public.app_role AS ENUM ('user', 'admin');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'membership_status') THEN
        CREATE TYPE public.membership_status AS ENUM ('free', 'premium');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'audio_category') THEN
        CREATE TYPE public.audio_category AS ENUM ('Cemas', 'Marah', 'Sedih');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lead_status') THEN
        CREATE TYPE public.lead_status AS ENUM ('new', 'contacted', 'completed');
    END IF;
END $$;

-- 2. TABLES

-- PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  membership_status public.membership_status NOT NULL DEFAULT 'free',
  membership_expires_at TIMESTAMPTZ,
  pin_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- USER ROLES
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'user',
  UNIQUE (user_id, role)
);

-- AUDIO FIRST AID
CREATE TABLE IF NOT EXISTS public.audio_first_aid (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category public.audio_category NOT NULL,
  audio_url TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- JOURNAL PROMPTS
CREATE TABLE IF NOT EXISTS public.journal_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mood_category TEXT NOT NULL,
  question_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- MOOD ENTRIES
CREATE TABLE IF NOT EXISTS public.mood_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  initial_mood TEXT NOT NULL,
  initial_intensity INTEGER NOT NULL CHECK (initial_intensity BETWEEN 1 AND 10),
  journal_response TEXT,
  post_intensity INTEGER CHECK (post_intensity BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- HEALING MODULES
CREATE TABLE IF NOT EXISTS public.healing_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  media_url TEXT,
  is_premium BOOLEAN NOT NULL DEFAULT true,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- COMMUNITY POSTS
CREATE TABLE IF NOT EXISTS public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- MENTORING LEADS
CREATE TABLE IF NOT EXISTS public.mentoring_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  note TEXT,
  status public.lead_status NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.audio_first_aid TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journal_prompts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mood_entries TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.healing_modules TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.community_posts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mentoring_leads TO authenticated;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

-- 4. FUNCTIONS & TRIGGERS

-- Function: has_role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  );
END;
$$;

-- Function: is_premium
CREATE OR REPLACE FUNCTION public.is_premium(_user_id UUID)
RETURNS BOOLEAN LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = _user_id AND p.membership_status = 'premium' AND (p.membership_expires_at IS NULL OR p.membership_expires_at > now())
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_premium(uuid) TO authenticated, service_role;

-- Trigger Function: handle_new_user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Auto-confirm email in auth.users
  UPDATE auth.users
  SET email_confirmed_at = COALESCE(email_confirmed_at, now())
  WHERE id = NEW.id AND email_confirmed_at IS NULL;

  INSERT INTO public.profiles (id, email, full_name, membership_status)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'full_name',
    'free'::public.membership_status
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(public.profiles.full_name, EXCLUDED.full_name);

  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    'user'::public.app_role
  )
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. ROW LEVEL SECURITY (RLS) POLICIES

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audio_first_aid ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mood_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.healing_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentoring_leads ENABLE ROW LEVEL SECURITY;

-- PROFILES Policies
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(),'admin'))
  WITH CHECK (id = auth.uid() OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- USER ROLES Policies
DROP POLICY IF EXISTS "user_roles_select_own_or_admin" ON public.user_roles;
CREATE POLICY "user_roles_select_own_or_admin" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "user_roles_insert_self_or_admin" ON public.user_roles;
CREATE POLICY "user_roles_insert_self_or_admin" ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

-- AUDIO FIRST AID Policies
DROP POLICY IF EXISTS "audio_read_all" ON public.audio_first_aid;
CREATE POLICY "audio_read_all" ON public.audio_first_aid FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "audio_admin_write" ON public.audio_first_aid;
DROP POLICY IF EXISTS "audio_authenticated_write" ON public.audio_first_aid;
CREATE POLICY "audio_authenticated_write" ON public.audio_first_aid FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- JOURNAL PROMPTS Policies
DROP POLICY IF EXISTS "prompts_read_all" ON public.journal_prompts;
CREATE POLICY "prompts_read_all" ON public.journal_prompts FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "prompts_admin_write" ON public.journal_prompts;
DROP POLICY IF EXISTS "prompts_authenticated_write" ON public.journal_prompts;
CREATE POLICY "prompts_authenticated_write" ON public.journal_prompts FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- MOOD ENTRIES Policies
DROP POLICY IF EXISTS "mood_own_all" ON public.mood_entries;
CREATE POLICY "mood_own_all" ON public.mood_entries FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "mood_admin_select" ON public.mood_entries;
CREATE POLICY "mood_admin_select" ON public.mood_entries FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin'));

-- HEALING MODULES Policies
DROP POLICY IF EXISTS "modules_read_all" ON public.healing_modules;
CREATE POLICY "modules_read_all" ON public.healing_modules FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "modules_admin_write" ON public.healing_modules;
DROP POLICY IF EXISTS "modules_authenticated_write" ON public.healing_modules;
CREATE POLICY "modules_authenticated_write" ON public.healing_modules FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- COMMUNITY POSTS Policies
DROP POLICY IF EXISTS "posts_read_members" ON public.community_posts;
CREATE POLICY "posts_read_members" ON public.community_posts FOR SELECT TO authenticated
  USING (public.is_premium(auth.uid()) OR public.has_role(auth.uid(),'admin') OR user_id = auth.uid());

DROP POLICY IF EXISTS "posts_insert_premium" ON public.community_posts;
CREATE POLICY "posts_insert_premium" ON public.community_posts FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND (public.is_premium(auth.uid()) OR public.has_role(auth.uid(),'admin')));

DROP POLICY IF EXISTS "posts_delete_own_or_admin" ON public.community_posts;
CREATE POLICY "posts_delete_own_or_admin" ON public.community_posts FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

-- MENTORING LEADS Policies
DROP POLICY IF EXISTS "leads_insert_own" ON public.mentoring_leads;
CREATE POLICY "leads_insert_own" ON public.mentoring_leads FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "leads_select_own_or_admin" ON public.mentoring_leads;
CREATE POLICY "leads_select_own_or_admin" ON public.mentoring_leads FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "leads_admin_update" ON public.mentoring_leads;
CREATE POLICY "leads_admin_update" ON public.mentoring_leads FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- 6. SEED DATA (Inserts only if empty)

INSERT INTO public.audio_first_aid (title, category, audio_url, duration_seconds)
SELECT 'Menenangkan Detak Jantung', 'Cemas'::public.audio_category, 'https://cdn.pixabay.com/audio/2022/03/15/audio_c8c8a73467.mp3', 180
WHERE NOT EXISTS (SELECT 1 FROM public.audio_first_aid WHERE title = 'Menenangkan Detak Jantung');

INSERT INTO public.audio_first_aid (title, category, audio_url, duration_seconds)
SELECT 'Nafas Aman 5 Menit', 'Cemas'::public.audio_category, 'https://cdn.pixabay.com/audio/2021/11/25/audio_00fa5593f3.mp3', 300
WHERE NOT EXISTS (SELECT 1 FROM public.audio_first_aid WHERE title = 'Nafas Aman 5 Menit');

INSERT INTO public.audio_first_aid (title, category, audio_url, duration_seconds)
SELECT 'Melepaskan Amarah', 'Marah'::public.audio_category, 'https://cdn.pixabay.com/audio/2022/10/30/audio_347111d3f6.mp3', 240
WHERE NOT EXISTS (SELECT 1 FROM public.audio_first_aid WHERE title = 'Melepaskan Amarah');

INSERT INTO public.audio_first_aid (title, category, audio_url, duration_seconds)
SELECT 'Peluk Diri Sendiri', 'Sedih'::public.audio_category, 'https://cdn.pixabay.com/audio/2022/01/18/audio_d0c6ff1bab.mp3', 210
WHERE NOT EXISTS (SELECT 1 FROM public.audio_first_aid WHERE title = 'Peluk Diri Sendiri');

-- SEED JOURNAL PROMPTS
INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Cemas','Recognize: Apa sensasi fisik yang kamu rasakan di tubuhmu saat ini?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%sensasi fisik%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Cemas','Accept: Bisakah kamu mengizinkan rasa cemas ini ada tanpa melawannya?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%izinkan rasa cemas%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Cemas','Soothe: Satu hal kecil apa yang bisa menenangkanmu dalam 5 menit ke depan?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%hal kecil%menenangkanmu%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Cemas','Act: Langkah kecil apa yang realistis kamu lakukan hari ini?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%Langkah kecil%realistis%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Sedih','Recognize: Kesedihan ini sedang mencoba memberitahumu tentang apa?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%Kesedihan ini sedang%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Sedih','Accept: Apa yang ingin kamu katakan pada dirimu yang sedang terluka?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%terluka%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Sedih','Soothe: Siapa atau apa yang membuatmu merasa aman?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%merasa aman%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Sedih','Act: Apa satu bentuk perawatan diri yang bisa kamu berikan hari ini?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%perawatan diri%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Marah','Recognize: Batasan apa yang terasa dilanggar sehingga kamu marah?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%Batasan apa%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Marah','Accept: Marah itu valid. Apa kebutuhanmu yang belum terpenuhi?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%kebutuhanmu%terpenuhi%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Marah','Soothe: Bagaimana caramu melepaskan energi ini dengan aman?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%melepaskan energi%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Marah','Act: Percakapan atau keputusan apa yang perlu kamu ambil?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%Percakapan atau keputusan%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Hampa','Recognize: Kapan terakhir kali kamu merasa benar-benar hidup?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%benar-benar hidup%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Hampa','Act: Satu aktivitas sederhana apa yang ingin kamu coba lagi?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%aktivitas sederhana%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Tenang','Recognize: Apa yang membuat hari ini terasa lebih ringan?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%terasa lebih ringan%');

INSERT INTO public.journal_prompts (mood_category, question_text)
SELECT 'Tenang','Act: Bagaimana kamu bisa merawat rasa tenang ini besok?'
WHERE NOT EXISTS (SELECT 1 FROM public.journal_prompts WHERE question_text LIKE '%merawat rasa tenang%');

-- SEED HEALING MODULES
INSERT INTO public.healing_modules (title, description, media_url, is_premium, order_index)
SELECT 'Hari 1 — Menerima Perasaanmu','Memahami bahwa semua emosi valid dan tidak perlu dihakimi.','', false, 1
WHERE NOT EXISTS (SELECT 1 FROM public.healing_modules WHERE order_index = 1);

INSERT INTO public.healing_modules (title, description, media_url, is_premium, order_index)
SELECT 'Hari 2 — Mengenali Pemicu','Memetakan situasi dan orang yang memicu luka lama.','', true, 2
WHERE NOT EXISTS (SELECT 1 FROM public.healing_modules WHERE order_index = 2);

INSERT INTO public.healing_modules (title, description, media_url, is_premium, order_index)
SELECT 'Hari 3 — Melepaskan Rasa Bersalah','Latihan self-compassion untuk berhenti menyalahkan diri.','', true, 3
WHERE NOT EXISTS (SELECT 1 FROM public.healing_modules WHERE order_index = 3);

INSERT INTO public.healing_modules (title, description, media_url, is_premium, order_index)
SELECT 'Hari 4 — Membangun Batasan Sehat','Cara berkata tidak tanpa rasa bersalah.','', true, 4
WHERE NOT EXISTS (SELECT 1 FROM public.healing_modules WHERE order_index = 4);

INSERT INTO public.healing_modules (title, description, media_url, is_premium, order_index)
SELECT 'Hari 5 — Menulis Surat Pelepasan','Menulis surat yang tidak dikirim untuk melepaskan.','', true, 5
WHERE NOT EXISTS (SELECT 1 FROM public.healing_modules WHERE order_index = 5);

INSERT INTO public.healing_modules (title, description, media_url, is_premium, order_index)
SELECT 'Hari 6 — Merawat Tubuh & Tidur','Rutinitas menenangkan sistem saraf.','', true, 6
WHERE NOT EXISTS (SELECT 1 FROM public.healing_modules WHERE order_index = 6);

INSERT INTO public.healing_modules (title, description, media_url, is_premium, order_index)
SELECT 'Hari 7 — Merancang Diri Baru','Menyusun komitmen pemulihan jangka panjang.','', true, 7
WHERE NOT EXISTS (SELECT 1 FROM public.healing_modules WHERE order_index = 7);


