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
 * โครงหน้าใหม่ ข้อ 5 (หลอดสถานะเส้นทองบาง + หมุดดาว 5 ดวง + แกะวิ่งตาม %):
 * - เส้นทองบางที่มีดาว 5 ดวงเป็นหมุดขั้นตอน
 * - ขั้นตอนดึงจากข้อมูล statuses ที่แก้ไขได้ในหลังบ้าน (ไม่ฮาร์ดโค้ด)
 * - แกะ SVG วิ่งไปตามเส้นตาม %
 * - ดาวที่ผ่านแล้วสว่างขึ้น
 * - สถานะ "กำลังทำ" มีประกายดาวขยับเบาๆ
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = '#E6C36A',
  isAnimated = false,
  statuses = [],
  showStepLabels = true,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(progress || 0)));

  // ดึงหมุดขั้นตอนจากตาราง statuses ในฐานข้อมูล (กรองเฉพาะสถานะในสายงานหลัก ไม่เอาพักงาน/ยกเลิก)
  const workflowStatuses = statuses
    .filter((s) => s.filter_group !== 'other')
    .sort((a, b) => a.sort_order - b.sort_order);

  // ใช้สูงสุด 5 หมุดดาวตามลำดับสถานะในฐานข้อมูล
  const milestoneSteps =
    workflowStatuses.length >= 2
      ? workflowStatuses.slice(0, 5).map((s) => s.name)
      : statuses.slice(0, 5).map((s) => s.name);

  const stepCount = Math.max(2, milestoneSteps.length || 5);
  const starPositions = Array.from({ length: stepCount }).map((_, idx) =>
    Math.round((idx / (stepCount - 1)) * 100)
  );

  return (
    <div className="relative w-full pt-4 pb-1 select-none">
      {/* เส้นทองบางและหมุดดาว 5 ดวง */}
      <div
        className="relative w-full h-5 flex items-center"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`ความคืบหน้า ${clamped}%`}
      >
        {/* เส้นฐานสีทองจาง */}
        <div className="w-full h-[2.5px] rounded-full bg-[#E6C36A]/25 relative overflow-hidden">
          {/* เส้นทองที่เติมสว่างตาม % */}
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${
              isAnimated ? 'animate-shimmer' : ''
            }`}
            style={{
              width: `${clamped}%`,
              background: isAnimated
                ? `linear-gradient(90deg, #E6C36A 0%, #F6E3A1 45%, ${color} 75%, #F6E3A1 100%)`
                : `linear-gradient(90deg, #E6C36A 0%, #F6E3A1 70%, ${color} 100%)`,
              boxShadow: '0 0 10px rgba(246, 227, 161, 0.75)',
            }}
          />
        </div>

        {/* ประกายดาววิ่งเบาๆ บนเส้นเมื่ออยู่ในสถานะ "กำลังทำ" */}
        {isAnimated && (
          <div
            className="absolute top-1/2 -translate-y-1/2 pointer-events-none transition-all duration-700"
            style={{
              left: `${Math.max(4, Math.min(96, clamped - 4))}%`,
            }}
            aria-hidden="true"
          >
            <span className="block w-2.5 h-2.5 rounded-full bg-[#7FDCE0] blur-[2px] animate-ping opacity-75" />
          </div>
        )}

        {/* หมุดดาว 5 ดวงตามขั้นตอน */}
        {starPositions.map((pos, idx) => {
          const isPassed = clamped >= pos;
          const isCurrent =
            clamped >= pos &&
            (idx === starPositions.length - 1 || clamped < starPositions[idx + 1]);

          return (
            <div
              key={idx}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none transition-transform duration-500"
              style={{ left: `${pos}%` }}
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                className={`transition-all duration-500 ${
                  isCurrent
                    ? 'w-4 h-4 scale-110 drop-shadow-[0_0_8px_rgba(246,227,161,0.95)]'
                    : isPassed
                    ? 'w-3.5 h-3.5 drop-shadow-[0_0_6px_rgba(230,195,106,0.8)]'
                    : 'w-3 h-3 opacity-45'
                }`}
                fill="none"
              >
                <path
                  d="M12 1.5 L14.6 9.4 L22.5 12 L14.6 14.6 L12 22.5 L9.4 14.6 L1.5 12 L9.4 9.4 Z"
                  fill={isPassed ? '#F6E3A1' : '#0B1030'}
                  stroke="#E6C36A"
                  strokeWidth="1.8"
                />
              </svg>
            </div>
          );
        })}

        {/* แกะ SVG วิ่งไปตามเส้นตาม % */}
        <div
          className="absolute -top-3.5 transition-all duration-700 ease-out pointer-events-none z-10"
          style={{
            left: `clamp(12px, ${clamped}%, calc(100% - 14px))`,
            transform: 'translateX(-50%)',
          }}
          aria-hidden="true"
        >
          <div className="animate-gentle-bob drop-shadow-[0_2px_8px_rgba(11,16,48,0.9)]">
            <MiniSheepRunnerSvg className="w-7 h-6" />
          </div>
        </div>
      </div>

      {/* ป้ายชื่อขั้นตอนจากฐานข้อมูลใต้หมุดดาว */}
      {showStepLabels && milestoneSteps.length > 0 && (
        <div className="mt-1.5 flex items-center justify-between text-[10px] leading-tight">
          {milestoneSteps.map((stepName, idx) => {
            const pos = starPositions[idx] ?? 0;
            const isPassed = clamped >= pos;
            return (
              <span
                key={`${stepName}-${idx}`}
                className={`truncate max-w-[68px] sm:max-w-[90px] transition-colors ${
                  isPassed
                    ? 'text-[#F6E3A1] font-medium'
                    : 'text-[#9AA8CC]/65'
                } ${
                  idx === 0
                    ? 'text-left'
                    : idx === milestoneSteps.length - 1
                    ? 'text-right'
                    : 'text-center'
                }`}
              >
                {stepName}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};
