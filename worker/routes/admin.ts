import { Hono } from 'hono';
import type {
  AdminQueueRow,
  Env,
  SiteSettingsRow,
  StatusRow,
  WorkTypeRow,
} from '../types';
import {
  clearAdminSessionCookie,
  createSessionToken,
  requireAdminAuth,
  setAdminSessionCookie,
  verifyPasswordConstantTime,
} from '../auth';
import {
  loginSchema,
  queueCreateSchema,
  queueQuickPatchSchema,
  queueUpdateSchema,
  reorderSchema,
  siteSettingsUpdateSchema,
  statusCreateSchema,
  statusUpdateSchema,
  workTypeCreateSchema,
  workTypeUpdateSchema,
} from '../schemas';

export const adminRoutes = new Hono<{ Bindings: Env }>();

const RATE_LIMIT_WINDOW_SEC = 600; // 10 นาที
const RATE_LIMIT_MAX_ATTEMPTS = 5; // 5 ครั้ง

function getClientIp(c: { req: { header: (name: string) => string | undefined } }): string {
  return (
    c.req.header('CF-Connecting-IP') ||
    c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ||
    '127.0.0.1'
  );
}

/**
 * คำนวณเลขคิวถัดไปจากรายการคิวที่ยังไม่ถูกลบ (is_deleted = 0)
 * คงรูปแบบเลขคิว 2 หลัก เช่น "01", "02" (หรือตามความยาวเดิมหากมากกว่า 2 หลัก)
 */
async function computeNextQueueNo(
  db: D1Database,
  minPadLength = 2
): Promise<string> {
  const rows = await db
    .prepare('SELECT queue_no FROM queues WHERE is_deleted = 0')
    .all<{ queue_no: string }>();

  let maxNum = 0;
  for (const r of rows.results ?? []) {
    const numMatch = r.queue_no.match(/\d+/);
    if (numMatch) {
      const val = parseInt(numMatch[0], 10);
      if (!isNaN(val) && val > maxNum) maxNum = val;
    }
  }
  return String(maxNum + 1).padStart(Math.max(2, minPadLength), '0');
}

/**
 * POST /api/admin/login
 * ตรวจสอบรหัสผ่านเจ้าของร้านแบบ constant-time + จำกัดการล็อกอินผิด 5 ครั้ง/10 นาทีต่อ IP ใน D1
 * ใช้ Atomic Conditional INSERT จองสิทธิ์ก่อนตรวจรหัสผ่าน เพื่อป้องกัน Concurrent Requests ข้ามลิมิต 5 ครั้ง
 */
adminRoutes.post('/login', async (c) => {
  const adminPassword = c.env.ADMIN_PASSWORD;
  const sessionSecret = c.env.SESSION_SECRET;

  if (!adminPassword || !sessionSecret) {
    return c.json(
      {
        error:
          'ยังไม่ได้ตั้งค่า ADMIN_PASSWORD หรือ SESSION_SECRET ใน .dev.vars หรือ Wrangler Secret',
      },
      500
    );
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'กรุณากรอกรหัสผ่าน' }, 400);
  }

  const db = c.env.DB;
  const ip = getClientIp(c);
  const nowSec = Math.floor(Date.now() / 1000);
  const cutoffSec = nowSec - RATE_LIMIT_WINDOW_SEC;

  // ล้างประวัติการล็อกอินผิดที่เก่ากว่า 10 นาที
  await db.prepare('DELETE FROM login_attempts WHERE attempted_at < ?').bind(cutoffSec).run();

  // จองสิทธิ์การล็อกอินแบบ Atomic ในคำสั่งเดียว:
  // หากจำนวนครั้งใน 10 นาทีล่าสุดถึง 5 ครั้งแล้ว จะ INSERT ไม่เข้า (meta.changes === 0) แม้ส่งคำขอพร้อมกันหลายรายการ
  const reserveRes = await db
    .prepare(
      `INSERT INTO login_attempts (ip, attempted_at)
       SELECT ?, ?
       WHERE (
         SELECT COUNT(*) FROM login_attempts WHERE ip = ? AND attempted_at >= ?
       ) < ?`
    )
    .bind(ip, nowSec, ip, cutoffSec, RATE_LIMIT_MAX_ATTEMPTS)
    .run();

  if ((reserveRes.meta.changes ?? 0) === 0) {
    return c.json(
      {
        error:
          'คุณใส่รหัสผ่านผิดเกิน 5 ครั้งภายใน 10 นาที กรุณารอสักครู่แล้วลองใหม่อีกครั้ง',
      },
      429
    );
  }

  const isMatch = await verifyPasswordConstantTime(parsed.data.password, adminPassword);
  if (!isMatch) {
    const countRow = await db
      .prepare('SELECT COUNT(*) as cnt FROM login_attempts WHERE ip = ? AND attempted_at >= ?')
      .bind(ip, cutoffSec)
      .first<{ cnt: number }>();

    const currentAttempts = countRow?.cnt ?? 1;
    const remaining = Math.max(0, RATE_LIMIT_MAX_ATTEMPTS - currentAttempts);
    return c.json(
      {
        error: `รหัสผ่านไม่ถูกต้อง (เหลือโอกาสลองอีก ${remaining} ครั้ง)`,
      },
      401
    );
  }

  // ล็อกอินสำเร็จ ล้างประวัติการล็อกอินผิดของ IP นี้ทั้งหมด
  await db.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run();

  const token = await createSessionToken(sessionSecret);
  setAdminSessionCookie(c, token);

  return c.json({ ok: true });
});

/**
 * POST /api/admin/logout
 */
adminRoutes.post('/logout', (c) => {
  clearAdminSessionCookie(c);
  return c.json({ ok: true });
});

/**
 * ทุก endpoint ถัดจากนี้ต้องผ่าน middleware ตรวจ session
 */
adminRoutes.use('*', requireAdminAuth);

/**
 * GET /api/admin/overview
 * ดึงข้อมูลทั้งหมดสำหรับหน้าหลังบ้าน (รวมคอลัมน์ส่วนตัว customer_contact, price, internal_note)
 */
adminRoutes.get('/overview', async (c) => {
  const db = c.env.DB;

  const [settingsRes, statusesRes, workTypesRes, queuesRes] = await Promise.all([
    db.prepare('SELECT * FROM site_settings WHERE id = 1').first<SiteSettingsRow>(),
    db
      .prepare('SELECT * FROM statuses ORDER BY sort_order ASC, id ASC')
      .all<StatusRow>(),
    db
      .prepare('SELECT * FROM work_types ORDER BY sort_order ASC, id ASC')
      .all<WorkTypeRow>(),
    db
      .prepare(
        `SELECT
          q.*,
          w.name AS work_type_name,
          s.name AS status_name,
          s.color AS status_color,
          s.icon AS status_icon,
          s.filter_group AS status_filter_group
        FROM queues q
        LEFT JOIN work_types w ON q.work_type_id = w.id
        LEFT JOIN statuses s ON q.status_id = s.id
        WHERE q.is_deleted = 0
        ORDER BY q.archived ASC, q.sort_order ASC, q.id ASC`
      )
      .all<AdminQueueRow>(),
  ]);

  const queues = queuesRes.results ?? [];

  let maxNum = 0;
  for (const q of queues) {
    const numMatch = q.queue_no.match(/\d+/);
    if (numMatch) {
      const val = parseInt(numMatch[0], 10);
      if (!isNaN(val) && val > maxNum) maxNum = val;
    }
  }
  const nextSuggestedQueueNo = String(maxNum + 1).padStart(2, '0');

  return c.json({
    settings: settingsRes,
    statuses: statusesRes.results ?? [],
    work_types: workTypesRes.results ?? [],
    queues,
    next_suggested_queue_no: nextSuggestedQueueNo,
    r2_available: Boolean(c.env.MEDIA),
  });
});

/**
 * POST /api/admin/queues
 * ลงคิวใหม่แบบปลอดภัยต่อ Concurrency:
 * - คำนวณ sort_order และตรวจ queue_no ซ้ำแบบ Atomic ในคำสั่ง INSERT ... SELECT ... WHERE NOT EXISTS
 * - หากเลขคิวที่เป็นตัวเลขล้วน (เช่น "07") ชนกับคำขออื่นที่เข้ามาพร้อมกัน จะรันเลขคิวถัดไปให้อัตโนมัติโดยคงรูปแบบเดิม
 * - หากเป็นรหัสคิวที่ตั้งเองแล้วซ้ำ จะตอบกลับ 409 Conflict
 */
adminRoutes.post('/queues', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
  }

  const parsed = queueCreateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'ข้อมูลคิวไม่ถูกต้อง' }, 400);
  }

  const data = parsed.data;
  const db = c.env.DB;
  const isPureNumericQueueNo = /^\d+$/.test(data.queue_no);
  const maxAttempts = isPureNumericQueueNo ? 5 : 1;
  let candidateQueueNo = data.queue_no;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await db
        .prepare(
          `INSERT INTO queues (
            queue_no, customer_display_name, customer_contact, work_type_id,
            detail, order_date, deadline, status_id, progress,
            price, internal_note, hide_name, sort_order, archived,
            is_deleted, created_at, updated_at
          )
          SELECT
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
            COALESCE((SELECT MAX(sort_order) FROM queues WHERE is_deleted = 0), 0) + 1,
            ?, 0, datetime('now'), datetime('now')
          WHERE NOT EXISTS (
            SELECT 1 FROM queues WHERE queue_no = ? AND is_deleted = 0
          )`
        )
        .bind(
          candidateQueueNo,
          data.customer_display_name,
          data.customer_contact,
          data.work_type_id,
          data.detail,
          data.order_date,
          data.deadline,
          data.status_id,
          data.progress,
          data.price,
          data.internal_note,
          data.hide_name ? 1 : 0,
          data.archived ? 1 : 0,
          candidateQueueNo
        )
        .run();

      if ((res.meta.changes ?? 0) > 0) {
        return c.json(
          {
            ok: true,
            id: res.meta.last_row_id,
            queue_no: candidateQueueNo,
          },
          201
        );
      }
    } catch (err) {
      // กรณีติด UNIQUE constraint จาก idx_queues_unique_active_no เมื่อเกิดการชนกันระดับเสี้ยววินาที
      const msg = String(err);
      if (!msg.includes('UNIQUE')) {
        throw err;
      }
    }

    if (isPureNumericQueueNo) {
      candidateQueueNo = await computeNextQueueNo(db, data.queue_no.length);
    }
  }

  return c.json(
    {
      error: `เลขคิว "${data.queue_no}" มีอยู่ในระบบแล้ว กรุณาระบุเลขคิวอื่น`,
    },
    409
  );
});

/**
 * PUT /api/admin/queues/:id
 * แก้ไขข้อมูลคิวทั้งหมด พร้อมป้องกันการเปลี่ยนเลขคิวไปซ้ำกับคิวอื่นที่ยังใช้งานอยู่
 */
adminRoutes.put('/queues/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (isNaN(id)) return c.json({ error: 'รหัสคิวไม่ถูกต้อง' }, 400);

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
  }

  const parsed = queueUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' }, 400);
  }

  const d = parsed.data;
  const db = c.env.DB;

  const existing = await db
    .prepare('SELECT * FROM queues WHERE id = ? AND is_deleted = 0')
    .bind(id)
    .first<AdminQueueRow>();
  if (!existing) {
    return c.json({ error: 'ไม่พบคิวที่ต้องการแก้ไข' }, 404);
  }

  const targetQueueNo = d.queue_no ?? existing.queue_no;

  try {
    const updateRes = await db
      .prepare(
        `UPDATE queues SET
          queue_no = ?,
          customer_display_name = ?,
          customer_contact = ?,
          work_type_id = ?,
          detail = ?,
          order_date = ?,
          deadline = ?,
          status_id = ?,
          progress = ?,
          price = ?,
          internal_note = ?,
          hide_name = ?,
          archived = ?,
          updated_at = datetime('now')
        WHERE id = ?
          AND is_deleted = 0
          AND NOT EXISTS (
            SELECT 1 FROM queues
            WHERE queue_no = ? AND is_deleted = 0 AND id != ?
          )`
      )
      .bind(
        targetQueueNo,
        d.customer_display_name ?? existing.customer_display_name,
        d.customer_contact ?? existing.customer_contact,
        d.work_type_id !== undefined ? d.work_type_id : existing.work_type_id,
        d.detail ?? existing.detail,
        d.order_date ?? existing.order_date,
        d.deadline ?? existing.deadline,
        d.status_id !== undefined ? d.status_id : existing.status_id,
        d.progress ?? existing.progress,
        d.price ?? existing.price,
        d.internal_note ?? existing.internal_note,
        d.hide_name !== undefined ? (d.hide_name ? 1 : 0) : existing.hide_name,
        d.archived !== undefined ? (d.archived ? 1 : 0) : existing.archived,
        id,
        targetQueueNo,
        id
      )
      .run();

    if ((updateRes.meta.changes ?? 0) === 0) {
      return c.json(
        {
          error: `เลขคิว "${targetQueueNo}" ซ้ำกับคิวอื่นที่มีอยู่ในระบบ`,
        },
        409
      );
    }
  } catch (err) {
    if (String(err).includes('UNIQUE')) {
      return c.json(
        {
          error: `เลขคิว "${targetQueueNo}" ซ้ำกับคิวอื่นที่มีอยู่ในระบบ`,
        },
        409
      );
    }
    throw err;
  }

  return c.json({ ok: true });
});

/**
 * PATCH /api/admin/queues/:id/quick
 * ปรับ % ด่วน / เปลี่ยนสถานะด่วน / ทำเครื่องหมายเสร็จ / archive / ซ่อนชื่อ
 */
adminRoutes.patch('/queues/:id/quick', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (isNaN(id)) return c.json({ error: 'รหัสคิวไม่ถูกต้อง' }, 400);

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
  }

  const parsed = queueQuickPatchSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' }, 400);
  }

  const d = parsed.data;
  const db = c.env.DB;
  const existing = await db
    .prepare('SELECT * FROM queues WHERE id = ? AND is_deleted = 0')
    .bind(id)
    .first<AdminQueueRow>();

  if (!existing) {
    return c.json({ error: 'ไม่พบคิวที่ต้องการอัปเดต' }, 404);
  }

  await db
    .prepare(
      `UPDATE queues SET
        progress = ?,
        status_id = ?,
        archived = ?,
        hide_name = ?,
        updated_at = datetime('now')
      WHERE id = ?`
    )
    .bind(
      d.progress !== undefined ? d.progress : existing.progress,
      d.status_id !== undefined ? d.status_id : existing.status_id,
      d.archived !== undefined ? (d.archived ? 1 : 0) : existing.archived,
      d.hide_name !== undefined ? (d.hide_name ? 1 : 0) : existing.hide_name,
      id
    )
    .run();

  return c.json({ ok: true });
});

/**
 * POST /api/admin/queues/reorder
 * เรียงลำดับเฉพาะคิวที่เปิดใช้งานอยู่ (is_deleted = 0 และ archived = 0) เท่านั้น
 * ไม่แตะต้องหรือทำให้คิวที่ถูก archive หรือ soft-delete เสียลำดับ
 */
adminRoutes.post('/queues/reorder', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
  }

  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: parsed.error.issues[0]?.message || 'รายการลำดับไม่ถูกต้อง' },
      400
    );
  }

  const db = c.env.DB;
  const activeRes = await db
    .prepare(
      'SELECT id FROM queues WHERE is_deleted = 0 AND archived = 0 ORDER BY sort_order ASC, id ASC'
    )
    .all<{ id: number }>();
  const activeIds = (activeRes.results ?? []).map((r) => r.id);
  const activeIdSet = new Set(activeIds);

  for (const id of parsed.data.orderedIds) {
    if (!activeIdSet.has(id)) {
      return c.json(
        {
          error:
            'พบรายการคิวที่ไม่ถูกต้อง หรือเป็นคิวที่ถูกเก็บเข้าคลัง (Archive) / ลบไปแล้ว',
        },
        400
      );
    }
  }

  // คงลำดับคิวที่อาจเพิ่งถูกเพิ่มเข้ามาและไม่ได้อยู่ใน orderedIds ต่อท้ายอย่างปลอดภัย
  const providedSet = new Set(parsed.data.orderedIds);
  const finalOrderedIds = [
    ...parsed.data.orderedIds,
    ...activeIds.filter((id) => !providedSet.has(id)),
  ];

  const statements = finalOrderedIds.map((queueId, idx) =>
    db
      .prepare(
        'UPDATE queues SET sort_order = ? WHERE id = ? AND is_deleted = 0 AND archived = 0'
      )
      .bind(idx + 1, queueId)
  );
  if (statements.length > 0) {
    await db.batch(statements);
  }

  return c.json({ ok: true });
});

/**
 * DELETE /api/admin/queues/:id
 * Soft Delete คิว
 */
adminRoutes.delete('/queues/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (isNaN(id)) return c.json({ error: 'รหัสคิวไม่ถูกต้อง' }, 400);

  await c.env.DB.prepare(
    "UPDATE queues SET is_deleted = 1, updated_at = datetime('now') WHERE id = ?"
  )
    .bind(id)
    .run();

  return c.json({ ok: true });
});

/**
 * CRUD ประเภทงาน (work_types)
 */
adminRoutes.post('/work-types', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
  }

  const parsed = workTypeCreateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' }, 400);
  }

  const db = c.env.DB;
  const maxSortRow = await db
    .prepare('SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM work_types')
    .first<{ max_sort: number }>();
  const nextSort = parsed.data.sort_order ?? (maxSortRow?.max_sort ?? 0) + 1;

  const res = await db
    .prepare('INSERT INTO work_types (name, active, sort_order) VALUES (?, ?, ?)')
    .bind(parsed.data.name, parsed.data.active ? 1 : 0, nextSort)
    .run();

  return c.json({ ok: true, id: res.meta.last_row_id }, 201);
});

adminRoutes.put('/work-types/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (isNaN(id)) return c.json({ error: 'รหัสประเภทงานไม่ถูกต้อง' }, 400);

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
  }

  const parsed = workTypeUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' }, 400);
  }

  const db = c.env.DB;
  const existing = await db
    .prepare('SELECT * FROM work_types WHERE id = ?')
    .bind(id)
    .first<WorkTypeRow>();
  if (!existing) return c.json({ error: 'ไม่พบประเภทงาน' }, 404);

  await db
    .prepare('UPDATE work_types SET name = ?, active = ?, sort_order = ? WHERE id = ?')
    .bind(
      parsed.data.name ?? existing.name,
      parsed.data.active !== undefined ? (parsed.data.active ? 1 : 0) : existing.active,
      parsed.data.sort_order ?? existing.sort_order,
      id
    )
    .run();

  return c.json({ ok: true });
});

adminRoutes.delete('/work-types/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (isNaN(id)) return c.json({ error: 'รหัสประเภทงานไม่ถูกต้อง' }, 400);

  await c.env.DB.prepare('DELETE FROM work_types WHERE id = ?').bind(id).run();
  return c.json({ ok: true });
});

adminRoutes.post('/work-types/reorder', async (c) => {
  const parsed = reorderSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json(
      { error: parsed.error.issues[0]?.message || 'ข้อมูลลำดับไม่ถูกต้อง' },
      400
    );
  }

  const db = c.env.DB;
  const existingRes = await db
    .prepare('SELECT id FROM work_types ORDER BY sort_order ASC, id ASC')
    .all<{ id: number }>();
  const existingIds = (existingRes.results ?? []).map((r) => r.id);
  const existingSet = new Set(existingIds);

  for (const id of parsed.data.orderedIds) {
    if (!existingSet.has(id)) {
      return c.json({ error: 'พบรหัสประเภทงานที่ไม่ถูกต้องในรายการจัดลำดับ' }, 400);
    }
  }

  const providedSet = new Set(parsed.data.orderedIds);
  const finalOrderedIds = [
    ...parsed.data.orderedIds,
    ...existingIds.filter((id) => !providedSet.has(id)),
  ];

  if (finalOrderedIds.length > 0) {
    await db.batch(
      finalOrderedIds.map((id, idx) =>
        db.prepare('UPDATE work_types SET sort_order = ? WHERE id = ?').bind(idx + 1, id)
      )
    );
  }
  return c.json({ ok: true });
});

/**
 * CRUD สถานะงาน (statuses)
 */
adminRoutes.post('/statuses', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
  }

  const parsed = statusCreateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'ข้อมูลสถานะไม่ถูกต้อง' }, 400);
  }

  const db = c.env.DB;
  const maxSortRow = await db
    .prepare('SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM statuses')
    .first<{ max_sort: number }>();
  const nextSort = parsed.data.sort_order ?? (maxSortRow?.max_sort ?? 0) + 1;

  const res = await db
    .prepare(
      'INSERT INTO statuses (name, color, icon, filter_group, sort_order) VALUES (?, ?, ?, ?, ?)'
    )
    .bind(
      parsed.data.name,
      parsed.data.color,
      parsed.data.icon,
      parsed.data.filter_group,
      nextSort
    )
    .run();

  return c.json({ ok: true, id: res.meta.last_row_id }, 201);
});

adminRoutes.put('/statuses/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (isNaN(id)) return c.json({ error: 'รหัสสถานะไม่ถูกต้อง' }, 400);

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
  }

  const parsed = statusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' }, 400);
  }

  const db = c.env.DB;
  const existing = await db
    .prepare('SELECT * FROM statuses WHERE id = ?')
    .bind(id)
    .first<StatusRow>();
  if (!existing) return c.json({ error: 'ไม่พบสถานะ' }, 404);

  await db
    .prepare(
      'UPDATE statuses SET name = ?, color = ?, icon = ?, filter_group = ?, sort_order = ? WHERE id = ?'
    )
    .bind(
      parsed.data.name ?? existing.name,
      parsed.data.color ?? existing.color,
      parsed.data.icon ?? existing.icon,
      parsed.data.filter_group ?? existing.filter_group,
      parsed.data.sort_order ?? existing.sort_order,
      id
    )
    .run();

  return c.json({ ok: true });
});

adminRoutes.delete('/statuses/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (isNaN(id)) return c.json({ error: 'รหัสสถานะไม่ถูกต้อง' }, 400);

  const countRow = await c.env.DB.prepare('SELECT COUNT(*) as cnt FROM statuses').first<{
    cnt: number;
  }>();
  if ((countRow?.cnt ?? 0) <= 1) {
    return c.json({ error: 'ต้องมีสถานะอย่างน้อย 1 รายการในระบบ' }, 400);
  }

  await c.env.DB.prepare('DELETE FROM statuses WHERE id = ?').bind(id).run();
  return c.json({ ok: true });
});

adminRoutes.post('/statuses/reorder', async (c) => {
  const parsed = reorderSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json(
      { error: parsed.error.issues[0]?.message || 'ข้อมูลลำดับไม่ถูกต้อง' },
      400
    );
  }

  const db = c.env.DB;
  const existingRes = await db
    .prepare('SELECT id FROM statuses ORDER BY sort_order ASC, id ASC')
    .all<{ id: number }>();
  const existingIds = (existingRes.results ?? []).map((r) => r.id);
  const existingSet = new Set(existingIds);

  for (const id of parsed.data.orderedIds) {
    if (!existingSet.has(id)) {
      return c.json({ error: 'พบรหัสสถานะที่ไม่ถูกต้องในรายการจัดลำดับ' }, 400);
    }
  }

  const providedSet = new Set(parsed.data.orderedIds);
  const finalOrderedIds = [
    ...parsed.data.orderedIds,
    ...existingIds.filter((id) => !providedSet.has(id)),
  ];

  if (finalOrderedIds.length > 0) {
    await db.batch(
      finalOrderedIds.map((id, idx) =>
        db.prepare('UPDATE statuses SET sort_order = ? WHERE id = ?').bind(idx + 1, id)
      )
    );
  }
  return c.json({ ok: true });
});

/**
 * PUT /api/admin/settings
 * บันทึกการตั้งค่าเว็บไซต์
 */
adminRoutes.put('/settings', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
  }

  const parsed = siteSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'ข้อมูลตั้งค่าไม่ถูกต้อง' }, 400);
  }

  const d = parsed.data;
  await c.env.DB.prepare(
    `UPDATE site_settings SET
      shop_name = ?,
      queue_name = ?,
      mascot_url = ?,
      announcement = ?,
      shop_state = ?,
      next_queue_date = ?,
      facebook_name = ?,
      facebook_url = ?,
      instagram_name = ?,
      instagram_url = ?,
      date_format = ?,
      updated_at = datetime('now')
    WHERE id = 1`
  )
    .bind(
      d.shop_name,
      d.queue_name,
      d.mascot_url,
      d.announcement,
      d.shop_state,
      d.next_queue_date,
      d.facebook_name,
      d.facebook_url,
      d.instagram_name,
      d.instagram_url,
      d.date_format
    )
    .run();

  return c.json({ ok: true });
});

/**
 * POST /api/admin/upload-mascot
 * อัปโหลดรูปมาสคอตผ่าน Worker ขึ้น Cloudflare R2 (png/jpg/webp ไม่เกิน 2MB)
 */
adminRoutes.post('/upload-mascot', async (c) => {
  if (!c.env.MEDIA) {
    return c.json(
      {
        error:
          'บัญชีนี้ยังไม่ได้เชื่อมต่อ R2 Bucket (MEDIA) คุณสามารถวางลิงก์ URL รูปมาสคอตในช่อง URL แทนได้ทันที',
      },
      400
    );
  }

  let formData: FormData;
  try {
    formData = await c.req.formData();
  } catch {
    return c.json({ error: 'ไม่พบไฟล์ที่อัปโหลด' }, 400);
  }

  const file = formData.get('file');
  if (!file || !(file instanceof File)) {
    return c.json({ error: 'กรุณาเลือกไฟล์รูปภาพ' }, 400);
  }

  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return c.json({ error: 'รองรับเฉพาะไฟล์ PNG, JPG หรือ WEBP เท่านั้น' }, 400);
  }

  const maxBytes = 2 * 1024 * 1024; // 2MB
  if (file.size > maxBytes) {
    return c.json({ error: 'ขนาดไฟล์ต้องไม่เกิน 2MB' }, 400);
  }

  const ext =
    file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const key = `mascot-${Date.now()}.${ext}`;

  await c.env.MEDIA.put(key, file.stream(), {
    httpMetadata: {
      contentType: file.type,
    },
  });

  const mascotUrl = `/api/media/${key}`;
  await c.env.DB.prepare(
    "UPDATE site_settings SET mascot_url = ?, updated_at = datetime('now') WHERE id = 1"
  )
    .bind(mascotUrl)
    .run();

  return c.json({ ok: true, mascot_url: mascotUrl });
});
