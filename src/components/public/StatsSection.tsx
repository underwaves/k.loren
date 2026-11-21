import React from 'react';
import type { PublicQueueResponse, SiteSettings } from '../../types/api';
import { ArmillarySphereSvg, BlueCrystalSvg } from '../svg/CelestialMotifs';

interface StatsSectionProps {
  settings: SiteSettings;
  stats: PublicQueueResponse['stats'];
}

/**
 * ข้อ 5.2: การ์ดสถิติ (โครงเลย์เอาต์ตามรูป A แต่ใช้ธีมท้องฟ้ากลางคืน-ทอง-พาสเทลตามรูป B)
 * - การ์ดซ้าย: แบ่ง 2 ช่อง -> "NEXT QUEUE" (วันที่เปิดรับคิวถัดไป) และ "จำนวนคิวปัจจุบัน" (วงกลมตัวเลขใหญ่)
 * - การ์ดขวา: ลูกแก้วดาราศาสตร์ + ความคืบหน้ารวม (เช่น 58% · 2 / 6 งาน)
 */
export const StatsSection: React.FC<StatsSectionProps> = ({ settings, stats }) => {
  // แยกวันและเดือน/ปี จาก next_queue_date เช่น "9 DEC 2026" เพื่อให้แสดงผลเด่นเหมือนโครงรูป A
  const rawDate = (settings.next_queue_date || '9 DEC 2026').trim();
  const dateTokens = rawDate.split(/\s+/);
  const bigDayToken = dateTokens.length >= 2 && /^\d{1,2}$/.test(dateTokens[0]) ? dateTokens[0] : null;
  const restDateToken = bigDayToken ? dateTokens.slice(1).join(' ') : rawDate;

  return (
    <section
      aria-label="สถิติคิวงานปัจจุบัน"
      className="grid grid-cols-1 sm:grid-cols-12 gap-3.5"
    >
      {/* การ์ดซ้าย (7 คอลัมน์): NEXT QUEUE + จำนวนคิวปัจจุบัน */}
      <div className="sm:col-span-7 mystic-card rounded-3xl p-4 grid grid-cols-2 gap-3 items-center relative overflow-hidden">
        {/* ช่องซ้าย: NEXT QUEUE */}
        <div className="flex flex-col items-center justify-center text-center p-3 rounded-2xl bg-[#0B1030]/55 border border-[#E6C36A]/25 h-full">
          <span className="px-3 py-0.5 rounded-full text-[11px] font-heading font-medium tracking-wider uppercase bg-[#1B2A5C] border border-[#E6C36A]/45 text-[#F6E3A1] shadow-sm">
            NEXT QUEUE
          </span>

          <div className="my-2.5 flex flex-col items-center justify-center">
            {bigDayToken ? (
              <>
                <span className="text-3xl md:text-4xl font-heading font-semibold text-[#F6E3A1] gold-glow-text leading-none">
                  {bigDayToken}
                </span>
                <span className="mt-1.5 text-xs md:text-sm font-medium tracking-wider uppercase text-[#7FDCE0]">
                  {restDateToken}
                </span>
              </>
            ) : (
              <span className="text-base md:text-lg font-heading font-semibold text-[#F6E3A1] gold-glow-text px-1">
                {restDateToken}
              </span>
            )}
          </div>

          <span className="text-[11px] text-[#9AA8CC]">รอบเปิดรับคิวถัดไป</span>
        </div>

        {/* ช่องขวา: จำนวนคิวปัจจุบัน */}
        <div className="flex flex-col items-center justify-center text-center p-3 h-full">
          <span className="px-3 py-0.5 rounded-full text-[11px] font-heading font-medium bg-[#1B2A5C]/80 border border-[#7FDCE0]/35 text-[#D3DCF2]">
            จำนวนคิวปัจจุบัน
          </span>

          {/* วงกลมตัวเลขใหญ่ */}
          <div className="relative my-2.5 w-16 h-16 md:w-18 md:h-18 rounded-full flex items-center justify-center bg-[#0B1030]/80 border-2 border-[#E6C36A] shadow-[0_0_18px_rgba(230,195,106,0.3)]">
            <div className="absolute inset-1 rounded-full border border-dashed border-[#7FDCE0]/45 pointer-events-none" />
            <span
              className="text-2xl md:text-3xl font-heading font-semibold text-[#F6E3A1] gold-glow-text"
              data-testid="active-queue-count"
            >
              {stats.active_count}
            </span>
          </div>

          <span className="text-xs font-medium text-[#D3DCF2]">
            คิว <span className="text-[#9AA8CC] text-[11px]">(รอ {stats.waiting_count} · ทำ {stats.in_progress_count})</span>
          </span>
        </div>
      </div>

      {/* การ์ดขวา (5 คอลัมน์): ความคืบหน้ารวม + ลูกแก้วดาราศาสตร์ */}
      <div className="sm:col-span-5 mystic-card rounded-3xl p-4 flex flex-col items-center justify-between text-center relative overflow-hidden">
        <div className="w-full flex items-center justify-between text-xs text-[#9AA8CC] px-1">
          <span className="inline-flex items-center gap-1 text-[#B9A6F0]">
            <BlueCrystalSvg className="w-4 h-4" />
            ความคืบหน้ารวม
          </span>
          <span className="text-[#8FD3C0] font-medium">
            เสร็จแล้ว {stats.done_count} งาน
          </span>
        </div>

        {/* ลูกแก้วดาราศาสตร์ตรงกลาง */}
        <div className="relative my-2 flex items-center justify-center">
          <div
            className="absolute w-20 h-20 rounded-full blur-xl opacity-30 pointer-events-none"
            style={{ background: 'radial-gradient(circle, #7FDCE0 0%, transparent 70%)' }}
          />
          <ArmillarySphereSvg className="w-16 h-16 md:w-18 md:h-18 animate-gentle-bob" />
        </div>

        {/* เปอร์เซ็นต์รวมและจำนวนงาน */}
        <div className="w-full pt-1 border-t border-[#E6C36A]/20 flex items-center justify-center gap-2 text-sm">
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
