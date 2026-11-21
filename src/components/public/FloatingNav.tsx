import React from 'react';
import { Home, ListOrdered, MessageCircleHeart } from 'lucide-react';

interface FloatingNavProps {
  activeSection: 'home' | 'queues' | 'contact';
  onSelectSection: (section: 'home' | 'queues' | 'contact') => void;
}

/**
 * ข้อ 5.7: แถบเมนูลอยด้านล่าง (หน้าหลัก / รายการคิว / ติดต่อ)
 * โครงเลย์เอาต์ลอยด้านล่างตามรูป A แต่ใช้ดีไซน์ glass ขอบทองตามรูป B
 */
export const FloatingNav: React.FC<FloatingNavProps> = ({
  activeSection,
  onSelectSection,
}) => {
  const navItems: {
    key: 'home' | 'queues' | 'contact';
    label: string;
    targetId: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'home',
      label: 'หน้าหลัก',
      targetId: 'section-home',
      icon: <Home className="w-4 h-4" />,
    },
    {
      key: 'queues',
      label: 'รายการคิว',
      targetId: 'section-queues',
      icon: <ListOrdered className="w-4 h-4" />,
    },
    {
      key: 'contact',
      label: 'ติดต่อ',
      targetId: 'section-contact',
      icon: <MessageCircleHeart className="w-4 h-4" />,
    },
  ];

  const handleClick = (item: (typeof navItems)[number]) => {
    onSelectSection(item.key);
    const el = document.getElementById(item.targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="แถบเมนูหลักด้านล่าง"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-sm"
    >
      <div className="mystic-card rounded-full p-1.5 flex items-center justify-between border border-[#E6C36A]/45 shadow-[0_10px_30px_rgba(5,8,26,0.85)]">
        {navItems.map((item) => {
          const isActive = activeSection === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleClick(item)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full text-xs font-heading font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-[#E6C36A] to-[#F6E3A1] text-[#0B1030] font-semibold shadow-[0_0_16px_rgba(230,195,106,0.45)]'
                  : 'text-[#D3DCF2] hover:text-[#F6E3A1] hover:bg-[#1B2A5C]/50'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
