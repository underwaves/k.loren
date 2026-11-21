import React, { useCallback, useEffect, useState } from 'react';
import {
  ExternalLink,
  ListChecks,
  LogOut,
  Moon,
  Palette,
  RefreshCw,
  Settings,
  Sun,
} from 'lucide-react';
import type {
  AdminQueueItem,
  SiteSettings,
  StatusItem,
  WorkType,
} from '../types/api';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AdminQueueManager } from '../components/admin/AdminQueueManager';
import { QueueFormModal } from '../components/admin/QueueFormModal';
import { MasterDataManager } from '../components/admin/MasterDataManager';
import { SiteSettingsForm } from '../components/admin/SiteSettingsForm';
import { SunMoonCrestSvg } from '../components/svg/CelestialMotifs';

interface AdminOverviewResponse {
  settings: SiteSettings;
  statuses: StatusItem[];
  work_types: WorkType[];
  queues: AdminQueueItem[];
  next_suggested_queue_no: string;
  r2_available: boolean;
}

const DEFAULT_SETTINGS: SiteSettings = {
  shop_name: 'LORENTZX',
  queue_name: 'LORENTZX',
  mascot_url: '',
  announcement: '',
  shop_state: 'open',
  next_queue_date: '9 DEC 2026',
  facebook_name: 'Loren Tzx',
  facebook_url: '',
  instagram_name: 'lorentzx_pi3.14',
  instagram_url: '',
  date_format: 'dd/mm/yy_be',
  updated_at: '',
};

export const AdminPage: React.FC<{
  onNavigatePublic: () => void;
  themeMode: 'night' | 'day';
  onToggleTheme: () => void;
}> = ({ onNavigatePublic, themeMode, onToggleTheme }) => {
  const [authState, setAuthState] = useState<'checking' | 'unauthenticated' | 'authenticated'>('checking');
  const [overview, setOverview] = useState<AdminOverviewResponse>({
    settings: DEFAULT_SETTINGS,
    statuses: [],
    work_types: [],
    queues: [],
    next_suggested_queue_no: '01',
    r2_available: true,
  });
  const [activeTab, setActiveTab] = useState<'queues' | 'master' | 'settings'>('queues');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQueue, setEditingQueue] = useState<AdminQueueItem | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOverview = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const data = (await res.json()) as AdminOverviewResponse;
        setOverview(data);
        setAuthState('authenticated');
      } else {
        setAuthState('unauthenticated');
      }
    } catch {
      setAuthState('unauthenticated');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthState('unauthenticated');
  };

  if (authState === 'checking') {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center text-sm text-[#F6E3A1]">
        กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...
      </div>
    );
  }

  if (authState === 'unauthenticated') {
    return (
      <AdminLogin
        onLoginSuccess={() => fetchOverview()}
        onBackPublic={onNavigatePublic}
      />
    );
  }

  return (
    <div className="relative z-10 max-w-4xl mx-auto px-4 py-6 pb-20 space-y-6">
      {/* ส่วนหัวหน้าหลังบ้าน */}
      <header className="mystic-card rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <SunMoonCrestSvg className="w-9 h-9 shrink-0" />
          <div>
            <h1 className="text-lg sm:text-xl font-heading font-semibold text-[#F6E3A1] gold-glow-text">
              {overview.settings?.shop_name || 'LORENTZX'} · จัดการหลังบ้าน
            </h1>
            <p className="text-xs text-[#9AA8CC]">
              ระบบจัดการคิวคอมมิชชัน สถานะงาน และตั้งค่าหอดูดาว
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            title={
              themeMode === 'day' ? 'สลับเป็นโหมดกลางคืน' : 'สลับเป็นโหมดกลางวันพาสเทล'
            }
            className="px-3 py-2.5 rounded-xl bg-[#0B1030]/80 hover:bg-[#1B2A5C] border border-[#E6C36A]/35 text-xs font-heading text-[#F6E3A1] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {themeMode === 'day' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-[#B9A6F0]" />
                <span>กลางคืน</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-[#F6E3A1]" />
                <span>กลางวันพาสเทล</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => fetchOverview()}
            title="รีเฟรชข้อมูล"
            className="p-2.5 rounded-xl bg-[#0B1030]/80 hover:bg-[#1B2A5C] border border-[#E6C36A]/30 text-[#D3DCF2] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#7FDCE0]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onNavigatePublic}
            className="px-3.5 py-2.5 rounded-xl bg-[#1B2A5C] hover:bg-[#243774] border border-[#E6C36A]/35 text-xs font-heading text-[#F6E3A1] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>ดูหน้าลูกค้า</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-2.5 rounded-xl bg-[#F4A2A2]/15 hover:bg-[#F4A2A2]/25 border border-[#F4A2A2]/45 text-xs font-heading text-[#F4A2A2] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </header>

      {/* Dashboard สรุปตัวเลข + แจ้งเตือนเดดไลน์ */}
      <AdminDashboard
        queues={overview.queues}
        dateFormat={overview.settings?.date_format || 'dd/mm/yy_be'}
        onSelectQueue={(q) => {
          setEditingQueue(q);
          setModalOpen(true);
        }}
      />

      {/* แท็บเมนูหลักของหลังบ้าน (ปุ่มใหญ่ กดง่ายบนมือถือ) */}
      <nav
        aria-label="เมนูจัดการหลังบ้าน"
        className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#0B1030]/85 border border-[#E6C36A]/30"
      >
        <button
          type="button"
          onClick={() => setActiveTab('queues')}
          className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs sm:text-sm font-heading font-medium transition-all cursor-pointer ${
            activeTab === 'queues'
              ? 'bg-gradient-to-r from-[#E6C36A] to-[#F6E3A1] text-[#0B1030] font-semibold shadow-[0_0_16px_rgba(230,195,106,0.35)]'
              : 'text-[#D3DCF2] hover:text-[#F6E3A1]'
          }`}
        >
          <ListChecks className="w-4 h-4 shrink-0" />
          <span>จัดการคิวงาน</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('master')}
          className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs sm:text-sm font-heading font-medium transition-all cursor-pointer ${
            activeTab === 'master'
              ? 'bg-gradient-to-r from-[#E6C36A] to-[#F6E3A1] text-[#0B1030] font-semibold shadow-[0_0_16px_rgba(230,195,106,0.35)]'
              : 'text-[#D3DCF2] hover:text-[#F6E3A1]'
          }`}
        >
          <Palette className="w-4 h-4 shrink-0" />
          <span>ประเภทงาน & สถานะ</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs sm:text-sm font-heading font-medium transition-all cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-gradient-to-r from-[#E6C36A] to-[#F6E3A1] text-[#0B1030] font-semibold shadow-[0_0_16px_rgba(230,195,106,0.35)]'
              : 'text-[#D3DCF2] hover:text-[#F6E3A1]'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span>ตั้งค่าเว็บ & มาสคอต</span>
        </button>
      </nav>

      {/* เนื้อหาแต่ละแท็บ */}
      {activeTab === 'queues' && (
        <AdminQueueManager
          queues={overview.queues}
          statuses={overview.statuses}
          dateFormat={overview.settings?.date_format || 'dd/mm/yy_be'}
          onAddClick={() => {
            setEditingQueue(null);
            setModalOpen(true);
          }}
          onEditClick={(item) => {
            setEditingQueue(item);
            setModalOpen(true);
          }}
          onRefresh={fetchOverview}
        />
      )}

      {activeTab === 'master' && (
        <MasterDataManager
          workTypes={overview.work_types}
          statuses={overview.statuses}
          onRefresh={fetchOverview}
        />
      )}

      {activeTab === 'settings' && (
        <SiteSettingsForm
          settings={overview.settings || DEFAULT_SETTINGS}
          r2Available={overview.r2_available}
          onSaved={fetchOverview}
        />
      )}

      {/* Modal เพิ่ม / แก้ไขคิว */}
      <QueueFormModal
        open={modalOpen}
        initialItem={editingQueue}
        suggestedQueueNo={overview.next_suggested_queue_no}
        workTypes={overview.work_types}
        statuses={overview.statuses}
        onClose={() => setModalOpen(false)}
        onSaved={fetchOverview}
      />
    </div>
  );
};
