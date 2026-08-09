-- Migration: Add Performance Indexes for Teman Pulih Platform
-- Date: 2026-08-10
-- Purpose: Optimize database read performance on transactions, AI sessions, mood entries, and community logs.

-- 1. Financial & Membership Transactions Indexes
CREATE INDEX IF NOT EXISTS idx_transactions_user_status ON public.transactions (user_id, status);
CREATE INDEX IF NOT EXISTS idx_transactions_status_created_at ON public.transactions (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_mayar_payment_id ON public.transactions (mayar_payment_id) WHERE mayar_payment_id IS NOT NULL;

-- 2. AI Consultation & Chat Log Indexes
CREATE INDEX IF NOT EXISTS idx_ai_chat_sessions_user_created ON public.ai_chat_sessions (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_chat_messages_session_created ON public.ai_chat_messages (session_id, created_at ASC);

-- 3. Mood Journal & Progress Analytics Indexes
CREATE INDEX IF NOT EXISTS idx_mood_entries_user_created ON public.mood_entries (user_id, created_at DESC);

-- 4. Community Support Wall Indexes
CREATE INDEX IF NOT EXISTS idx_community_posts_user_created ON public.community_posts (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_community_comments_post_created ON public.community_comments (post_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_community_likes_post_user ON public.community_likes (post_id, user_id);

-- 5. Mentoring & Consultation Bookings Indexes
CREATE INDEX IF NOT EXISTS idx_consultation_bookings_user_status ON public.consultation_bookings (user_id, status);
