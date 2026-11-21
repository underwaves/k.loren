import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  PauseCircle,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { PublicQueueItem, SiteSettings } from '../../types/api';
import { formatDisplayDate } from '../../utils/date';
import { ProgressBar } from './ProgressBar';

interface QueueCardProps {
  item: PublicQueueItem;
  dateFormat: SiteSettings['date_format'];
}

export function renderStatusIcon(iconName: string | null | undefined, className = 'w-3.5 h-3.5') {
  switch (iconName) {
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'eye':
      return <Eye className={className} />;
    case 'check-circle':
      return <CheckCircle2 className={className} />;
    case 'send':
      return <Send className={className} />;
    case 'pause':
      return <PauseCircle className={className} />;
    case 'x-circle':
      return <XCircle className={className} />;
    case 'clock':
    default:
      return <Clock className={className} />;
  }
}

/**
 * ข้อ 5.5: การ์ดงานแต่ละคิว (โครงตามรูป A ไม่แสดงข้อมูลซ้ำซ้อน)
 * - แถบสีด้านซ้ายตามสถานะ
 * - แถวบน: ชื่อลูกค้า + ป้ายคิวที่ N (ซ้าย) | ป้ายวันที่เดดไลน์ (ขวา)
 * - แถวกลาง: ประเภทงาน + รายละเอียด (ซ้าย) | ชิปสถานะพาสเทล (ขวา)
 * - แถวล่าง: หลอดสถานะแกะน้อย + %
 * - เมื่อแตะขยาย: แสดงรายละเอียดเต็ม (ไม่ซ้ำสองก้อน) พร้อมแถบวันที่สั่งงานและอัปเดตล่าสุด
 */
export const QueueCard: React.FC<QueueCardProps> = ({ item, dateFormat }) => {
  const [expanded, setExpanded] = useState(false);

  const statusColor = item.status_color || '#B9A6F0';
  const isWorking = item.status_filter_group === 'in_progress';
  const formattedDeadline = formatDisplayDate(item.deadline, dateFormat);
  const formattedOrderDate = formatDisplayDate(item.order_date, dateFormat);
  const formattedUpdated = formatDisplayDate(item.updated_at, dateFormat);

  return (
    <article
      onClick={() => setExpanded((prev) => !prev)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setExpanded((prev) => !prev);
        }
      }}
      tabIndex={0}
      role="button"
      aria-expanded={expanded}
      className="group relative mystic-card-subtle hover:border-[#E6C36A]/55 rounded-2xl p-4 pl-5 transition-all cursor-pointer select-none overflow-hidden"
    >
      {/* แถบสีด้านซ้ายตามสถานะ */}
      <div
        className="absolute left-2 top-3.5 bottom-3.5 w-1.5 rounded-full transition-all"
        style={{
          backgroundColor: statusColor,
          boxShadow: `0 0 10px ${statusColor}80`,
        }}
      />

      {/* แถวบน: ชื่อลูกค้า + เลขคิว (ซ้าย) และ ป้ายวันที่เดดไลน์ (ขวา) ตามโครงรูป A */}
      <div className="flex items-start justify-between gap-2 pl-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h3 className="text-base font-heading font-medium text-[#F8F5EE] group-hover:text-[#F6E3A1] transition-colors truncate">
            {item.customer_display_name}
          </h3>
          <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-heading font-semibold bg-[#0B1030]/85 border border-[#E6C36A]/45 text-[#F6E3A1]">
            คิวที่ {item.queue_no}
          </span>
        </div>

        {/* ป้ายวันที่เดดไลน์มุมขวาบน */}
        <div
          className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#0B1030]/75 border border-[#E6C36A]/35 text-[#F6E3A1]"
          title="กำหนดส่งงาน (เดดไลน์)"
        >
          <Calendar className="w-3.5 h-3.5 text-[#E6C36A]" />
          <span>{formattedDeadline}</span>
        </div>
      </div>

      {/* แถวกลาง: ประเภทงาน & รายละเอียด (ซ้าย) + ชิปสถานะ (ขวา) */}
      <div className="mt-2 pl-2 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-[#7FDCE0] tracking-wide">
            {item.work_type_name || 'คอมมิชชันทั่วไป'}
          </p>
          {item.detail && (
            <p
              className={`mt-0.5 text-sm text-[#D3DCF2] ${
                expanded ? 'whitespace-pre-line' : 'line-clamp-1'
              }`}
            >
              {item.detail}
            </p>
          )}
        </div>

        {/* ชิปสถานะพาสเทล */}
        <span
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading font-medium border"
          style={{
            backgroundColor: `${statusColor}22`,
            borderColor: `${statusColor}77`,
            color: statusColor,
          }}
        >
          {renderStatusIcon(item.status_icon)}
          <span>{item.status_name || 'รอคิว'}</span>
        </span>
      </div>

      {/* แถวล่าง: หลอดสถานะแกะน้อย + เปอร์เซ็นต์ */}
      <div className="mt-2.5 pl-2 flex items-center gap-3">
        <div className="flex-1">
          <ProgressBar
            progress={item.progress}
            color={statusColor}
            isAnimated={isWorking}
          />
        </div>
        <span className="shrink-0 text-xs font-heading font-semibold text-[#F6E3A1] w-10 text-right">
          {item.progress}%
        </span>
      </div>

      {/* ข้อมูลวันที่สั่งงานและอัปเดตล่าสุด (แสดงกระชับในบรรทัดเดียว และขยายรายละเอียดเมื่อแตะ) */}
      <div className="mt-1 pl-2 flex items-center justify-between text-[11px] text-[#9AA8CC]">
        <span>
          สั่งงาน: {formattedOrderDate}
          {expanded && ` · อัปเดตล่าสุด: ${formattedUpdated}`}
        </span>
        <span className="inline-flex items-center gap-0.5 text-[#E6C36A]/85 group-hover:text-[#F6E3A1]">
          {expanded ? 'ย่อ' : 'รายละเอียด'}
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </span>
      </div>
    </article>
  );
};
