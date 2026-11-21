import type { Context, Next } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type { Env } from './types';

const COOKIE_NAME = 'lorentzx_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 วัน

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

/**
 * เปรียบเทียบรหัสผ่านแบบ Constant-Time ด้วย SHA-256 + bitwise XOR
 * ป้องกัน Timing Attack โดยไม่รั่วไหลความยาวของรหัสผ่านจริง
 */
export async function verifyPasswordConstantTime(
  inputPassword: string,
  expectedPassword: string
): Promise<boolean> {
  const encoder = new TextEncoder();
  const [inputHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(inputPassword)),
    crypto.subtle.digest('SHA-256', encoder.encode(expectedPassword)),
  ]);

  const a = new Uint8Array(inputHash);
  const b = new Uint8Array(expectedHash);
  if (a.length !== b.length) return false;

  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function signHmac(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return toHex(signature);
}

/**
 * สร้างโทเคนเซสชันรูปแบบ "<exp>.<nonce>.<hmac_hex>"
 */
export async function createSessionToken(secret: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const randomBytes = new Uint8Array(12);
  crypto.getRandomValues(randomBytes);
  const nonce = toHex(randomBytes.buffer);
  const payload = `${exp}.${nonce}`;
  const sig = await signHmac(payload, secret);
  return `${payload}.${sig}`;
}

/**
 * ตรวจสอบโทเคนเซสชันด้วย Constant-Time HMAC comparison และวันหมดอายุ
 */
export async function verifySessionToken(
  token: string | undefined,
  secret: string
): Promise<boolean> {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [expStr, nonce, providedSig] = parts;
  const exp = parseInt(expStr, 10);
  const now = Math.floor(Date.now() / 1000);
  if (isNaN(exp) || exp <= now) {
    return false;
  }

  const payload = `${expStr}.${nonce}`;
  const expectedSig = await signHmac(payload, secret);
  return verifyPasswordConstantTime(providedSig, expectedSig);
}

export function setAdminSessionCookie(c: Context<{ Bindings: Env }>, token: string) {
  const isHttps = new URL(c.req.url).protocol === 'https:';
  setCookie(c, COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'Strict',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie(c: Context<{ Bindings: Env }>) {
  const isHttps = new URL(c.req.url).protocol === 'https:';
  deleteCookie(c, COOKIE_NAME, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'Strict',
    path: '/',
  });
}

/**
 * Middleware ตรวจ session สำหรับทุก endpoint ภายใต้ /api/admin/* (ยกเว้น /login)
 */
export async function requireAdminAuth(
  c: Context<{ Bindings: Env }>,
  next: Next
) {
  const secret = c.env.SESSION_SECRET;
  if (!secret) {
    return c.json(
      { error: 'เซิร์ฟเวอร์ยังไม่ได้ตั้งค่า SESSION_SECRET ใน .dev.vars หรือ Wrangler Secret' },
      500
    );
  }

  const token = getCookie(c, COOKIE_NAME);
  const valid = await verifySessionToken(token, secret);
  if (!valid) {
    return c.json({ error: 'Unauthorized: กรุณาเข้าสู่ระบบเจ้าของร้านก่อนใช้งาน' }, 401);
  }

  await next();
}
