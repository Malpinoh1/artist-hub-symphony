CREATE TABLE IF NOT EXISTS public.email_2fa_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  purpose text NOT NULL CHECK (purpose IN ('login', 'enable')),
  code_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS email_2fa_challenges_user_created_idx
  ON public.email_2fa_challenges (user_id, created_at DESC);

ALTER TABLE public.email_2fa_challenges ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.email_2fa_challenges FROM anon, authenticated;
GRANT ALL ON public.email_2fa_challenges TO service_role;

CREATE OR REPLACE FUNCTION public.consume_email_2fa_challenge(
  p_challenge_id uuid,
  p_code_hash text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_challenge public.email_2fa_challenges%ROWTYPE;
BEGIN
  SELECT * INTO v_challenge
  FROM public.email_2fa_challenges
  WHERE id = p_challenge_id
  FOR UPDATE;

  IF NOT FOUND OR v_challenge.consumed_at IS NOT NULL
     OR v_challenge.expires_at <= now()
     OR v_challenge.attempts >= 5 THEN
    RETURN false;
  END IF;

  IF v_challenge.code_hash <> p_code_hash THEN
    UPDATE public.email_2fa_challenges
    SET attempts = attempts + 1
    WHERE id = p_challenge_id;
    RETURN false;
  END IF;

  UPDATE public.email_2fa_challenges
  SET consumed_at = now()
  WHERE id = p_challenge_id;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_email_2fa_challenge(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_email_2fa_challenge(uuid, text) TO service_role;
