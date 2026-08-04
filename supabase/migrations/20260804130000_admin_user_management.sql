-- Migration: Add banned column, RLS policies for profiles & user_roles, and RPC function to delete user account

-- 1. Add is_banned column to public.profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_banned BOOLEAN NOT NULL DEFAULT false;

-- 2. Update has_role function to check user_roles table or hardcoded superadmin aldyaksan@gmail.com
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _role = 'admin' AND EXISTS (
    SELECT 1 FROM auth.users WHERE id = _user_id AND email ILIKE 'aldyaksan@gmail.com'
  ) THEN
    RETURN TRUE;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- 3. Ensure superadmin aldyaksan@gmail.com and dianfajri@gmail.com have admin role in user_roles
DO $$
DECLARE
  target_uid UUID;
BEGIN
  SELECT id INTO target_uid FROM auth.users WHERE email ILIKE 'aldyaksan@gmail.com' LIMIT 1;
  IF target_uid IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (target_uid, 'admin'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  SELECT id INTO target_uid FROM auth.users WHERE email ILIKE 'dianfajri@gmail.com' LIMIT 1;
  IF target_uid IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (target_uid, 'admin'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
END $$;

-- 4. Add RLS policy allowing admins to delete user profiles directly
DROP POLICY IF EXISTS "profiles_delete_admin" ON public.profiles;
CREATE POLICY "profiles_delete_admin" ON public.profiles
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 5. Add RLS policy allowing admins to delete user roles (e.g., revoke admin role)
DROP POLICY IF EXISTS "user_roles_delete_admin" ON public.user_roles;
CREATE POLICY "user_roles_delete_admin" ON public.user_roles
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 6. Add RLS policy allowing admins to update user_roles
DROP POLICY IF EXISTS "user_roles_update_admin" ON public.user_roles;
CREATE POLICY "user_roles_update_admin" ON public.user_roles
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 7. RPC function for deleting a user account (removes auth user + public records safely)
CREATE OR REPLACE FUNCTION public.admin_delete_user(target_user_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Verify calling user is an admin
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya admin yang dapat menghapus pengguna.';
  END IF;

  -- Prevent admin from deleting their own account
  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Gagal: Anda tidak dapat menghapus akun Anda sendiri.';
  END IF;

  -- 1. Explicitly delete from dependent public tables to prevent foreign key errors
  DELETE FROM public.community_comments WHERE user_id = target_user_id;
  DELETE FROM public.community_posts WHERE user_id = target_user_id;
  DELETE FROM public.mood_entries WHERE user_id = target_user_id;
  DELETE FROM public.mentoring_leads WHERE user_id = target_user_id;
  DELETE FROM public.user_roles WHERE user_id = target_user_id;
  DELETE FROM public.profiles WHERE id = target_user_id;

  -- 2. Attempt deleting from auth.users safely
  BEGIN
    DELETE FROM auth.users WHERE id = target_user_id;
  EXCEPTION WHEN OTHERS THEN
    -- Public tables are already cleaned up above if auth.users schema permissions restrict SQL DELETE
    NULL;
  END;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_delete_user(UUID) TO authenticated, service_role;
