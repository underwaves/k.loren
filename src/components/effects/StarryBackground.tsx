import React, { useState, useEffect } from 'react';
import { StarChartSvg } from '../svg/CelestialMotifs';

interface StarryBackgroundProps {
  themeMode?: 'night' | 'day';
}

interface DynamicGlowStar {
  id: number;
  top: number;
  left: number;
  size: number;
  color: string;
  duration: number;
  isSparkle: boolean;
}

const CELESTIAL_COLORS = ['#F6E3A1', '#FFE494', '#7FDCE0', '#B9A6F0', '#FFFFFF', '#FCD34D'];

/**
 * คอมโพเนนต์ดวงดาวสุ่มเรืองแสงและเปลี่ยนดวงไปเรื่อยๆ ทั่วท้องฟ้ากลางคืน (Dynamic Shifting Night Stars)
 * - สุ่มเลือกพิกัดใหม่ทุกๆ ~500ms
 * - ค่อยๆ เรืองแสงสว่างวาบขึ้นมา (Fade In & Scale Up) แล้วค่อยๆ จางหายไปอย่างเป็นธรรมชาติ (Fade Out)
 * - สลับผลัดเปลี่ยนตำแหน่งไปเรื่อยๆ ไม่ซ้ำที่เดิม ทำให้ท้องฟ้าราตรีมีชีวิตชีวาตลอดเวลา
 */
const DynamicNightStarfield: React.FC<{ active: boolean }> = ({ active }) => {
  const [stars, setStars] = useState<DynamicGlowStar[]>([]);

  useEffect(() => {
    if (!active) {
      setStars([]);
      return;
    }

    // สร้างดาวชุดเริ่มต้น 8 ดวง
    const initialStars: DynamicGlowStar[] = Array.from({ length: 8 }).map((_, i) => ({
      id: Date.now() + i,
      top: Math.floor(Math.random() * 92) + 4,
      left: Math.floor(Math.random() * 94) + 3,
      size: Math.random() > 0.3 ? (Math.random() > 0.5 ? 3.5 : 2.5) : 16,
      color: CELESTIAL_COLORS[Math.floor(Math.random() * CELESTIAL_COLORS.length)],
      duration: Math.random() * 1.6 + 2.4, // 2.4s - 4.0s
      isSparkle: Math.random() < 0.28,
    }));
    setStars(initialStars);

    // ตัวสุ่มเพิ่มดวงดาวใหม่และผลัดเปลี่ยนดวงไปเรื่อยๆ ทุก 550ms
    const interval = setInterval(() => {
      setStars((prev) => {
        // รักษาจำนวนดวงดาวไม่ให้เกิน 22 ดวงเพื่อความลื่นไหลระดับ 60fps
        const filtered = prev.length > 20 ? prev.slice(prev.length - 16) : prev;

        const newStar: DynamicGlowStar = {
          id: Date.now() + Math.random(),
          top: Math.floor(Math.random() * 94) + 3,
          left: Math.floor(Math.random() * 94) + 3,
          size: Math.random() > 0.28 ? Math.floor(Math.random() * 2) + 2.5 : Math.floor(Math.random() * 4) + 14,
          color: CELESTIAL_COLORS[Math.floor(Math.random() * CELESTIAL_COLORS.length)],
          duration: Math.random() * 1.8 + 2.2, // 2.2s - 4.0s
          isSparkle: Math.random() < 0.28,
        };

        return [...filtered, newStar];
      });
    }, 550);

    return () => clearInterval(interval);
  }, [active]);

  if (!active || stars.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {stars.map((star) =>
        star.isSparkle ? (
          <svg
            key={star.id}
            viewBox="0 0 24 24"
            className="absolute pointer-events-none select-none z-10"
            style={{
              top: `${star.top}%`,
              left: `${star.left}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animation: `sparkle-random-flare ${star.duration}s ease-in-out forwards`,
              color: star.color,
              filter: `drop-shadow(0 0 6px ${star.color}) drop-shadow(0 0 12px ${star.color})`,
              ['--twinkle-glow' as any]: star.color,
            }}
          >
            <path
              d="M12 0 L14 9 L23 12 L14 15 L12 24 L10 15 L1 12 L10 9 Z"
              fill="currentColor"
            />
          </svg>
        ) : (
          <div
            key={star.id}
            className="absolute rounded-full pointer-events-none z-10"
            style={{
              top: `${star.top}%`,
              left: `${star.left}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: star.color,
              animation: `star-random-glow ${star.duration}s ease-in-out forwards`,
              boxShadow: `0 0 8px ${star.color}, 0 0 18px ${star.color}99`,
              ['--twinkle-glow' as any]: star.color,
            }}
          />
        )
      )}
    </div>
  );
};

interface TwinkleStar {
  id: number;
  top: number;
  left: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
  isSparkle?: boolean;
}

// ชุดดวงดาวสุ่มวิบวับโหมดกลางคืน (ตำแหน่ง, จังหวะกระพริบ, และสีสไตล์ดาราศาสตร์ที่สุ่มกระพริบไม่พร้อมกัน)
const NIGHT_TWINKLE_STARS: TwinkleStar[] = [
  // ดาวประกาย 4 แฉก (Celestial Cross Sparkles)
  { id: 1, top: 8, left: 12, size: 16, color: '#F6E3A1', duration: 3.2, delay: 0.2, isSparkle: true },
  { id: 2, top: 14, left: 84, size: 18, color: '#FFE494', duration: 4.1, delay: 1.5, isSparkle: true },
  { id: 3, top: 22, left: 32, size: 14, color: '#7FDCE0', duration: 2.8, delay: 0.8, isSparkle: true },
  { id: 4, top: 28, left: 92, size: 15, color: '#F6E3A1', duration: 3.6, delay: 2.1, isSparkle: true },
  { id: 5, top: 38, left: 8, size: 16, color: '#B9A6F0', duration: 4.4, delay: 0.5, isSparkle: true },
  { id: 6, top: 46, left: 78, size: 17, color: '#F6E3A1', duration: 3.4, delay: 1.8, isSparkle: true },
  { id: 7, top: 58, left: 18, size: 15, color: '#7FDCE0', duration: 2.9, delay: 2.7, isSparkle: true },
  { id: 8, top: 64, left: 88, size: 16, color: '#FFE494', duration: 3.8, delay: 0.9, isSparkle: true },
  { id: 9, top: 74, left: 26, size: 14, color: '#F6E3A1', duration: 4.2, delay: 1.2, isSparkle: true },
  { id: 10, top: 82, left: 72, size: 16, color: '#B9A6F0', duration: 3.1, delay: 2.4, isSparkle: true },
  { id: 11, top: 88, left: 14, size: 15, color: '#FFE494', duration: 4.0, delay: 0.4, isSparkle: true },
  { id: 12, top: 94, left: 82, size: 14, color: '#7FDCE0', duration: 3.5, delay: 1.9, isSparkle: true },

  // ดวงดาวกลมวิบวับประกายทอง, ฟ้าเทอร์ควอยซ์, ม่วงลาเวนเดอร์ และขาวนวล
  { id: 13, top: 5, left: 28, size: 3, color: '#F6E3A1', duration: 2.4, delay: 0.3 },
  { id: 14, top: 9, left: 62, size: 2.5, color: '#FFFFFF', duration: 3.5, delay: 1.1 },
  { id: 15, top: 12, left: 45, size: 3.5, color: '#FFE494', duration: 2.2, delay: 1.7 },
  { id: 16, top: 16, left: 22, size: 2, color: '#7FDCE0', duration: 4.2, delay: 0.6 },
  { id: 17, top: 18, left: 75, size: 3, color: '#B9A6F0', duration: 2.7, delay: 2.3 },
  { id: 18, top: 24, left: 6, size: 2.5, color: '#F6E3A1', duration: 3.8, delay: 0.1 },
  { id: 19, top: 26, left: 55, size: 3, color: '#FFFFFF', duration: 2.9, delay: 1.4 },
  { id: 20, top: 31, left: 40, size: 2, color: '#FFE494', duration: 4.5, delay: 2.0 },
  { id: 21, top: 34, left: 86, size: 3.5, color: '#7FDCE0', duration: 2.6, delay: 0.7 },
  { id: 22, top: 37, left: 20, size: 2.5, color: '#F6E3A1', duration: 3.3, delay: 1.6 },
  { id: 23, top: 42, left: 68, size: 3, color: '#B9A6F0', duration: 4.0, delay: 2.8 },
  { id: 24, top: 44, left: 96, size: 2, color: '#FFFFFF', duration: 2.5, delay: 0.9 },
  { id: 25, top: 48, left: 14, size: 3.5, color: '#FFE494', duration: 3.7, delay: 1.3 },
  { id: 26, top: 51, left: 48, size: 2.5, color: '#7FDCE0', duration: 2.8, delay: 2.5 },
  { id: 27, top: 54, left: 82, size: 3, color: '#F6E3A1', duration: 4.3, delay: 0.4 },
  { id: 28, top: 57, left: 36, size: 2, color: '#FFFFFF', duration: 3.1, delay: 1.8 },
  { id: 29, top: 61, left: 62, size: 3.5, color: '#FFE494', duration: 2.4, delay: 0.8 },
  { id: 30, top: 66, left: 4, size: 2.5, color: '#B9A6F0', duration: 3.9, delay: 2.2 },
  { id: 31, top: 68, left: 74, size: 3, color: '#7FDCE0', duration: 2.7, delay: 1.0 },
  { id: 32, top: 71, left: 44, size: 2, color: '#F6E3A1', duration: 4.6, delay: 0.5 },
  { id: 33, top: 76, left: 90, size: 3.5, color: '#FFFFFF', duration: 3.0, delay: 1.7 },
  { id: 34, top: 78, left: 12, size: 2.5, color: '#FFE494', duration: 2.3, delay: 2.6 },
  { id: 35, top: 81, left: 58, size: 3, color: '#7FDCE0', duration: 4.1, delay: 0.2 },
  { id: 36, top: 84, left: 32, size: 2, color: '#B9A6F0', duration: 3.4, delay: 1.5 },
  { id: 37, top: 86, left: 80, size: 3.5, color: '#F6E3A1', duration: 2.9, delay: 2.0 },
  { id: 38, top: 90, left: 48, size: 2.5, color: '#FFFFFF', duration: 4.4, delay: 0.7 },
  { id: 39, top: 92, left: 24, size: 3, color: '#FFE494', duration: 2.6, delay: 1.4 },
  { id: 40, top: 96, left: 66, size: 2, color: '#7FDCE0', duration: 3.6, delay: 2.3 },
  { id: 41, top: 15, left: 5, size: 2.5, color: '#FFE494', duration: 3.3, delay: 0.9 },
  { id: 42, top: 29, left: 66, size: 3, color: '#B9A6F0', duration: 2.7, delay: 1.9 },
  { id: 43, top: 47, left: 38, size: 2, color: '#F6E3A1', duration: 4.2, delay: 0.3 },
  { id: 44, top: 63, left: 95, size: 3, color: '#7FDCE0', duration: 3.1, delay: 2.4 },
  { id: 45, top: 73, left: 52, size: 2.5, color: '#FFFFFF', duration: 2.8, delay: 1.1 },
  { id: 46, top: 85, left: 2, size: 3, color: '#FFE494', duration: 3.7, delay: 0.6 },
  { id: 47, top: 3, left: 88, size: 2, color: '#F6E3A1', duration: 4.5, delay: 2.2 },
  { id: 48, top: 35, left: 50, size: 3, color: '#7FDCE0', duration: 2.5, delay: 1.3 },
];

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

      {/* แผนที่ดาว (Star Chart) หมุนช้าๆ ตรงกลาง (แสดงเฉพาะโหมดกลางคืน ไม่ให้มีเส้นดวงดาวสีเข้มกวนความนวลในโหมดกลางวัน) */}
      <div
        className={`absolute top-6 left-1/2 -translate-x-1/2 w-[640px] h-[640px] md:w-[820px] md:h-[820px] animate-slow-spin transition-opacity duration-500 ${
          isDay ? 'opacity-0' : 'opacity-35'
        }`}
      >
        <StarChartSvg />
      </div>

      {/* ดวงดาวเรืองแสงสุ่มเปลี่ยนดวงไปเรื่อยๆ ทั่วทั้งท้องฟ้ากลางคืน (Dynamic Shifting Night Stars) */}
      <DynamicNightStarfield active={!isDay} />

      {/* ดวงดาวสุ่มวิบวับโหมดกลางคืน (Randomized Twinkling Stars in Night Mode) */}
      {!isDay && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          {NIGHT_TWINKLE_STARS.map((star) =>
            star.isSparkle ? (
              <svg
                key={star.id}
                viewBox="0 0 24 24"
                className="absolute pointer-events-none select-none"
                style={{
                  top: `${star.top}%`,
                  left: `${star.left}%`,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  animation: `star-flare ${star.duration}s ease-in-out infinite`,
                  animationDelay: `${star.delay}s`,
                  color: star.color,
                  ['--twinkle-glow' as any]: star.color,
                }}
              >
                <path
                  d="M12 0 L14 9 L23 12 L14 15 L12 24 L10 15 L1 12 L10 9 Z"
                  fill="currentColor"
                />
              </svg>
            ) : (
              <div
                key={star.id}
                className="absolute rounded-full pointer-events-none"
                style={{
                  top: `${star.top}%`,
                  left: `${star.left}%`,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  backgroundColor: star.color,
                  animation: `star-twinkle ${star.duration}s ease-in-out infinite`,
                  animationDelay: `${star.delay}s`,
                  boxShadow: `0 0 4px ${star.color}`,
                  ['--twinkle-glow' as any]: star.color,
                }}
              />
            )
          )}
        </div>
      )}

      {/* ลวดลายปักดาวทองและจุดดาวพาสเทล */}
      <svg
        className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${isDay ? 'opacity-25' : 'opacity-55'}`}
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
