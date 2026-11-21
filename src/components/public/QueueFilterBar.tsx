import React from 'react';
import { Search, X } from 'lucide-react';

export type FilterTabKey = 'all' | 'waiting' | 'in_progress' | 'done';

interface QueueFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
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
 * ข้อ 5.3 & 5.4: ช่องค้นหาด้วยชื่อลูกค้าหรือเลขคิว + แท็บกรอง (ทั้งหมด / รอคิว / กำลังทำ / เสร็จแล้ว)
 */
export const QueueFilterBar: React.FC<QueueFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  counts,
}) => {
  const tabs: { key: FilterTabKey; label: string; count: number; accent: string }[] = [
    { key: 'all', label: 'ทั้งหมด', count: counts.all, accent: '#F6E3A1' },
    { key: 'waiting', label: 'รอคิว', count: counts.waiting, accent: '#B9A6F0' },
    { key: 'in_progress', label: 'กำลังทำ', count: counts.in_progress, accent: '#7FDCE0' },
    { key: 'done', label: 'เสร็จแล้ว', count: counts.done, accent: '#8FD3C0' },
  ];

  return (
    <div id="section-queues" className="space-y-3">
      {/* ช่องค้นหาชื่อลูกค้าหรือเลขคิว */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#E6C36A] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ค้นหาด้วยชื่อลูกค้า หรือ เลขคิว (เช่น 01, ลูน่า)..."
          aria-label="ค้นหาคิวด้วยชื่อลูกค้าหรือเลขคิว"
          className="w-full pl-11 pr-10 py-3 rounded-2xl bg-[#131D47]/85 border border-[#E6C36A]/35 text-sm text-[#F8F5EE] placeholder-[#9AA8CC] focus:outline-none focus:border-[#F6E3A1] focus:ring-2 focus:ring-[#E6C36A]/25 transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="ล้างคำค้นหา"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#9AA8CC] hover:text-[#F6E3A1] hover:bg-[#1B2A5C] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* แท็บกรอง 4 สถานะหลัก */}
      <div
        className="grid grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#0B1030]/75 border border-[#E6C36A]/25"
        role="tablist"
        aria-label="กรองรายการคิวตามสถานะ"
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
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 rounded-xl text-xs md:text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-b from-[#1B2A5C] to-[#131D47] text-[#F6E3A1] border border-[#E6C36A]/55 shadow-[0_0_14px_rgba(230,195,106,0.2)]'
                  : 'text-[#D3DCF2] hover:text-[#F8F5EE] hover:bg-[#131D47]/50 border border-transparent'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className="px-1.5 py-0.2 rounded-full text-[11px] font-semibold"
                style={{
                  backgroundColor: isActive ? 'rgba(11, 16, 48, 0.7)' : 'rgba(27, 42, 92, 0.5)',
                  color: tab.accent,
                }}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
