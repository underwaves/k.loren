import React, { useEffect, useState } from 'react';
import { EyeOff, Lock, Save, X } from 'lucide-react';
import type { AdminQueueItem, StatusItem, WorkType } from '../../types/api';

interface QueueFormModalProps {
  open: boolean;
  initialItem: AdminQueueItem | null;
  suggestedQueueNo: string;
  workTypes: WorkType[];
  statuses: StatusItem[];
  onClose: () => void;
  onSaved: () => void;
}

export const QueueFormModal: React.FC<QueueFormModalProps> = ({
  open,
  initialItem,
  suggestedQueueNo,
  workTypes,
  statuses,
  onClose,
  onSaved,
}) => {
  const todayIso = new Date().toISOString().split('T')[0];

  const [queueNo, setQueueNo] = useState('');
  const [customerDisplayName, setCustomerDisplayName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [workTypeId, setWorkTypeId] = useState<number | null>(null);
  const [detail, setDetail] = useState('');
  const [orderDate, setOrderDate] = useState(todayIso);
  const [deadline, setDeadline] = useState('');
  const [statusId, setStatusId] = useState<number | null>(1);
  const [progress, setProgress] = useState(0);
  const [price, setPrice] = useState('0');
  const [internalNote, setInternalNote] = useState('');
  const [hideName, setHideName] = useState(false);
  const [archived, setArchived] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialItem) {
      setQueueNo(initialItem.queue_no);
      setCustomerDisplayName(initialItem.customer_display_name);
      setCustomerContact(initialItem.customer_contact || '');
      setWorkTypeId(initialItem.work_type_id ?? workTypes[0]?.id ?? null);
      setDetail(initialItem.detail || '');
      setOrderDate(initialItem.order_date || todayIso);
      setDeadline(initialItem.deadline || '');
      setStatusId(initialItem.status_id ?? statuses[0]?.id ?? 1);
      setProgress(initialItem.progress ?? 0);
      setPrice(String(initialItem.price ?? 0));
      setInternalNote(initialItem.internal_note || '');
      setHideName(Boolean(initialItem.hide_name));
      setArchived(Boolean(initialItem.archived));
    } else {
      setQueueNo(suggestedQueueNo || '01');
      setCustomerDisplayName('');
      setCustomerContact('');
      setWorkTypeId(workTypes.find((w) => w.active)?.id ?? workTypes[0]?.id ?? null);
      setDetail('');
      setOrderDate(todayIso);
      setDeadline('');
      setStatusId(statuses[0]?.id ?? 1);
      setProgress(0);
      setPrice('0');
      setInternalNote('');
      setHideName(false);
      setArchived(false);
    }
  }, [open, initialItem, suggestedQueueNo, workTypes, statuses, todayIso]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queueNo.trim() || !customerDisplayName.trim()) {
      setError('กรุณากรอกเลขคิวและชื่อลูกค้า');
      return;
    }

    setSaving(true);
    setError('');

    const payload = {
      queue_no: queueNo.trim(),
      customer_display_name: customerDisplayName.trim(),
      customer_contact: customerContact.trim(),
      work_type_id: workTypeId,
      detail: detail.trim(),
      order_date: orderDate,
      deadline: deadline,
      status_id: statusId,
      progress: Number(progress),
      price: Math.max(0, Number(price) || 0),
      internal_note: internalNote.trim(),
      hide_name: hideName,
      archived,
    };

    try {
      const url = initialItem
        ? `/api/admin/queues/${initialItem.id}`
        : '/api/admin/queues';
      const method = initialItem ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'บันทึกคิวไม่สำเร็จ');
      } else {
        onSaved();
        onClose();
      }
    } catch {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#05081A]/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="queue-modal-title"
    >
      <div className="w-full max-w-xl mystic-card rounded-3xl p-5 sm:p-6 my-auto max-h-[92vh] overflow-y-auto border border-[#E6C36A]/50">
        <div className="flex items-center justify-between pb-3 border-b border-[#E6C36A]/25">
          <h2
            id="queue-modal-title"
            className="text-lg md:text-xl font-heading font-semibold text-[#F6E3A1]"
          >
            {initialItem ? `แก้ไขคิวที่ ${initialItem.queue_no}` : '✦ ลงคิวงานใหม่'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-2 rounded-xl text-[#9AA8CC] hover:text-[#F6E3A1] hover:bg-[#1B2A5C] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-sm">
          {/* แถว 1: เลขคิว + ชื่อลูกค้า */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-[#F6E3A1] mb-1">
                เลขคิว (รันอัตโนมัติ แก้ได้) *
              </label>
              <input
                type="text"
                value={queueNo}
                onChange={(e) => setQueueNo(e.target.value)}
                required
                placeholder="เช่น 07"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE] focus:outline-none focus:border-[#F6E3A1]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs text-[#F6E3A1] mb-1">
                ชื่อลูกค้า (ชื่อแสดงผล) *
              </label>
              <input
                type="text"
                value={customerDisplayName}
                onChange={(e) => setCustomerDisplayName(e.target.value)}
                required
                placeholder="เช่น คุณลูน่า (Luna)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE] focus:outline-none focus:border-[#F6E3A1]"
              />
            </div>
          </div>

          {/* แถว 2: ประเภทงาน + สถานะ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#F6E3A1] mb-1">ประเภทงาน</label>
              <select
                value={workTypeId ?? ''}
                onChange={(e) =>
                  setWorkTypeId(e.target.value ? Number(e.target.value) : null)
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE] focus:outline-none focus:border-[#F6E3A1]"
              >
                <option value="">-- ไม่ระบุ --</option>
                {workTypes.map((wt) => (
                  <option key={wt.id} value={wt.id}>
                    {wt.name} {!wt.active ? '(ซ่อน)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-[#F6E3A1] mb-1">สถานะงาน</label>
              <select
                value={statusId ?? ''}
                onChange={(e) => {
                  const nextId = e.target.value ? Number(e.target.value) : null;
                  setStatusId(nextId);
                  const matched = statuses.find((s) => s.id === nextId);
                  if (matched?.filter_group === 'done') {
                    setProgress(100);
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE] focus:outline-none focus:border-[#F6E3A1]"
              >
                {statuses.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* แถว 3: รายละเอียดงาน */}
          <div>
            <label className="block text-xs text-[#F6E3A1] mb-1">รายละเอียดงาน</label>
            <textarea
              rows={2}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="เช่น ภาพประกอบ Half-body ธีมแม่มดดาราศาสตร์..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE] focus:outline-none focus:border-[#F6E3A1]"
            />
          </div>

          {/* แถว 4: วันที่สั่งงาน + เดดไลน์ + ความคืบหน้า % */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-[#F6E3A1] mb-1">วันที่สั่งงาน</label>
              <input
                type="date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE] focus:outline-none focus:border-[#F6E3A1]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#F6E3A1] mb-1">เดดไลน์</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE] focus:outline-none focus:border-[#F6E3A1]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#F6E3A1] mb-1">
                ความคืบหน้า: <strong className="text-[#7FDCE0]">{progress}%</strong>
              </label>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-full accent-[#E6C36A] mt-2 cursor-pointer"
              />
            </div>
          </div>

          {/* ส่วนข้อมูลส่วนตัว (ไม่แสดงบนหน้าสาธารณะเด็ดขาด) */}
          <div className="p-3.5 rounded-2xl bg-[#0B1030]/75 border border-[#B9A6F0]/35 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-heading font-medium text-[#B9A6F0]">
              <Lock className="w-3.5 h-3.5" />
              <span>ข้อมูลส่วนตัวเจ้าของร้าน (ไม่แสดงบนหน้าเว็บสาธารณะ)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#D3DCF2] mb-1">
                  ช่องทางติดต่อลูกค้า (ส่วนตัว)
                </label>
                <input
                  type="text"
                  value={customerContact}
                  onChange={(e) => setCustomerContact(e.target.value)}
                  placeholder="เช่น FB / Line / Discord"
                  className="w-full px-3 py-2 rounded-xl bg-[#131D47]/90 border border-[#B9A6F0]/30 text-[#F8F5EE] focus:outline-none focus:border-[#B9A6F0]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#D3DCF2] mb-1">
                  ราคา (บาท · ส่วนตัว)
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#131D47]/90 border border-[#B9A6F0]/30 text-[#F8F5EE] focus:outline-none focus:border-[#B9A6F0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#D3DCF2] mb-1">
                โน้ตภายใน (ส่วนตัว)
              </label>
              <textarea
                rows={2}
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                placeholder="บันทึกช่วยจำ เช่น มัดจำแล้ว 50%, รอส่งไฟล์ไฟนอล..."
                className="w-full px-3 py-2 rounded-xl bg-[#131D47]/90 border border-[#B9A6F0]/30 text-[#F8F5EE] focus:outline-none focus:border-[#B9A6F0]"
              />
            </div>
          </div>

          {/* Toggle ซ่อนชื่อบนหน้าสาธารณะ & Archive */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideName}
                onChange={(e) => setHideName(e.target.checked)}
                className="w-4 h-4 rounded accent-[#E6C36A]"
              />
              <span className="inline-flex items-center gap-1 text-xs text-[#D3DCF2]">
                <EyeOff className="w-3.5 h-3.5 text-[#E6C36A]" />
                ซ่อนชื่อลูกค้าบนหน้าสาธารณะ (แสดงเป็น &ldquo;ลูกค้า (ไม่ประสงค์ออกนาม)&rdquo;)
              </span>
            </label>

            {initialItem && (
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={archived}
                  onChange={(e) => setArchived(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#E6C36A]"
                />
                <span className="text-xs text-[#9AA8CC]">เก็บเข้าคลัง (Archive)</span>
              </label>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#F4A2A2]/15 border border-[#F4A2A2]/50 text-xs text-[#F4A2A2]">
              {error}
            </div>
          )}

          <div className="sticky bottom-0 -mx-2 px-2 py-3 bg-[#0E1538]/95 backdrop-blur-md flex items-center justify-end gap-2.5 border-t border-[#E6C36A]/25 z-10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#0B1030] border border-[#E6C36A]/30 text-xs text-[#D3DCF2] hover:text-[#F8F5EE] cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E6C36A] to-[#F6E3A1] text-[#0B1030] font-heading font-semibold text-xs shadow-[0_0_16px_rgba(230,195,106,0.3)] hover:brightness-105 disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'กำลังบันทึก...' : 'บันทึกข้อมูลคิว'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
