import { Hono } from 'hono';
import type { Env, PublicQueueRow, SiteSettingsRow, StatusRow, WorkTypeRow } from '../types';
import { isValidMascotUrl } from '../schemas';

export const publicRoutes = new Hono<{ Bindings: Env }>();

function sanitizePublicHttpsUrl(value: string | null | undefined, fallback: string): string {
  if (!value || !value.trim()) return fallback;
  const trimmed = value.trim();
  if (/\s/.test(trimmed)) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' && parsed.hostname) {
      return parsed.toString();
    }
  } catch {
    // ignore invalid URL
  }
  return fallback;
}

/**
 * GET /api/public/queue
 * ดึงข้อมูลหน้าคิวสาธารณะ:
 * - SELECT เฉพาะคอลัมน์สาธารณะเท่านั้น (ไม่ดึง customer_contact, price, internal_note เด็ดขาด)
 * - กรองเฉพาะคิวที่ archived = 0 และ is_deleted = 0
 * - หาก hide_name = 1 จะปิดบังชื่อลูกค้าก่อนส่งออกจาก Worker
 */
publicRoutes.get('/queue', async (c) => {
  const db = c.env.DB;

  const [settingsRes, statusesRes, workTypesRes, queuesRes] = await Promise.all([
    db
      .prepare(
        `SELECT
          id, shop_name, queue_name, mascot_url, announcement,
          shop_state, next_queue_date, facebook_name, facebook_url,
          instagram_name, instagram_url, date_format, updated_at
        FROM site_settings
        WHERE id = 1`
      )
      .first<SiteSettingsRow>(),
    db
      .prepare(
        `SELECT id, name, color, icon, filter_group, sort_order
         FROM statuses
         ORDER BY sort_order ASC, id ASC`
      )
      .all<StatusRow>(),
    db
      .prepare(
        `SELECT id, name, sort_order, active
         FROM work_types
         WHERE active = 1
         ORDER BY sort_order ASC, id ASC`
      )
      .all<WorkTypeRow>(),
    db
      .prepare(
        `SELECT
          q.id,
          q.queue_no,
          q.customer_display_name,
          q.work_type_id,
          w.name AS work_type_name,
          q.detail,
          q.order_date,
          q.deadline,
          q.status_id,
          s.name AS status_name,
          s.color AS status_color,
          s.icon AS status_icon,
          s.filter_group AS status_filter_group,
          q.progress,
          q.hide_name,
          q.sort_order,
          q.created_at,
          q.updated_at
        FROM queues q
        LEFT JOIN work_types w ON q.work_type_id = w.id
        LEFT JOIN statuses s ON q.status_id = s.id
        WHERE q.archived = 0 AND q.is_deleted = 0
        ORDER BY q.sort_order ASC, q.id ASC`
      )
      .all<PublicQueueRow>(),
  ]);

  const rawQueues = queuesRes.results ?? [];

  // Mask customer name if hide_name is enabled
  const sanitizedQueues = rawQueues.map((q) => ({
    id: q.id,
    queue_no: q.queue_no,
    customer_display_name: q.hide_name ? 'ลูกค้า (ไม่ประสงค์ออกนาม)' : q.customer_display_name,
    work_type_id: q.work_type_id,
    work_type_name: q.work_type_name ?? 'คอมมิชชันทั่วไป',
    detail: q.detail,
    order_date: q.order_date,
    deadline: q.deadline,
    status_id: q.status_id,
    status_name: q.status_name ?? 'รอคิว',
    status_color: q.status_color ?? '#B9A6F0',
    status_icon: q.status_icon ?? 'clock',
    status_filter_group: (q.status_filter_group as 'waiting' | 'in_progress' | 'done' | 'other') ?? 'waiting',
    progress: q.progress,
    hide_name: q.hide_name,
    sort_order: q.sort_order,
    created_at: q.created_at,
    updated_at: q.updated_at,
  }));

  // Calculate public stats
  const totalCount = sanitizedQueues.length;
  const waitingCount = sanitizedQueues.filter((q) => q.status_filter_group === 'waiting').length;
  const inProgressCount = sanitizedQueues.filter((q) => q.status_filter_group === 'in_progress').length;
  const doneCount = sanitizedQueues.filter((q) => q.status_filter_group === 'done').length;
  const activeCount = waitingCount + inProgressCount;

  const overallProgress =
    totalCount > 0
      ? Math.round(sanitizedQueues.reduce((acc, q) => acc + (q.progress || 0), 0) / totalCount)
      : 0;

  const defaultSettings: Omit<SiteSettingsRow, 'id'> = {
    shop_name: 'LORENTZX',
    queue_name: 'LORENTZX',
    mascot_url: '',
    announcement:
      'ยินดีต้อนรับสู่หอดูดาวแห่งความฝัน เช็คสถานะคิวคอมมิชชันและงานคัสตอมได้ที่นี่เลยนะคะ ✦',
    shop_state: 'open',
    next_queue_date: '9 DEC 2026',
    facebook_name: 'Loren Tzx',
    facebook_url: 'https://www.facebook.com/search/top?q=Loren%20Tzx',
    instagram_name: 'lorentzx_pi3.14',
    instagram_url: 'https://www.instagram.com/lorentzx_pi3.14/',
    date_format: 'dd/mm/yy_be',
    updated_at: new Date().toISOString(),
  };

  c.header('Cache-Control', 'public, max-age=5, stale-while-revalidate=10');

  const rawMascotUrl = settingsRes?.mascot_url?.trim() ?? '';
  const safeMascotUrl = isValidMascotUrl(rawMascotUrl) ? rawMascotUrl : '';

  return c.json({
    settings: settingsRes
      ? {
          shop_name: settingsRes.shop_name,
          queue_name: settingsRes.queue_name,
          mascot_url: safeMascotUrl,
          announcement: settingsRes.announcement,
          shop_state: settingsRes.shop_state,
          next_queue_date: settingsRes.next_queue_date,
          facebook_name: settingsRes.facebook_name,
          facebook_url: sanitizePublicHttpsUrl(
            settingsRes.facebook_url,
            defaultSettings.facebook_url
          ),
          instagram_name: settingsRes.instagram_name,
          instagram_url: sanitizePublicHttpsUrl(
            settingsRes.instagram_url,
            defaultSettings.instagram_url
          ),
          date_format: settingsRes.date_format,
          updated_at: settingsRes.updated_at,
        }
      : defaultSettings,
    statuses: statusesRes.results ?? [],
    work_types: workTypesRes.results ?? [],
    queues: sanitizedQueues,
    stats: {
      active_count: activeCount,
      waiting_count: waitingCount,
      in_progress_count: inProgressCount,
      done_count: doneCount,
      total_count: totalCount,
      overall_progress: overallProgress,
    },
    r2_available: Boolean(c.env.MEDIA),
  });
});
