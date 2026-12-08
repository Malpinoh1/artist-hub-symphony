-- Reliable royalty invitation recovery, recipient visibility and secure acceptance.
ALTER TABLE public.split_recipients
  ADD COLUMN IF NOT EXISTS invitation_expires_at timestamptz;

UPDATE public.split_recipients
SET invitation_expires_at = COALESCE(invited_at, now()) + interval '30 days'
WHERE invitation_expires_at IS NULL AND status = 'pending';

ALTER TABLE public.split_recipients
  ALTER COLUMN invitation_expires_at SET DEFAULT (now() + interval '30 days');

CREATE OR REPLACE FUNCTION public.get_my_split_invitations()
RETURNS TABLE (
  id uuid, split_id uuid, invitation_token uuid, email text,
  percentage numeric, role text, status text, invited_at timestamptz,
  invitation_expires_at timestamptz, track_title text, release_title text,
  owner_name text
)
LANGUAGE sql SECURITY DEFINER SET search_path = public
AS $$
  SELECT sr.id, sr.split_id, sr.invitation_token, sr.email,
         sr.percentage, sr.role, sr.status, sr.invited_at,
         sr.invitation_expires_at, t.title, r.title, a.name
  FROM public.split_recipients sr
  JOIN public.splits s ON s.id = sr.split_id
  LEFT JOIN public.tracks t ON t.id = s.track_id
  LEFT JOIN public.releases r ON r.id = s.release_id
  LEFT JOIN public.artists a ON a.id = s.owner_artist_id
  WHERE auth.uid() IS NOT NULL
    AND lower(trim(sr.email)) = lower(trim(COALESCE(auth.jwt() ->> 'email', '')))
    AND sr.status = 'pending'
  ORDER BY sr.invited_at DESC;
$$;

CREATE OR REPLACE FUNCTION public.get_split_invitation_by_token(p_token uuid)
RETURNS TABLE (
  id uuid, split_id uuid, invitation_token uuid, email text,
  percentage numeric, role text, status text, invitation_expires_at timestamptz,
  track_title text, release_title text, owner_name text
)
LANGUAGE sql SECURITY DEFINER SET search_path = public
AS $$
  SELECT sr.id, sr.split_id, sr.invitation_token, sr.email,
         sr.percentage, sr.role, sr.status, sr.invitation_expires_at,
         t.title, r.title, a.name
  FROM public.split_recipients sr
  JOIN public.splits s ON s.id = sr.split_id
  LEFT JOIN public.tracks t ON t.id = s.track_id
  LEFT JOIN public.releases r ON r.id = s.release_id
  LEFT JOIN public.artists a ON a.id = s.owner_artist_id
  WHERE auth.uid() IS NOT NULL
    AND lower(trim(sr.email)) = lower(trim(COALESCE(auth.jwt() ->> 'email', '')))
    AND sr.invitation_token = p_token
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.respond_to_split_invitation(p_token uuid, p_accept boolean)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE v_recipient public.split_recipients;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Please sign in to respond to this invitation'; END IF;

  SELECT * INTO v_recipient
  FROM public.split_recipients
  WHERE invitation_token = p_token
    AND status = 'pending'
    AND lower(trim(email)) = lower(trim(COALESCE(auth.jwt() ->> 'email', '')))
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'This invitation is invalid, already used, or belongs to another email address';
  END IF;

  IF v_recipient.invitation_expires_at IS NOT NULL
     AND v_recipient.invitation_expires_at <= now() THEN
    RAISE EXCEPTION 'This invitation has expired. Ask the sender to resend it.';
  END IF;

  UPDATE public.split_recipients
  SET status = CASE WHEN p_accept THEN 'accepted'::split_recipient_status
                    ELSE 'declined'::split_recipient_status END,
      artist_id = CASE WHEN p_accept THEN auth.uid() ELSE artist_id END,
      accepted_at = CASE WHEN p_accept THEN now() ELSE NULL END
  WHERE id = v_recipient.id;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.get_my_split_invitations() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_split_invitations() TO authenticated;
REVOKE ALL ON FUNCTION public.get_split_invitation_by_token(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_split_invitation_by_token(uuid) TO anon, authenticated;
REVOKE ALL ON FUNCTION public.respond_to_split_invitation(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.respond_to_split_invitation(uuid, boolean) TO authenticated;
