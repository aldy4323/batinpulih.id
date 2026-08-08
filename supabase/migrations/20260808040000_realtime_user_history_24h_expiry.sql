-- =========================================================================
-- MASTER SQL FIX & SETUP FOR TEMAN PULIH (TRANSACTIONS, BOOKINGS & REALTIME)
-- Project: puldeosurleuonlmfxwc / vqydbrjendluntnderby
-- =========================================================================

-- 1. ENSURE ALL REQUIRED TABLES EXIST
-- Consultation Programs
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

-- Consultation Bookings
CREATE TABLE IF NOT EXISTS public.consultation_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  program_id UUID REFERENCES public.consultation_programs(id) ON DELETE SET NULL,
  preferred_date DATE NOT NULL,
  preferred_time_slot TEXT NOT NULL,
  phone_number TEXT NOT NULL DEFAULT '',
  client_notes TEXT,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  follow_up_status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Membership Plans
CREATE TABLE IF NOT EXISTS public.membership_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  duration_days INTEGER NOT NULL,
  is_free_trial BOOLEAN NOT NULL DEFAULT false,
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Financial Transactions
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  amount INTEGER NOT NULL,
  payment_gateway TEXT NOT NULL DEFAULT 'mayar',
  mayar_payment_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at TIMESTAMPTZ
);

-- Ensure profiles columns exist
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS tier_plan TEXT NOT NULL DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS tier_expires_at TIMESTAMPTZ;

-- 2. TABLE GRANTS & PERMISSIONS
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.consultation_bookings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.consultation_programs TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.membership_plans TO authenticated, anon;

-- 3. ENABLE SUPABASE REALTIME PUBLICATION
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.consultation_bookings;
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END IF;
END $$;

-- 4. FUNCTION FOR 24-HOUR AUTO EXPIRATION OF PENDING INVOICES
CREATE OR REPLACE FUNCTION public.auto_expire_pending_invoices()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  expired_count INTEGER := 0;
  txn_count INTEGER := 0;
  booking_count INTEGER := 0;
BEGIN
  UPDATE public.transactions
  SET status = 'expired'
  WHERE status = 'pending'
    AND created_at < NOW() - INTERVAL '24 hours';
  GET DIAGNOSTICS txn_count = ROW_COUNT;

  UPDATE public.consultation_bookings
  SET payment_status = 'expired'
  WHERE payment_status = 'pending'
    AND created_at < NOW() - INTERVAL '24 hours';
  GET DIAGNOSTICS booking_count = ROW_COUNT;

  expired_count := txn_count + booking_count;
  RETURN expired_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.auto_expire_pending_invoices() TO authenticated, service_role, anon;

-- 5. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;

-- Transactions Policies
DROP POLICY IF EXISTS "transactions_user_select" ON public.transactions;
CREATE POLICY "transactions_user_select" ON public.transactions
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "transactions_user_insert" ON public.transactions;
CREATE POLICY "transactions_user_insert" ON public.transactions
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "transactions_user_update" ON public.transactions;
CREATE POLICY "transactions_user_update" ON public.transactions
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Consultation Bookings Policies
DROP POLICY IF EXISTS "consultation_bookings_user_select" ON public.consultation_bookings;
CREATE POLICY "consultation_bookings_user_select" ON public.consultation_bookings
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "consultation_bookings_user_insert" ON public.consultation_bookings;
CREATE POLICY "consultation_bookings_user_insert" ON public.consultation_bookings
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "consultation_bookings_user_update" ON public.consultation_bookings;
CREATE POLICY "consultation_bookings_user_update" ON public.consultation_bookings
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Consultation Programs Policies
DROP POLICY IF EXISTS "consultation_programs_read_all" ON public.consultation_programs;
CREATE POLICY "consultation_programs_read_all" ON public.consultation_programs
  FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "consultation_programs_admin_all" ON public.consultation_programs;
CREATE POLICY "consultation_programs_admin_all" ON public.consultation_programs
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Membership Plans Policies
DROP POLICY IF EXISTS "membership_plans_read_all" ON public.membership_plans;
CREATE POLICY "membership_plans_read_all" ON public.membership_plans
  FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "membership_plans_admin_all" ON public.membership_plans;
CREATE POLICY "membership_plans_admin_all" ON public.membership_plans
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
