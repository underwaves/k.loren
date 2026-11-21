import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Lock, Sparkles } from 'lucide-react';
import { RococoCornerSvg, SunMoonCrestSvg } from '../svg/CelestialMotifs';
import { MascotSheepSvg } from '../svg/SheepIllustration';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onBackPublic: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onLoginSuccess,
  onBackPublic,
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('กรุณากรอกรหัสผ่านเจ้าของร้าน');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; ok?: boolean };
      if (!res.ok) {
        setError(data.error || 'เข้าสู่ระบบไม่สำเร็จ');
      } else {
        setPassword('');
        onLoginSuccess();
      }
    } catch {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md mystic-card rounded-3xl p-6 md:p-8 relative overflow-hidden">
        <RococoCornerSvg className="absolute top-3 left-3 w-6 h-6 opacity-80" />
        <RococoCornerSvg className="absolute top-3 right-3 w-6 h-6 opacity-80 scale-x-[-1]" />
        <RococoCornerSvg className="absolute bottom-3 left-3 w-6 h-6 opacity-80 scale-y-[-1]" />
        <RococoCornerSvg className="absolute bottom-3 right-3 w-6 h-6 opacity-80 scale-[-1]" />

        <div className="flex flex-col items-center text-center">
          <div className="relative mb-2">
            <MascotSheepSvg className="w-24 h-24 animate-gentle-bob" />
          </div>
          <div className="inline-flex items-center gap-2 text-[#F6E3A1] mb-1">
            <SunMoonCrestSvg className="w-6 h-6" />
            <h1 className="text-xl md:text-2xl font-heading font-semibold gold-glow-text">
              หลังบ้านเจ้าของร้าน LORENTZX
            </h1>
          </div>
          <p className="text-xs md:text-sm text-[#D3DCF2]">
            เข้าสู่ระบบเพื่อจัดการคิวคอมมิชชัน สถานะงาน และตั้งค่าหอดูดาว ✦
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[#F6E3A1] mb-1.5"
            >
              รหัสผ่านเจ้าของร้าน (Admin Password)
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#E6C36A] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน..."
                autoFocus
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#0B1030]/85 border border-[#E6C36A]/40 text-sm text-[#F8F5EE] placeholder-[#9AA8CC] focus:outline-none focus:border-[#F6E3A1] focus:ring-2 focus:ring-[#E6C36A]/25"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#F4A2A2]/15 border border-[#F4A2A2]/50 text-xs text-[#F4A2A2] text-center"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#E6C36A] to-[#F6E3A1] text-[#0B1030] font-heading font-semibold text-sm shadow-[0_0_20px_rgba(230,195,106,0.35)] hover:brightness-105 disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>{loading ? 'กำลังตรวจสอบรหัสผ่าน...' : 'เข้าสู่ระบบจัดการคิว'}</span>
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#E6C36A]/20 text-center">
          <button
            type="button"
            onClick={onBackPublic}
            className="inline-flex items-center gap-1.5 text-xs text-[#9AA8CC] hover:text-[#F6E3A1] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>กลับไปหน้าเช็คคิวฝั่งลูกค้า</span>
          </button>
        </div>
      </div>

      <p className="mt-4 text-[11px] text-[#9AA8CC] flex items-center gap-1">
        <Sparkles className="w-3 h-3 text-[#E6C36A]" />
        ระบบป้องกันการเดารหัสผ่านอัตโนมัติ (จำกัด 5 ครั้ง / 10 นาที)
      </p>
    </div>
  );
};
