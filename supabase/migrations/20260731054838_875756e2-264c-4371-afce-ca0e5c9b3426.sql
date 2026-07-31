
CREATE TYPE public.app_role AS ENUM ('user','admin');
CREATE TYPE public.membership_status AS ENUM ('free','premium');
CREATE TYPE public.audio_category AS ENUM ('Cemas','Marah','Sedih');
CREATE TYPE public.lead_status AS ENUM ('new','contacted','completed');

-- PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  membership_status public.membership_status NOT NULL DEFAULT 'free',
  membership_expires_at TIMESTAMPTZ,
  pin_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- USER ROLES
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'user',
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.is_premium(_user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = _user_id AND p.membership_status = 'premium'
      AND (p.membership_expires_at IS NULL OR p.membership_expires_at > now())
  )
$$;

CREATE POLICY "profiles_select_own_or_admin" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(),'admin'))
  WITH CHECK (id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "user_roles_select_own_or_admin" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

-- AUDIO FIRST AID
CREATE TABLE public.audio_first_aid (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category public.audio_category NOT NULL,
  audio_url TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.audio_first_aid TO authenticated;
GRANT ALL ON public.audio_first_aid TO service_role;
ALTER TABLE public.audio_first_aid ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audio_read_all" ON public.audio_first_aid FOR SELECT TO authenticated USING (true);
CREATE POLICY "audio_admin_write" ON public.audio_first_aid FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- JOURNAL PROMPTS
CREATE TABLE public.journal_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mood_category TEXT NOT NULL,
  question_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journal_prompts TO authenticated;
GRANT ALL ON public.journal_prompts TO service_role;
ALTER TABLE public.journal_prompts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "prompts_read_all" ON public.journal_prompts FOR SELECT TO authenticated USING (true);
CREATE POLICY "prompts_admin_write" ON public.journal_prompts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- MOOD ENTRIES
CREATE TABLE public.mood_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  initial_mood TEXT NOT NULL,
  initial_intensity INTEGER NOT NULL CHECK (initial_intensity BETWEEN 1 AND 10),
  journal_response TEXT,
  post_intensity INTEGER CHECK (post_intensity BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mood_entries TO authenticated;
GRANT ALL ON public.mood_entries TO service_role;
ALTER TABLE public.mood_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "mood_own_all" ON public.mood_entries FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "mood_admin_select" ON public.mood_entries FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin'));

-- HEALING MODULES
CREATE TABLE public.healing_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  media_url TEXT,
  is_premium BOOLEAN NOT NULL DEFAULT true,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.healing_modules TO authenticated;
GRANT ALL ON public.healing_modules TO service_role;
ALTER TABLE public.healing_modules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "modules_read_all" ON public.healing_modules FOR SELECT TO authenticated USING (true);
CREATE POLICY "modules_admin_write" ON public.healing_modules FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- COMMUNITY POSTS
CREATE TABLE public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.community_posts TO authenticated;
GRANT ALL ON public.community_posts TO service_role;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "posts_read_members" ON public.community_posts FOR SELECT TO authenticated
  USING (public.is_premium(auth.uid()) OR public.has_role(auth.uid(),'admin') OR user_id = auth.uid());
CREATE POLICY "posts_insert_premium" ON public.community_posts FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND (public.is_premium(auth.uid()) OR public.has_role(auth.uid(),'admin')));
CREATE POLICY "posts_delete_own_or_admin" ON public.community_posts FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

-- MENTORING LEADS
CREATE TABLE public.mentoring_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  note TEXT,
  status public.lead_status NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mentoring_leads TO authenticated;
GRANT ALL ON public.mentoring_leads TO service_role;
ALTER TABLE public.mentoring_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "leads_insert_own" ON public.mentoring_leads FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "leads_select_own_or_admin" ON public.mentoring_leads FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "leads_admin_update" ON public.mentoring_leads FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- NEW USER TRIGGER
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data ->> 'full_name')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user')
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- SEED
INSERT INTO public.audio_first_aid (title, category, audio_url, duration_seconds) VALUES
('Menenangkan Detak Jantung', 'Cemas', 'https://cdn.pixabay.com/audio/2022/03/15/audio_c8c8a73467.mp3', 180),
('Nafas Aman 5 Menit', 'Cemas', 'https://cdn.pixabay.com/audio/2021/11/25/audio_00fa5593f3.mp3', 300),
('Melepaskan Amarah', 'Marah', 'https://cdn.pixabay.com/audio/2022/10/30/audio_347111d3f6.mp3', 240),
('Peluk Diri Sendiri', 'Sedih', 'https://cdn.pixabay.com/audio/2022/01/18/audio_d0c6ff1bab.mp3', 210);

INSERT INTO public.journal_prompts (mood_category, question_text) VALUES
('Cemas','Recognize: Apa sensasi fisik yang kamu rasakan di tubuhmu saat ini?'),
('Cemas','Accept: Bisakah kamu mengizinkan rasa cemas ini ada tanpa melawannya?'),
('Cemas','Soothe: Satu hal kecil apa yang bisa menenangkanmu dalam 5 menit ke depan?'),
('Cemas','Act: Langkah kecil apa yang realistis kamu lakukan hari ini?'),
('Sedih','Recognize: Kesedihan ini sedang mencoba memberitahumu tentang apa?'),
('Sedih','Accept: Apa yang ingin kamu katakan pada dirimu yang sedang terluka?'),
('Sedih','Soothe: Siapa atau apa yang membuatmu merasa aman?'),
('Sedih','Act: Apa satu bentuk perawatan diri yang bisa kamu berikan hari ini?'),
('Marah','Recognize: Batasan apa yang terasa dilanggar sehingga kamu marah?'),
('Marah','Accept: Marah itu valid. Apa kebutuhanmu yang belum terpenuhi?'),
('Marah','Soothe: Bagaimana caramu melepaskan energi ini dengan aman?'),
('Marah','Act: Percakapan atau keputusan apa yang perlu kamu ambil?'),
('Hampa','Recognize: Kapan terakhir kali kamu merasa benar-benar hidup?'),
('Hampa','Act: Satu aktivitas sederhana apa yang ingin kamu coba lagi?'),
('Tenang','Recognize: Apa yang membuat hari ini terasa lebih ringan?'),
('Tenang','Act: Bagaimana kamu bisa merawat rasa tenang ini besok?');

INSERT INTO public.healing_modules (title, description, media_url, is_premium, order_index) VALUES
('Hari 1 — Menerima Perasaanmu','Memahami bahwa semua emosi valid dan tidak perlu dihakimi.','', false, 1),
('Hari 2 — Mengenali Pemicu','Memetakan situasi dan orang yang memicu luka lama.','', true, 2),
('Hari 3 — Melepaskan Rasa Bersalah','Latihan self-compassion untuk berhenti menyalahkan diri.','', true, 3),
('Hari 4 — Membangun Batasan Sehat','Cara berkata tidak tanpa rasa bersalah.','', true, 4),
('Hari 5 — Menulis Surat Pelepasan','Menulis surat yang tidak dikirim untuk melepaskan.','', true, 5),
('Hari 6 — Merawat Tubuh & Tidur','Rutinitas menenangkan sistem saraf.','', true, 6),
('Hari 7 — Merancang Diri Baru','Menyusun komitmen pemulihan jangka panjang.','', true, 7);
