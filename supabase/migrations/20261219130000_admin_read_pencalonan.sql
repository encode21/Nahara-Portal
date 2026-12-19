-- Admin dan panitia boleh membaca usulan pencalonan.
-- Akun panitia terpisah tetap bisa dipakai; admin tidak perlu ganti role.

CREATE OR REPLACE FUNCTION public.is_panitia_pemilihan()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('panitia', 'admin'),
    false
  );
$$;

REVOKE ALL ON FUNCTION public.is_panitia_pemilihan() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_panitia_pemilihan() TO anon, authenticated;
