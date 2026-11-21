import React from 'react';
import type { PublicQueueResponse, SiteSettings } from '../../types/api';

interface StatsSectionProps {
  settings: SiteSettings;
  stats: PublicQueueResponse['stats'];
}

/**
 * โครงหน้าใหม่ ข้อ 2 & ข้อ 10 (เครื่องมือดาราศาสตร์วงแหวนวงเดียว):
 * - ไม่ใช้ 3 กล่องแบบภาพอ้างอิงเดิม
 * - ตรงกลางวงคือจำนวนคิวปัจจุบัน (stats.active_count)
 * - วงแหวนรอบนอกเติมสีทองตามความคืบหน้ารวม (% และ x/y งาน อยู่ใต้วง)
 * - วันที่เปิดรับคิวถัดไปเป็นป้ายห้อยทรงตั๋ว/ป้ายโลหะใต้วง ใช้ข้อความ "คิวว่างถัดไป"
 */
export const StatsSection: React.FC<StatsSectionProps> = ({ settings, stats }) => {
  const clampedProgress = Math.max(0, Math.min(100, Math.round(stats.overall_progress || 0)));
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;

  return (
    <section
      aria-label="เครื่องมือวัดสถิติหอดูดาว"
      className="relative flex flex-col items-center justify-center py-2"
    >
      {/* เรือนวงแหวนดาราศาสตร์วงเดียว (Astrolabe Ring Instrument) */}
      <div className="relative flex flex-col items-center">
        {/* แสงเรืองหลังวงแหวน */}
        <div
          className="absolute top-6 w-44 h-44 rounded-full blur-2xl opacity-25 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #E6C36A 0%, #7FDCE0 60%, transparent 80%)',
          }}
          aria-hidden="true"
        />

        {/* วงแหวน SVG */}
        <div className="relative w-44 h-44 sm:w-48 sm:h-48 lg:w-44 lg:h-44 flex items-center justify-center">
          <svg
            viewBox="0 0 180 180"
            className="w-full h-full -rotate-90 overflow-visible"
            aria-hidden="true"
          >
            {/* วงแหวนเข็มทิศดาราศาสตร์ชั้นนอกสุด */}
            <circle
              cx="90"
              cy="90"
              r="82"
              fill="none"
              stroke="#E6C36A"
              strokeWidth="0.8"
              strokeOpacity="0.35"
              strokeDasharray="2 6"
            />

            {/* ขีดสเกล 12 ทิศรอบวงแหวน */}
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x1 = 90 + Math.cos(angle) * 76;
              const y1 = 90 + Math.sin(angle) * 76;
              const x2 = 90 + Math.cos(angle) * 82;
              const y2 = 90 + Math.sin(angle) * 82;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#F6E3A1"
                  strokeWidth="1.2"
                  strokeOpacity="0.55"
                />
              );
            })}

            {/* พื้นหลังหน้าปัดดาราศาสตร์ */}
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="rgba(11, 16, 48, 0.78)"
              stroke="rgba(230, 195, 106, 0.22)"
              strokeWidth="8"
            />

            {/* วงแหวนรอบนอกเติมสีทองตามความคืบหน้ารวม */}
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke="url(#astrolabeGoldGrad)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-out"
            />

            {/* วงแหวนประดับชั้นใน */}
            <circle
              cx="90"
              cy="90"
              r="54"
              fill="none"
              stroke="#7FDCE0"
              strokeWidth="0.8"
              strokeDasharray="3 4"
              strokeOpacity="0.45"
            />

            <defs>
              <linearGradient id="astrolabeGoldGrad" x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F6E3A1" />
                <stop offset="60%" stopColor="#E6C36A" />
                <stop offset="100%" stopColor="#7FDCE0" />
              </linearGradient>
            </defs>
          </svg>

          {/* ห่วงทองด้านบนของเครื่องมือดาราศาสตร์ (Astrolabe Crown Ring) */}
          <div
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full border-2 border-[#E6C36A] bg-[#0B1030] flex items-center justify-center shadow-[0_0_10px_rgba(230,195,106,0.4)]"
            aria-hidden="true"
          >
            <div className="w-2 h-2 rounded-full bg-[#F6E3A1]" />
          </div>

          {/* ตรงกลางวง: จำนวนคิวปัจจุบัน */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <span className="text-[11px] font-heading tracking-wider text-[#B9A6F0] uppercase">
              คิวปัจจุบัน
            </span>
            <span
              className="text-4xl sm:text-5xl font-heading font-semibold text-[#F6E3A1] gold-glow-text leading-tight"
              data-testid="active-queue-count"
            >
              {stats.active_count}
            </span>
            <span className="text-[11px] text-[#D3DCF2]">
              รอ {stats.waiting_count} · วาด {stats.in_progress_count}
            </span>
          </div>
        </div>

        {/* ความคืบหน้ารวม (% และ x/y งาน) อยู่ใต้วงแหวน */}
        <div className="mt-1.5 flex items-center justify-center gap-2 px-4 py-1 rounded-full bg-[#131D47]/80 border border-[#E6C36A]/35 text-xs sm:text-sm shadow-sm">
          <span className="text-[#9AA8CC]">ความคืบหน้ารวม</span>
          <span className="font-heading font-semibold text-[#F6E3A1]">
            {clampedProgress}%
          </span>
          <span className="text-[#E6C36A]">•</span>
          <span className="text-[#8FD3C0] font-medium">
            {stats.done_count} / {stats.total_count} งาน
          </span>
        </div>

        {/* โซ่ทองห้อยลงมาเชื่อมป้ายโลหะ "คิวว่างถัดไป" */}
        <div className="flex flex-col items-center" aria-hidden="true">
          <div className="w-0.5 h-3.5 bg-gradient-to-b from-[#E6C36A] to-[#F6E3A1]" />
          <div className="w-2.5 h-2.5 rounded-full border border-[#F6E3A1] bg-[#1B2A5C] -mt-0.5" />
        </div>

        {/* ป้ายห้อยทรงตั๋ว/ป้ายโลหะโบราณใต้วง ใช้ข้อความ "คิวว่างถัดไป" */}
        <div
          className="relative mt-0.5 px-6 py-2.5 bg-gradient-to-r from-[#131D47] via-[#1B2A5C] to-[#131D47] border border-[#E6C36A]/65 shadow-[0_8px_24px_rgba(5,8,26,0.85),inset_0_0_12px_rgba(230,195,106,0.18)] flex items-center gap-3"
          style={{
            clipPath:
              'polygon(10px 0%, calc(100% - 10px) 0%, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0% calc(100% - 10px), 0% 10px)',
          }}
        >
          {/* หมุดทองซ้าย-ขวาบนป้ายโลหะ */}
          <span className="w-1.5 h-1.5 rounded-full bg-[#F6E3A1] shadow-[0_0_6px_#F6E3A1]" />
          <div className="text-center">
            <span className="block text-[10px] font-heading tracking-widest text-[#7FDCE0] uppercase">
              ✦ คิวว่างถัดไป ✦
            </span>
            <span className="block text-sm sm:text-base font-heading font-semibold text-[#F6E3A1] tracking-wide gold-glow-text">
              {settings.next_queue_date || '9 DEC 2026'}
            </span>
          </div>
          <span className="w-1.5 h-1.5 rounded-full bg-[#F6E3A1] shadow-[0_0_6px_#F6E3A1]" />
        </div>
      </div>
    </section>
  );
};
