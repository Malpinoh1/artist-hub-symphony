-- MALPINOHdistro Wrapped 2026: administrator-only beta data access.
-- The browser never receives Wrapped account/statistics data through unrestricted table reads.
CREATE OR REPLACE FUNCTION public.get_wrapped_2026_admin_accounts()
RETURNS TABLE (id uuid, name text, account_type text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT a.id, a.name, a.account_type::text
  FROM public.artists a
  WHERE a.account_type IN ('artist', 'label')
  ORDER BY a.name;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_wrapped_2026_admin_preview(p_artist_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_account public.artists%ROWTYPE;
  v_result jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_account FROM public.artists WHERE id = p_artist_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Account not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_account.account_type NOT IN ('artist', 'label') THEN
    RAISE EXCEPTION 'Unsupported Wrapped account type' USING ERRCODE = '22023';
  END IF;

  SELECT jsonb_build_object(
    'releases', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', r.id,
        'artist_id', r.artist_id,
        'title', r.title,
        'release_date', r.release_date,
        'release_type', r.release_type,
        'cover_art_url', r.cover_art_url,
        'status', r.status,
        'total_tracks', r.total_tracks,
        'artist_account_id', r.artist_account_id
      ) ORDER BY r.release_date)
      FROM public.releases r
      WHERE r.artist_id = p_artist_id
         OR EXISTS (
           SELECT 1
           FROM public.monthly_stream_stats linked_stream
           WHERE linked_stream.artist_id = p_artist_id
             AND linked_stream.period_year = 2026
             AND linked_stream.release_id = r.id
         )
    ), '[]'::jsonb),
    'streams', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'streams', s.streams,
        'release_id', s.release_id,
        'period_month', s.period_month,
        'period_year', s.period_year
      ))
      FROM public.monthly_stream_stats s
      WHERE s.artist_id = p_artist_id AND s.period_year = 2026
    ), '[]'::jsonb),
    'earnings', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'currency', e.currency,
        'total_earnings', e.total_earnings
      ))
      FROM public.monthly_artist_earnings e
      WHERE e.artist_id = p_artist_id AND e.period_year = 2026
    ), '[]'::jsonb),
    'roster', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', aa.id,
        'artist_name', aa.artist_name,
        'signing_status', aa.signing_status
      ) ORDER BY aa.artist_name)
      FROM public.artist_accounts aa
      WHERE aa.owner_id = p_artist_id AND aa.signing_status = 'signed'
    ), '[]'::jsonb)
  ) INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.get_wrapped_2026_admin_accounts() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_wrapped_2026_admin_preview(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_wrapped_2026_admin_accounts() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_wrapped_2026_admin_preview(uuid) TO authenticated;
