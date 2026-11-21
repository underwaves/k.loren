const SHORT_MONTHS_EN = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
];

/**
 * แปลงวันที่ ISO (YYYY-MM-DD หรือ YYYY-MM-DD HH:mm:ss) เป็นรูปแบบที่ตั้งค่าไว้ในร้าน
 * ค่าเริ่มต้น: dd/mm/yy พ.ศ. เช่น 21/11/69
 */
export function formatDisplayDate(
  dateStr: string | null | undefined,
  format: 'dd/mm/yy_be' | 'dd/mm/yyyy_be' | 'dd_mmm_yyyy_ad' = 'dd/mm/yy_be'
): string {
  if (!dateStr || !dateStr.trim()) return '-';
  const clean = dateStr.trim().split('T')[0].split(' ')[0];
  const parts = clean.split('-');
  if (parts.length !== 3) return dateStr;

  const yearAD = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  if (isNaN(yearAD) || isNaN(month) || isNaN(day) || month < 1 || month > 12) {
    return dateStr;
  }

  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  const yearBE = yearAD >= 2400 ? yearAD : yearAD + 543;

  if (format === 'dd/mm/yyyy_be') {
    return `${dd}/${mm}/${yearBE}`;
  }
  if (format === 'dd_mmm_yyyy_ad') {
    const actualAD = yearAD >= 2400 ? yearAD - 543 : yearAD;
    return `${dd} ${SHORT_MONTHS_EN[month - 1]} ${actualAD}`;
  }
  const yyBE = String(yearBE).slice(-2);
  return `${dd}/${mm}/${yyBE}`;
}

/**
 * คำนวณสถานะเดดไลน์ (เลยกำหนด / ใกล้เดดไลน์ภายใน 3 วัน / ปกติ)
 */
export function getDeadlineStatus(
  deadlineStr: string | null | undefined,
  isDone: boolean
): 'overdue' | 'soon' | 'normal' | 'none' {
  if (!deadlineStr || !deadlineStr.trim() || isDone) return 'none';
  const clean = deadlineStr.trim().split('T')[0].split(' ')[0];
  const parts = clean.split('-');
  if (parts.length !== 3) return 'none';

  let yearAD = parseInt(parts[0], 10);
  if (yearAD >= 2400) yearAD -= 543;
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);

  const deadlineDate = new Date(yearAD, month, day, 23, 59, 59);
  const now = new Date();
  const diffMs = deadlineDate.getTime() - now.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffDays < 0) return 'overdue';
  if (diffDays <= 4) return 'soon';
  return 'normal';
}

/**
 * คำนวณข้อความจำนวนวันที่เหลือสำหรับแสดงคู่กับเส้นลูกศร วันที่สั่ง → เดดไลน์
 * เช่น "เหลืออีก N วัน", "ครบกำหนดวันนี้", หรือ "เลยกำหนด N วัน"
 */
export function getDaysRemainingInfo(
  deadlineStr: string | null | undefined,
  isDone: boolean
): {
  label: string;
  tone: 'normal' | 'soon' | 'overdue' | 'done' | 'neutral';
} {
  if (isDone) {
    return { label: 'เสร็จสมบูรณ์', tone: 'done' };
  }
  if (!deadlineStr || !deadlineStr.trim()) {
    return { label: 'ไม่ระบุวันส่ง', tone: 'neutral' };
  }
  const clean = deadlineStr.trim().split('T')[0].split(' ')[0];
  const parts = clean.split('-');
  if (parts.length !== 3) {
    return { label: deadlineStr, tone: 'neutral' };
  }

  let yearAD = parseInt(parts[0], 10);
  if (yearAD >= 2400) yearAD -= 543;
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetMidnight = new Date(yearAD, month, day);

  const diffDays = Math.round(
    (targetMidnight.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < 0) {
    return {
      label: `เลยกำหนด ${Math.abs(diffDays)} วัน`,
      tone: 'overdue',
    };
  }
  if (diffDays === 0) {
    return {
      label: 'ครบกำหนดวันนี้',
      tone: 'soon',
    };
  }
  return {
    label: `เหลืออีก ${diffDays} วัน`,
    tone: diffDays <= 3 ? 'soon' : 'normal',
  };
}
