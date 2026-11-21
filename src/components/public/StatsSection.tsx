import React from 'react';
import type { PublicQueueResponse, SiteSettings } from '../../types/api';
import { ArmillarySphereSvg } from '../svg/CelestialMotifs';

interface StatsSectionProps {
  settings: SiteSettings;
  stats: PublicQueueResponse['stats'];
}

/**
 * ข้อ 5.2: การ์ดสถิติ
 * จัดวาง 2 การ์ดคู่กันในแถวเดียวเหมือนโครงรูป A ทั้งบนมือถือและเดสก์ท็อป:
 * - การ์ดซ้าย (7 ส่วน): ฝั่งซ้าย "NEXT QUEUE" | ฝั่งขวา "จำนวนคิวก่อนหน้า/ปัจจุบัน" (วงกลมตัวเลขใหญ่)
 * - การ์ดขวา (5 ส่วน): ลูกแก้วดาราศาสตร์ตรงกลาง และ "0% • 0 / 3 งาน" ด้านล่าง (ไม่แสดงข้อความซ้ำซ้อน)
 */
export const StatsSection: React.FC<StatsSectionProps> = ({ settings, stats }) => {
  const rawDate = (settings.next_queue_date || '9 DEC 2026').trim();
  const dateTokens = rawDate.split(/\s+/);
  const bigDayToken =
    dateTokens.length >= 2 && /^\d{1,2}$/.test(dateTokens[0]) ? dateTokens[0] : null;
  const restDateToken = bigDayToken ? dateTokens.slice(1).join(' ') : rawDate;

  return (
    <section
      aria-label="สถิติคิวงานปัจจุบัน"
      className="grid grid-cols-12 gap-2.5 sm:gap-3.5 items-stretch"
    >
      {/* การ์ดซ้าย (7 คอลัมน์): NEXT QUEUE + จำนวนคิวปัจจุบัน */}
      <div className="col-span-7 mystic-card rounded-3xl p-2 sm:p-3 grid grid-cols-2 gap-1.5 sm:gap-2.5 items-center">
        {/* ช่องซ้าย: NEXT QUEUE */}
        <div className="flex flex-col items-center justify-between text-center py-2.5 px-1.5 sm:p-3 rounded-2xl bg-[#0B1030]/60 border border-[#E6C36A]/25 h-full">
          <span className="px-2 sm:px-3 py-0.5 rounded-full text-[10px] sm:text-[11px] font-heading font-medium tracking-wider uppercase bg-[#1B2A5C] border border-[#E6C36A]/45 text-[#F6E3A1] whitespace-nowrap">
            NEXT QUEUE
          </span>

          <div className="my-2 flex flex-col items-center justify-center">
            {bigDayToken ? (
              <>
                <span className="text-2xl sm:text-4xl font-heading font-semibold text-[#F6E3A1] gold-glow-text leading-none">
                  {bigDayToken}
                </span>
                <span className="mt-1 text-[10px] sm:text-xs font-medium tracking-wider uppercase text-[#7FDCE0]">
                  {restDateToken}
                </span>
              </>
            ) : (
              <span className="text-xs sm:text-base font-heading font-semibold text-[#F6E3A1] gold-glow-text px-1">
                {restDateToken}
              </span>
            )}
          </div>

          <span className="text-[10px] text-[#9AA8CC]">คิวถัดไป</span>
        </div>

        {/* ช่องขวา: จำนวนคิวปัจจุบัน */}
        <div className="flex flex-col items-center justify-between text-center py-2.5 px-1 sm:p-3 h-full">
          <span className="px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-heading font-medium bg-[#1B2A5C]/80 border border-[#7FDCE0]/35 text-[#D3DCF2] whitespace-nowrap">
            จำนวนคิวปัจจุบัน
          </span>

          {/* วงกลมตัวเลขใหญ่ */}
          <div className="relative my-1.5 w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center bg-[#0B1030]/85 border-2 border-[#E6C36A] shadow-[0_0_16px_rgba(230,195,106,0.3)]">
            <div className="absolute inset-1 rounded-full border border-dashed border-[#7FDCE0]/45 pointer-events-none" />
            <span
              className="text-xl sm:text-2xl font-heading font-semibold text-[#F6E3A1] gold-glow-text"
              data-testid="active-queue-count"
            >
              {stats.active_count}
            </span>
          </div>

          <span className="text-[11px] sm:text-xs font-medium text-[#D3DCF2]">
            คิว
          </span>
        </div>
      </div>

      {/* การ์ดขวา (5 คอลัมน์): ลูกแก้วดาราศาสตร์ + ความคืบหน้ารวม (ตามโครงรูป A) */}
      <div className="col-span-5 mystic-card rounded-3xl p-2.5 sm:p-4 flex flex-col items-center justify-between text-center relative overflow-hidden">
        <span className="text-[10px] sm:text-xs text-[#B9A6F0] font-heading">
          ความคืบหน้ารวม
        </span>

        {/* ลูกแก้วดาราศาสตร์ตรงกลาง */}
        <div className="relative my-1.5 flex items-center justify-center">
          <div
            className="absolute w-16 h-16 rounded-full blur-xl opacity-30 pointer-events-none"
            style={{ background: 'radial-gradient(circle, #7FDCE0 0%, transparent 70%)' }}
          />
          <ArmillarySphereSvg className="w-13 h-13 sm:w-16 sm:h-16 animate-gentle-bob" />
        </div>

        {/* เปอร์เซ็นต์รวมและจำนวนงาน */}
        <div className="w-full pt-1.5 border-t border-[#E6C36A]/20 flex items-center justify-center gap-1.5 text-xs sm:text-sm whitespace-nowrap">
          <span className="font-heading font-semibold text-[#7FDCE0]">
            {stats.overall_progress}%
          </span>
          <span className="text-[#E6C36A]">•</span>
          <span className="text-[#D3DCF2] font-medium">
            {stats.done_count} / {stats.total_count} งาน
          </span>
        </div>
      </div>
    </section>
  );
};
