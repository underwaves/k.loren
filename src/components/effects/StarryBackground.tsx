import React from 'react';
import { StarChartSvg } from '../svg/CelestialMotifs';

interface StarryBackgroundProps {
  themeMode?: 'night' | 'day';
}

/**
 * พื้นหลังท้องฟ้าหอดูดาว รองรับ 2 โหมด:
 * 1. โหมดกลางคืน (Night Mode): น้ำเงินกลางคืน (#0B1030 -> #1B2A5C) + ดาวสีทอง + วงแหวนสุริยุปราคาเทอร์ควอยซ์
 * 2. โหมดกลางวันพาสเทล (Pastel Day Mode): ท้องฟ้าพาสเทลตามบรีฟ (สีหลัก: น้ำเงินพาสเทล-ทองนวล / สีรอง: เขียวมินต์-ม่วงลาเวนเดอร์พาสเทล)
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
            ? 'linear-gradient(165deg, #D8E5FF 0%, #EDE5FF 42%, #E2F7F0 76%, #FFF8E6 100%)'
            : 'radial-gradient(circle at 50% 12%, rgba(27, 42, 92, 0.95) 0%, rgba(15, 23, 62, 0.98) 52%, #0B1030 100%)',
        }}
      />

      {/* แสงออโรร่าพาสเทล (น้ำเงิน-ทอง / เขียวมินต์-ม่วงลาเวนเดอร์) */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full blur-3xl transition-all duration-500"
        style={{
          opacity: isDay ? 0.65 : 0.25,
          background: isDay
            ? 'radial-gradient(circle, rgba(246,227,161,0.7) 0%, rgba(185,166,240,0.45) 45%, rgba(143,211,192,0.35) 70%, transparent 85%)'
            : 'radial-gradient(circle, rgba(127,220,224,0.45) 0%, rgba(185,166,240,0.18) 48%, transparent 72%)',
        }}
      />

      {isDay && (
        <>
          {/* ปุยเมฆแสงสีเขียวมินต์และม่วงลาเวนเดอร์พาสเทลสำหรับโหมดกลางวัน */}
          <div
            className="absolute top-[38%] -left-24 w-96 h-96 rounded-full blur-3xl opacity-55"
            style={{
              background: 'radial-gradient(circle, rgba(143,211,192,0.55) 0%, transparent 70%)',
            }}
          />
          <div
            className="absolute bottom-[12%] -right-24 w-96 h-96 rounded-full blur-3xl opacity-55"
            style={{
              background: 'radial-gradient(circle, rgba(185,166,240,0.55) 0%, transparent 70%)',
            }}
          />
        </>
      )}

      {/* ดวงอาทิตย์พาสเทลทอง (กลางวัน) หรือ วงแหวนสุริยุปราคาเทอร์ควอยซ์ (กลางคืน) */}
      <div className="absolute top-12 right-[8%] md:right-[16%] w-24 h-24 md:w-32 md:h-32 animate-pulse-halo">
        {isDay ? (
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle, #FFFDF5 0%, #F6E3A1 55%, rgba(230,195,106,0.35) 100%)',
              boxShadow:
                '0 0 36px 8px rgba(230, 195, 106, 0.55), 0 0 60px 16px rgba(185, 166, 240, 0.35)',
              border: '2px solid rgba(230, 195, 106, 0.85)',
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
          isDay ? 'opacity-45' : 'opacity-35'
        }`}
      >
        <StarChartSvg />
      </div>

      {/* ลวดลายปักดาวทองและจุดดาวพาสเทล */}
      <svg
        className={`absolute inset-0 w-full h-full ${isDay ? 'opacity-70' : 'opacity-55'}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="embroidered-stars" width="180" height="180" patternUnits="userSpaceOnUse">
            <circle cx="24" cy="30" r="1.4" fill={isDay ? '#C89629' : '#F6E3A1'} opacity="0.75" />
            <circle cx="88" cy="18" r="1.2" fill={isDay ? '#469B86' : '#7FDCE0'} opacity="0.65" />
            <circle cx="146" cy="54" r="1.5" fill={isDay ? '#C89629' : '#E6C36A'} opacity="0.7" />
            <circle cx="52" cy="108" r="1.3" fill={isDay ? '#7D60D6' : '#B9A6F0'} opacity="0.65" />
            <circle cx="122" cy="142" r="1.4" fill={isDay ? '#4B72C2' : '#F6E3A1'} opacity="0.6" />
            <circle cx="164" cy="118" r="1.1" fill={isDay ? '#469B86' : '#8FD3C0'} opacity="0.7" />
            <circle cx="18" cy="156" r="1.3" fill={isDay ? '#C89629' : '#E6C36A'} opacity="0.6" />
            {/* ดาวปัก 4 แฉก */}
            <path
              d="M110 68 L111.3 71.7 L115 73 L111.3 74.3 L110 78 L108.7 74.3 L105 73 L108.7 71.7 Z"
              fill={isDay ? '#C89629' : '#E6C36A'}
              opacity="0.55"
            />
            <path
              d="M38 74 L38.8 76.2 L41 77 L38.8 77.8 L38 80 L37.2 77.8 L35 77 L37.2 76.2 Z"
              fill={isDay ? '#7D60D6' : '#7FDCE0'}
              opacity="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#embroidered-stars)" />
      </svg>
    </div>
  );
};
