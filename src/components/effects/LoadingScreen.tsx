import React, { useEffect, useState } from 'react';
import { JumpingSheepSvg } from '../svg/SheepIllustration';
import { StarChartSvg } from '../svg/CelestialMotifs';

interface LoadingScreenProps {
  visible: boolean;
  shopName?: string;
  themeMode?: 'night' | 'day';
}

/**
 * ข้อ 4A: Loading Screen ตอนเข้าลิงก์
 * ใช้ CSS opacity transition + unmount ออกจาก DOM 100% เมื่อ fade เสร็จ
 * เพื่อไม่ให้ค้างซ้อนทับการ์ดในหน้าเว็บ
 * รองรับทั้ง Day Mode (ท้องฟ้าพาสเทลยามเช้า นวลตา ละมุน) และ Night Mode (หอดูดาวราตรีประกายดาวทอง)
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  visible,
  shopName = 'LORENTZX',
  themeMode,
}) => {
  const [mounted, setMounted] = useState(visible);
  const [fadingOut, setFadingOut] = useState(false);

  // คำนวณสถานะ Day/Night โดยมี fallback ตรวจสอบจาก documentElement
  const isDay =
    themeMode === 'day' ||
    (typeof document !== 'undefined' &&
      document.documentElement.classList.contains('theme-day'));

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setFadingOut(false);
    } else {
      setFadingOut(true);
      const timer = window.setTimeout(() => {
        setMounted(false);
      }, 450);
      return () => window.clearTimeout(timer);
    }
  }, [visible]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 overflow-hidden transition-opacity duration-450 ease-out ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background: isDay
          ? 'radial-gradient(circle at 50% 35%, #F5F8FE 0%, #E9EFFC 50%, #DFE8F7 100%)'
          : 'radial-gradient(circle at 50% 35%, #1B2A5C 0%, #111A42 55%, #0B1030 100%)',
      }}
      role="status"
      aria-live="polite"
      aria-hidden={fadingOut}
    >
      {/* แผนที่ดาวพื้นหลังจางๆ */}
      <div
        className={`absolute w-[460px] h-[460px] pointer-events-none animate-slow-spin ${
          isDay ? 'opacity-30' : 'opacity-25'
        }`}
      >
        <StarChartSvg />
      </div>

      {/* วงแหวนแสงนุ่มๆ */}
      <div
        className="absolute w-56 h-56 rounded-full pointer-events-none blur-2xl"
        style={{
          background: isDay
            ? 'radial-gradient(circle, rgba(254, 230, 160, 0.55) 0%, rgba(220, 235, 252, 0.3) 50%, transparent 75%)'
            : 'radial-gradient(circle, #7FDCE0 0%, transparent 70%)',
          opacity: isDay ? 0.7 : 0.3,
        }}
      />

      {/* แกะน้อยกระโดดข้ามดาว */}
      <div className="relative z-10 mb-3 animate-gentle-bob">
        <JumpingSheepSvg
          className={`w-36 h-32 ${
            isDay
              ? 'drop-shadow-[0_4px_14px_rgba(230,195,106,0.3)]'
              : 'drop-shadow-[0_0_18px_rgba(230,195,106,0.35)]'
          }`}
        />
      </div>

      {/* ชื่อร้าน */}
      <div className="relative z-10 text-center mb-5">
        <p
          className="text-xs tracking-[0.28em] uppercase mb-1 font-medium font-heading"
          style={{
            color: isDay ? '#4A5E96' : '#7FDCE0',
            textShadow: isDay ? 'none' : '0 0 10px rgba(127, 220, 224, 0.5)',
          }}
        >
          ✦ Celestial Commission Queue ✦
        </p>
        <h1
          className="text-2xl md:text-3xl font-heading font-semibold tracking-wider"
          style={{
            color: isDay ? '#1E2C60' : '#F6E3A1',
            textShadow: isDay
              ? '0 2px 10px rgba(230, 195, 106, 0.4)'
              : '0 0 14px rgba(246, 227, 161, 0.8), 0 0 28px rgba(230, 195, 106, 0.5)',
          }}
        >
          {shopName}
        </h1>
        <p
          className="mt-2 text-sm font-hand"
          style={{
            color: isDay ? '#5A6890' : '#D3DCF2',
          }}
        >
          กำลังโหลดคิว...
        </p>
      </div>

      {/* หลอดโหลด */}
      <div
        className={`relative z-10 w-60 max-w-full h-3 rounded-full border p-0.5 overflow-hidden ${
          isDay
            ? 'bg-white/90 border-[#E6C36A]/55 shadow-[0_4px_16px_rgba(230,195,106,0.22)]'
            : 'bg-[#0B1030]/85 border-[#E6C36A]/45 shadow-[0_0_16px_rgba(230,195,106,0.25)]'
        }`}
      >
        <div
          className="h-full w-full rounded-full animate-shimmer transition-all duration-1000"
          style={{
            background: isDay
              ? 'linear-gradient(90deg, #E6C36A 0%, #FBDCA4 35%, #B7E4EC 70%, #E6C36A 100%)'
              : 'linear-gradient(90deg, #E6C36A 0%, #F6E3A1 50%, #7FDCE0 80%, #E6C36A 100%)',
          }}
        />
      </div>
    </div>
  );
};
