import React, { useEffect, useState } from 'react';
import { CheckCircle2, ImagePlus, Save, Trash2 } from 'lucide-react';
import type { SiteSettings } from '../../types/api';
import { sanitizeMascotUrl } from '../../utils/url';
import { MascotSheepSvg } from '../svg/SheepIllustration';

interface SiteSettingsFormProps {
  settings: SiteSettings;
  r2Available: boolean;
  onSaved: () => void;
}

export const SiteSettingsForm: React.FC<SiteSettingsFormProps> = ({
  settings,
  r2Available,
  onSaved,
}) => {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'บันทึกการตั้งค่าไม่สำเร็จ');
      } else {
        setMessage('บันทึกการตั้งค่าเว็บไซต์เรียบร้อยแล้ว ✦');
        onSaved();
      }
    } catch {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/admin/upload-mascot', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mascot_url?: string;
        error?: string;
      };
      if (!res.ok || !data.mascot_url) {
        setError(
          data.error ||
            'อัปโหลดไม่สำเร็จ คุณสามารถวาง URL รูปภาพในช่อง URL ด้านล่างแทนได้'
        );
      } else {
        setForm((prev) => ({ ...prev, mascot_url: data.mascot_url! }));
        setMessage('อัปโหลดรูปมาสคอตขึ้น Cloudflare R2 สำเร็จแล้ว ✦');
        onSaved();
      }
    } catch {
      setError('เกิดข้อผิดพลาดในการอัปโหลดไฟล์');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="mystic-card rounded-3xl p-5 md:p-6 space-y-5 text-sm"
    >
      <div>
        <h3 className="text-lg font-heading font-semibold text-[#F6E3A1]">
          ✦ ตั้งค่าข้อมูลร้านและหน้าเว็บ
        </h3>
        <p className="text-xs text-[#9AA8CC] mt-0.5">
          ปรับเปลี่ยนชื่อร้าน รูปน้องมาสคอต ข้อความประกาศ สถานะรับคิว และช่องทางติดต่อได้ทั้งหมด
        </p>
      </div>

      {/* รูปมาสคอต (R2 Upload + URL Input Fallback) */}
      <div className="p-4 rounded-2xl bg-[#0B1030]/75 border border-[#E6C36A]/30 flex flex-col sm:flex-row items-center gap-4">
        <div className="w-24 h-28 rounded-t-full rounded-b-xl bg-[#131D47] border-2 border-[#E6C36A] overflow-hidden flex items-center justify-center shrink-0">
          {sanitizeMascotUrl(form.mascot_url) ? (
            <img
              src={sanitizeMascotUrl(form.mascot_url)}
              alt="ตัวอย่างรูปมาสคอต"
              className="w-full h-full object-cover"
            />
          ) : (
            <MascotSheepSvg className="w-18 h-18" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <label className="px-3.5 py-2 rounded-xl bg-[#1B2A5C] hover:bg-[#253875] border border-[#E6C36A]/45 text-xs font-heading text-[#F6E3A1] inline-flex items-center gap-1.5 cursor-pointer">
              <ImagePlus className="w-4 h-4" />
              <span>
                {uploading ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปมาสคอต (PNG/JPG/WEBP ≤ 2MB)'}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            {form.mascot_url && (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, mascot_url: '' }))}
                className="px-3 py-2 rounded-xl bg-[#F4A2A2]/15 border border-[#F4A2A2]/40 text-xs text-[#F4A2A2] inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ใช้รูปแกะเริ่มต้น</span>
              </button>
            )}
          </div>

          <div>
            <label className="block text-[11px] text-[#9AA8CC] mb-1">
              หรือวางลิงก์ URL รูปมาสคอตโดยตรง {!r2Available && '(แนะนำเมื่อยังไม่เปิดใช้ R2)'}
            </label>
            <input
              type="text"
              value={form.mascot_url}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, mascot_url: e.target.value }))
              }
              placeholder="เช่น /api/media/mascot.png หรือ https://..."
              className="w-full px-3 py-2 rounded-xl bg-[#131D47] border border-[#E6C36A]/30 text-xs text-[#F8F5EE] focus:outline-none focus:border-[#F6E3A1]"
            />
          </div>
        </div>
      </div>

      {/* ชื่อร้าน & ชื่อสำหรับลงคิว */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-[#F6E3A1] mb-1">
            ชื่อร้าน / หัวเว็บ (shop_name) *
          </label>
          <input
            type="text"
            required
            value={form.shop_name}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, shop_name: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#F6E3A1] mb-1">
            ชื่อสำหรับลงคิว (queue_name) *
          </label>
          <input
            type="text"
            required
            value={form.queue_name}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, queue_name: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE]"
          />
        </div>
      </div>

      {/* สถานะร้าน + วันที่เปิดรับคิวถัดไป + รูปแบบวันที่ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs text-[#F6E3A1] mb-1">สถานะร้าน</label>
          <select
            value={form.shop_state}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                shop_state: e.target.value as SiteSettings['shop_state'],
              }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE]"
          >
            <option value="open">เปิดรับคิว</option>
            <option value="full">คิวเต็ม</option>
            <option value="closed">พักรับงาน</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-[#F6E3A1] mb-1">
            คิวว่างถัดไป / วันที่เปิดรับ
          </label>
          <input
            type="text"
            value={form.next_queue_date}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, next_queue_date: e.target.value }))
            }
            placeholder="เช่น 9 DEC 2026"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#F6E3A1] mb-1">รูปแบบการแสดงวันที่</label>
          <select
            value={form.date_format}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                date_format: e.target.value as SiteSettings['date_format'],
              }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE]"
          >
            <option value="dd/mm/yy_be">dd/mm/yy พ.ศ. (เช่น 21/11/69)</option>
            <option value="dd/mm/yyyy_be">dd/mm/yyyy พ.ศ. (เช่น 21/11/2569)</option>
            <option value="dd_mmm_yyyy_ad">dd MMM yyyy ค.ศ. (เช่น 21 NOV 2026)</option>
          </select>
        </div>
      </div>

      {/* ข้อความประกาศ */}
      <div>
        <label className="block text-xs text-[#F6E3A1] mb-1">
          ข้อความประกาศบนการ์ดหัวเว็บ
        </label>
        <textarea
          rows={2}
          value={form.announcement}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, announcement: e.target.value }))
          }
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE]"
        />
      </div>

      {/* ช่องทางติดต่อ Facebook & Instagram */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-xs text-[#F6E3A1]">ชื่อ Facebook</label>
          <input
            type="text"
            value={form.facebook_name}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, facebook_name: e.target.value }))
            }
            className="w-full px-3.5 py-2 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE]"
          />
          <label className="block text-xs text-[#9AA8CC]">ลิงก์ URL Facebook</label>
          <input
            type="text"
            value={form.facebook_url}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, facebook_url: e.target.value }))
            }
            className="w-full px-3.5 py-2 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-xs text-[#F8F5EE]"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs text-[#F6E3A1]">ชื่อ Instagram</label>
          <input
            type="text"
            value={form.instagram_name}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, instagram_name: e.target.value }))
            }
            className="w-full px-3.5 py-2 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-[#F8F5EE]"
          />
          <label className="block text-xs text-[#9AA8CC]">ลิงก์ URL Instagram</label>
          <input
            type="text"
            value={form.instagram_url}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, instagram_url: e.target.value }))
            }
            className="w-full px-3.5 py-2 rounded-xl bg-[#0B1030]/90 border border-[#E6C36A]/35 text-xs text-[#F8F5EE]"
          />
        </div>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-[#8FD3C0]/15 border border-[#8FD3C0]/50 text-xs text-[#8FD3C0] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-[#F4A2A2]/15 border border-[#F4A2A2]/50 text-xs text-[#F4A2A2]">
          {error}
        </div>
      )}

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#E6C36A] to-[#F6E3A1] text-[#0B1030] font-heading font-semibold text-sm shadow-[0_0_18px_rgba(230,195,106,0.35)] hover:brightness-105 disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่าทั้งหมด'}</span>
        </button>
      </div>
    </form>
  );
};
