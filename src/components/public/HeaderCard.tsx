import React, { useState } from 'react';
import type { SiteSettings } from '../../types/api';
import { MascotSheepSvg } from '../svg/SheepIllustration';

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
 * โครงหน้าใหม่ ข้อ 1 (หัวเว็บธีม "หอดูดาว"):
 * - ฉากท้องฟ้าเต็มความกว้าง (ไม่ใช่การ์ดมุมมน) จัดกึ่งกลางสมมาตร
 * - มาสคอตอยู่กลางหน้าในซุ้มโค้งขนาดใหญ่ล้อมด้วยพระจันทร์เสี้ยวและวงโคจรทอง
 * - ชื่อ LORENTZX ใต้ซุ้ม, ป้ายสถานะร้านขนาดเล็กใต้ชื่อ, ข้อความต้อนรับกึ่งกลาง
 * - เปลี่ยนรูปมาสคอตได้จากหลังบ้านเหมือนเดิม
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
      className="relative w-full pt-4 pb-2 flex flex-col items-center text-center scroll-mt-4"
    >
      {/* ฉากแสงดาวและเส้นแกนดาราศาสตร์สมมาตรเต็มความกว้าง */}
      <div
        className="absolute inset-x-0 top-0 h-64 pointer-events-none opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 38%, rgba(127, 220, 224, 0.16) 0%, rgba(230, 195, 106, 0.08) 45%, transparent 80%)',
        }}
        aria-hidden="true"
      />

      {/* ซุ้มโค้งขนาดใหญ่กลางหน้า ล้อมด้วยพระจันทร์เสี้ยวและวงโคจรทอง */}
      <div className="relative flex items-center justify-center my-1">
        {/* SVG วงโคจรทองและพระจันทร์เสี้ยวโอบรอบซุ้มโค้ง */}
        <svg
          viewBox="0 0 280 260"
          className="w-60 h-52 sm:w-64 sm:h-56 lg:w-56 lg:h-48 pointer-events-none select-none"
          fill="none"
          aria-hidden="true"
        >
          {/* เส้นแกนตั้ง-นอนหอดูดาว */}
          <line x1="140" y1="4" x2="140" y2="256" stroke="#E6C36A" strokeWidth="0.7" strokeOpacity="0.35" strokeDasharray="3 4" />
          <line x1="8" y1="134" x2="272" y2="134" stroke="#E6C36A" strokeWidth="0.7" strokeOpacity="0.35" strokeDasharray="3 4" />

          {/* วงโคจรทองเอียงซ้อน 2 วง (Armillary Gold Orbits) */}
          <ellipse
            cx="140"
            cy="134"
            rx="126"
            ry="52"
            transform="rotate(-20 140 134)"
            stroke="#E6C36A"
            strokeWidth="1.2"
            strokeOpacity="0.55"
          />
          <ellipse
            cx="140"
            cy="134"
            rx="122"
            ry="46"
            transform="rotate(22 140 134)"
            stroke="#7FDCE0"
            strokeWidth="0.9"
            strokeDasharray="4 4"
            strokeOpacity="0.45"
          />
          <circle
            cx="140"
            cy="134"
            r="104"
            stroke="#F6E3A1"
            strokeWidth="0.8"
            strokeOpacity="0.3"
          />

          {/* พระจันทร์เสี้ยวสีทองขนาดใหญ่โอบด้านซ้ายของซุ้ม */}
          <path
            d="M72 48 A 86 86 0 1 0 78 218 A 72 72 0 1 1 72 48 Z"
            fill="url(#heroMoonGrad)"
            stroke="#F6E3A1"
            strokeWidth="1"
            opacity="0.85"
          />

          {/* ดาวประกาย 8 แฉกบนวงโคจร */}
          <path d="M246 84 L248.5 91.5 L256 94 L248.5 96.5 L246 104 L243.5 96.5 L236 94 L243.5 91.5 Z" fill="#F6E3A1" />
          <path d="M34 166 L35.8 171.2 L41 173 L35.8 174.8 L34 180 L32.2 174.8 L27 173 L32.2 171.2 Z" fill="#7FDCE0" />
          <circle cx="226" cy="180" r="3" fill="#B9A6F0" />
          <circle cx="58" cy="70" r="2.5" fill="#8FD3C0" />

          <defs>
            <linearGradient id="heroMoonGrad" x1="18" y1="48" x2="90" y2="218" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F6E3A1" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#E6C36A" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#9E7B2F" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </svg>

        {/* ซุ้มโค้งโบราณขนาดใหญ่ตรงกลางสำหรับรูปมาสคอต */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-32 h-40 sm:w-36 sm:h-44 lg:w-32 lg:h-38 p-1.5 rounded-t-full rounded-b-3xl bg-gradient-to-b from-[#F6E3A1] via-[#E6C36A] to-[#8C6A24] shadow-[0_0_36px_rgba(230,195,106,0.35)]">
            {/* ซุ้มโค้งชั้นใน */}
            <div className="relative w-full h-full rounded-t-full rounded-b-[20px] bg-[#0B1030] overflow-hidden flex flex-col items-center justify-center border border-[#F6E3A1]/45">
              {/* เส้นซุ้มโค้งดาราศาสตร์ด้านใน */}
              <svg
                viewBox="0 0 140 170"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
                fill="none"
              >
                <path
                  d="M8 162 V 70 A 62 62 0 0 1 132 70 V 162"
                  stroke="#E6C36A"
                  strokeWidth="1.1"
                  strokeDasharray="3 3"
                  strokeOpacity="0.6"
                />
                {/* ดาวเหนือยอดซุ้ม */}
                <path
                  d="M70 8 L72.2 14.8 L79 17 L72.2 19.2 L70 26 L67.8 19.2 L61 17 L67.8 14.8 Z"
                  fill="#F6E3A1"
                />
              </svg>

              {hasMascot ? (
                <img
                  src={settings.mascot_url}
                  alt={`มาสคอตประจำหอดูดาว ${settings.shop_name}`}
                  className="w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="flex flex-col items-center justify-center pt-3 px-2 text-center">
                  <MascotSheepSvg className="w-24 h-24 sm:w-26 sm:h-26 animate-gentle-bob" />
                  <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#1B2A5C]/90 border border-[#E6C36A]/45 text-[11px] font-heading text-[#F6E3A1] tracking-wide shadow-sm">
                    รูปน้องมาสคอต
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ชื่อ LORENTZX ใต้ซุ้ม จัดกึ่งกลางสมมาตร */}
      <div className="relative z-10 flex flex-col items-center mt-1">
        <span className="text-[10px] tracking-[0.32em] uppercase text-[#7FDCE0]/90 font-medium">
          ✦ Celestial Observatory ✦
        </span>
        <h1 className="mt-0.5 text-3xl sm:text-4xl font-heading font-semibold tracking-wider text-[#F6E3A1] gold-glow-text">
          {settings.shop_name || 'LORENTZX'}
        </h1>

        {/* ป้ายสถานะร้านขนาดเล็กใต้ชื่อ */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-medium border shadow-sm"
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

          {showQueueSubName && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-[#131D47]/80 border border-[#E6C36A]/35 text-[#F6E3A1]">
              หอดูดาว: <strong className="font-semibold">{settings.queue_name}</strong>
            </span>
          )}
        </div>

        {/* เส้นคั่นดาวทองสมมาตร */}
        <div className="mt-3 flex items-center justify-center gap-2 w-48 opacity-75" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#E6C36A]" />
          <span className="text-[#F6E3A1] text-xs">✦</span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#E6C36A]" />
        </div>

        {/* ข้อความต้อนรับกึ่งกลาง */}
        <p className="mt-2.5 max-w-md px-4 text-xs sm:text-sm leading-relaxed text-[#D3DCF2]">
          {settings.announcement ||
            'ยินดีต้อนรับสู่หอดูดาวแห่งความฝัน เช็คสถานะคิวคอมมิชชันและงานคัสตอมได้ที่นี่เลยนะคะ ✦'}
        </p>
      </div>
    </header>
  );
};
