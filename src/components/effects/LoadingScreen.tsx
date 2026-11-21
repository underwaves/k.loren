import React, { useEffect, useState } from 'react';
import { JumpingSheepSvg } from '../svg/SheepIllustration';
import { StarChartSvg } from '../svg/CelestialMotifs';

interface LoadingScreenProps {
  visible: boolean;
  shopName?: string;
}

/**
 * ข้อ 4A: Loading Screen ตอนเข้าลิงก์
 * ใช้ CSS opacity transition + unmount ออกจาก DOM 100% เมื่อ fade เสร็จ
 * เพื่อไม่ให้ค้างซ้อนทับการ์ดในหน้าเว็บ
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  visible,
  shopName = 'LORENTZX',
}) => {
  const [mounted, setMounted] = useState(visible);
  const [fadingOut, setFadingOut] = useState(false);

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
        background:
          'radial-gradient(circle at 50% 35%, #1B2A5C 0%, #111A42 55%, #0B1030 100%)',
      }}
      role="status"
      aria-live="polite"
      aria-hidden={fadingOut}
    >
      {/* แผนที่ดาวพื้นหลังจางๆ */}
      <div className="absolute w-[460px] h-[460px] opacity-25 pointer-events-none animate-slow-spin">
        <StarChartSvg />
      </div>

      {/* วงแหวนแสงเทอร์ควอยซ์นุ่มๆ */}
      <div
        className="absolute w-56 h-56 rounded-full pointer-events-none blur-2xl opacity-30"
        style={{
          background: 'radial-gradient(circle, #7FDCE0 0%, transparent 70%)',
        }}
      />

      {/* แกะน้อยกระโดดข้ามดาว */}
      <div className="relative z-10 mb-3 animate-gentle-bob">
        <JumpingSheepSvg className="w-36 h-32 drop-shadow-[0_0_18px_rgba(230,195,106,0.35)]" />
      </div>

      {/* ชื่อร้าน */}
      <div className="relative z-10 text-center mb-5">
        <p className="text-xs tracking-[0.28em] uppercase text-[#7FDCE0] mb-1 font-medium">
          ✦ Celestial Commission Queue ✦
        </p>
        <h1 className="text-2xl md:text-3xl font-heading font-semibold tracking-wider text-[#F6E3A1] gold-glow-text">
          {shopName}
        </h1>
        <p className="mt-2 text-sm text-[#D3DCF2] font-hand">
          กำลังโหลดคิว...
        </p>
      </div>

      {/* หลอดโหลดสีทอง */}
      <div className="relative z-10 w-60 max-w-full h-3 rounded-full bg-[#0B1030]/85 border border-[#E6C36A]/45 p-0.5 overflow-hidden shadow-[0_0_16px_rgba(230,195,106,0.25)]">
        <div
          className="h-full w-full rounded-full animate-shimmer transition-all duration-1000"
          style={{
            background:
              'linear-gradient(90deg, #E6C36A 0%, #F6E3A1 50%, #7FDCE0 80%, #E6C36A 100%)',
          }}
        />
      </div>
    </div>
  );
};
