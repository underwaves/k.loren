import React from 'react';
import { StarChartSvg } from '../svg/CelestialMotifs';

interface StarryBackgroundProps {
  themeMode?: 'night' | 'day';
}

/**
 * พื้นหลังท้องฟ้าหอดูดาว รองรับ 2 โหมด:
 * 1. โหมดกลางคืน (Night Mode): น้ำเงินกลางคืนเข้ม (#0B1030 -> #1B2A5C) + ดาวสีทอง
 * 2. โหมดกลางวันพาสเทล (Dreamy Soft Pastel Day Mode):
 *    ท้องฟ้าสีฟุ้งๆ นวลๆ สม่ำเสมอ ไล่เฉดฟ้าครามพาสเทลนวล (#E6EEFA) -> ม่วงลาเวนเดอร์นวล (#EAE5F7) -> ครีมชมพูนวล (#F4EDF8)
 *    พร้อมแสงออโรร่ากระจายตัวเนียนตา (Diffuse Glow) ไม่มีรอยต่อหรือหย่อมสีตัดกัน
 */
export const StarryBackground: React.FC<StarryBackgroundProps> = ({
  themeMode = 'night',
}) => {
  const isDay = themeMode === 'day';

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 transition-colors duration-500"
      aria-hidden="true"
    >
      {/* พื้นหลังหลักไล่เฉดเนียนนวลสม่ำเสมอ */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: isDay
            ? 'linear-gradient(180deg, #E6EEFA 0%, #ECE6F8 50%, #F5EDF8 100%)'
            : 'radial-gradient(circle at 50% 12%, rgba(27, 42, 92, 0.95) 0%, rgba(15, 23, 62, 0.98) 52%, #0B1030 100%)',
        }}
      />

      {/* แสงฟุ้งนวลเนียนขนาดใหญ่ กระจายตัวสม่ำเสมอทั่วทั้งจอ (Diffuse Ambient Aura) */}
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[720px] rounded-full blur-[110px] transition-all duration-500"
        style={{
          opacity: isDay ? 0.65 : 0.25,
          background: isDay
            ? 'radial-gradient(circle, rgba(255, 245, 218, 0.8) 0%, rgba(226, 214, 255, 0.5) 45%, rgba(198, 222, 255, 0.35) 75%, transparent 92%)'
            : 'radial-gradient(circle, rgba(127,220,224,0.45) 0%, rgba(185,166,240,0.18) 48%, transparent 72%)',
        }}
      />

      {isDay && (
        <>
          {/* เมฆแสงพาสเทลฟุ้งละมุนซ้ายและขวา กระจายตัวกว้างและกลมกลืนกับฉากหลัง */}
          <div
            className="absolute top-[25%] -left-32 w-[650px] h-[650px] rounded-full blur-[130px] opacity-45"
            style={{
              background:
                'radial-gradient(circle, rgba(210, 238, 248, 0.7) 0%, rgba(230, 220, 255, 0.45) 55%, transparent 80%)',
            }}
          />
          <div
            className="absolute bottom-[0%] -right-32 w-[700px] h-[700px] rounded-full blur-[140px] opacity-45"
            style={{
              background:
                'radial-gradient(circle, rgba(238, 222, 255, 0.75) 0%, rgba(255, 232, 242, 0.45) 55%, transparent 80%)',
            }}
          />
        </>
      )}

      {/* ดวงดาวแห่งรุ่งอรุณ/พระอาทิตย์พาสเทลฟุ้งละมุน (กลางวัน) หรือ วงแหวนสุริยุปราคา (กลางคืน) */}
      <div className="absolute top-12 right-[8%] md:right-[16%] w-24 h-24 md:w-32 md:h-32 animate-pulse-halo">
        {isDay ? (
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 255, 255, 0.95) 0%, rgba(255, 242, 204, 0.75) 40%, rgba(228, 212, 255, 0.35) 75%, transparent 100%)',
              boxShadow:
                '0 0 50px 18px rgba(255, 238, 185, 0.5), 0 0 90px 35px rgba(218, 200, 255, 0.35)',
            }}
          />
        ) : (
          <div
            className="w-full h-full rounded-full opacity-45"
            style={{
              background: '#090D28',
              boxShadow:
                '0 0 22px 3px rgba(127, 220, 224, 0.55), inset -4px -2px 10px rgba(127, 220, 224, 0.65)',
              border: '1.5px solid rgba(127, 220, 224, 0.7)',
            }}
          />
        )}
      </div>

      {/* แผนที่ดาว (Star Chart) หมุนช้าๆ ตรงกลาง */}
      <div
        className={`absolute top-6 left-1/2 -translate-x-1/2 w-[640px] h-[640px] md:w-[820px] md:h-[820px] animate-slow-spin ${
          isDay ? 'opacity-55' : 'opacity-35'
        }`}
      >
        <StarChartSvg />
      </div>

      {/* ลวดลายปักดาวทองและจุดดาวพาสเทล */}
      <svg
        className={`absolute inset-0 w-full h-full ${isDay ? 'opacity-85' : 'opacity-55'}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="embroidered-stars" width="180" height="180" patternUnits="userSpaceOnUse">
            <circle cx="24" cy="30" r="1.6" fill={isDay ? '#E0A838' : '#F6E3A1'} opacity="0.85" />
            <circle cx="88" cy="18" r="1.4" fill={isDay ? '#52B8A0' : '#7FDCE0'} opacity="0.8" />
            <circle cx="146" cy="54" r="1.6" fill={isDay ? '#7A98EE' : '#E6C36A'} opacity="0.85" />
            <circle cx="52" cy="108" r="1.5" fill={isDay ? '#9B7EF0' : '#B9A6F0'} opacity="0.8" />
            <circle cx="122" cy="142" r="1.5" fill={isDay ? '#E0A838' : '#F6E3A1'} opacity="0.75" />
            <circle cx="164" cy="118" r="1.4" fill={isDay ? '#52B8A0' : '#8FD3C0'} opacity="0.85" />
            <circle cx="18" cy="156" r="1.4" fill={isDay ? '#9B7EF0' : '#E6C36A'} opacity="0.75" />
            {/* ดาวปัก 4 แฉก */}
            <path
              d="M110 68 L111.3 71.7 L115 73 L111.3 74.3 L110 78 L108.7 74.3 L105 73 L108.7 71.7 Z"
              fill={isDay ? '#E2A836' : '#E6C36A'}
              opacity="0.8"
            />
            <path
              d="M38 74 L38.8 76.2 L41 77 L38.8 77.8 L38 80 L37.2 77.8 L35 77 L37.2 76.2 Z"
              fill={isDay ? '#8A70E8' : '#7FDCE0'}
              opacity="0.75"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#embroidered-stars)" />
      </svg>
    </div>
  );
};
