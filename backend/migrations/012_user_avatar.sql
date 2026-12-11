-- Avatar hệ thống người dùng tự chọn (id trong danh mục avatar của app); NULL = hiện chữ cái đầu của tên.
ALTER TABLE mam_han.users ADD COLUMN IF NOT EXISTS avatar_id text;
ALTER TABLE mam_han.users DROP CONSTRAINT IF EXISTS users_avatar_id_check;
ALTER TABLE mam_han.users ADD CONSTRAINT users_avatar_id_check
  CHECK (avatar_id IS NULL OR avatar_id ~ '^[a-z][a-z-]{1,31}$');
