-- =========================================================================
-- MIGRATION: Grant permissions & permissive RLS for consultation_programs & consultation_bookings
-- Ensures Admin Dashboard can manage & seed consultation programs seamlessly
-- =========================================================================

-- 1. Grant table permissions
GRANT ALL ON public.consultation_programs TO authenticated, anon;
GRANT ALL ON public.consultation_bookings TO authenticated, anon;

-- 2. Enable RLS
ALTER TABLE public.consultation_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_bookings ENABLE ROW LEVEL SECURITY;

-- 3. Permissive RLS policy for consultation_programs (Read all, write all)
DROP POLICY IF EXISTS "consultation_programs_read_all" ON public.consultation_programs;
DROP POLICY IF EXISTS "consultation_programs_admin_all" ON public.consultation_programs;
DROP POLICY IF EXISTS "consultation_programs_all" ON public.consultation_programs;

CREATE POLICY "consultation_programs_all" ON public.consultation_programs
  FOR ALL TO authenticated, anon
  USING (true)
  WITH CHECK (true);

-- 4. Permissive RLS policy for consultation_bookings (Read all, write all)
DROP POLICY IF EXISTS "consultation_bookings_user_select" ON public.consultation_bookings;
DROP POLICY IF EXISTS "consultation_bookings_user_insert" ON public.consultation_bookings;
DROP POLICY IF EXISTS "consultation_bookings_admin_all" ON public.consultation_bookings;
DROP POLICY IF EXISTS "consultation_bookings_all" ON public.consultation_bookings;

CREATE POLICY "consultation_bookings_all" ON public.consultation_bookings
  FOR ALL TO authenticated, anon
  USING (true)
  WITH CHECK (true);

-- 5. Seed default consultation programs if missing
INSERT INTO public.consultation_programs (slug, title, badge_tag, price, normal_price, duration_text, platform_text, benefits, order_index, is_active)
VALUES
(
  'kejelasan-pernikahan',
  '💛 Konsultasi Kejelasan Pernikahan',
  NULL,
  299000,
  1000000,
  '⏱ 45–60 Menit',
  'WhatsApp Call',
  '["Membahas masalah lebih mendalam", "Mendapat kejelasan arah dan langkah selanjutnya", "Membantu melepaskan beban emosi agar hati lebih tenang"]'::jsonb,
  1,
  true
),
(
  'deep-healing-session',
  '🌸 Deep Healing Session',
  'Banyak Dipilih',
  349000,
  1500000,
  '⏱ 90 Menit',
  'Zoom / WhatsApp Call',
  '["Menggali akar luka batin", "Sesi emotional healing yang lebih mendalam", "Menyusun langkah pemulihan yang tepat", "Memutus pola perselingkuhan", "Menghadapi Narsistic", "Mendapatkan keputusan terbaik dalam pernikahan"]'::jsonb,
  2,
  true
),
(
  'mentoring',
  '🌿 Mentoring Privat 1-on-1',
  NULL,
  599000,
  2000000,
  '⏱ 45–60 Menit',
  'WhatsApp Call',
  '["Membahas masalah luka batin & trauma secara personal", "Pendampingan intensif & langkah pemulihan 30 hari", "Menjadikan diri Bunda sumber kekuatan & ketenangan"]'::jsonb,
  3,
  true
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  price = EXCLUDED.price,
  normal_price = EXCLUDED.normal_price,
  duration_text = EXCLUDED.duration_text,
  platform_text = EXCLUDED.platform_text,
  benefits = EXCLUDED.benefits,
  order_index = EXCLUDED.order_index,
  is_active = EXCLUDED.is_active;
