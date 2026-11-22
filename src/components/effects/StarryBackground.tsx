import React from 'react';
import { StarChartSvg } from '../svg/CelestialMotifs';

interface StarryBackgroundProps {
  themeMode?: 'night' | 'day';
}

/**
 * พื้นหลังท้องฟ้าหอดูดาว รองรับ 2 โหมด:
 * 1. โหมดกลางคืน (Night Mode): น้ำเงินกลางคืนเข้มขรึม (#0B1030 -> #1B2A5C) + ดาวสีทอง + วงแหวนสุริยุปราคาเทอร์ควอยซ์
 * 2. โหมดพาสเทล (Dreamy Pastel Twilight Sky): ท้องฟ้าสีน้ำเงินครามพาสเทล-ม่วงลาเวนเดอร์-เขียวมินต์พาสเทล + ดาวสีทองครีมสว่าง
 *    เพื่อให้สีทอง (#FFF3C2) และตัวแกะสีขาวครีมโดดเด่นเป็นประกาย ไม่กลืนกับพื้นหลังและไม่กลายเป็นสีน้ำตาลหม่น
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
            ? 'linear-gradient(155deg, #2D408E 0%, #4854AD 32%, #6353B2 64%, #3B699C 100%)'
            : 'radial-gradient(circle at 50% 12%, rgba(27, 42, 92, 0.95) 0%, rgba(15, 23, 62, 0.98) 52%, #0B1030 100%)',
        }}
      />

      {/* แสงเนบิวลาพาสเทล (น้ำเงิน-ทอง / เขียวมินต์-ม่วงลาเวนเดอร์) */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[620px] h-[620px] rounded-full blur-3xl transition-all duration-500"
        style={{
          opacity: isDay ? 0.55 : 0.25,
          background: isDay
            ? 'radial-gradient(circle, rgba(255,236,170,0.48) 0%, rgba(212,188,255,0.42) 45%, rgba(152,245,216,0.28) 72%, transparent 88%)'
            : 'radial-gradient(circle, rgba(127,220,224,0.45) 0%, rgba(185,166,240,0.18) 48%, transparent 72%)',
        }}
      />

      {isDay && (
        <>
          {/* ปุยเมฆเนบิวลาสีเขียวมินต์พาสเทลด้านซ้าย และม่วงลาเวนเดอร์พาสเทลด้านขวา */}
          <div
            className="absolute top-[28%] -left-20 w-[420px] h-[420px] rounded-full blur-3xl opacity-45"
            style={{
              background:
                'radial-gradient(circle, rgba(154, 245, 216, 0.52) 0%, rgba(127, 220, 224, 0.22) 55%, transparent 75%)',
            }}
          />
          <div
            className="absolute bottom-[8%] -right-20 w-[460px] h-[460px] rounded-full blur-3xl opacity-50"
            style={{
              background:
                'radial-gradient(circle, rgba(216, 186, 255, 0.58) 0%, rgba(242, 181, 212, 0.28) 55%, transparent 75%)',
            }}
          />
        </>
      )}

      {/* ดวงจันทร์/ดวงอาทิตย์พาสเทลเรืองแสง */}
      <div className="absolute top-12 right-[8%] md:right-[16%] w-24 h-24 md:w-32 md:h-32 animate-pulse-halo">
        {isDay ? (
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle, #FFFDF5 0%, #FFF0B8 48%, rgba(216, 194, 255, 0.45) 85%, transparent 100%)',
              boxShadow:
                '0 0 38px 10px rgba(255, 234, 166, 0.48), 0 0 68px 20px rgba(154, 245, 216, 0.28)',
              border: '1.5px solid rgba(255, 244, 200, 0.85)',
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
          isDay ? 'opacity-50' : 'opacity-35'
        }`}
      >
        <StarChartSvg />
      </div>

      {/* ลวดลายปักดาวทองและจุดดาวพาสเทล */}
      <svg
        className={`absolute inset-0 w-full h-full ${isDay ? 'opacity-80' : 'opacity-55'}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="embroidered-stars" width="180" height="180" patternUnits="userSpaceOnUse">
            <circle cx="24" cy="30" r="1.4" fill={isDay ? '#FFF4C8' : '#F6E3A1'} opacity="0.85" />
            <circle cx="88" cy="18" r="1.3" fill={isDay ? '#9AF5D8' : '#7FDCE0'} opacity="0.8" />
            <circle cx="146" cy="54" r="1.5" fill={isDay ? '#FFE494' : '#E6C36A'} opacity="0.85" />
            <circle cx="52" cy="108" r="1.4" fill={isDay ? '#E2D1FF' : '#B9A6F0'} opacity="0.8" />
            <circle cx="122" cy="142" r="1.3" fill={isDay ? '#FFF4C8' : '#F6E3A1'} opacity="0.75" />
            <circle cx="164" cy="118" r="1.2" fill={isDay ? '#9AF5D8' : '#8FD3C0'} opacity="0.85" />
            <circle cx="18" cy="156" r="1.3" fill={isDay ? '#FFD4EC' : '#E6C36A'} opacity="0.75" />
            {/* ดาวปัก 4 แฉก */}
            <path
              d="M110 68 L111.3 71.7 L115 73 L111.3 74.3 L110 78 L108.7 74.3 L105 73 L108.7 71.7 Z"
              fill={isDay ? '#FFF0B8' : '#E6C36A'}
              opacity="0.75"
            />
            <path
              d="M38 74 L38.8 76.2 L41 77 L38.8 77.8 L38 80 L37.2 77.8 L35 77 L37.2 76.2 Z"
              fill={isDay ? '#9AF5D8' : '#7FDCE0'}
              opacity="0.7"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#embroidered-stars)" />
      </svg>
    </div>
  );
};
