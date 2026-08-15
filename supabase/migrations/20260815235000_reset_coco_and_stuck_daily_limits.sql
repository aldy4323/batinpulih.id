-- Migration: Reset daily AI chat limit for coco@gmail.com and all stuck profiles
-- This clears daily_chat_count back to 0 for users who were falsely marked as limited.

-- 1. Reset user coco@gmail.com immediately
UPDATE public.profiles
SET daily_chat_count = 0,
    session_started_at = NULL,
    last_chat_reset = NOW()
WHERE email = 'coco@gmail.com'
   OR id IN (SELECT id FROM auth.users WHERE email = 'coco@gmail.com');

-- 2. Reset all profiles that have daily_chat_count > 0 without an active session
UPDATE public.profiles
SET daily_chat_count = 0,
    session_started_at = NULL,
    last_chat_reset = NOW()
WHERE session_started_at IS NULL;
