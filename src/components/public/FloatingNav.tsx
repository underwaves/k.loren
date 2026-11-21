import React from 'react';
import { Compass, Home, MessageCircleHeart, Sparkles } from 'lucide-react';

interface FloatingNavProps {
  activeSection: 'home' | 'queues' | 'contact';
  onSelectSection: (section: 'home' | 'queues' | 'contact') => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
}

/**
 * โครงหน้าใหม่ ข้อ 8 (เมนูล่าง):
 * - แถบเต็มความกว้างติดขอบล่าง (ห้ามใช้แคปซูลลอย)
 * - มีปุ่มดาวกลางหน้าเป็นปุ่มเปิดค้นหา
 * - ซ้าย-ขวาเป็น หน้าหลัก / รายการคิว / ติดต่อ
 */
export const FloatingNav: React.FC<FloatingNavProps> = ({
  activeSection,
  onSelectSection,
  searchOpen,
  onToggleSearch,
}) => {
  const scrollToSection = (
    key: 'home' | 'queues' | 'contact',
    targetId: string
  ) => {
    onSelectSection(key);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStarSearchClick = () => {
    onToggleSearch();
    onSelectSection('queues');
    const el = document.getElementById('section-queues');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="แถบเมนูหอดูดาวติดขอบล่าง"
      className="fixed bottom-0 inset-x-0 z-40 w-full bg-[#080C26]/95 backdrop-blur-lg border-t border-[#E6C36A]/40 shadow-[0_-8px_28px_rgba(5,8,26,0.9)]"
    >
      <div className="max-w-5xl mx-auto px-2 sm:px-6 h-16 grid grid-cols-5 items-center">
        {/* ซ้าย 1: หน้าหลัก */}
        <button
          type="button"
          onClick={() => scrollToSection('home', 'section-home')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-heading transition-colors cursor-pointer ${
            activeSection === 'home'
              ? 'text-[#F6E3A1]'
              : 'text-[#9AA8CC] hover:text-[#D3DCF2]'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>หน้าหลัก</span>
        </button>

        {/* ซ้าย 2: รายการคิว (แผนที่ดาวคิว) */}
        <button
          type="button"
          onClick={() => scrollToSection('queues', 'section-queues')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-heading transition-colors cursor-pointer ${
            activeSection === 'queues'
              ? 'text-[#F6E3A1]'
              : 'text-[#9AA8CC] hover:text-[#D3DCF2]'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>รายการคิว</span>
        </button>

        {/* ตรงกลาง: ปุ่มดาวทองขนาดใหญ่สำหรับเปิดช่องค้นหา */}
        <div className="flex flex-col items-center justify-center relative">
          <button
            type="button"
            onClick={handleStarSearchClick}
            aria-label="ค้นหาคิวด้วยชื่อหรือเลขคิว"
            className={`-mt-6 w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer shadow-[0_0_24px_rgba(230,195,106,0.5)] ${
              searchOpen
                ? 'bg-gradient-to-b from-[#FFF3C4] to-[#E6C36A] text-[#0B1030] border-white scale-105'
                : 'bg-gradient-to-b from-[#E6C36A] via-[#D4AE52] to-[#9A7522] text-[#0B1030] border-[#F6E3A1] hover:scale-105'
            }`}
          >
            <svg viewBox="0 0 28 28" className="w-7 h-7" fill="none" aria-hidden="true">
              <path
                d="M14 1.5 L17.2 10.8 L26.5 14 L17.2 17.2 L14 26.5 L10.8 17.2 L1.5 14 L10.8 10.8 Z"
                fill="currentColor"
              />
              <circle cx="14" cy="14" r="2.5" fill="#FFFDF7" />
            </svg>
          </button>
          <span className="mt-0.5 text-[10px] font-heading text-[#F6E3A1]">
            ค้นหาดาว
          </span>
        </div>

        {/* ขวา 1: กำลังวาด */}
        <button
          type="button"
          onClick={() => {
            onSelectSection('queues');
            const el =
              document.getElementById('section-active-spotlight') ||
              document.getElementById('section-queues');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className="flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-heading text-[#9AA8CC] hover:text-[#7FDCE0] transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>กำลังวาด</span>
        </button>

        {/* ขวา 2: ติดต่อ */}
        <button
          type="button"
          onClick={() => scrollToSection('contact', 'section-contact')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-heading transition-colors cursor-pointer ${
            activeSection === 'contact'
              ? 'text-[#F6E3A1]'
              : 'text-[#9AA8CC] hover:text-[#D3DCF2]'
          }`}
        >
          <MessageCircleHeart className="w-4 h-4" />
          <span>ติดต่อ</span>
        </button>
      </div>
    </nav>
  );
};
