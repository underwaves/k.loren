import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Lock, RefreshCw, Sparkles } from 'lucide-react';
import type { PublicQueueResponse } from '../types/api';
import { LoadingScreen } from '../components/effects/LoadingScreen';
import { HeaderCard } from '../components/public/HeaderCard';
import { StatsSection } from '../components/public/StatsSection';
import { FilterTabKey, QueueFilterBar } from '../components/public/QueueFilterBar';
import { QueueCard } from '../components/public/QueueCard';
import { ContactSection } from '../components/public/ContactSection';
import { FloatingNav } from '../components/public/FloatingNav';
import { SleepingSheepSvg } from '../components/svg/SheepIllustration';

const DEFAULT_DATA: PublicQueueResponse = {
  settings: {
    shop_name: 'LORENTZX',
    queue_name: 'LORENTZX',
    mascot_url: '',
    announcement:
      'ยินดีต้อนรับสู่หอดูดาวแห่งความฝัน เช็คสถานะคิวคอมมิชชันและงานคัสตอมได้ที่นี่เลยนะคะ ✦',
    shop_state: 'open',
    next_queue_date: '9 DEC 2026',
    facebook_name: 'Loren Tzx',
    facebook_url: 'https://www.facebook.com/search/top?q=Loren%20Tzx',
    instagram_name: 'lorentzx_pi3.14',
    instagram_url: 'https://www.instagram.com/lorentzx_pi3.14/',
    date_format: 'dd/mm/yy_be',
    updated_at: '',
  },
  statuses: [],
  work_types: [],
  queues: [],
  stats: {
    active_count: 0,
    waiting_count: 0,
    in_progress_count: 0,
    done_count: 0,
    total_count: 0,
    overall_progress: 0,
  },
  r2_available: true,
};

/**
 * หน้าลูกค้า ("/")
 * - แสดง LoadingScreen อย่างน้อย 1.2 วินาทีหรือจนข้อมูลโหลดเสร็จ
 * - อัปเดตข้อมูลอัตโนมัติด้วย polling ทุก 15 วินาที (หยุดเมื่อแท็บไม่ได้เปิดอยู่)
 */
export const CustomerPage: React.FC<{ onNavigateAdmin: () => void }> = ({
  onNavigateAdmin,
}) => {
  const [data, setData] = useState<PublicQueueResponse>(DEFAULT_DATA);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [minDelayPassed, setMinDelayPassed] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTabKey>('all');
  const [listCollapsed, setListCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState<'home' | 'queues' | 'contact'>('home');
  const mountedRef = useRef(true);

  const fetchQueueData = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsRefreshing(true);
    try {
      const res = await fetch('/api/public/queue', {
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const json = (await res.json()) as PublicQueueResponse;
        if (mountedRef.current) {
          setData(json);
        }
      }
    } catch {
      // ignore transient network errors during background polling
    } finally {
      if (mountedRef.current) {
        setInitialLoaded(true);
        setIsRefreshing(false);
      }
    }
  }, []);

  // โหลดครั้งแรก + จับเวลาขั้นต่ำ 1.2 วินาทีสำหรับหน้าโหลด
  useEffect(() => {
    mountedRef.current = true;
    fetchQueueData(false);
    const timer = window.setTimeout(() => {
      if (mountedRef.current) setMinDelayPassed(true);
    }, 1250);

    return () => {
      mountedRef.current = false;
      window.clearTimeout(timer);
    };
  }, [fetchQueueData]);

  // ระบบ Polling ทุก 15 วินาที (ทำงานเฉพาะเมื่อแท็บเปิดอยู่)
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchQueueData(true);
      }
    }, 15000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchQueueData(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchQueueData]);

  // คำนวณจำนวนคิวในแต่ละแท็บ
  const tabCounts = useMemo(() => {
    const q = data.queues;
    return {
      all: q.length,
      waiting: q.filter((item) => item.status_filter_group === 'waiting').length,
      in_progress: q.filter((item) => item.status_filter_group === 'in_progress').length,
      done: q.filter((item) => item.status_filter_group === 'done').length,
    };
  }, [data.queues]);

  // กรองรายการคิวตามแท็บและคำค้นหา (ชื่อลูกค้า หรือ เลขคิว หรือ ประเภทงาน)
  const filteredQueues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return data.queues.filter((item) => {
      if (activeTab !== 'all' && item.status_filter_group !== activeTab) {
        return false;
      }
      if (!query) return true;
      const matchName = item.customer_display_name.toLowerCase().includes(query);
      const matchNo = item.queue_no.toLowerCase().includes(query);
      const matchType = (item.work_type_name || '').toLowerCase().includes(query);
      const matchDetail = (item.detail || '').toLowerCase().includes(query);
      return matchName || matchNo || matchType || matchDetail;
    });
  }, [data.queues, activeTab, searchQuery]);

  const showLoadingScreen = !initialLoaded || !minDelayPassed;

  return (
    <>
      <LoadingScreen visible={showLoadingScreen} shopName={data.settings.shop_name} />

      <div className="relative z-10 max-w-2xl mx-auto px-4 pt-5 pb-28 space-y-5">
        {/* 1. การ์ดหัวเว็บและกรอบรูปมาสคอต */}
        <HeaderCard settings={data.settings} />

        {/* 2. การ์ดสถิติ */}
        <StatsSection settings={data.settings} stats={data.stats} />

        {/* 3 & 4. ช่องค้นหาและแท็บกรองสถานะ */}
        <QueueFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          counts={tabCounts}
        />

        {/* 5. หัวข้อรายการคิวพับ/ขยายได้ (ตามโครง TODAY'S TASK v ในรูป A) */}
        <section aria-label="รายการคิวคอมมิชชัน" className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => setListCollapsed((prev) => !prev)}
              aria-expanded={!listCollapsed}
              className="inline-flex items-center gap-2 text-sm md:text-base font-heading font-semibold tracking-wider uppercase text-[#F6E3A1] hover:text-[#7FDCE0] transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#E6C36A]" />
              <span>TODAY&apos;S TASK · รายการคิว ({filteredQueues.length})</span>
              <ChevronDown
                className={`w-4 h-4 text-[#E6C36A] transition-transform duration-200 ${
                  listCollapsed ? '-rotate-90' : 'rotate-0'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => fetchQueueData(false)}
              title="รีเฟรชข้อมูลคิว"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs text-[#9AA8CC] hover:text-[#F6E3A1] bg-[#0B1030]/60 border border-[#E6C36A]/25 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#7FDCE0]' : ''}`} />
              <span>อัปเดตอัตโนมัติ</span>
            </button>
          </div>

          {!listCollapsed && (
            <div className="space-y-3">
              {filteredQueues.length > 0 ? (
                filteredQueues.map((item) => (
                  <QueueCard
                    key={item.id}
                    item={item}
                    dateFormat={data.settings.date_format}
                  />
                ))
              ) : (
                /* 8. Empty State น่ารัก (แกะนอนหลับใต้ดาว) */
                <div className="mystic-card-subtle rounded-3xl p-8 text-center flex flex-col items-center justify-center">
                  <SleepingSheepSvg className="w-36 h-28 mb-2" />
                  <h3 className="text-base font-heading font-medium text-[#F6E3A1]">
                    {searchQuery
                      ? 'ไม่พบคิวที่คุณค้นหาในหมวดนี้'
                      : 'ยังไม่มีรายการคิวในหมวดนี้'}
                  </h3>
                  <p className="mt-1 text-xs text-[#9AA8CC] max-w-xs">
                    {searchQuery
                      ? 'ลองตรวจสอบตัวสะกดชื่อลูกค้า หรือเลขคิวใหม่อีกครั้งนะคะ ✦'
                      : 'น้องแกะกำลังนอนหลับฝันดีใต้หมู่ดาว รอรับคิวใหม่อยู่นะคะ ✦'}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 6. ส่วนติดต่อ Facebook / Instagram */}
        <ContactSection settings={data.settings} />

        {/* ส่วนท้ายเว็บ + ปุ่มเข้าหลังบ้านสำหรับเจ้าของร้าน */}
        <footer className="pt-2 pb-4 text-center text-xs text-[#9AA8CC] flex flex-col items-center gap-2">
          <p>
            ✦ {data.settings.shop_name} Commission Queue · อัปเดตสถานะอัตโนมัติทุก 15 วินาที ✦
          </p>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] text-[#9AA8CC] hover:text-[#F6E3A1] bg-[#0B1030]/50 border border-[#E6C36A]/20 hover:border-[#E6C36A]/50 transition-all cursor-pointer"
          >
            <Lock className="w-3 h-3" />
            <span>สำหรับเจ้าของร้าน (Admin)</span>
          </button>
        </footer>
      </div>

      {/* 7. แถบเมนูลอยด้านล่าง */}
      <FloatingNav
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />
    </>
  );
};
