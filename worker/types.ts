export interface Env {
  DB: D1Database;
  MEDIA?: R2Bucket;
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
}

export interface WorkTypeRow {
  id: number;
  name: string;
  sort_order: number;
  active: number;
}

export interface StatusRow {
  id: number;
  name: string;
  color: string;
  icon: string;
  filter_group: 'waiting' | 'in_progress' | 'done' | 'other';
  sort_order: number;
}

export interface PublicQueueRow {
  id: number;
  queue_no: string;
  customer_display_name: string;
  work_type_id: number | null;
  work_type_name: string | null;
  detail: string;
  order_date: string;
  deadline: string;
  status_id: number | null;
  status_name: string | null;
  status_color: string | null;
  status_icon: string | null;
  status_filter_group: string | null;
  progress: number;
  hide_name: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface AdminQueueRow extends PublicQueueRow {
  customer_contact: string;
  price: number;
  internal_note: string;
  archived: number;
  is_deleted: number;
}

export interface SiteSettingsRow {
  id: number;
  shop_name: string;
  queue_name: string;
  mascot_url: string;
  announcement: string;
  shop_state: 'open' | 'full' | 'closed';
  next_queue_date: string;
  facebook_name: string;
  facebook_url: string;
  instagram_name: string;
  instagram_url: string;
  date_format: 'dd/mm/yy_be' | 'dd/mm/yyyy_be' | 'dd_mmm_yyyy_ad';
  updated_at: string;
}
