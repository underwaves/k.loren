import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  PauseCircle,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { PublicQueueItem, SiteSettings, StatusItem } from '../../types/api';
import { formatDisplayDate } from '../../utils/date';
import { ProgressBar } from './ProgressBar';
import { RococoCornerSvg } from '../svg/CelestialMotifs';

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
 * เลขคิวเป็นเหรียญทองกลมขนาดใหญ่
 */
export const GoldQueueMedallion: React.FC<{
  queueNo: string;
  size?: 'md' | 'lg';
}> = ({ queueNo, size = 'md' }) => {
  const dim =
    size === 'lg'
      ? 'w-13 h-13 sm:w-14 sm:h-14 text-base sm:text-lg'
      : 'w-11 h-11 sm:w-12 sm:h-12 text-sm sm:text-base';

  return (
    <div
      className={`relative shrink-0 ${dim} rounded-full p-0.5 bg-gradient-to-br from-[#FFF3C4] via-[#E6C36A] to-[#8C6820] shadow-[0_0_16px_rgba(230,195,106,0.38)] flex items-center justify-center select-none`}
      title={`คิวที่ ${queueNo}`}
    >
      <div className="w-full h-full rounded-full bg-gradient-to-b from-[#1B2A5C] to-[#0B1030] border border-[#F6E3A1]/60 flex flex-col items-center justify-center relative">
        <span className="absolute inset-0.5 rounded-full border border-dashed border-[#E6C36A]/45 pointer-events-none" />
        <span className="text-[8px] uppercase tracking-widest text-[#E6C36A] leading-none">
          QUEUE
        </span>
        <span className="font-heading font-semibold text-[#F6E3A1] leading-tight gold-glow-text">
          {queueNo}
        </span>
      </div>
    </div>
  );
};

/**
 * แถบวันที่สั่ง → เดดไลน์ (แสดงเป็นเส้นลูกศรสั้นโดยไม่มีป้าย "เหลืออีก N วัน")
 */
export const OrderToDeadlineTimeline: React.FC<{
  orderDate: string;
  deadline: string;
  dateFormat: SiteSettings['date_format'];
}> = ({ orderDate, deadline, dateFormat }) => {
  const formattedOrder = formatDisplayDate(orderDate, dateFormat);
  const formattedDeadline = formatDisplayDate(deadline, dateFormat);

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0B1030]/70 border border-[#E6C36A]/25 text-xs text-[#D3DCF2]">
      <span className="text-[#9AA8CC]">สั่ง</span>
      <span className="font-medium text-[#F8F5EE]">{formattedOrder}</span>

      {/* เส้นลูกศรสั้นสีทอง */}
      <svg
        viewBox="0 0 28 12"
        className="w-6 h-3 text-[#E6C36A] shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <line x1="2" y1="6" x2="22" y2="6" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M18 2.5 L23 6 L18 9.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span className="text-[#9AA8CC]">ส่ง</span>
      <span className="font-medium text-[#F6E3A1]">{formattedDeadline}</span>
    </div>
  );
};

/**
 * การ์ดเด่นขนาดใหญ่ด้านบนสุดสำหรับงานที่กำลังทำ ("กำลังวาดอยู่ตอนนี้")
 */
export const FeaturedActiveCard: React.FC<{
  item: PublicQueueItem;
  dateFormat: SiteSettings['date_format'];
  statuses?: StatusItem[];
}> = ({ item, dateFormat }) => {
  const statusColor = item.status_color || '#7FDCE0';

  return (
    <article className="relative mystic-card rounded-3xl p-5 sm:p-6 overflow-hidden border border-[#E6C36A]/55 shadow-[0_14px_38px_rgba(5,8,26,0.85)]">
      {/* ลายมุมทองโรโคโค */}
      <RococoCornerSvg className="absolute top-2.5 left-2.5 w-5 h-5 opacity-75 pointer-events-none" />
      <RococoCornerSvg className="absolute top-2.5 right-2.5 w-5 h-5 opacity-75 scale-x-[-1] pointer-events-none" />

      {/* แสงเรืองดาวมุมบน */}
      <div
        className="absolute -top-12 right-6 w-36 h-36 rounded-full blur-2xl opacity-25 pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${statusColor} 0%, transparent 70%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-3.5">
        {/* แถวบน: เหรียญทองกลมขนาดใหญ่ + ชื่อลูกค้า & ประเภทงาน + ชิปสถานะ */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <GoldQueueMedallion queueNo={item.queue_no} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg sm:text-xl font-heading font-semibold text-[#F8F5EE] truncate">
                  {item.customer_display_name}
                </h3>
                <span
                  className="status-chip inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-heading font-medium border"
                  style={{
                    ['--chip-color' as string]: statusColor,
                    backgroundColor: `${statusColor}22`,
                    borderColor: `${statusColor}77`,
                    color: statusColor,
                  }}
                >
                  {renderStatusIcon(item.status_icon)}
                  <span>{item.status_name || 'กำลังทำ'}</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-[#7FDCE0] mt-0.5">
                {item.work_type_name || 'คอมมิชชันทั่วไป'}
              </p>
            </div>
          </div>

          {/* เปอร์เซ็นต์ดวงดาวเด่น */}
          <div className="shrink-0 text-right">
            <span className="text-[10px] uppercase tracking-wider text-[#E6C36A] block">
              ความคืบหน้า
            </span>
            <span className="text-xl sm:text-2xl font-heading font-semibold text-[#F6E3A1] gold-glow-text">
              {item.progress}%
            </span>
          </div>
        </div>

        {/* รายละเอียดงาน */}
        {item.detail && (
          <p className="text-xs sm:text-sm text-[#D3DCF2] leading-relaxed bg-[#0B1030]/55 border border-[#E6C36A]/20 rounded-2xl px-3.5 py-2.5">
            {item.detail}
          </p>
        )}

        {/* เส้นลูกศร วันที่สั่ง → เดดไลน์ */}
        <div>
          <OrderToDeadlineTimeline
            orderDate={item.order_date}
            deadline={item.deadline}
            dateFormat={dateFormat}
          />
        </div>

        {/* บาร์เปอร์เซ็นต์อันเดิมพร้อมน้องแกะวิ่งนำ */}
        <div className="pt-1">
          <ProgressBar
            progress={item.progress}
            color={statusColor}
            isAnimated={true}
          />
        </div>
      </div>
    </article>
  );
};

interface QueueCardProps {
  item: PublicQueueItem;
  dateFormat: SiteSettings['date_format'];
  statuses?: StatusItem[];
  index?: number;
  defaultExpanded?: boolean;
}

/**
 * โหนดดวงดาวใน "แผนที่ดาวคิว" (เส้นกลุ่มดาวแนวตั้ง)
 * - แสดงบาร์เปอร์เซ็นต์อันเดิม (แคปซูลเรืองแสงพร้อมแกะวิ่ง) แทนที่ป้าย "เหลืออีก N วัน"
 * - แตะที่ดาวหรือการ์ดแล้วขยายรายละเอียดงานออกจากดาวดวงนั้นด้วย Framer Motion
 */
export const QueueCard: React.FC<QueueCardProps> = ({
  item,
  dateFormat,
  index = 0,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const statusColor = item.status_color || '#B9A6F0';
  const isWorking = item.status_filter_group === 'in_progress';
  const clamped = Math.max(0, Math.min(100, Math.round(item.progress || 0)));
  const gradId = `star-fill-${item.id}`;
  const formattedUpdated = formatDisplayDate(item.updated_at, dateFormat);

  const constellationOffset = index % 2 === 1 ? 'sm:ml-3' : '';

  return (
    <div className="relative pl-11 sm:pl-14 py-1.5">
      {/* ดวงดาวประจำคิวบนเส้นกลุ่มดาวแนวตั้ง */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-label={`ดาวคิวที่ ${item.queue_no} ${item.customer_display_name} ความคืบหน้า ${clamped}%`}
        className="absolute left-0 top-5 w-9 h-9 sm:w-10 sm:h-10 -translate-x-1/2 flex items-center justify-center z-10 group cursor-pointer focus:outline-none"
      >
        <span
          className={`absolute inset-0 rounded-full transition-transform duration-300 group-hover:scale-125 ${
            isWorking ? 'animate-ping opacity-30' : 'opacity-25'
          }`}
          style={{
            background: `radial-gradient(circle, ${
              clamped > 0 ? '#F6E3A1' : statusColor
            } 0%, transparent 70%)`,
          }}
        />

        <svg
          viewBox="0 0 36 36"
          className={`w-8 h-8 sm:w-9 sm:h-9 transition-transform duration-300 ${
            expanded ? 'scale-125 rotate-12' : 'group-hover:scale-110'
          }`}
          fill="none"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="36" x2="0" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset={`${clamped}%`} stopColor="#F6E3A1" />
              <stop offset={`${clamped}%`} stopColor="#0B1030" />
            </linearGradient>
          </defs>
          <circle
            cx="18"
            cy="18"
            r="14"
            stroke="#E6C36A"
            strokeWidth="0.9"
            strokeOpacity={clamped > 0 ? 0.65 : 0.3}
            strokeDasharray="2 3"
          />
          <path
            d="M18 3 L21.2 13.5 L31.5 18 L21.2 22.5 L18 33 L14.8 22.5 L4.5 18 L14.8 13.5 Z"
            fill={`url(#${gradId})`}
            stroke="#E6C36A"
            strokeWidth="1.5"
          />
          <circle
            cx="18"
            cy="18"
            r="2.2"
            fill={clamped >= 50 ? '#FFFDF7' : statusColor}
          />
        </svg>
      </button>

      {/* เส้นทองแนวนอนเชื่อมจากดวงดาวเข้าสู่ตัวโหนดคิว */}
      <div
        className="absolute left-4 sm:left-5 top-9 w-7 sm:w-9 h-px bg-gradient-to-r from-[#F6E3A1] to-[#E6C36A]/30 pointer-events-none"
        aria-hidden="true"
      />

      {/* ตัวโหนดคิว */}
      <div className={constellationOffset}>
        <div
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
          className={`rounded-3xl transition-all cursor-pointer select-none border ${
            expanded
              ? 'mystic-card p-4 sm:p-5 border-[#E6C36A]/60 shadow-[0_12px_32px_rgba(5,8,26,0.85)]'
              : 'mystic-card-subtle px-3.5 py-3 sm:px-4 sm:py-3.5 border-[#E6C36A]/25 hover:border-[#E6C36A]/50'
          }`}
        >
          {/* ส่วนหัวโหนดดาว: เหรียญทองกลมเลขคิว + ชื่อลูกค้า + ประเภทงาน + ชิปสถานะ */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <GoldQueueMedallion queueNo={item.queue_no} size="md" />

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm sm:text-base font-heading font-medium text-[#F8F5EE] truncate">
                    {item.customer_display_name}
                  </h3>
                  <span
                    className="status-chip inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-heading font-medium border"
                    style={{
                      ['--chip-color' as string]: statusColor,
                      backgroundColor: `${statusColor}20`,
                      borderColor: `${statusColor}66`,
                      color: statusColor,
                    }}
                  >
                    {renderStatusIcon(item.status_icon, 'w-3 h-3')}
                    <span>{item.status_name || 'รอคิว'}</span>
                  </span>
                </div>

                <p className="text-xs text-[#7FDCE0] truncate mt-0.5">
                  {item.work_type_name || 'คอมมิชชันทั่วไป'}
                  {item.detail && !expanded ? ` · ${item.detail}` : ''}
                </p>
              </div>
            </div>

            {/* เปอร์เซ็นต์ + ลูกศรเปิดการ์ดรายละเอียดจากดาว */}
            <div className="shrink-0 flex items-center gap-2">
              <div className="text-right">
                <span className="text-sm sm:text-base font-heading font-semibold text-[#F6E3A1] block leading-none">
                  {clamped}%
                </span>
                <span className="text-[10px] text-[#9AA8CC]">
                  {expanded ? 'ย่อการ์ด' : 'ดูดาวคิว'}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#E6C36A] transition-transform duration-300 ${
                  expanded ? 'rotate-180' : ''
                }`}
              />
            </div>
          </div>

          {/* แถบวันที่สั่ง → เดดไลน์ */}
          <div className="mt-2.5">
            <OrderToDeadlineTimeline
              orderDate={item.order_date}
              deadline={item.deadline}
              dateFormat={dateFormat}
            />
          </div>

          {/* บาร์เปอร์เซ็นต์อันเดิมพร้อมน้องแกะวิ่ง (แทนที่ตำแหน่งป้าย "เหลืออีก N วัน" เดิม) */}
          <div className="mt-2">
            <ProgressBar
              progress={clamped}
              color={statusColor}
              isAnimated={isWorking}
            />
          </div>

          {/* การ์ดรายละเอียดที่ขยายออกจากดาวดวงนั้นด้วย Framer Motion */}
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="star-expanded-detail"
                initial={{ opacity: 0, height: 0, scale: 0.96 }}
                animate={{ opacity: 1, height: 'auto', scale: 1 }}
                exit={{ opacity: 0, height: 0, scale: 0.96 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                style={{ transformOrigin: 'top left' }}
                className="overflow-hidden"
              >
                <div className="mt-3 pt-3 border-t border-[#E6C36A]/25 space-y-2.5">
                  {item.detail && (
                    <div className="p-3 rounded-2xl bg-[#0B1030]/65 border border-[#E6C36A]/20">
                      <span className="text-[11px] text-[#E6C36A] font-heading block mb-0.5">
                        ✦ รายละเอียดคอมมิชชัน
                      </span>
                      <p className="text-xs sm:text-sm text-[#F8F5EE] leading-relaxed whitespace-pre-line">
                        {item.detail}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-[#9AA8CC]">
                    <span>อัปเดตล่าสุด: {formattedUpdated}</span>
                    <span className="text-[#E6C36A]">แตะเพื่อพับเก็บ ▲</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
