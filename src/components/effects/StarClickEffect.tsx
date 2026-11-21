import React, { useEffect, useState } from 'react';

interface StarParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  rotation: number;
  color: string;
}

const STAR_COLORS = ['#F6E3A1', '#E6C36A', '#7FDCE0', '#B9A6F0', '#FFF9E6'];
const MAX_PARTICLES = 35;

/**
 * ข้อ 4D: ดาวเด้งตอนคลิก/แตะ
 * ทุกครั้งที่แตะที่ใดก็ได้ มีดาวทอง 4–7 ดวงกระจายจากจุดแตะแล้วจางหาย
 * pointer-events: none ไม่ขวางการกดปุ่ม ลื่นบนมือถือ และเคารพ prefers-reduced-motion
 */
export const StarClickEffect: React.FC = () => {
  const [particles, setParticles] = useState<StarParticle[]>([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let nextId = 1;

    const handlePointerDown = (e: PointerEvent) => {
      // สุ่มจำนวนดาว 4 ถึง 7 ดวง
      const count = 4 + Math.floor(Math.random() * 4);
      const created: StarParticle[] = [];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.65;
        const distance = 24 + Math.random() * 44;
        created.push({
          id: nextId++,
          x: e.clientX,
          y: e.clientY,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance - 12, // เด้งขึ้นเล็กน้อย
          size: 11 + Math.floor(Math.random() * 10),
          rotation: Math.floor(Math.random() * 180),
          color: STAR_COLORS[i % STAR_COLORS.length],
        });
      }

      setParticles((prev) => [...prev.slice(-(MAX_PARTICLES - count)), ...created]);

      const createdIds = new Set(created.map((p) => p.id));
      window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !createdIds.has(p.id)));
      }, 680);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  if (particles.length === 0) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden"
      aria-hidden="true"
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute inline-block select-none"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            transform: 'translate(-50%, -50%)',
            animation: 'star-burst-fade 660ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
            ['--dx' as string]: `${p.dx}px`,
            ['--dy' as string]: `${p.dy}px`,
            ['--rot' as string]: `${p.rotation}deg`,
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full drop-shadow-[0_0_6px_rgba(246,227,161,0.8)]">
            <path
              d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
              fill={p.color}
            />
          </svg>
        </span>
      ))}
      <style>{`
        @keyframes star-burst-fade {
          0% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(0.4) rotate(0deg);
          }
          55% {
            opacity: 0.95;
            transform: translate(calc(-50% + var(--dx) * 0.8), calc(-50% + var(--dy) * 0.8)) scale(1.1) rotate(var(--rot));
          }
          100% {
            opacity: 0;
            transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0.25) rotate(calc(var(--rot) * 1.5));
          }
        }
      `}</style>
    </div>
  );
};
