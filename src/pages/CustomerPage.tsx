import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Compass, Lock, Moon, RefreshCw, Sparkles, Sun } from 'lucide-react';
import type { PublicQueueResponse } from '../types/api';
import { LoadingScreen } from '../components/effects/LoadingScreen';
import { HeaderCard } from '../components/public/HeaderCard';
import { StatsSection } from '../components/public/StatsSection';
import { FilterTabKey, QueueFilterBar } from '../components/public/QueueFilterBar';
import { FeaturedActiveCard, QueueCard } from '../components/public/QueueCard';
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
 * หน้าลูกค้า ("/") — โครงหน้าใหม่ธีม "หอดูดาว" (Celestial Observatory)
 * - เดสก์ท็อป (≥1024px): 2 คอลัมน์ (ซ้าย sticky: หัวเว็บซุ้มโค้งสมมาตร + วงแหวนสถิติวงเดียว + ป้ายห้อยคิวว่างถัดไป | ขวาเลื่อนได้: กำลังวาดอยู่ตอนนี้ + แผนที่ดาวคิว)
 * - มือถือ (<1024px): คอลัมน์เดียว
 */
export const CustomerPage: React.FC<{
  onNavigateAdmin: () => void;
  themeMode: 'night' | 'day';
  onToggleTheme: () => void;
}> = ({ onNavigateAdmin, themeMode, onToggleTheme }) => {
  const [data, setData] = useState<PublicQueueResponse>(DEFAULT_DATA);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [minDelayPassed, setMinDelayPassed] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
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

  // ระบบ Polling ทุก 15 วินาที (หยุดเมื่อแท็บไม่ได้เปิดอยู่)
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

  // จำนวนคิวในแต่ละเฟสพระจันทร์
  const tabCounts = useMemo(() => {
    const q = data.queues;
    return {
      all: q.length,
      waiting: q.filter((item) => item.status_filter_group === 'waiting').length,
      in_progress: q.filter((item) => item.status_filter_group === 'in_progress').length,
      done: q.filter((item) => item.status_filter_group === 'done').length,
    };
  }, [data.queues]);

  // ข้อ 4: งานที่กำลังทำ แสดงเป็นการ์ดเด่นขนาดใหญ่ด้านบนสุด ("กำลังวาดอยู่ตอนนี้")
  const activeSpotlightQueues = useMemo(() => {
    return data.queues.filter((item) => item.status_filter_group === 'in_progress');
  }, [data.queues]);

  // รายการคิวในเส้นกลุ่มดาวแนวตั้ง ("แผนที่ดาวคิว")
  // เมื่ออยู่ที่แท็บ "ทั้งหมด" และไม่ได้ค้นหา ให้แสดง "คิวอื่น" ที่ไม่ได้อยู่ใน "กำลังวาดอยู่ตอนนี้" เพื่อไม่ให้การ์ดซ้ำกัน
  const filteredConstellationQueues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return data.queues.filter((item) => {
      if (activeTab === 'all' && !query && item.status_filter_group === 'in_progress') {
        return false;
      }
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
      <LoadingScreen
        visible={showLoadingScreen}
        shopName={data.settings.shop_name}
        themeMode={themeMode}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-3 pb-28">
        {/* แถบปุ่มลัดมุมขวาบน: สลับโหมดกลางวันพาสเทล/กลางคืน + ปุ่มไปหน้าหลังบ้าน */}
        <div className="flex items-center justify-end gap-2 mb-1">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              themeMode === 'day' ? 'สลับเป็นโหมดกลางคืน' : 'สลับเป็นโหมดกลางวันพาสเทล'
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-heading text-[#F6E3A1] bg-[#131D47]/85 hover:bg-[#1B2A5C] border border-[#E6C36A]/45 shadow-[0_0_14px_rgba(230,195,106,0.2)] transition-all cursor-pointer"
          >
            {themeMode === 'day' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-[#B9A6F0]" />
                <span>โหมดกลางคืน</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-[#F6E3A1]" />
                <span>โหมดกลางวัน (พาสเทล)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onNavigateAdmin}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-heading text-[#F6E3A1] bg-[#131D47]/85 hover:bg-[#1B2A5C] border border-[#E6C36A]/45 shadow-[0_0_14px_rgba(230,195,106,0.2)] transition-all cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#E6C36A]" />
            <span>หลังบ้าน (Admin)</span>
          </button>
        </div>

        {/* ข้อ 9: เดสก์ท็อป (≥1024px) แบ่ง 2 คอลัมน์: ซ้ายเป็นหอดูดาวแบบ sticky | ขวาเป็นแผนที่ดาวคิวที่เลื่อนได้ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* คอลัมน์ซ้าย (Sticky บนเดสก์ท็อป): หัวเว็บฉากท้องฟ้าสมมาตร + วงแหวนสถิติวงเดียว + ป้ายห้อยคิวว่างถัดไป */}
          <aside className="lg:col-span-5 lg:sticky lg:top-4 self-start space-y-2">
            <HeaderCard settings={data.settings} />
            <StatsSection settings={data.settings} stats={data.stats} />
          </aside>

          {/* คอลัมน์ขวา (Scrollable): กำลังวาดอยู่ตอนนี้ + ตัวกรองเฟสพระจันทร์ + แผนที่ดาวคิว + ช่องทางติดต่อ */}
          <main className="lg:col-span-7 space-y-7 pt-2 lg:pt-4">
            {/* ข้อ 4: งานที่กำลังทำ — การ์ดเด่นขนาดใหญ่ด้านบนสุด หัวข้อ "กำลังวาดอยู่ตอนนี้" (เลื่อนแนวนอนได้เมื่อมีหลายงาน) */}
            {activeSpotlightQueues.length > 0 && (
              <section
                id="section-active-spotlight"
                aria-label="กำลังวาดอยู่ตอนนี้"
                className="space-y-3 scroll-mt-4"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#7FDCE0]" />
                    <h2 className="text-base sm:text-lg font-heading font-semibold tracking-wide text-[#F6E3A1] gold-glow-text">
                      กำลังวาดอยู่ตอนนี้
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-heading bg-[#7FDCE0]/15 border border-[#7FDCE0]/45 text-[#7FDCE0]">
                      {activeSpotlightQueues.length} งาน
                    </span>
                  </div>

                  {activeSpotlightQueues.length > 1 && (
                    <span className="text-[11px] text-[#9AA8CC]">
                      เลื่อนซ้าย-ขวาเพื่อดู ✦
                    </span>
                  )}
                </div>

                {/* ถ้ามีหลายงานให้เลื่อนแนวนอนได้ (Horizontal Snap Carousel) */}
                <div
                  className={
                    activeSpotlightQueues.length > 1
                      ? 'flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 -mx-1 px-1 no-scrollbar'
                      : 'space-y-4'
                  }
                >
                  {activeSpotlightQueues.map((item) => (
                    <div
                      key={item.id}
                      className={
                        activeSpotlightQueues.length > 1
                          ? 'min-w-[88%] sm:min-w-[82%] snap-center shrink-0'
                          : 'w-full'
                      }
                    >
                      <FeaturedActiveCard
                        item={item}
                        dateFormat={data.settings.date_format}
                        statuses={data.statuses}
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ข้อ 7: ตัวกรองชิปเฟสพระจันทร์แนวนอน + ปุ่มกล้องดูดาวเปิดช่องค้นหา */}
            <QueueFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              searchOpen={searchOpen}
              onToggleSearch={() => setSearchOpen((prev) => !prev)}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              counts={tabCounts}
            />

            {/* ข้อ 3 & ข้อ 10: รายการงานแบบเส้นกลุ่มดาวแนวตั้ง หัวข้อ "แผนที่ดาวคิว" */}
            <section aria-label="แผนที่ดาวคิว" className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => setListCollapsed((prev) => !prev)}
                  aria-expanded={!listCollapsed}
                  className="inline-flex items-center gap-2 text-base sm:text-lg font-heading font-semibold tracking-wide text-[#F6E3A1] hover:text-[#7FDCE0] transition-colors cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-[#E6C36A]" />
                  <span>แผนที่ดาวคิว ({filteredConstellationQueues.length})</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#E6C36A] transition-transform duration-200 ${
                      listCollapsed ? '-rotate-90' : 'rotate-0'
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => fetchQueueData(false)}
                  title="อัปเดตแผนที่ดาว"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs text-[#9AA8CC] hover:text-[#F6E3A1] bg-[#0B1030]/60 border border-[#E6C36A]/25 transition-colors cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      isRefreshing ? 'animate-spin text-[#7FDCE0]' : ''
                    }`}
                  />
                  <span>ซิงก์หอดูดาว</span>
                </button>
              </div>

              <p className="text-xs text-[#9AA8CC] px-1 -mt-2">
                แตะที่ดวงดาวหรือการ์ดคิวบนเส้นกลุ่มดาว เพื่อกางดูรายละเอียดคอมมิชชันเพิ่มเติม ✦
              </p>

              {!listCollapsed && (
                <div>
                  {filteredConstellationQueues.length > 0 ? (
                    /* เส้นกลุ่มดาวแนวตั้ง (Vertical Constellation Timeline) */
                    <div className="relative ml-4 sm:ml-6 space-y-2">
                      {/* เส้นทองแนวตั้งเชื่อมดวงดาวแต่ละคิว */}
                      <div
                        className="absolute left-0 top-4 bottom-4 w-[1.5px] -translate-x-1/2 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(246,227,161,0.85) 0%, rgba(230,195,106,0.5) 55%, rgba(127,220,224,0.35) 90%, transparent 100%)',
                          boxShadow: '0 0 8px rgba(230, 195, 106, 0.35)',
                        }}
                        aria-hidden="true"
                      />

                      {filteredConstellationQueues.map((item, idx) => (
                        <QueueCard
                          key={item.id}
                          item={item}
                          index={idx}
                          dateFormat={data.settings.date_format}
                          statuses={data.statuses}
                          defaultExpanded={idx === 0 && Boolean(searchQuery.trim())}
                        />
                      ))}
                    </div>
                  ) : (
                    /* Empty State แกะนอนหลับใต้ดาว */
                    <div className="mystic-card-subtle rounded-3xl p-8 text-center flex flex-col items-center justify-center">
                      <SleepingSheepSvg className="w-36 h-28 mb-2" />
                      <h3 className="text-base font-heading font-medium text-[#F6E3A1]">
                        {searchQuery
                          ? 'ไม่พบดวงดาวคิวที่ส่องหา'
                          : 'ยังไม่มีดวงดาวคิวในเฟสพระจันทร์นี้'}
                      </h3>
                      <p className="mt-1 text-xs text-[#9AA8CC] max-w-xs">
                        {searchQuery
                          ? 'ลองตรวจสอบชื่อลูกค้า หรือเลขคิวใหม่อีกครั้งนะคะ ✦'
                          : 'น้องแกะกำลังนอนหลับฝันดีใต้หมู่ดาว รอรับคิวใหม่อยู่นะคะ ✦'}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* ช่องทางติดต่อ Facebook / Instagram */}
            <ContactSection settings={data.settings} />

            {/* ส่วนท้ายเว็บ + ปุ่มเข้าหลังบ้านสำหรับเจ้าของร้าน */}
            <footer className="pt-2 pb-4 text-center text-xs text-[#9AA8CC] flex flex-col items-center gap-2">
              <p>
                ✦ {data.settings.shop_name} Celestial Observatory · อัปเดตสถานะอัตโนมัติทุก 15 วินาที ✦
              </p>
              <button
                type="button"
                onClick={onNavigateAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] text-[#9AA8CC] hover:text-[#F6E3A1] bg-[#0B1030]/50 border border-[#E6C36A]/20 hover:border-[#E6C36A]/50 transition-all cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                <span>สำหรับเจ้าของหอดูดาว (Admin)</span>
              </button>
            </footer>
          </main>
        </div>
      </div>

      {/* ข้อ 8: แถบเมนูเต็มความกว้างติดขอบล่าง มีปุ่มดาวกลางหน้าเปิดค้นหา */}
      <FloatingNav
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        searchOpen={searchOpen}
        onToggleSearch={() => setSearchOpen((prev) => !prev)}
        onNavigateAdmin={onNavigateAdmin}
      />
    </>
  );
};
