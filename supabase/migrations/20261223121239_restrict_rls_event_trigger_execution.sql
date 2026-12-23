-- Managed event trigger is invoked by Postgres, not by API callers.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
