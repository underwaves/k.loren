import { z } from 'zod';

export const loginSchema = z.object({
  password: z.string().min(1, 'กรุณากรอกรหัสผ่าน'),
});

export const queueCreateSchema = z.object({
  queue_no: z.string().trim().min(1, 'กรุณาระบุเลขคิว').max(30),
  customer_display_name: z.string().trim().min(1, 'กรุณาระบุชื่อลูกค้า').max(120),
  customer_contact: z.string().trim().max(300).optional().default(''),
  work_type_id: z.number().int().positive().nullable().optional().default(null),
  detail: z.string().trim().max(2000).optional().default(''),
  order_date: z.string().trim().max(30).optional().default(''),
  deadline: z.string().trim().max(30).optional().default(''),
  status_id: z.number().int().positive().nullable().optional().default(1),
  progress: z.number().int().min(0).max(100).optional().default(0),
  price: z.number().min(0).max(10000000).optional().default(0),
  internal_note: z.string().trim().max(2000).optional().default(''),
  hide_name: z.boolean().optional().default(false),
  archived: z.boolean().optional().default(false),
});

export const queueUpdateSchema = queueCreateSchema.partial();

export const queueQuickPatchSchema = z.object({
  progress: z.number().int().min(0).max(100).optional(),
  status_id: z.number().int().positive().optional(),
  archived: z.boolean().optional(),
  hide_name: z.boolean().optional(),
});

export const reorderSchema = z.object({
  orderedIds: z.array(z.number().int().positive()).min(1),
});

export const workTypeCreateSchema = z.object({
  name: z.string().trim().min(1, 'กรุณาระบุชื่อประเภทงาน').max(100),
  active: z.boolean().optional().default(true),
  sort_order: z.number().int().optional(),
});

export const workTypeUpdateSchema = workTypeCreateSchema.partial();

export const statusCreateSchema = z.object({
  name: z.string().trim().min(1, 'กรุณาระบุชื่อสถานะ').max(80),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'รูปแบบสีต้องเป็น HEX เช่น #8FD3C0'),
  icon: z.string().trim().min(1).max(40).default('sparkles'),
  filter_group: z.enum(['waiting', 'in_progress', 'done', 'other']).default('in_progress'),
  sort_order: z.number().int().optional(),
});

export const statusUpdateSchema = statusCreateSchema.partial();

export const siteSettingsUpdateSchema = z.object({
  shop_name: z.string().trim().min(1, 'กรุณาระบุชื่อร้าน').max(100),
  queue_name: z.string().trim().min(1, 'กรุณาระบุชื่อสำหรับลงคิว').max(100),
  mascot_url: z.string().trim().max(1000).optional().default(''),
  announcement: z.string().trim().max(1000).optional().default(''),
  shop_state: z.enum(['open', 'full', 'closed']),
  next_queue_date: z.string().trim().max(100).optional().default(''),
  facebook_name: z.string().trim().max(120).optional().default('Loren Tzx'),
  facebook_url: z.string().trim().max(500).optional().default(''),
  instagram_name: z.string().trim().max(120).optional().default('lorentzx_pi3.14'),
  instagram_url: z.string().trim().max(500).optional().default(''),
  date_format: z.enum(['dd/mm/yy_be', 'dd/mm/yyyy_be', 'dd_mmm_yyyy_ad']),
});
