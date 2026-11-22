import React, { useState } from 'react';
import type { SiteSettings } from '../../types/api';
import { sanitizeMascotUrl } from '../../utils/url';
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
  const safeMascotUrl = sanitizeMascotUrl(settings.mascot_url);
  const hasMascot = Boolean(safeMascotUrl && !imgError);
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
        {/* SVG วงโคจรทองและพระจันทร์เสี้ยวโอบรอบซุ้มโค้ง (overflow-visible ไม่ให้ขอบพระจันทร์ถูกตัด) */}
        <svg
          viewBox="-30 -10 340 280"
          className="w-68 h-54 sm:w-76 sm:h-60 lg:w-68 lg:h-52 overflow-visible pointer-events-none select-none"
          fill="none"
          aria-hidden="true"
        >
          {/* เส้นแกนตั้ง-นอนหอดูดาว */}
          <line x1="140" y1="0" x2="140" y2="260" stroke="#E6C36A" strokeWidth="0.7" strokeOpacity="0.35" strokeDasharray="3 4" />
          <line x1="-10" y1="134" x2="290" y2="134" stroke="#E6C36A" strokeWidth="0.7" strokeOpacity="0.35" strokeDasharray="3 4" />

          {/* วงโคจรทองเอียงซ้อน 2 วง (Armillary Gold Orbits) */}
          <ellipse
            cx="140"
            cy="134"
            rx="132"
            ry="52"
            transform="rotate(-18 140 134)"
            stroke="#E6C36A"
            strokeWidth="1.2"
            strokeOpacity="0.6"
          />
          <ellipse
            cx="140"
            cy="134"
            rx="126"
            ry="46"
            transform="rotate(20 140 134)"
            stroke="#7FDCE0"
            strokeWidth="0.95"
            strokeDasharray="4 4"
            strokeOpacity="0.5"
          />
          <circle
            cx="140"
            cy="134"
            r="105"
            stroke="#F6E3A1"
            strokeWidth="0.8"
            strokeOpacity="0.32"
          />

          {/* พระจันทร์เสี้ยวสีทองขนาดใหญ่โอบด้านซ้ายของซุ้ม (เส้นผ่านศูนย์กลาง 154 > 136 > ระยะคอร์ด 130 โค้งพระจันทร์เสี้ยวจริง 100%) */}
          <path
            d="M 106 69 A 77 77 0 1 0 106 199 A 68 68 0 1 1 106 69 Z"
            fill="url(#heroMoonGrad)"
            stroke="#F6E3A1"
            strokeWidth="1.2"
            strokeLinejoin="round"
            opacity="0.92"
          />

          {/* ดาวประกาย 8 แฉกบนวงโคจร */}
          <path d="M254 82 L256.5 89.5 L264 92 L256.5 94.5 L254 102 L251.5 94.5 L244 92 L251.5 89.5 Z" fill="#F6E3A1" />
          <path d="M26 168 L27.8 173.2 L33 175 L27.8 176.8 L26 182 L24.2 176.8 L19 175 L24.2 173.2 Z" fill="#7FDCE0" />
          <circle cx="234" cy="182" r="3" fill="#B9A6F0" />
          <circle cx="52" cy="66" r="2.5" fill="#8FD3C0" />

          <defs>
            <linearGradient id="heroMoonGrad" x1="-10" y1="44" x2="90" y2="224" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F6E3A1" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#E6C36A" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#9E7B2F" stopOpacity="0.32" />
            </linearGradient>
          </defs>
        </svg>

        {/* ซุ้มโค้งโบราณขนาดใหญ่ตรงกลางสำหรับรูปมาสคอต (ใช้รัศมี 80px แทน 9999px เพื่อไม่ให้ CSS ลดทอนความโค้งมุมล่าง 20px) */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="mascot-arch-outer relative w-34 h-42 sm:w-38 sm:h-46 lg:w-34 lg:h-42 p-1.5 bg-gradient-to-b from-[#F6E3A1] via-[#E6C36A] to-[#8C6A24] shadow-[0_0_36px_rgba(230,195,106,0.38)]"
            style={{ borderRadius: '80px 80px 22px 22px' }}
          >
            {/* ซุ้มโค้งชั้นใน */}
            <div
              className="mascot-arch-inner relative w-full h-full bg-[#0B1030] overflow-hidden flex flex-col items-center justify-center border border-[#F6E3A1]/45"
              style={{ borderRadius: '74px 74px 16px 16px' }}
            >
              {/* เส้นซุ้มโค้งดาราศาสตร์ด้านใน */}
              <svg
                viewBox="0 0 140 170"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
                fill="none"
              >
                <path
                  d="M9 154 V 70 A 61 61 0 0 1 131 70 V 154 Q 131 161 124 161 H 16 Q 9 161 9 154 Z"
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
                  src={safeMascotUrl}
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
            className="status-chip inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-medium border shadow-sm"
            style={{
              ['--chip-color' as string]: stateBadge.textColor,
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
