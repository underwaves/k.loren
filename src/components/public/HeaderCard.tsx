import React, { useState } from 'react';
import type { SiteSettings } from '../../types/api';
import { MascotSheepSvg } from '../svg/SheepIllustration';
import { RococoCornerSvg, SunMoonCrestSvg } from '../svg/CelestialMotifs';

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
 * โครงเลย์เอาต์แนวนอนตามรูป A (ข้อความร้านอยู่ฝั่งซ้าย กรอบรูปมาสคอตอยู่ฝั่งขวา ทั้งบนมือถือและเดสก์ท็อป)
 */
export const HeaderCard: React.FC<HeaderCardProps> = ({ settings }) => {
  const [imgError, setImgError] = useState(false);
  const stateBadge = SHOP_STATE_CONFIG[settings.shop_state] ?? SHOP_STATE_CONFIG.open;
  const hasMascot = Boolean(settings.mascot_url && settings.mascot_url.trim() && !imgError);
  const showQueueSubName =
    settings.queue_name &&
    settings.queue_name.trim() !== '' &&
    settings.queue_name.trim() !== settings.shop_name.trim();

  return (
    <header
      id="section-home"
      className="relative mystic-card rounded-3xl p-4 sm:p-5 overflow-hidden scroll-mt-4"
    >
      {/* ลายมุมกรอบทองแบบโรโคโค 4 มุม */}
      <RococoCornerSvg className="absolute top-2 left-2 w-5 h-5 pointer-events-none opacity-75" />
      <RococoCornerSvg className="absolute top-2 right-2 w-5 h-5 pointer-events-none opacity-75 scale-x-[-1]" />
      <RococoCornerSvg className="absolute bottom-2 left-2 w-5 h-5 pointer-events-none opacity-75 scale-y-[-1]" />
      <RococoCornerSvg className="absolute bottom-2 right-2 w-5 h-5 pointer-events-none opacity-75 scale-[-1]" />

      <div className="relative z-10 flex flex-row items-center justify-between gap-3.5 sm:gap-5">
        {/* ฝั่งซ้าย: ชื่อร้าน สถานะร้าน และข้อความประกาศ */}
        <div className="flex-1 min-w-0 text-left">
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
              style={{
                backgroundColor: stateBadge.bgColor,
                borderColor: stateBadge.borderColor,
                color: stateBadge.textColor,
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: stateBadge.dotColor }}
              />
              {stateBadge.label}
            </span>

            {showQueueSubName && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] bg-[#0B1030]/60 border border-[#E6C36A]/30 text-[#F6E3A1]">
                คิว: <strong className="font-semibold">{settings.queue_name}</strong>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SunMoonCrestSvg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
            <h1 className="text-xl sm:text-2xl md:text-3xl font-heading font-semibold tracking-wide text-[#F6E3A1] gold-glow-text truncate">
              {settings.shop_name || 'LORENTZX'}
            </h1>
          </div>

          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#D3DCF2] line-clamp-3">
            {settings.announcement ||
              'ยินดีต้อนรับสู่หอดูดาวแห่งความฝัน เช็คสถานะคิวคอมมิชชันและงานคัสตอมได้ที่นี่เลยนะคะ ✦'}
          </p>
        </div>

        {/* ฝั่งขวา: กรอบซุ้มโค้งโบราณสำหรับรูปมาสคอต (ตามโครงรูป A) */}
        <div className="shrink-0">
          <div className="relative w-24 h-28 sm:w-28 sm:h-32 md:w-32 md:h-36 p-1 rounded-t-full rounded-b-2xl bg-gradient-to-b from-[#F6E3A1] via-[#E6C36A] to-[#9E7B2F] shadow-[0_0_20px_rgba(230,195,106,0.28)]">
            <div className="relative w-full h-full rounded-t-full rounded-b-xl bg-[#0B1030] overflow-hidden flex flex-col items-center justify-center border border-[#F6E3A1]/40">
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
                <div className="flex flex-col items-center justify-center pt-1.5 px-1 text-center">
                  <MascotSheepSvg className="w-15 h-15 sm:w-18 sm:h-18 animate-gentle-bob" />
                  <span className="mt-0.5 px-1.5 py-0.5 rounded-full bg-[#1B2A5C]/90 border border-[#E6C36A]/40 text-[10px] font-heading text-[#F6E3A1] tracking-wide whitespace-nowrap">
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
