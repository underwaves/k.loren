import React from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
} from 'lucide-react';
import type { AdminQueueItem, SiteSettings } from '../../types/api';
import { formatDisplayDate, getDeadlineStatus } from '../../utils/date';

interface AdminDashboardProps {
  queues: AdminQueueItem[];
  dateFormat: SiteSettings['date_format'];
  onSelectQueue: (queue: AdminQueueItem) => void;
}

/**
 * Dashboard หลังบ้าน:
 * - จำนวนคิวทั้งหมด / กำลังทำ / รอคิว / เสร็จแล้ว
 * - งานใกล้เดดไลน์ (ไฮไลต์)
 * - งานเลยเดดไลน์
 */
export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  queues,
  dateFormat,
  onSelectQueue,
}) => {
  const activeQueues = queues.filter((q) => !q.archived);
  const totalCount = activeQueues.length;
  const waitingCount = activeQueues.filter((q) => q.status_filter_group === 'waiting').length;
  const inProgressCount = activeQueues.filter((q) => q.status_filter_group === 'in_progress').length;
  const doneCount = activeQueues.filter((q) => q.status_filter_group === 'done').length;

  const overdueQueues = activeQueues.filter(
    (q) => getDeadlineStatus(q.deadline, q.status_filter_group === 'done') === 'overdue'
  );
  const dueSoonQueues = activeQueues.filter(
    (q) => getDeadlineStatus(q.deadline, q.status_filter_group === 'done') === 'soon'
  );

  return (
    <section aria-label="ภาพรวมคิวงาน" className="space-y-4">
      {/* การ์ดตัวเลขสรุป 4 ช่อง */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="mystic-card-subtle rounded-2xl p-4 border border-[#E6C36A]/35">
          <div className="flex items-center justify-between text-xs text-[#9AA8CC]">
            <span>คิวทั้งหมด</span>
            <Layers className="w-4 h-4 text-[#F6E3A1]" />
          </div>
          <p className="mt-1.5 text-2xl font-heading font-semibold text-[#F6E3A1]">
            {totalCount}
          </p>
        </div>

        <div className="mystic-card-subtle rounded-2xl p-4 border border-[#7FDCE0]/35">
          <div className="flex items-center justify-between text-xs text-[#9AA8CC]">
            <span>กำลังทำ</span>
            <Sparkles className="w-4 h-4 text-[#7FDCE0]" />
          </div>
          <p className="mt-1.5 text-2xl font-heading font-semibold text-[#7FDCE0]">
            {inProgressCount}
          </p>
        </div>

        <div className="mystic-card-subtle rounded-2xl p-4 border border-[#B9A6F0]/35">
          <div className="flex items-center justify-between text-xs text-[#9AA8CC]">
            <span>รอคิว</span>
            <Clock className="w-4 h-4 text-[#B9A6F0]" />
          </div>
          <p className="mt-1.5 text-2xl font-heading font-semibold text-[#B9A6F0]">
            {waitingCount}
          </p>
        </div>

        <div className="mystic-card-subtle rounded-2xl p-4 border border-[#8FD3C0]/35">
          <div className="flex items-center justify-between text-xs text-[#9AA8CC]">
            <span>เสร็จแล้ว</span>
            <CheckCircle2 className="w-4 h-4 text-[#8FD3C0]" />
          </div>
          <p className="mt-1.5 text-2xl font-heading font-semibold text-[#8FD3C0]">
            {doneCount}
          </p>
        </div>
      </div>

      {/* แจ้งเตือนงานเลยเดดไลน์ / งานใกล้เดดไลน์ */}
      {(overdueQueues.length > 0 || dueSoonQueues.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {overdueQueues.length > 0 && (
            <div className="rounded-2xl p-4 bg-[#F4A2A2]/12 border border-[#F4A2A2]/50">
              <div className="flex items-center gap-2 text-xs font-heading font-semibold text-[#F4A2A2] mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span>งานเลยเดดไลน์ ({overdueQueues.length} งาน)</span>
              </div>
              <div className="space-y-1.5">
                {overdueQueues.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onSelectQueue(q)}
                    className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl bg-[#0B1030]/75 hover:bg-[#0B1030] border border-[#F4A2A2]/30 text-xs transition-colors cursor-pointer"
                  >
                    <span className="font-medium text-[#F8F5EE] truncate">
                      คิว {q.queue_no} · {q.customer_display_name}
                    </span>
                    <span className="shrink-0 text-[#F4A2A2] font-medium ml-2">
                      เดดไลน์ {formatDisplayDate(q.deadline, dateFormat)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {dueSoonQueues.length > 0 && (
            <div className="rounded-2xl p-4 bg-[#F6E3A1]/12 border border-[#F6E3A1]/50">
              <div className="flex items-center gap-2 text-xs font-heading font-semibold text-[#F6E3A1] mb-2">
                <CalendarClock className="w-4 h-4" />
                <span>งานใกล้เดดไลน์ใน 3 วัน ({dueSoonQueues.length} งาน)</span>
              </div>
              <div className="space-y-1.5">
                {dueSoonQueues.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onSelectQueue(q)}
                    className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl bg-[#0B1030]/75 hover:bg-[#0B1030] border border-[#F6E3A1]/30 text-xs transition-colors cursor-pointer"
                  >
                    <span className="font-medium text-[#F8F5EE] truncate">
                      คิว {q.queue_no} · {q.customer_display_name}
                    </span>
                    <span className="shrink-0 text-[#F6E3A1] font-medium ml-2">
                      เดดไลน์ {formatDisplayDate(q.deadline, dateFormat)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
