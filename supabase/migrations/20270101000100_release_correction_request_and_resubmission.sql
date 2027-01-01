ALTER TABLE public.release_edit_requests ADD COLUMN IF NOT EXISTS artist_response TEXT;

CREATE OR REPLACE FUNCTION public.admin_request_release_corrections(p_release_id UUID, p_reason TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_release public.releases%ROWTYPE; v_request_id UUID;
BEGIN
  IF auth.uid() IS NULL OR NOT public.user_is_admin() THEN RAISE EXCEPTION 'Only an authorized admin can request release corrections.'; END IF;
  IF length(trim(coalesce(p_reason, ''))) < 5 THEN RAISE EXCEPTION 'Please provide a clear correction reason.'; END IF;
  SELECT * INTO v_release FROM public.releases WHERE id = p_release_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Release not found.'; END IF;
  UPDATE public.releases SET status = 'ChangesRequested'::public.release_status, admin_notes = trim(p_reason), updated_at = now() WHERE id = p_release_id;
  INSERT INTO public.release_edit_requests(release_id, artist_id, request_type, requested_changes, reason, status, processed_by, processed_at)
  VALUES(p_release_id, v_release.artist_id, 'correction', '{}'::jsonb, trim(p_reason), 'pending', auth.uid(), now())
  RETURNING id INTO v_request_id;
  INSERT INTO public.notifications(user_id, type, title, message, link, metadata)
  VALUES(v_release.artist_id, 'release_metadata_action_required', 'Release corrections required',
    'Your release "' || v_release.title || '" needs corrections before it can be approved. ' || trim(p_reason),
    '/releases/' || p_release_id::text,
    jsonb_build_object('release_id', p_release_id, 'request_id', v_request_id, 'status', 'ChangesRequested'));
  RETURN jsonb_build_object('request_id', v_request_id, 'release_id', p_release_id, 'status', 'ChangesRequested');
END; $$;

CREATE OR REPLACE FUNCTION public.submit_release_correction(p_release_id UUID, p_metadata JSONB, p_artist_response TEXT DEFAULT NULL)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_release public.releases%ROWTYPE; v_request_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'You must be signed in to resubmit a release.'; END IF;
  IF jsonb_typeof(coalesce(p_metadata, '{}'::jsonb)) <> 'object' THEN RAISE EXCEPTION 'Release metadata must be an object.'; END IF;
  SELECT * INTO v_release FROM public.releases WHERE id = p_release_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Release not found.'; END IF;
  IF NOT public.has_account_access(v_release.artist_id, 'manager'::public.account_role) THEN RAISE EXCEPTION 'You do not have permission to edit this release.'; END IF;
  IF v_release.status <> 'ChangesRequested'::public.release_status THEN RAISE EXCEPTION 'This release is not awaiting corrections.'; END IF;
  UPDATE public.releases SET
    title = CASE WHEN p_metadata ? 'title' THEN coalesce(nullif(trim(p_metadata->>'title'), ''), title) ELSE title END,
    genre = CASE WHEN p_metadata ? 'genre' THEN nullif(trim(p_metadata->>'genre'), '') ELSE genre END,
    description = CASE WHEN p_metadata ? 'description' THEN nullif(trim(p_metadata->>'description'), '') ELSE description END,
    release_date = CASE WHEN p_metadata ? 'release_date' AND nullif(p_metadata->>'release_date', '') IS NOT NULL THEN (p_metadata->>'release_date')::date ELSE release_date END,
    explicit_content = CASE WHEN p_metadata ? 'explicit_content' THEN (p_metadata->>'explicit_content')::boolean ELSE explicit_content END,
    primary_language = CASE WHEN p_metadata ? 'primary_language' THEN coalesce(nullif(trim(p_metadata->>'primary_language'), ''), primary_language) ELSE primary_language END,
    artwork_credits = CASE WHEN p_metadata ? 'artwork_credits' THEN nullif(trim(p_metadata->>'artwork_credits'), '') ELSE artwork_credits END,
    producer_credits = CASE WHEN p_metadata ? 'producer_credits' THEN nullif(trim(p_metadata->>'producer_credits'), '') ELSE producer_credits END,
    songwriter_credits = CASE WHEN p_metadata ? 'songwriter_credits' THEN nullif(trim(p_metadata->>'songwriter_credits'), '') ELSE songwriter_credits END,
    copyright_info = CASE WHEN p_metadata ? 'copyright_info' THEN nullif(trim(p_metadata->>'copyright_info'), '') ELSE copyright_info END,
    status = 'Pending'::public.release_status, admin_notes = NULL, updated_at = now()
  WHERE id = p_release_id;
  SELECT id INTO v_request_id FROM public.release_edit_requests
  WHERE release_id = p_release_id AND status = 'pending' AND request_type = 'correction'
  ORDER BY created_at DESC LIMIT 1;
  IF v_request_id IS NOT NULL THEN
    UPDATE public.release_edit_requests SET status = 'completed', artist_response = nullif(trim(coalesce(p_artist_response, '')), ''),
      processed_at = now(), updated_at = now() WHERE id = v_request_id;
  END IF;
  RETURN jsonb_build_object('release_id', p_release_id, 'status', 'Pending', 'completed_request_id', v_request_id);
END; $$;

REVOKE ALL ON FUNCTION public.admin_request_release_corrections(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_request_release_corrections(UUID, TEXT) TO authenticated;
REVOKE ALL ON FUNCTION public.submit_release_correction(UUID, JSONB, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_release_correction(UUID, JSONB, TEXT) TO authenticated;
