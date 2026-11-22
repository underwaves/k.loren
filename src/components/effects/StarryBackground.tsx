import React from 'react';
import { StarChartSvg } from '../svg/CelestialMotifs';

interface StarryBackgroundProps {
  themeMode?: 'night' | 'day';
}

/**
 * พื้นหลังท้องฟ้าหอดูดาว รองรับ 2 โหมด:
 * 1. โหมดกลางคืน (Night Mode): น้ำเงินกลางคืนเข้ม (#0B1030 -> #1B2A5C) + ดาวสีทอง
 * 2. โหมดกลางวันพาสเทล (Light Pastel Day Mode): ท้องฟ้าสีอ่อนละมุน
 *    ไล่เฉด ฟ้าครามพาสเทลอ่อน (#C8DCFF) -> ม่วงลาเวนเดอร์อ่อน (#E5DAFF) -> เขียวมินต์พาสเทลอ่อน (#CFF6EA) -> ทองครีมอ่อน (#FFF3CC)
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
      {/* พื้นหลังไล่เฉดตามโหมด */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: isDay
            ? 'linear-gradient(145deg, #C7DBFF 0%, #E3D8FF 36%, #FFF5D9 68%, #CCF4E8 100%)'
            : 'radial-gradient(circle at 50% 12%, rgba(27, 42, 92, 0.95) 0%, rgba(15, 23, 62, 0.98) 52%, #0B1030 100%)',
        }}
      />

      {/* แสงออโรร่าพาสเทลด้านบน (ฟ้าครามพาสเทล + ม่วงลาเวนเดอร์ + ทองครีม) */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[640px] h-[640px] rounded-full blur-3xl transition-all duration-500"
        style={{
          opacity: isDay ? 0.8 : 0.25,
          background: isDay
            ? 'radial-gradient(circle, rgba(255,232,158,0.75) 0%, rgba(196,176,255,0.55) 45%, rgba(154,194,255,0.45) 75%, transparent 90%)'
            : 'radial-gradient(circle, rgba(127,220,224,0.45) 0%, rgba(185,166,240,0.18) 48%, transparent 72%)',
        }}
      />

      {isDay && (
        <>
          {/* ปุยเมฆสีเขียวมินต์พาสเทลอ่อนด้านซ้าย และม่วงลาเวนเดอร์อมชมพูพาสเทลด้านขวา */}
          <div
            className="absolute top-[30%] -left-24 w-[480px] h-[480px] rounded-full blur-3xl opacity-75"
            style={{
              background:
                'radial-gradient(circle, rgba(143, 228, 204, 0.65) 0%, rgba(162, 204, 255, 0.4) 55%, transparent 78%)',
            }}
          />
          <div
            className="absolute bottom-[5%] -right-24 w-[500px] h-[500px] rounded-full blur-3xl opacity-75"
            style={{
              background:
                'radial-gradient(circle, rgba(202, 178, 255, 0.7) 0%, rgba(255, 210, 232, 0.45) 55%, transparent 78%)',
            }}
          />
        </>
      )}

      {/* ดวงอาทิตย์พาสเทลทองละมุน (กลางวัน) หรือ วงแหวนสุริยุปราคาเทอร์ควอยซ์ (กลางคืน) */}
      <div className="absolute top-12 right-[8%] md:right-[16%] w-24 h-24 md:w-32 md:h-32 animate-pulse-halo">
        {isDay ? (
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle, #FFFFFF 0%, #FFF2BE 52%, rgba(246, 208, 112, 0.45) 100%)',
              boxShadow:
                '0 0 40px 12px rgba(246, 214, 122, 0.6), 0 0 70px 24px rgba(196, 176, 255, 0.45)',
              border: '2px solid rgba(240, 196, 92, 0.85)',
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
