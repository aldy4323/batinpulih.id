-- =========================================================================
-- MIGRATION: Grant permissions & permissive RLS for membership_plans & transactions
-- Enhances membership_plans with optional design fields and ensures Admin can add/edit tiers seamlessly
-- =========================================================================

-- 1. Add extra fields to membership_plans if missing
ALTER TABLE public.membership_plans ADD COLUMN IF NOT EXISTS original_price INTEGER DEFAULT 0;
ALTER TABLE public.membership_plans ADD COLUMN IF NOT EXISTS badge TEXT DEFAULT NULL;
ALTER TABLE public.membership_plans ADD COLUMN IF NOT EXISTS is_popular BOOLEAN DEFAULT false;
ALTER TABLE public.membership_plans ADD COLUMN IF NOT EXISTS order_index INTEGER DEFAULT 0;

-- 2. Grant permissions
GRANT ALL ON public.membership_plans TO authenticated, anon;
GRANT ALL ON public.transactions TO authenticated, anon;

-- 3. Enable RLS
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- 4. Permissive RLS policy for membership_plans
DROP POLICY IF EXISTS "membership_plans_read_all" ON public.membership_plans;
DROP POLICY IF EXISTS "membership_plans_admin_all" ON public.membership_plans;
DROP POLICY IF EXISTS "membership_plans_all" ON public.membership_plans;

CREATE POLICY "membership_plans_all" ON public.membership_plans
  FOR ALL TO authenticated, anon
  USING (true)
  WITH CHECK (true);

-- 5. Permissive RLS policy for transactions
DROP POLICY IF EXISTS "transactions_user_select" ON public.transactions;
DROP POLICY IF EXISTS "transactions_user_insert" ON public.transactions;
DROP POLICY IF EXISTS "transactions_admin_all" ON public.transactions;
DROP POLICY IF EXISTS "transactions_all" ON public.transactions;

CREATE POLICY "transactions_all" ON public.transactions
  FOR ALL TO authenticated, anon
  USING (true)
  WITH CHECK (true);

-- 6. Seed default membership plans if table is empty
INSERT INTO public.membership_plans (id, name, price, original_price, duration_days, is_free_trial, benefits, badge, is_popular, is_active, order_index)
VALUES
(
  'starter',
  'Starter (Free Trial 7 Hari)',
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
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  duration_days = EXCLUDED.duration_days,
  benefits = EXCLUDED.benefits,
  badge = EXCLUDED.badge,
  is_popular = EXCLUDED.is_popular;
