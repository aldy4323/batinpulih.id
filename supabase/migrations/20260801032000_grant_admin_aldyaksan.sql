-- Grant admin role and auto-confirm email for aldyaksan@gmail.com

-- 1. Auto-confirm email in auth.users if user exists
UPDATE auth.users
SET email_confirmed_at = COALESCE(email_confirmed_at, now())
WHERE email = 'aldyaksan@gmail.com';

-- 2. Insert admin role for aldyaksan@gmail.com
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE email = 'aldyaksan@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- 3. Set premium status in profiles for aldyaksan@gmail.com
UPDATE public.profiles
SET membership_status = 'premium'
WHERE email = 'aldyaksan@gmail.com';

-- 4. Update handle_new_user trigger function so aldyaksan@gmail.com is always given admin role on creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, membership_status)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'full_name',
    CASE WHEN NEW.email = 'aldyaksan@gmail.com' THEN 'premium'::public.membership_status ELSE 'free'::public.membership_status END
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(public.profiles.full_name, EXCLUDED.full_name),
    membership_status = CASE WHEN NEW.email = 'aldyaksan@gmail.com' THEN 'premium'::public.membership_status ELSE public.profiles.membership_status END;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    CASE WHEN NEW.email = 'aldyaksan@gmail.com' THEN 'admin'::public.app_role ELSE 'user'::public.app_role END
  )
  ON CONFLICT (user_id, role) DO NOTHING;

  IF NEW.email = 'aldyaksan@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user') ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;
