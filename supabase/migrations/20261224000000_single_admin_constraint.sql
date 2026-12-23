-- Enforce at most one platform_admin in platform_roles
CREATE UNIQUE INDEX IF NOT EXISTS platform_roles_single_admin_idx
  ON public.platform_roles ((role))
  WHERE role = 'platform_admin';

-- Enforce at most one admin in user_profiles
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name = 'user_profiles'
  ) THEN
    EXECUTE '
      CREATE UNIQUE INDEX IF NOT EXISTS user_profiles_single_admin_idx
        ON public.user_profiles ((role))
        WHERE role = ''admin''
    ';
  END IF;
END $$;
