-- Migration: Helper function & manual script to reset daily AI chat limits (00:01 WIB)

-- 1. Reset user royalpeople432@gmail.com immediately
UPDATE public.profiles
SET daily_chat_count = 0,
    session_started_at = NULL,
    last_chat_reset = NOW()
WHERE email = 'royalpeople432@gmail.com';

-- 2. Create RPC function to reset all expired daily chat counts based on 00:01 WIB threshold
CREATE OR REPLACE FUNCTION public.reset_expired_daily_chat_limits()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Reset daily_chat_count and session_started_at for profiles whose last_chat_reset is before today's 00:01 WIB (UTC+7)
  UPDATE public.profiles
  SET daily_chat_count = 0,
      session_started_at = NULL,
      last_chat_reset = NOW()
  WHERE last_chat_reset IS NULL
     OR last_chat_reset < (((NOW() + INTERVAL '7 hours')::date + TIME '00:01:00') - INTERVAL '7 hours');
END;
$$;

-- Grant execution permission
GRANT EXECUTE ON FUNCTION public.reset_expired_daily_chat_limits() TO authenticated, service_role;
