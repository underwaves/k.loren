-- LORENTZX Queue D1 Migration (0002_unique_active_queue_no.sql)
-- Backward-compatible migration:
-- 1. หากมีแถวที่ยังไม่ถูกลบ (is_deleted = 0) ที่มี queue_no ซ้ำกันอยู่ก่อนแล้ว ให้ปรับแถวที่ซ้ำให้ไม่ชนกันโดยไม่สูญเสียข้อมูลเดิม
-- 2. สร้าง Partial Unique Index บน queue_no เฉพาะแถวที่ is_deleted = 0 เพื่อป้องกันการสร้างเลขคิวซ้ำจากคำขอพร้อมกัน (Concurrency)

UPDATE queues
SET queue_no = queue_no || '-' || id
WHERE is_deleted = 0
  AND id NOT IN (
    SELECT MIN(id)
    FROM queues
    WHERE is_deleted = 0
    GROUP BY queue_no
  );

CREATE UNIQUE INDEX IF NOT EXISTS idx_queues_unique_active_no
ON queues(queue_no)
WHERE is_deleted = 0;
