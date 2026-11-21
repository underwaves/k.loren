-- LORENTZX Queue D1 Database Schema (0001_init.sql)

CREATE TABLE IF NOT EXISTS work_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS statuses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#B9A6F0',
  icon TEXT NOT NULL DEFAULT 'clock',
  filter_group TEXT NOT NULL DEFAULT 'waiting', -- 'waiting' | 'in_progress' | 'done' | 'other'
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS queues (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  queue_no TEXT NOT NULL,
  customer_display_name TEXT NOT NULL,
  customer_contact TEXT NOT NULL DEFAULT '',
  work_type_id INTEGER,
  detail TEXT NOT NULL DEFAULT '',
  order_date TEXT NOT NULL DEFAULT '',
  deadline TEXT NOT NULL DEFAULT '',
  status_id INTEGER,
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  price REAL NOT NULL DEFAULT 0,
  internal_note TEXT NOT NULL DEFAULT '',
  hide_name INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  archived INTEGER NOT NULL DEFAULT 0,
  is_deleted INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (work_type_id) REFERENCES work_types(id) ON DELETE SET NULL,
  FOREIGN KEY (status_id) REFERENCES statuses(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_queues_public ON queues(archived, is_deleted, sort_order);
CREATE INDEX IF NOT EXISTS idx_queues_status ON queues(status_id);

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  shop_name TEXT NOT NULL DEFAULT 'LORENTZX',
  queue_name TEXT NOT NULL DEFAULT 'LORENTZX',
  mascot_url TEXT NOT NULL DEFAULT '',
  announcement TEXT NOT NULL DEFAULT 'ยินดีต้อนรับสู่หอดูดาวแห่งความฝัน เช็คสถานะคิวคอมมิชชันและงานคัสตอมได้ที่นี่เลยนะคะ ✦',
  shop_state TEXT NOT NULL DEFAULT 'open', -- 'open' | 'full' | 'closed'
  next_queue_date TEXT NOT NULL DEFAULT '9 DEC 2026',
  facebook_name TEXT NOT NULL DEFAULT 'Loren Tzx',
  facebook_url TEXT NOT NULL DEFAULT 'https://www.facebook.com/search/top?q=Loren%20Tzx',
  instagram_name TEXT NOT NULL DEFAULT 'lorentzx_pi3.14',
  instagram_url TEXT NOT NULL DEFAULT 'https://www.instagram.com/lorentzx_pi3.14/',
  date_format TEXT NOT NULL DEFAULT 'dd/mm/yy_be', -- 'dd/mm/yy_be' | 'dd/mm/yyyy_be' | 'dd_mmm_yyyy_ad'
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ip TEXT NOT NULL,
  attempted_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_login_attempts_ip_time ON login_attempts(ip, attempted_at);

-- Insert default site_settings row so the app works immediately after migration even without seed.sql
INSERT OR IGNORE INTO site_settings (
  id, shop_name, queue_name, mascot_url, announcement, shop_state,
  next_queue_date, facebook_name, facebook_url, instagram_name, instagram_url, date_format
) VALUES (
  1,
  'LORENTZX',
  'LORENTZX',
  '',
  'ยินดีต้อนรับสู่หอดูดาวแห่งความฝัน เช็คสถานะคิวคอมมิชชันและงานคัสตอมได้ที่นี่เลยนะคะ ✦',
  'open',
  '9 DEC 2026',
  'Loren Tzx',
  'https://www.facebook.com/search/top?q=Loren%20Tzx',
  'lorentzx_pi3.14',
  'https://www.instagram.com/lorentzx_pi3.14/',
  'dd/mm/yy_be'
);

-- Insert default statuses if table is empty
INSERT OR IGNORE INTO statuses (id, name, color, icon, filter_group, sort_order) VALUES
  (1, 'รอคิว', '#B9A6F0', 'clock', 'waiting', 1),
  (2, 'กำลังทำ', '#7FDCE0', 'sparkles', 'in_progress', 2),
  (3, 'รอตรวจ/แก้ไข', '#F6E3A1', 'eye', 'in_progress', 3),
  (4, 'เสร็จแล้ว', '#8FD3C0', 'check-circle', 'done', 4),
  (5, 'ส่งงานแล้ว', '#A8E6CF', 'send', 'done', 5),
  (6, 'พักงาน', '#94A3B8', 'pause', 'other', 6),
  (7, 'ยกเลิก', '#F4A2A2', 'x-circle', 'other', 7);

-- Insert default work_types if table is empty
INSERT OR IGNORE INTO work_types (id, name, sort_order, active) VALUES
  (1, 'Emotes / สติกเกอร์', 1, 1),
  (2, 'Full Illustration / ปกนิยาย', 2, 1),
  (3, 'Character Sheet / ออกแบบตัวละคร', 3, 1),
  (4, 'Chibi / จิบิพาสเทล', 4, 1),
  (5, 'Custom Work / งานคัสตอมพิเศษ', 5, 1);
