import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Telescope, X } from 'lucide-react';

export type FilterTabKey = 'all' | 'waiting' | 'in_progress' | 'done';

interface QueueFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  activeTab: FilterTabKey;
  onTabChange: (tab: FilterTabKey) => void;
  counts: {
    all: number;
    waiting: number;
    in_progress: number;
    done: number;
  };
}

/**
 * ไอคอนเฟสพระจันทร์สำหรับชิปตัวกรอง (ข้อ 7):
 * - ทั้งหมด: วงโคจรดาว
 * - รอคิว: จันทร์ดับ (New Moon)
 * - กำลังทำ: ครึ่งดวง (Half Moon)
 * - เสร็จแล้ว: เต็มดวง (Full Moon)
 */
const MoonPhaseIcon: React.FC<{ phase: FilterTabKey }> = ({ phase }) => {
  if (phase === 'waiting') {
    // จันทร์ดับ (New Moon)
    return (
      <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="7" fill="#0B1030" stroke="#B9A6F0" strokeWidth="1.6" />
        <circle cx="10" cy="10" r="5" stroke="#E6C36A" strokeWidth="0.6" strokeDasharray="2 2" />
      </svg>
    );
  }
  if (phase === 'in_progress') {
    // ครึ่งดวง (Half Moon)
    return (
      <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="7" fill="#0B1030" stroke="#7FDCE0" strokeWidth="1.5" />
        <path d="M10 3 A 7 7 0 0 1 10 17 Z" fill="#F6E3A1" />
      </svg>
    );
  }
  if (phase === 'done') {
    // เต็มดวง (Full Moon)
    return (
      <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
        <circle
          cx="10"
          cy="10"
          r="7"
          fill="#F6E3A1"
          stroke="#8FD3C0"
          strokeWidth="1.5"
        />
        <circle cx="8" cy="8" r="1.3" fill="#E6C36A" opacity="0.6" />
        <circle cx="12.5" cy="11.5" r="1.6" fill="#E6C36A" opacity="0.6" />
      </svg>
    );
  }
  // ทั้งหมด (กลุ่มดาววงโคจร)
  return (
    <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="7" stroke="#E6C36A" strokeWidth="1.2" strokeDasharray="2 2" />
      <path d="M10 4 L11.5 8.5 L16 10 L11.5 11.5 L10 16 L8.5 11.5 L4 10 L8.5 8.5 Z" fill="#F6E3A1" />
    </svg>
  );
};

/**
 * โครงหน้าใหม่ ข้อ 7:
 * - ชิปเลื่อนแนวนอนด้วยไอคอนเฟสพระจันทร์ (รอคิว=จันทร์ดับ, กำลังทำ=ครึ่งดวง, เสร็จ=เต็มดวง) + "ทั้งหมด"
 * - ค้นหา: ปุ่มกล้องดูดาวลอยที่กดแล้วเปิดช่องค้นหาด้วยชื่อ/เลขคิว (แทนช่องค้นหากว้างด้านบน)
 */
export const QueueFilterBar: React.FC<QueueFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  searchOpen,
  onToggleSearch,
  activeTab,
  onTabChange,
  counts,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [searchOpen]);

  const tabs: {
    key: FilterTabKey;
    label: string;
    moonDesc: string;
    count: number;
    accent: string;
  }[] = [
    { key: 'all', label: 'ทั้งหมด', moonDesc: 'ทุกเฟส', count: counts.all, accent: '#F6E3A1' },
    { key: 'waiting', label: 'รอคิว', moonDesc: 'จันทร์ดับ', count: counts.waiting, accent: '#B9A6F0' },
    { key: 'in_progress', label: 'กำลังทำ', moonDesc: 'ครึ่งดวง', count: counts.in_progress, accent: '#7FDCE0' },
    { key: 'done', label: 'เสร็จแล้ว', moonDesc: 'เต็มดวง', count: counts.done, accent: '#8FD3C0' },
  ];

  const isSearchVisible = searchOpen || Boolean(searchQuery.trim());

  return (
    <div id="section-queues" className="space-y-3 scroll-mt-4">
      {/* แถวชิปเฟสพระจันทร์เลื่อนแนวนอน + ปุ่มกล้องดูดาวเปิดค้นหา */}
      <div className="flex items-center justify-between gap-2">
        <div
          className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar"
          role="tablist"
          aria-label="กรองคิวตามเฟสพระจันทร์"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.key)}
                title={`${tab.label} (${tab.moonDesc})`}
                className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-sm font-heading transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-gradient-to-r from-[#1B2A5C] to-[#243875] text-[#F6E3A1] border-[#E6C36A] shadow-[0_0_16px_rgba(230,195,106,0.28)]'
                    : 'bg-[#0B1030]/70 text-[#D3DCF2] border-[#E6C36A]/25 hover:border-[#E6C36A]/55 hover:text-[#F8F5EE]'
                }`}
              >
                <MoonPhaseIcon phase={tab.key} />
                <span>{tab.label}</span>
                <span
                  className="status-chip px-1.5 py-0.2 rounded-full text-[11px] font-semibold bg-[#0B1030]/75 border border-transparent"
                  style={{
                    ['--chip-color' as string]: tab.accent,
                    color: tab.accent,
                  }}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* ปุ่มกล้องดูดาวสำหรับกดเปิดช่องค้นหา */}
        <button
          type="button"
          onClick={onToggleSearch}
          aria-expanded={isSearchVisible}
          aria-label="เปิดกล้องดูดาวค้นหาคิว"
          title="ส่องกล้องดูดาวค้นหาชื่อลูกค้าหรือเลขคิว"
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-heading border transition-all cursor-pointer ${
            isSearchVisible
              ? 'bg-[#E6C36A] text-[#0B1030] border-[#F6E3A1] font-semibold shadow-[0_0_14px_rgba(230,195,106,0.45)]'
              : 'bg-[#131D47]/90 text-[#F6E3A1] border-[#E6C36A]/45 hover:border-[#F6E3A1]'
          }`}
        >
          <Telescope className="w-4 h-4" />
          <span className="hidden sm:inline">ส่องหาคิว</span>
        </button>
      </div>

      {/* ช่องค้นหาที่เปิดออกเมื่อกดปุ่มกล้องดูดาวหรือปุ่มดาวกลางแถบเมนูล่าง */}
      <AnimatePresence initial={false}>
        {isSearchVisible && (
          <motion.div
            key="telescope-search-drawer"
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="relative pt-1">
              <Search className="w-4 h-4 text-[#E6C36A] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="ส่องกล้องค้นหาชื่อลูกค้า หรือ เลขคิว (เช่น 01, ลูน่า)..."
                aria-label="ค้นหาคิวด้วยชื่อลูกค้าหรือเลขคิว"
                className="w-full pl-11 pr-20 py-3 rounded-2xl bg-[#131D47]/95 border border-[#E6C36A]/55 text-sm text-[#F8F5EE] placeholder-[#9AA8CC] focus:outline-none focus:border-[#F6E3A1] focus:ring-2 focus:ring-[#E6C36A]/25 shadow-[0_8px_24px_rgba(5,8,26,0.75)]"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="ล้างคำค้นหา"
                    className="px-2 py-1 rounded-lg text-[11px] text-[#F6E3A1] hover:bg-[#1B2A5C] transition-colors cursor-pointer"
                  >
                    ล้าง
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    if (searchOpen) onToggleSearch();
                  }}
                  aria-label="ปิดช่องค้นหา"
                  className="p-1.5 rounded-full text-[#9AA8CC] hover:text-[#F6E3A1] hover:bg-[#1B2A5C] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ปุ่มกล้องดูดาวลอยมุมขวาล่าง (Floating Telescope Action Button) */}
      <button
        type="button"
        onClick={() => {
          if (!searchOpen) onToggleSearch();
          const el = document.getElementById('section-queues');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        aria-label="ปุ่มกล้องดูดาวลอยค้นหาคิว"
        title="ส่องกล้องดูดาวค้นหาคิว"
        className="fixed right-4 bottom-20 z-30 w-12 h-12 rounded-full bg-gradient-to-br from-[#1B2A5C] to-[#0B1030] border-2 border-[#E6C36A] text-[#F6E3A1] shadow-[0_6px_20px_rgba(5,8,26,0.85),0_0_15px_rgba(230,195,106,0.35)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
      >
        <Telescope className="w-5 h-5" />
      </button>
    </div>
  );
};
