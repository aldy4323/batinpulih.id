-- =========================================================================
-- MIGRATION: Realtime Publication & RLS Policy for membership_plans
-- Ensures real-time sync when adding, editing, or deleting membership tiers
-- =========================================================================

-- 1. Ensure table public.membership_plans exists with all required columns
CREATE TABLE IF NOT EXISTS public.membership_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price INTEGER NOT NULL DEFAULT 0,
  original_price INTEGER DEFAULT 0,
  duration_days INTEGER NOT NULL DEFAULT 30,
  is_free_trial BOOLEAN DEFAULT false,
  benefits JSONB DEFAULT '[]'::jsonb,
  badge TEXT DEFAULT NULL,
  is_popular BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Add extra columns if missing
ALTER TABLE public.membership_plans ADD COLUMN IF NOT EXISTS original_price INTEGER DEFAULT 0;
ALTER TABLE public.membership_plans ADD COLUMN IF NOT EXISTS badge TEXT DEFAULT NULL;
ALTER TABLE public.membership_plans ADD COLUMN IF NOT EXISTS is_popular BOOLEAN DEFAULT false;
ALTER TABLE public.membership_plans ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE public.membership_plans ADD COLUMN IF NOT EXISTS order_index INTEGER DEFAULT 0;

-- 3. Grant full permissions to authenticated & anon roles
GRANT ALL ON public.membership_plans TO authenticated, anon;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;

-- 5. Drop existing policies & create permissive policy for ALL operations (SELECT, INSERT, UPDATE, DELETE)
DROP POLICY IF EXISTS "membership_plans_read_all" ON public.membership_plans;
DROP POLICY IF EXISTS "membership_plans_admin_all" ON public.membership_plans;
DROP POLICY IF EXISTS "membership_plans_all" ON public.membership_plans;

CREATE POLICY "membership_plans_all" ON public.membership_plans
  FOR ALL TO authenticated, anon
  USING (true)
  WITH CHECK (true);

-- 6. Set REPLICA IDENTITY FULL for complete payload on DELETE and UPDATE events
ALTER TABLE public.membership_plans REPLICA IDENTITY FULL;

-- 7. Add public.membership_plans to Supabase Realtime Publication if not already published
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'membership_plans'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.membership_plans;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Could not add membership_plans to supabase_realtime publication: %', SQLERRM;
END $$;

-- 8. Seed default plans if table is currently empty
INSERT INTO public.membership_plans (id, name, price, original_price, duration_days, is_free_trial, benefits, badge, is_popular, is_active, order_index)
VALUES
(
  'starter',
  'Starter (Trial 7 Hari)',
  49000,
  79000,
  7,
  true,
  '["Akses Trial Konsultasi AI 24/7 (7 Hari)", "Akses Modul Pemulihan & Jurnal Dasar", "Akses Komunitas Dinding Dukungan", "Respon AI Psikolog & Life Coach 24/7"]'::jsonb,
  'Trial Life Coach',
  false,
  true,
  1
),
(
  'basic',
  'Basic (14 Hari)',
  79000,
  129000,
  14,
  false,
  '["Akses Konsultasi AI Unlimited 14 Hari", "Seluruh Modul Audio First Aid Relaksasi", "Panduan & Jurnal R.A.S.A Pemulihan", "Akses Komunitas Dinding Dukungan Privat", "Dukungan Penenangan SOS Darurat 24/7"]'::jsonb,
  'Paling Populer',
  true,
  true,
  2
),
(
  'premium',
  'Premium (1 Bulan)',
  149000,
  249000,
  30,
  false,
  '["Akses Unlimited Penuh Selama 30 Hari", "Prioritas Utama Pendampingan Life Coach AI", "Seluruh Fitur, Audio & Modul Terbaru", "Akses Dinding Dukungan Komunitas Exclusive", "Fitur Catatan Progres & Analisis Emosi", "Bebas Kuota Reset Sesi AI"]'::jsonb,
  'Unlimited Penuh',
  false,
  true,
  3
)
ON CONFLICT (id) DO NOTHING;
