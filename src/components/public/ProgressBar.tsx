import React from 'react';
import type { StatusItem } from '../../types/api';
import { MiniSheepRunnerSvg } from '../svg/SheepIllustration';

interface ProgressBarProps {
  progress: number;
  color?: string;
  isAnimated?: boolean;
  statuses?: StatusItem[];
  showStepLabels?: boolean;
}

/**
 * หลอดสถานะเปอร์เซ็นต์ 0–100% แบบแคปซูลเรืองแสงพร้อมน้องแกะและดาวทองวิ่งนำที่ปลายหลอด
 * - สถานะ "กำลังทำ" มี shimmer/ประกายดาวไหลเบาๆ
 * - ตอนค่าเปลี่ยน animate แบบ ease นุ่มๆ
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = '#7FDCE0',
  isAnimated = false,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(progress || 0)));

  return (
    <div className="relative w-full pt-2 pb-1 select-none">
      {/* รางหลอดสถานะ */}
      <div
        className="relative w-full h-3.5 rounded-full bg-[#0B1030]/90 border border-[#E6C36A]/35 overflow-hidden p-0.5 shadow-inner"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`ความคืบหน้า ${clamped}%`}
      >
        {/* แถบสีความคืบหน้า */}
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out relative ${
            isAnimated ? 'animate-shimmer' : ''
          }`}
          style={{
            width: `${Math.max(clamped, 4)}%`,
            background: isAnimated
              ? `linear-gradient(90deg, ${color} 0%, #F6E3A1 50%, ${color} 100%)`
              : `linear-gradient(90deg, ${color}CC 0%, ${color} 65%, #F6E3A1 100%)`,
            boxShadow: `0 0 12px ${color}66`,
          }}
        />
      </div>

      {/* ไอคอนแกะน้อยและดาวทองวิ่งนำที่ปลายหลอด */}
      <div
        className="absolute top-0 -translate-y-1 transition-all duration-700 ease-out pointer-events-none"
        style={{
          left: `clamp(12px, ${clamped}%, calc(100% - 16px))`,
          transform: 'translateX(-50%)',
        }}
        aria-hidden="true"
      >
        <div className="animate-gentle-bob drop-shadow-[0_2px_6px_rgba(11,16,48,0.85)]">
          <MiniSheepRunnerSvg className="w-7 h-6" />
        </div>
      </div>
    </div>
  );
};
