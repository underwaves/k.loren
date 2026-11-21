import React from 'react';
import { StarChartSvg } from '../svg/CelestialMotifs';

/**
 * พื้นหลังท้องฟ้ากลางคืน (#0B1030 -> #1B2A5C)
 * ผสมผสาน:
 * - แผนที่ดาวสีทองจางๆ (Star Chart)
 * - วงแหวนสุริยุปราคาเรืองแสงสีฟ้าเทอร์ควอยซ์ (#7FDCE0)
 * - ผ้าสีเข้มปักดาวกระจายละเอียด
 */
export const StarryBackground: React.FC = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* พื้นหลังไล่เฉดน้ำเงินกลางคืน */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 12%, rgba(27, 42, 92, 0.95) 0%, rgba(15, 23, 62, 0.98) 52%, #0B1030 100%)',
        }}
      />

      {/* แสงเรืองสุริยุปราคาสีเทอร์ควอยซ์ & ลาเวนเดอร์จางๆ */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(127,220,224,0.45) 0%, rgba(185,166,240,0.18) 48%, transparent 72%)',
        }}
      />

      {/* วงแหวนสุริยุปราคา (Eclipse Ring Motif) ด้านบน */}
      <div className="absolute top-12 right-[8%] md:right-[16%] w-24 h-24 md:w-32 md:h-32 opacity-45 animate-pulse-halo">
        <div
          className="w-full h-full rounded-full"
          style={{
            background: '#090D28',
            boxShadow:
              '0 0 22px 3px rgba(127, 220, 224, 0.55), inset -4px -2px 10px rgba(127, 220, 224, 0.65)',
            border: '1.5px solid rgba(127, 220, 224, 0.7)',
          }}
        />
      </div>

      {/* แผนที่ดาว (Star Chart) หมุนช้าๆ จางๆ ตรงกลาง */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 w-[640px] h-[640px] md:w-[820px] md:h-[820px] opacity-35 animate-slow-spin">
        <StarChartSvg />
      </div>

      {/* ลวดลายผ้าปักดาวทองและจุดดาวละเอียด */}
      <svg className="absolute inset-0 w-full h-full opacity-55" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="embroidered-stars" width="180" height="180" patternUnits="userSpaceOnUse">
            <circle cx="24" cy="30" r="1.1" fill="#F6E3A1" opacity="0.7" />
            <circle cx="88" cy="18" r="0.9" fill="#7FDCE0" opacity="0.6" />
            <circle cx="146" cy="54" r="1.3" fill="#E6C36A" opacity="0.65" />
            <circle cx="52" cy="108" r="1" fill="#B9A6F0" opacity="0.6" />
            <circle cx="122" cy="142" r="1.2" fill="#F6E3A1" opacity="0.55" />
            <circle cx="164" cy="118" r="0.8" fill="#8FD3C0" opacity="0.65" />
            <circle cx="18" cy="156" r="1.1" fill="#E6C36A" opacity="0.5" />
            {/* ดาวปัก 4 แฉก */}
            <path
              d="M110 68 L111.3 71.7 L115 73 L111.3 74.3 L110 78 L108.7 74.3 L105 73 L108.7 71.7 Z"
              fill="#E6C36A"
              opacity="0.45"
            />
            <path
              d="M38 74 L38.8 76.2 L41 77 L38.8 77.8 L38 80 L37.2 77.8 L35 77 L37.2 76.2 Z"
              fill="#7FDCE0"
              opacity="0.4"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#embroidered-stars)" />
      </svg>
    </div>
  );
};
