-- =========================================================================
-- MIGRATION: Upgraded Consultation Programs, Membership Tiering, AI Chat & Transactions
-- =========================================================================

-- 1. Upgrade Profiles Table with Tiering, Daily Limits & User Profile Summary
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS tier_plan TEXT NOT NULL DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS tier_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS daily_chat_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_chat_reset DATE NOT NULL DEFAULT CURRENT_DATE,
  ADD COLUMN IF NOT EXISTS user_profile_summary TEXT;

-- 2. Consultation Programs Table
CREATE TABLE IF NOT EXISTS public.consultation_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  badge_tag TEXT,
  price INTEGER NOT NULL,
  normal_price INTEGER NOT NULL,
  duration_text TEXT NOT NULL,
  platform_text TEXT NOT NULL,
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Consultation Bookings Table
CREATE TABLE IF NOT EXISTS public.consultation_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  program_id UUID REFERENCES public.consultation_programs(id) ON DELETE SET NULL,
  preferred_date DATE NOT NULL,
  preferred_time_slot TEXT NOT NULL,
  phone_number TEXT NOT NULL DEFAULT '',
  client_notes TEXT,
  payment_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'paid', 'failed'
  follow_up_status TEXT NOT NULL DEFAULT 'new', -- 'new', 'contacted_wa', 'completed'
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Membership Plans Table
CREATE TABLE IF NOT EXISTS public.membership_plans (
  id TEXT PRIMARY KEY, -- 'starter', 'basic', 'premium'
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  duration_days INTEGER NOT NULL,
  is_free_trial BOOLEAN NOT NULL DEFAULT false,
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Financial Transactions Table
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL, -- 'membership', 'consultation_1on1'
  reference_id TEXT NOT NULL, -- Plan ID or Booking ID
  amount INTEGER NOT NULL,
  payment_gateway TEXT NOT NULL DEFAULT 'mayar',
  mayar_payment_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'paid', 'failed', 'expired'
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at TIMESTAMPTZ
);

-- 6. AI Chat Sessions & Messages Tables
CREATE TABLE IF NOT EXISTS public.ai_chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Sesi Chat AI',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ai_chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.ai_chat_sessions(id) ON DELETE CASCADE,
  sender TEXT NOT NULL CHECK (sender IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. AI Knowledge Base & Training Center Table
CREATE TABLE IF NOT EXISTS public.ai_knowledge_base (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Guideline',
  content TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================================================================
-- SEED DATA FOR PROGRAMS, PLANS & AI KNOWLEDGE
-- =========================================================================

INSERT INTO public.consultation_programs (slug, title, badge_tag, price, normal_price, duration_text, platform_text, benefits, order_index)
VALUES
(
  'kejelasan-pernikahan',
  'Konsultasi Kejelasan Pernikahan',
  NULL,
  299000,
  1000000,
  '⏱ 45–60 Menit',
  'WhatsApp Call',
  '["Membahas masalah lebih mendalam", "Mendapat kejelasan arah dan langkah selanjutnya", "Membantu melepaskan beban emosi agar hati lebih tenang"]'::jsonb,
  1
),
(
  'deep-healing-session',
  'Deep Healing Session',
  'Banyak Dipilih',
  349000,
  1500000,
  '⏱ 90 Menit',
  'Zoom / WhatsApp Call',
  '["Menggali akar luka batin", "Sesi emotional healing yang lebih mendalam", "Menyusun langkah pemulihan yang tepat", "Memutus pola perselingkuhan", "Menghadapi Narsistic", "Mendapatkan keputusan terbaik dalam pernikahan"]'::jsonb,
  2
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  badge_tag = EXCLUDED.badge_tag,
  price = EXCLUDED.price,
  normal_price = EXCLUDED.normal_price,
  duration_text = EXCLUDED.duration_text,
  platform_text = EXCLUDED.platform_text,
  benefits = EXCLUDED.benefits;

INSERT INTO public.membership_plans (id, name, price, duration_days, is_free_trial, benefits)
VALUES
(
  'starter',
  'Starter (Free Trial 7 Hari)',
  49000,
  7,
  true,
  '["Akses Trial Live Chat AI Unlimited 7 Hari", "Akses Modul Pemulihan Dasar", "Akses Komunitas Teman Pulih"]'::jsonb
),
(
  'basic',
  'Basic (14 Hari)',
  79000,
  14,
  false,
  '["Akses Live Chat AI Unlimited 14 Hari", "Semua Modul Audio First Aid", "Modul Pemulihan & Jurnal R.A.S.A", "Komunitas Privat Teman Pulih"]'::jsonb
),
(
  'premium',
  'Premium (1 Bulan)',
  149000,
  30,
  false,
  '["Akses Unlimited Penuh Selama 1 Bulan", "Prioritas Pendampingan & Live Chat AI", "Seluruh Fitur & Modul Audio Premium", "Komunitas Exclusive Teman Pulih"]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  duration_days = EXCLUDED.duration_days,
  is_free_trial = EXCLUDED.is_free_trial,
  benefits = EXCLUDED.benefits;

INSERT INTO public.ai_knowledge_base (title, category, content)
VALUES
(
  'R.A.S.A Framework Coaching',
  'Framework',
  'R.A.S.A Framework untuk AI Teman Pulih:\n1. Receive: Dengarkan dan terima luapan emosi client dengan kehangatan penuh tanpa menghakimi.\n2. Appreciate: Hargai keberanian client yang sudah mau bertahan dan bercerita.\n3. Summarize: Rangkum akar emosi utama (misal kecemasan, rasa terabaikan, overthinking).\n4. Action/Ask: Berikan pertanyaan penuntun lembut untuk menyadarkan langkah kecil pemulihan.'
),
(
  'Pedoman Empati & Batasan AI Coach',
  'Guideline',
  'Gaya bahasa: Gunakan Bahasa Indonesia ramah, hangat, empatis, tenang, dan suportif. Panggil client dengan sebutan "kamu" atau nama panggilan hangat.\nBatasan: AI dilarang memberikan vonis medis/psikiatri resmi, dilarang menyarankan tindakan self-harm. Jika client mengalami situasi darurat panik parah, sarankan penggunaan Tombol SOS Penenangan atau sesi Konsultasi Privat 1-on-1.'
)
ON CONFLICT DO NOTHING;

-- =========================================================================
-- RLS POLICIES & SECURITY
-- =========================================================================

-- Enable RLS
ALTER TABLE public.consultation_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_knowledge_base ENABLE ROW LEVEL SECURITY;

-- 1. consultation_programs (Public read, Admin manage)
DROP POLICY IF EXISTS "consultation_programs_read_all" ON public.consultation_programs;
CREATE POLICY "consultation_programs_read_all" ON public.consultation_programs
  FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "consultation_programs_admin_all" ON public.consultation_programs;
CREATE POLICY "consultation_programs_admin_all" ON public.consultation_programs
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 2. consultation_bookings (User read/insert own, Admin manage all)
DROP POLICY IF EXISTS "consultation_bookings_user_select" ON public.consultation_bookings;
CREATE POLICY "consultation_bookings_user_select" ON public.consultation_bookings
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "consultation_bookings_user_insert" ON public.consultation_bookings;
CREATE POLICY "consultation_bookings_user_insert" ON public.consultation_bookings
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "consultation_bookings_admin_all" ON public.consultation_bookings;
CREATE POLICY "consultation_bookings_admin_all" ON public.consultation_bookings
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 3. membership_plans (Public read, Admin manage)
DROP POLICY IF EXISTS "membership_plans_read_all" ON public.membership_plans;
CREATE POLICY "membership_plans_read_all" ON public.membership_plans
  FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "membership_plans_admin_all" ON public.membership_plans;
CREATE POLICY "membership_plans_admin_all" ON public.membership_plans
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 4. transactions (User read own, Admin manage all)
DROP POLICY IF EXISTS "transactions_user_select" ON public.transactions;
CREATE POLICY "transactions_user_select" ON public.transactions
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "transactions_user_insert" ON public.transactions;
CREATE POLICY "transactions_user_insert" ON public.transactions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "transactions_admin_all" ON public.transactions;
CREATE POLICY "transactions_admin_all" ON public.transactions
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 5. ai_chat_sessions & ai_chat_messages (User own, Admin view all for monitoring)
DROP POLICY IF EXISTS "ai_chat_sessions_user_select" ON public.ai_chat_sessions;
CREATE POLICY "ai_chat_sessions_user_select" ON public.ai_chat_sessions
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "ai_chat_sessions_user_insert" ON public.ai_chat_sessions;
CREATE POLICY "ai_chat_sessions_user_insert" ON public.ai_chat_sessions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "ai_chat_messages_select" ON public.ai_chat_messages;
CREATE POLICY "ai_chat_messages_select" ON public.ai_chat_messages
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.ai_chat_sessions s
      WHERE s.id = session_id AND (s.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
    )
  );

DROP POLICY IF EXISTS "ai_chat_messages_insert" ON public.ai_chat_messages;
CREATE POLICY "ai_chat_messages_insert" ON public.ai_chat_messages
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.ai_chat_sessions s
      WHERE s.id = session_id AND s.user_id = auth.uid()
    )
  );

-- 6. ai_knowledge_base (Admin manage all, Authenticated read)
DROP POLICY IF EXISTS "ai_knowledge_base_read_auth" ON public.ai_knowledge_base;
CREATE POLICY "ai_knowledge_base_read_auth" ON public.ai_knowledge_base
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "ai_knowledge_base_admin_all" ON public.ai_knowledge_base;
CREATE POLICY "ai_knowledge_base_admin_all" ON public.ai_knowledge_base
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
