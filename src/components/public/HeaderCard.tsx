import React, { useState } from 'react';
import type { SiteSettings } from '../../types/api';
import { MascotSheepSvg } from '../svg/SheepIllustration';
import { RococoCornerSvg, SunMoonCrestSvg, VintageKeySvg } from '../svg/CelestialMotifs';

interface HeaderCardProps {
  settings: SiteSettings;
}

const SHOP_STATE_CONFIG: Record<
  SiteSettings['shop_state'],
  { label: string; dotColor: string; bgColor: string; borderColor: string; textColor: string }
> = {
  open: {
    label: 'เปิดรับคิว',
    dotColor: '#8FD3C0',
    bgColor: 'rgba(143, 211, 192, 0.14)',
    borderColor: 'rgba(143, 211, 192, 0.45)',
    textColor: '#8FD3C0',
  },
  full: {
    label: 'คิวเต็ม',
    dotColor: '#F6E3A1',
    bgColor: 'rgba(246, 227, 161, 0.14)',
    borderColor: 'rgba(246, 227, 161, 0.45)',
    textColor: '#F6E3A1',
  },
  closed: {
    label: 'พักรับงาน',
    dotColor: '#B9A6F0',
    bgColor: 'rgba(185, 166, 240, 0.14)',
    borderColor: 'rgba(185, 166, 240, 0.45)',
    textColor: '#B9A6F0',
  },
};

/**
 * ข้อ 4B & 5.1: การ์ดหัวเว็บ
 * - กรอบรูปมาสคอตทรงซุ้มโค้งโบราณลายทองโรโคโค มองเห็นท้องฟ้าและพระจันทร์เสี้ยว
 * - ถ้ายังไม่มีรูป แสดงแกะ SVG + ข้อความ "รูปน้องมาสคอต"
 * - ข้างกรอบมีชื่อร้าน LORENTZX + ชื่อลงคิว + ข้อความประกาศสั้นๆ
 */
export const HeaderCard: React.FC<HeaderCardProps> = ({ settings }) => {
  const [imgError, setImgError] = useState(false);
  const stateBadge = SHOP_STATE_CONFIG[settings.shop_state] ?? SHOP_STATE_CONFIG.open;
  const hasMascot = Boolean(settings.mascot_url && settings.mascot_url.trim() && !imgError);

  return (
    <header
      id="section-home"
      className="relative mystic-card rounded-3xl p-5 md:p-6 overflow-hidden"
    >
      {/* ลายมุมกรอบทองแบบโรโคโค 4 มุม */}
      <RococoCornerSvg className="absolute top-2.5 left-2.5 w-6 h-6 pointer-events-none opacity-80" />
      <RococoCornerSvg className="absolute top-2.5 right-2.5 w-6 h-6 pointer-events-none opacity-80 scale-x-[-1]" />
      <RococoCornerSvg className="absolute bottom-2.5 left-2.5 w-6 h-6 pointer-events-none opacity-80 scale-y-[-1]" />
      <RococoCornerSvg className="absolute bottom-2.5 right-2.5 w-6 h-6 pointer-events-none opacity-80 scale-[-1]" />

      {/* แสงเรืองมุมบนขวา */}
      <div
        className="absolute -top-12 -right-12 w-44 h-44 rounded-full pointer-events-none blur-2xl opacity-25"
        style={{
          background: 'radial-gradient(circle, #E6C36A 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5">
        {/* ข้อมูลร้านด้านซ้าย (ตามโครงรูป A ที่ข้อความอยู่ซ้ายและกรอบรูปมาสคอตอยู่ขวา/บน) */}
        <div className="flex-1 text-center sm:text-left order-2 sm:order-1">
          <div className="inline-flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
              style={{
                backgroundColor: stateBadge.bgColor,
                borderColor: stateBadge.borderColor,
                color: stateBadge.textColor,
              }}
            >
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: stateBadge.dotColor }}
              />
              {stateBadge.label}
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-[#0B1030]/60 border border-[#E6C36A]/30 text-[#F6E3A1]">
              <VintageKeySvg className="w-3.5 h-3.5" />
              คิวของ: <strong className="font-semibold">{settings.queue_name || settings.shop_name}</strong>
            </span>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-2.5">
            <SunMoonCrestSvg className="w-8 h-8 shrink-0" />
            <h1 className="text-2xl md:text-3xl font-heading font-semibold tracking-wide text-[#F6E3A1] gold-glow-text">
              {settings.shop_name || 'LORENTZX'}
            </h1>
          </div>

          <p className="mt-2.5 text-sm md:text-[15px] leading-relaxed text-[#D3DCF2] bg-[#0B1030]/45 border border-[#E6C36A]/20 rounded-2xl px-3.5 py-2.5">
            {settings.announcement ||
              'ยินดีต้อนรับสู่หอดูดาวแห่งความฝัน เช็คสถานะคิวคอมมิชชันและงานคัสตอมได้ที่นี่เลยนะคะ ✦'}
          </p>
        </div>

        {/* กรอบซุ้มโค้งโบราณสำหรับรูปมาสคอต (Ancient Archway Frame) */}
        <div className="order-1 sm:order-2 shrink-0">
          <div className="relative w-32 h-36 md:w-36 md:h-40 p-1.5 rounded-t-full rounded-b-2xl bg-gradient-to-b from-[#F6E3A1] via-[#E6C36A] to-[#9E7B2F] shadow-[0_0_24px_rgba(230,195,106,0.3)]">
            {/* ซุ้มโค้งชั้นใน */}
            <div className="relative w-full h-full rounded-t-full rounded-b-xl bg-[#0B1030] overflow-hidden flex flex-col items-center justify-center border border-[#F6E3A1]/40">
              {/* เส้นซุ้มโค้งประดับด้านบน */}
              <svg
                viewBox="0 0 120 140"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
                fill="none"
              >
                <path
                  d="M6 134 V 60 A 54 54 0 0 1 114 60 V 134"
                  stroke="#E6C36A"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  strokeOpacity="0.55"
                />
                {/* ดาวทองยอดซุ้มโค้ง */}
                <path
                  d="M60 6 L61.8 11.2 L67 13 L61.8 14.8 L60 20 L58.2 14.8 L53 13 L58.2 11.2 Z"
                  fill="#F6E3A1"
                  opacity="0.85"
                />
              </svg>

              {hasMascot ? (
                <img
                  src={settings.mascot_url}
                  alt={`มาสคอตประจำร้าน ${settings.shop_name}`}
                  className="w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="flex flex-col items-center justify-center pt-2 px-1 text-center">
                  <MascotSheepSvg className="w-20 h-20 md:w-22 md:h-22 animate-gentle-bob" />
                  <span className="mt-0.5 px-2 py-0.5 rounded-full bg-[#1B2A5C]/90 border border-[#E6C36A]/40 text-[11px] font-heading text-[#F6E3A1] tracking-wide shadow-sm">
                    รูปน้องมาสคอต
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
