export interface WorkType {
  id: number;
  name: string;
  sort_order: number;
  active: number;
}

export interface StatusItem {
  id: number;
  name: string;
  color: string;
  icon: string;
  filter_group: 'waiting' | 'in_progress' | 'done' | 'other';
  sort_order: number;
}

export interface PublicQueueItem {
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
  status_filter_group: 'waiting' | 'in_progress' | 'done' | 'other' | null;
  progress: number;
  hide_name: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface AdminQueueItem extends PublicQueueItem {
  customer_contact: string;
  price: number;
  internal_note: string;
  archived: number;
  is_deleted: number;
}

export interface SiteSettings {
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

export interface PublicQueueResponse {
  settings: SiteSettings;
  statuses: StatusItem[];
  work_types: WorkType[];
  queues: PublicQueueItem[];
  stats: {
    active_count: number;
    waiting_count: number;
    in_progress_count: number;
    done_count: number;
    total_count: number;
    overall_progress: number;
  };
  r2_available: boolean;
}
