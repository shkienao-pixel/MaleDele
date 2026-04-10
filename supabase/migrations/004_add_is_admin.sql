-- 给 users 表加 is_admin 字段
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT FALSE;

-- 管理端只读视图：全量用户（含敏感字段，仅管理员可访问）
-- RLS 通过 is_admin 检查控制
CREATE OR REPLACE VIEW admin_users_view AS
  SELECT id, email, display_name, city, district,
         skill_mahjong, skill_texas, is_admin, created_at
  FROM users;

-- 管理端 lobbies 全量视图（不过滤时间/状态）
CREATE OR REPLACE VIEW admin_lobbies_view AS
  SELECT l.*,
         u.display_name AS host_name,
         u.email        AS host_email
  FROM lobbies l
  JOIN users u ON u.id = l.host_id;
