const INTERNAL_MEDIA_PATH_REGEX = /^\/api\/media\/[A-Za-z0-9._-]+$/;

/**
 * ตรวจสอบและคืนค่า URL ภายนอกที่เป็น https:// เท่านั้น
 * หากไม่ถูกต้องหรือเป็น scheme ที่ไม่ปลอดภัย (เช่น javascript:, data:, http:) จะคืนค่า fallback
 */
export function sanitizeHttpsUrl(
  rawUrl: string | null | undefined,
  fallback: string
): string {
  if (!rawUrl || !rawUrl.trim()) return fallback;
  const trimmed = rawUrl.trim();
  if (/\s/.test(trimmed)) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' && parsed.hostname) {
      return parsed.toString();
    }
  } catch {
    // invalid URL
  }
  return fallback;
}

/**
 * ตรวจสอบ URL รูปมาสคอตก่อนนำไปแสดงใน <img src>
 * อนุญาตเฉพาะพาธภายใน /api/media/<filename> หรือ URL ภายนอกที่เป็น https:// เท่านั้น
 */
export function sanitizeMascotUrl(rawUrl: string | null | undefined): string {
  if (!rawUrl || !rawUrl.trim()) return '';
  const trimmed = rawUrl.trim();
  if (/\s/.test(trimmed)) return '';
  if (trimmed.startsWith('/')) {
    if (trimmed.includes('..') || trimmed.startsWith('//')) return '';
    return INTERNAL_MEDIA_PATH_REGEX.test(trimmed) ? trimmed : '';
  }
  return sanitizeHttpsUrl(trimmed, '');
}
