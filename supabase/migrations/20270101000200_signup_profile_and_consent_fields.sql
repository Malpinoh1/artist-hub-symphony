-- Store the additional contact and social details collected during registration.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone_number text,
  ADD COLUMN IF NOT EXISTS instagram_url text,
  ADD COLUMN IF NOT EXISTS tiktok_url text,
  ADD COLUMN IF NOT EXISTS facebook_url text,
  ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz,
  ADD COLUMN IF NOT EXISTS privacy_policy_accepted_at timestamptz;

-- Keep signup profile creation in sync with the registration metadata.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_username text;
  v_email text;
BEGIN
  v_email := NEW.email;
  IF v_email IS NOT NULL AND position('@' IN v_email) > 1 THEN
    v_username := split_part(v_email, '@', 1);
  ELSE
    v_username := substring(NEW.id::text for 8);
  END IF;

  INSERT INTO public.profiles (
    id, user_id, username, full_name, phone_number,
    instagram_url, tiktok_url, facebook_url,
    email_opt_in, marketing_emails,
    terms_accepted_at, privacy_policy_accepted_at,
    created_at, updated_at
  ) VALUES (
    gen_random_uuid(),
    NEW.id,
    v_username,
    NEW.raw_user_meta_data ->> 'full_name',
    NULLIF(trim(NEW.raw_user_meta_data ->> 'phone_number'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'instagram_url'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'tiktok_url'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'facebook_url'), ''),
    COALESCE((NEW.raw_user_meta_data ->> 'email_opt_in')::boolean, false),
    COALESCE((NEW.raw_user_meta_data ->> 'email_opt_in')::boolean, false),
    CASE WHEN COALESCE((NEW.raw_user_meta_data ->> 'terms_accepted')::boolean, false) THEN now() ELSE NULL END,
    CASE WHEN COALESCE((NEW.raw_user_meta_data ->> 'privacy_policy_accepted')::boolean, false) THEN now() ELSE NULL END,
    now(), now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    phone_number = EXCLUDED.phone_number,
    instagram_url = EXCLUDED.instagram_url,
    tiktok_url = EXCLUDED.tiktok_url,
    facebook_url = EXCLUDED.facebook_url,
    email_opt_in = EXCLUDED.email_opt_in,
    marketing_emails = EXCLUDED.marketing_emails,
    terms_accepted_at = EXCLUDED.terms_accepted_at,
    privacy_policy_accepted_at = EXCLUDED.privacy_policy_accepted_at,
    updated_at = now();

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'handle_new_user: profile insert failed: %', SQLERRM;
  RETURN NEW;
END;
$function$;
