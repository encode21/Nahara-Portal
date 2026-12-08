-- Nahara Portal — Pencalonan ketua/pengurus paguyuban + feedback kepengurusan
-- Form publik (tanpa login): siapa pun boleh INSERT, tidak ada yang boleh baca
-- kecuali akun panitia (app_metadata.role = 'panitia'). Pengurus/admin TIDAK bisa baca.

CREATE OR REPLACE FUNCTION public.is_panitia_pemilihan()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'panitia',
    false
  );
$$;

REVOKE ALL ON FUNCTION public.is_panitia_pemilihan() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_panitia_pemilihan() TO anon, authenticated;

CREATE TABLE IF NOT EXISTS pencalonan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  -- Pengirim (diverifikasi panitia lewat blok + no HP)
  nama_pengirim text NOT NULL CHECK (char_length(trim(nama_pengirim)) BETWEEN 2 AND 80),
  blok_pengirim text NOT NULL CHECK (char_length(trim(blok_pengirim)) BETWEEN 1 AND 40),
  no_hp text NOT NULL CHECK (char_length(trim(no_hp)) BETWEEN 8 AND 30),
  -- Usulan
  jenis text NOT NULL CHECK (jenis IN ('diri_sendiri', 'orang_lain', 'feedback_saja')),
  posisi text CHECK (posisi IN ('ketua', 'pengurus')),
  nama_kandidat text CHECK (char_length(nama_kandidat) <= 80),
  blok_kandidat text CHECK (char_length(blok_kandidat) <= 40),
  visi text CHECK (char_length(visi) <= 2000),
  misi text CHECK (char_length(misi) <= 2000),
  alasan text CHECK (char_length(alasan) <= 2000),
  -- Feedback kepengurusan saat ini
  feedback_baik text CHECK (char_length(feedback_baik) <= 2000),
  feedback_perbaikan text CHECK (char_length(feedback_perbaikan) <= 2000),
  CONSTRAINT pencalonan_isi_valid CHECK (
    (jenis = 'diri_sendiri' AND posisi IS NOT NULL
      AND coalesce(trim(visi), '') <> '' AND coalesce(trim(misi), '') <> '')
    OR (jenis = 'orang_lain' AND posisi IS NOT NULL
      AND coalesce(trim(nama_kandidat), '') <> '' AND coalesce(trim(alasan), '') <> '')
    OR (jenis = 'feedback_saja' AND posisi IS NULL
      AND (coalesce(trim(feedback_baik), '') <> '' OR coalesce(trim(feedback_perbaikan), '') <> ''))
  )
);

CREATE INDEX IF NOT EXISTS idx_pencalonan_created_at ON pencalonan (created_at DESC);

ALTER TABLE pencalonan ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_insert_pencalonan" ON pencalonan;
CREATE POLICY "public_insert_pencalonan"
  ON pencalonan FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "panitia_read_pencalonan" ON pencalonan;
CREATE POLICY "panitia_read_pencalonan"
  ON pencalonan FOR SELECT TO authenticated
  USING (public.is_panitia_pemilihan());

-- Cara membuat akun panitia (jalankan di SQL editor setelah user dibuat di Auth):
-- UPDATE auth.users
--   SET raw_app_meta_data = raw_app_meta_data || '{"role":"panitia"}'
--   WHERE email = '<email panitia>';
