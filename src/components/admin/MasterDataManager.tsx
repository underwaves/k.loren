import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Edit3, Plus, Trash2, X } from 'lucide-react';
import type { StatusItem, WorkType } from '../../types/api';
import { renderStatusIcon } from '../public/QueueCard';

interface MasterDataManagerProps {
  workTypes: WorkType[];
  statuses: StatusItem[];
  onRefresh: () => void;
}

const PASTEL_PALETTE = [
  '#B9A6F0', // ม่วงลาเวนเดอร์
  '#7FDCE0', // ฟ้าเทอร์ควอยซ์
  '#F6E3A1', // ทองพาสเทล
  '#8FD3C0', // เขียวมินต์
  '#A8E6CF', // เขียวหยกอ่อน
  '#F2B5D4', // ชมพูโรสพาสเทล
  '#94A3B8', // เทาอมฟ้า
  '#F4A2A2', // แดงคอรัลพาสเทล
];

const ICON_OPTIONS = [
  { key: 'clock', label: 'นาฬิกา (รอคิว)' },
  { key: 'sparkles', label: 'ประกายดาว (กำลังทำ)' },
  { key: 'eye', label: 'ดวงตา (รอตรวจ)' },
  { key: 'check-circle', label: 'ติ๊กถูก (เสร็จแล้ว)' },
  { key: 'send', label: 'จรวด (ส่งงานแล้ว)' },
  { key: 'pause', label: 'พักงาน' },
  { key: 'x-circle', label: 'ยกเลิก' },
];

const FILTER_GROUP_OPTIONS: {
  key: StatusItem['filter_group'];
  label: string;
}[] = [
  { key: 'waiting', label: 'แท็บ: รอคิว' },
  { key: 'in_progress', label: 'แท็บ: กำลังทำ' },
  { key: 'done', label: 'แท็บ: เสร็จแล้ว' },
  { key: 'other', label: 'อื่นๆ (แสดงในทั้งหมด)' },
];

export const MasterDataManager: React.FC<MasterDataManagerProps> = ({
  workTypes,
  statuses,
  onRefresh,
}) => {
  const [newWorkTypeName, setNewWorkTypeName] = useState('');
  const [editingWtId, setEditingWtId] = useState<number | null>(null);
  const [editingWtName, setEditingWtName] = useState('');

  const [newStatusName, setNewStatusName] = useState('');
  const [newStatusColor, setNewStatusColor] = useState('#B9A6F0');
  const [newStatusIcon, setNewStatusIcon] = useState('sparkles');
  const [newStatusGroup, setNewStatusGroup] =
    useState<StatusItem['filter_group']>('in_progress');

  const [editingStId, setEditingStId] = useState<number | null>(null);
  const [editStForm, setEditStForm] = useState<{
    name: string;
    color: string;
    icon: string;
    filter_group: StatusItem['filter_group'];
  }>({
    name: '',
    color: '#B9A6F0',
    icon: 'clock',
    filter_group: 'waiting',
  });

  const [errorMsg, setErrorMsg] = useState('');

  const handleAddWorkType = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkTypeName.trim()) return;
    setErrorMsg('');
    const res = await fetch('/api/admin/work-types', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newWorkTypeName.trim(), active: true }),
    });
    if (res.ok) {
      setNewWorkTypeName('');
      onRefresh();
    }
  };

  const handleUpdateWorkType = async (wt: WorkType, patch: Partial<WorkType>) => {
    await fetch(`/api/admin/work-types/${wt.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: patch.name ?? wt.name,
        active: patch.active !== undefined ? Boolean(patch.active) : Boolean(wt.active),
      }),
    });
    setEditingWtId(null);
    onRefresh();
  };

  const handleDeleteWorkType = async (id: number) => {
    await fetch(`/api/admin/work-types/${id}`, { method: 'DELETE' });
    onRefresh();
  };

  const moveWorkType = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= workTypes.length) return;
    const copy = [...workTypes];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    await fetch('/api/admin/work-types/reorder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: copy.map((w) => w.id) }),
    });
    onRefresh();
  };

  const handleAddStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStatusName.trim()) return;
    setErrorMsg('');
    const res = await fetch('/api/admin/statuses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newStatusName.trim(),
        color: newStatusColor,
        icon: newStatusIcon,
        filter_group: newStatusGroup,
      }),
    });
    if (res.ok) {
      setNewStatusName('');
      onRefresh();
    } else {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      setErrorMsg(d.error || 'เพิ่มสถานะไม่สำเร็จ');
    }
  };

  const handleSaveStatusEdit = async (id: number) => {
    const res = await fetch(`/api/admin/statuses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editStForm),
    });
    if (res.ok) {
      setEditingStId(null);
      onRefresh();
    }
  };

  const handleDeleteStatus = async (id: number) => {
    setErrorMsg('');
    const res = await fetch(`/api/admin/statuses/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      setErrorMsg(d.error || 'ลบสถานะไม่สำเร็จ');
    } else {
      onRefresh();
    }
  };

  const moveStatus = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= statuses.length) return;
    const copy = [...statuses];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    await fetch('/api/admin/statuses/reorder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: copy.map((s) => s.id) }),
    });
    onRefresh();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {errorMsg && (
        <div className="lg:col-span-2 p-3 rounded-xl bg-[#F4A2A2]/15 border border-[#F4A2A2]/50 text-xs text-[#F4A2A2]">
          {errorMsg}
        </div>
      )}

      {/* 1. จัดการประเภทงาน */}
      <section className="mystic-card rounded-3xl p-5 space-y-4">
        <div>
          <h3 className="text-base md:text-lg font-heading font-semibold text-[#F6E3A1]">
            ✦ จัดการประเภทงาน (Work Types)
          </h3>
          <p className="text-xs text-[#9AA8CC] mt-0.5">
            เพิ่มคอมมิชชันวาดรูป หรือประเภทงานคัสตอมอื่นๆ ได้ตามต้องการ
          </p>
        </div>

        <form onSubmit={handleAddWorkType} className="flex gap-2">
          <input
            type="text"
            value={newWorkTypeName}
            onChange={(e) => setNewWorkTypeName(e.target.value)}
            placeholder="ชื่อประเภทงานใหม่ เช่น Live2D Rigging..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-xs text-[#F8F5EE] focus:outline-none focus:border-[#F6E3A1]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E6C36A] to-[#F6E3A1] text-[#0B1030] font-heading font-semibold text-xs inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่ม</span>
          </button>
        </form>

        <div className="space-y-2">
          {workTypes.map((wt, idx) => (
            <div
              key={wt.id}
              className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#0B1030]/70 border border-[#E6C36A]/20"
            >
              {editingWtId === wt.id ? (
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={editingWtName}
                    onChange={(e) => setEditingWtName(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#131D47] border border-[#F6E3A1] text-xs text-[#F8F5EE]"
                  />
                  <button
                    type="button"
                    onClick={() => handleUpdateWorkType(wt, { name: editingWtName })}
                    className="p-1.5 rounded-lg bg-[#8FD3C0]/20 text-[#8FD3C0] cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingWtId(null)}
                    className="p-1.5 rounded-lg bg-[#F4A2A2]/20 text-[#F4A2A2] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex flex-col text-[#9AA8CC]">
                      <button
                        type="button"
                        onClick={() => moveWorkType(idx, -1)}
                        disabled={idx === 0}
                        className="hover:text-[#F6E3A1] disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveWorkType(idx, 1)}
                        disabled={idx === workTypes.length - 1}
                        className="hover:text-[#F6E3A1] disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span
                      className={`text-xs md:text-sm font-medium truncate ${
                        wt.active ? 'text-[#F8F5EE]' : 'text-[#9AA8CC] line-through'
                      }`}
                    >
                      {wt.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateWorkType(wt, { active: wt.active ? 0 : 1 })
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] border cursor-pointer ${
                        wt.active
                          ? 'bg-[#8FD3C0]/15 border-[#8FD3C0]/40 text-[#8FD3C0]'
                          : 'bg-[#94A3B8]/15 border-[#94A3B8]/40 text-[#94A3B8]'
                      }`}
                    >
                      {wt.active ? 'เปิดใช้' : 'ซ่อน'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingWtId(wt.id);
                        setEditingWtName(wt.name);
                      }}
                      className="p-1.5 rounded-lg hover:bg-[#1B2A5C] text-[#E6C36A] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteWorkType(wt.id)}
                      className="p-1.5 rounded-lg hover:bg-[#F4A2A2]/20 text-[#F4A2A2] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 2. จัดการสถานะงาน */}
      <section className="mystic-card rounded-3xl p-5 space-y-4">
        <div>
          <h3 className="text-base md:text-lg font-heading font-semibold text-[#F6E3A1]">
            ✦ จัดการสถานะงาน & สีพาสเทล (Statuses)
          </h3>
          <p className="text-xs text-[#9AA8CC] mt-0.5">
            ปรับแต่งชื่อสถานะ สีพาสเทล ไอคอน และลำดับการแสดงผล
          </p>
        </div>

        <form
          onSubmit={handleAddStatus}
          className="p-3.5 rounded-2xl bg-[#0B1030]/75 border border-[#E6C36A]/25 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={newStatusName}
              onChange={(e) => setNewStatusName(e.target.value)}
              placeholder="ชื่อสถานะใหม่ เช่น ลงสีพื้น..."
              className="px-3 py-2 rounded-xl bg-[#131D47] border border-[#E6C36A]/35 text-xs text-[#F8F5EE] focus:outline-none focus:border-[#F6E3A1]"
            />
            <select
              value={newStatusGroup}
              onChange={(e) =>
                setNewStatusGroup(e.target.value as StatusItem['filter_group'])
              }
              className="px-3 py-2 rounded-xl bg-[#131D47] border border-[#E6C36A]/35 text-xs text-[#F8F5EE]"
            >
              {FILTER_GROUP_OPTIONS.map((g) => (
                <option key={g.key} value={g.key}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {PASTEL_PALETTE.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setNewStatusColor(hex)}
                  className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                    newStatusColor.toUpperCase() === hex
                      ? 'scale-125 border-white'
                      : 'border-transparent opacity-80'
                  }`}
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
              <input
                type="color"
                value={newStatusColor}
                onChange={(e) => setNewStatusColor(e.target.value)}
                className="w-6 h-6 rounded bg-transparent cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={newStatusIcon}
                onChange={(e) => setNewStatusIcon(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-[#131D47] border border-[#E6C36A]/35 text-xs text-[#F8F5EE]"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic.key} value={ic.key}>
                    {ic.label}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#E6C36A] to-[#F6E3A1] text-[#0B1030] font-heading font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>เพิ่มสถานะ</span>
              </button>
            </div>
          </div>
        </form>

        <div className="space-y-2">
          {statuses.map((st, idx) => (
            <div
              key={st.id}
              className="p-3 rounded-2xl bg-[#0B1030]/70 border border-[#E6C36A]/20"
            >
              {editingStId === st.id ? (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={editStForm.name}
                      onChange={(e) =>
                        setEditStForm((f) => ({ ...f, name: e.target.value }))
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#131D47] border border-[#F6E3A1] text-xs text-[#F8F5EE]"
                    />
                    <select
                      value={editStForm.filter_group}
                      onChange={(e) =>
                        setEditStForm((f) => ({
                          ...f,
                          filter_group: e.target.value as StatusItem['filter_group'],
                        }))
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#131D47] border border-[#E6C36A]/40 text-xs text-[#F8F5EE]"
                    >
                      {FILTER_GROUP_OPTIONS.map((g) => (
                        <option key={g.key} value={g.key}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {PASTEL_PALETTE.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() =>
                            setEditStForm((f) => ({ ...f, color: hex }))
                          }
                          className={`w-5 h-5 rounded-full border cursor-pointer ${
                            editStForm.color.toUpperCase() === hex
                              ? 'scale-125 border-white'
                              : 'border-transparent'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <input
                        type="color"
                        value={editStForm.color}
                        onChange={(e) =>
                          setEditStForm((f) => ({ ...f, color: e.target.value }))
                        }
                        className="w-6 h-6 rounded bg-transparent cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <select
                        value={editStForm.icon}
                        onChange={(e) =>
                          setEditStForm((f) => ({ ...f, icon: e.target.value }))
                        }
                        className="px-2 py-1 rounded-lg bg-[#131D47] border border-[#E6C36A]/40 text-xs text-[#F8F5EE]"
                      >
                        {ICON_OPTIONS.map((ic) => (
                          <option key={ic.key} value={ic.key}>
                            {ic.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleSaveStatusEdit(st.id)}
                        className="p-1.5 rounded-lg bg-[#8FD3C0]/20 text-[#8FD3C0] cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingStId(null)}
                        className="p-1.5 rounded-lg bg-[#F4A2A2]/20 text-[#F4A2A2] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex flex-col text-[#9AA8CC]">
                      <button
                        type="button"
                        onClick={() => moveStatus(idx, -1)}
                        disabled={idx === 0}
                        className="hover:text-[#F6E3A1] disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStatus(idx, 1)}
                        disabled={idx === statuses.length - 1}
                        className="hover:text-[#F6E3A1] disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading font-medium border"
                      style={{
                        backgroundColor: `${st.color}22`,
                        borderColor: `${st.color}77`,
                        color: st.color,
                      }}
                    >
                      {renderStatusIcon(st.icon)}
                      <span>{st.name}</span>
                    </span>

                    <span className="text-[11px] text-[#9AA8CC] hidden sm:inline">
                      ({FILTER_GROUP_OPTIONS.find((g) => g.key === st.filter_group)?.label})
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStId(st.id);
                        setEditStForm({
                          name: st.name,
                          color: st.color,
                          icon: st.icon,
                          filter_group: st.filter_group,
                        });
                      }}
                      className="p-1.5 rounded-lg hover:bg-[#1B2A5C] text-[#E6C36A] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStatus(st.id)}
                      className="p-1.5 rounded-lg hover:bg-[#F4A2A2]/20 text-[#F4A2A2] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
