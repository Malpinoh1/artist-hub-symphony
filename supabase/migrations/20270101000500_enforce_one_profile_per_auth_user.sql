-- A single auth user must map to exactly one profile row.
-- Existing profile rows were checked for duplicate user_id values before this index was added.
CREATE UNIQUE INDEX IF NOT EXISTS profiles_user_id_unique_idx
  ON public.profiles (user_id);
