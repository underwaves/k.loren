import React, { useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  EyeOff,
  GripVertical,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import type { AdminQueueItem, SiteSettings, StatusItem } from '../../types/api';
import { formatDisplayDate } from '../../utils/date';
import { ProgressBar } from '../public/ProgressBar';

interface AdminQueueManagerProps {
  queues: AdminQueueItem[];
  statuses: StatusItem[];
  dateFormat: SiteSettings['date_format'];
  onAddClick: () => void;
  onEditClick: (item: AdminQueueItem) => void;
  onRefresh: () => void;
}

/**
 * จัดการคิวทั้งหมด:
 * รวมหลอดสถานะแกะน้อยและสไลเดอร์ปรับ % เข้าไว้เป็นหลอดเดียวกัน (ไม่ให้แสดงหลอดซ้ำ 2 อันคู่กัน)
 */
export const AdminQueueManager: React.FC<AdminQueueManagerProps> = ({
  queues,
  statuses,
  dateFormat,
  onAddClick,
  onEditClick,
  onRefresh,
}) => {
  const [showArchived, setShowArchived] = useState(false);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const visibleQueues = queues.filter((q) => Boolean(q.archived) === showArchived);
  const doneStatus =
    statuses.find((s) => s.filter_group === 'done') ?? statuses[statuses.length - 1];

  const handleQuickPatch = async (
    id: number,
    patch: {
      progress?: number;
      status_id?: number;
      archived?: boolean;
      hide_name?: boolean;
    }
  ) => {
    setBusyId(id);
    try {
      await fetch(`/api/admin/queues/${id}/quick`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleSoftDelete = async (id: number) => {
    setBusyId(id);
    try {
      await fetch(`/api/admin/queues/${id}`, { method: 'DELETE' });
      setConfirmDeleteId(null);
      onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleReorder = async (newOrderedIds: number[]) => {
    await fetch('/api/admin/queues/reorder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: newOrderedIds }),
    });
    onRefresh();
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= visibleQueues.length) return;
    const copy = [...visibleQueues];
    const [removed] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, removed);
    handleReorder(copy.map((q) => q.id));
  };

  const handleDropOn = (targetId: number) => {
    if (draggedId === null || draggedId === targetId) return;
    const fromIndex = visibleQueues.findIndex((q) => q.id === draggedId);
    const toIndex = visibleQueues.findIndex((q) => q.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;

    const copy = [...visibleQueues];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    setDraggedId(null);
    handleReorder(copy.map((q) => q.id));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl p-1 bg-[#0B1030]/80 border border-[#E6C36A]/30">
          <button
            type="button"
            onClick={() => setShowArchived(false)}
            className={`px-3.5 py-2 rounded-xl text-xs font-heading font-medium transition-all cursor-pointer ${
              !showArchived
                ? 'bg-[#1B2A5C] text-[#F6E3A1] border border-[#E6C36A]/45'
                : 'text-[#9AA8CC] hover:text-[#F8F5EE]'
            }`}
          >
            คิวปัจจุบัน ({queues.filter((q) => !q.archived).length})
          </button>
          <button
            type="button"
            onClick={() => setShowArchived(true)}
            className={`px-3.5 py-2 rounded-xl text-xs font-heading font-medium transition-all cursor-pointer ${
              showArchived
                ? 'bg-[#1B2A5C] text-[#F6E3A1] border border-[#E6C36A]/45'
                : 'text-[#9AA8CC] hover:text-[#F8F5EE]'
            }`}
          >
            คลังเก็บ (Archive · {queues.filter((q) => q.archived).length})
          </button>
        </div>

        <button
          type="button"
          onClick={onAddClick}
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#E6C36A] to-[#F6E3A1] text-[#0B1030] font-heading font-semibold text-xs md:text-sm shadow-[0_0_18px_rgba(230,195,106,0.35)] hover:brightness-105 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>ลงคิวใหม่</span>
        </button>
      </div>

      {visibleQueues.length === 0 ? (
        <div className="mystic-card-subtle rounded-3xl p-8 text-center text-sm text-[#9AA8CC]">
          {showArchived
            ? 'ยังไม่มีคิวที่ถูกเก็บเข้าคลัง (Archive)'
            : 'ยังไม่มีรายการคิว กดปุ่ม "ลงคิวใหม่" เพื่อเพิ่มคิวแรกได้เลย'}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleQueues.map((item, idx) => {
            const statusColor = item.status_color || '#B9A6F0';
            const isBusy = busyId === item.id;

            return (
              <div
                key={item.id}
                draggable={!showArchived}
                onDragStart={() => setDraggedId(item.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOn(item.id)}
                className={`relative mystic-card-subtle rounded-2xl p-4 pl-5 transition-all ${
                  draggedId === item.id ? 'opacity-50 border-dashed border-[#F6E3A1]' : ''
                } ${isBusy ? 'opacity-70 pointer-events-none' : ''}`}
              >
                <div
                  className="absolute left-2 top-3.5 bottom-3.5 w-1.5 rounded-full"
                  style={{ backgroundColor: statusColor }}
                />

                <div className="flex flex-wrap items-start justify-between gap-2 pl-2">
                  <div className="flex items-center gap-2">
                    {!showArchived && (
                      <div className="flex items-center gap-0.5 text-[#9AA8CC]">
                        <span
                          className="cursor-grab active:cursor-grabbing p-1 hover:text-[#F6E3A1]"
                          title="ลากเพื่อสลับลำดับคิว"
                        >
                          <GripVertical className="w-4 h-4" />
                        </span>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, -1)}
                          disabled={idx === 0}
                          aria-label="เลื่อนคิวขึ้น"
                          className="p-1 rounded hover:bg-[#1B2A5C] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 1)}
                          disabled={idx === visibleQueues.length - 1}
                          aria-label="เลื่อนคิวลง"
                          className="p-1 rounded hover:bg-[#1B2A5C] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <span className="px-2.5 py-0.5 rounded-lg text-xs font-heading font-semibold bg-[#0B1030] border border-[#E6C36A]/45 text-[#F6E3A1]">
                      คิวที่ {item.queue_no}
                    </span>

                    <h3 className="text-base font-heading font-medium text-[#F8F5EE]">
                      {item.customer_display_name}
                    </h3>

                    {Boolean(item.hide_name) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-[#B9A6F0]/20 border border-[#B9A6F0]/45 text-[#B9A6F0]">
                        <EyeOff className="w-3 h-3" />
                        ซ่อนชื่อสาธารณะ
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditClick(item)}
                      className="px-3 py-1.5 rounded-xl bg-[#1B2A5C] hover:bg-[#253875] border border-[#E6C36A]/35 text-xs text-[#F6E3A1] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>แก้ไข</span>
                    </button>

                    {doneStatus && item.progress < 100 && (
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickPatch(item.id, {
                            progress: 100,
                            status_id: doneStatus.id,
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#8FD3C0]/20 hover:bg-[#8FD3C0]/30 border border-[#8FD3C0]/50 text-xs text-[#8FD3C0] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>เสร็จแล้ว</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        handleQuickPatch(item.id, { archived: !item.archived })
                      }
                      title={item.archived ? 'นำออกจากคลัง' : 'เก็บเข้าคลัง (Archive)'}
                      className="p-2 rounded-xl bg-[#0B1030]/80 hover:bg-[#1B2A5C] border border-[#E6C36A]/25 text-xs text-[#D3DCF2] cursor-pointer"
                    >
                      {item.archived ? (
                        <ArchiveRestore className="w-4 h-4 text-[#7FDCE0]" />
                      ) : (
                        <Archive className="w-4 h-4 text-[#E6C36A]" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      title="ลบคิวนี้"
                      className="p-2 rounded-xl bg-[#0B1030]/80 hover:bg-[#F4A2A2]/20 border border-[#F4A2A2]/30 text-xs text-[#F4A2A2] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 pl-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[#7FDCE0] font-medium">
                      {item.work_type_name || 'คอมมิชชันทั่วไป'}
                    </span>
                    {item.detail && (
                      <p className="text-[#D3DCF2] mt-0.5 line-clamp-2">{item.detail}</p>
                    )}
                    <p className="text-[#9AA8CC] mt-1">
                      สั่ง: {formatDisplayDate(item.order_date, dateFormat)} · เดดไลน์:{' '}
                      <strong className="text-[#F6E3A1]">
                        {formatDisplayDate(item.deadline, dateFormat)}
                      </strong>
                    </p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#0B1030]/70 border border-[#B9A6F0]/25 space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-[#B9A6F0]">
                      <span className="inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" /> ข้อมูลส่วนตัว
                      </span>
                      <span className="font-semibold text-[#F6E3A1]">
                        ฿{(item.price || 0).toLocaleString()}
                      </span>
                    </div>
                    {item.customer_contact && (
                      <p className="text-[11px] text-[#D3DCF2] truncate">
                        ติดต่อ: {item.customer_contact}
                      </p>
                    )}
                    {item.internal_note && (
                      <p className="text-[11px] text-[#9AA8CC] line-clamp-2">
                        โน้ต: {item.internal_note}
                      </p>
                    )}
                  </div>
                </div>

                {/* แถบควบคุมด่วน: หลอดสถานะแกะน้อยที่เป็นสไลเดอร์ในตัวเดียว (ไม่แสดงหลอดซ้ำ 2 อัน) */}
                <div className="mt-3 pt-3 pl-2 border-t border-[#E6C36A]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#9AA8CC] shrink-0">สถานะ:</label>
                    <select
                      aria-label={`เปลี่ยนสถานะคิวที่ ${item.queue_no}`}
                      value={item.status_id ?? ''}
                      onChange={(e) => {
                        const nextStatusId = Number(e.target.value);
                        const st = statuses.find((s) => s.id === nextStatusId);
                        handleQuickPatch(item.id, {
                          status_id: nextStatusId,
                          ...(st?.filter_group === 'done' ? { progress: 100 } : {}),
                        });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#0B1030] border border-[#E6C36A]/35 text-xs text-[#F8F5EE] focus:outline-none focus:border-[#F6E3A1] cursor-pointer"
                    >
                      {statuses.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* หลอดความคืบหน้าแบบลากปรับค่าได้ในหลอดเดียว + ปุ่ม -10% / +10% */}
                  <div className="flex-1 flex items-center gap-2 max-w-md">
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickPatch(item.id, {
                          progress: Math.max(0, (item.progress || 0) - 10),
                        })
                      }
                      disabled={item.progress <= 0}
                      className="px-2 py-1 rounded-xl bg-[#0B1030] hover:bg-[#1B2A5C] border border-[#E6C36A]/30 text-xs font-heading text-[#D3DCF2] disabled:opacity-35 cursor-pointer shrink-0"
                    >
                      -10%
                    </button>

                    <div className="relative flex-1" title="ลากที่หลอดเพื่อปรับ %">
                      <ProgressBar
                        progress={item.progress}
                        color={statusColor}
                        isAnimated={item.status_filter_group === 'in_progress'}
                        statuses={statuses}
                        showStepLabels={false}
                      />
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        aria-label={`ปรับเปอร์เซ็นต์คิวที่ ${item.queue_no}`}
                        value={item.progress}
                        onChange={(e) =>
                          handleQuickPatch(item.id, { progress: Number(e.target.value) })
                        }
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                    </div>

                    <span className="text-xs font-heading font-semibold text-[#F6E3A1] w-10 text-right shrink-0">
                      {item.progress}%
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        handleQuickPatch(item.id, {
                          progress: Math.min(100, (item.progress || 0) + 10),
                        })
                      }
                      disabled={item.progress >= 100}
                      className="px-2.5 py-1 rounded-xl bg-[#1B2A5C] hover:bg-[#283E85] border border-[#E6C36A]/40 text-xs font-heading font-semibold text-[#F6E3A1] disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      +10%
                    </button>
                  </div>
                </div>

                {confirmDeleteId === item.id && (
                  <div className="mt-3 p-3 rounded-xl bg-[#F4A2A2]/15 border border-[#F4A2A2]/50 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#F8F5EE]">
                      ยืนยันการลบคิวที่ <strong>{item.queue_no}</strong> ({item.customer_display_name}) หรือไม่?
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1 rounded-lg bg-[#0B1030] text-[#D3DCF2] cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSoftDelete(item.id)}
                        className="px-3 py-1 rounded-lg bg-[#F4A2A2] text-[#0B1030] font-semibold cursor-pointer"
                      >
                        ยืนยันลบ
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
