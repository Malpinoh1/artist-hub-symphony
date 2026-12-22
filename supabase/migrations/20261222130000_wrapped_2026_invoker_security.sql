-- Wrapped RPCs use caller privileges; RLS and the explicit admin check restrict data access.
-- The admin policy paths were tested with an authenticated admin and a non-admin JWT.
ALTER FUNCTION public.get_wrapped_2026_admin_accounts() SECURITY INVOKER;
ALTER FUNCTION public.get_wrapped_2026_admin_preview(uuid) SECURITY INVOKER;

REVOKE ALL ON FUNCTION public.get_wrapped_2026_admin_accounts() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_wrapped_2026_admin_preview(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_wrapped_2026_admin_accounts() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_wrapped_2026_admin_preview(uuid) TO authenticated;
