UPDATE public.profiles p
SET phone_number = NULLIF(trim(a.phone), '')
FROM public.artists a
WHERE a.id = p.user_id
  AND (p.phone_number IS NULL OR trim(p.phone_number) = '')
  AND NULLIF(trim(a.phone), '') IS NOT NULL;
