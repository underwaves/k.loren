import React from 'react';

/**
 * แกะน้อยกระโดดข้ามดาว (ใช้ในหน้า Loading Screen และการ์ดตกแต่ง)
 */
export const JumpingSheepSvg: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <svg
    viewBox="0 0 160 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* เส้นวิถีโค้งดาวทอง */}
    <path
      d="M20 112 C 55 58, 105 58, 140 112"
      stroke="#E6C36A"
      strokeWidth="1.5"
      strokeDasharray="4 4"
      strokeOpacity="0.6"
    />
    {/* ดาวทองดวงใหญ่ด้านล่างที่แกะกระโดดข้าม */}
    <g transform="translate(80, 104)">
      <path
        d="M0 -15 L4 -4 L15 0 L4 4 L0 15 L-4 4 L-15 0 L-4 -4 Z"
        fill="#F6E3A1"
        stroke="#E6C36A"
        strokeWidth="1"
      />
      <circle cx="0" cy="0" r="3" fill="#FFFDF7" />
    </g>

    {/* ดาวเล็กๆ รอบตัวแกะ */}
    <path d="M32 42 L34 47 L39 49 L34 51 L32 56 L30 51 L25 49 L30 47 Z" fill="#7FDCE0" opacity="0.85" />
    <path d="M128 36 L129.5 40 L133.5 41.5 L129.5 43 L128 47 L126.5 43 L122.5 41.5 L126.5 40 Z" fill="#F6E3A1" />
    <circle cx="46" cy="28" r="2" fill="#B9A6F0" />
    <circle cx="115" cy="24" r="2.2" fill="#8FD3C0" />

    {/* ตัวแกะน้อยกำลังกระโดด */}
    <g transform="translate(36, 18) rotate(-8 44 40)">
      {/* ขาหลัง */}
      <path d="M22 58 L14 74" stroke="#E6C36A" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M32 60 L26 75" stroke="#D1AD56" strokeWidth="4.5" strokeLinecap="round" />
      {/* ขาหน้า */}
      <path d="M58 58 L68 72" stroke="#D1AD56" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M66 54 L79 66" stroke="#E6C36A" strokeWidth="4.5" strokeLinecap="round" />

      {/* หางปุย */}
      <circle cx="15" cy="46" r="7" fill="#F8F5EE" stroke="#E6C36A" strokeWidth="1.2" />

      {/* ลำตัวขนปุยเมฆพาสเทล */}
      <path
        d="M24 34
           C 22 24, 35 20, 42 25
           C 48 18, 62 20, 65 29
           C 74 30, 76 43, 69 50
           C 71 58, 60 65, 51 61
           C 45 66, 32 65, 28 58
           C 18 58, 15 44, 24 34 Z"
        fill="#F8F5EE"
        stroke="#E6C36A"
        strokeWidth="1.6"
      />
      {/* เงาขนด้านในนุ่มๆ */}
      <path
        d="M32 52 C 38 56, 48 56, 56 51"
        stroke="#B9A6F0"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.5"
      />
      {/* ดาวทองประดับบนขนแกะ */}
      <path d="M44 38 L45.5 42 L49.5 43.5 L45.5 45 L44 49 L42.5 45 L38.5 43.5 L42.5 42 Z" fill="#E6C36A" opacity="0.8" />

      {/* หัวแกะ */}
      <g transform="translate(62, 24)">
        {/* หู */}
        <ellipse cx="-2" cy="8" rx="6" ry="3.5" transform="rotate(-25 -2 8)" fill="#25356E" stroke="#E6C36A" strokeWidth="1.2" />
        {/* ใบหน้า */}
        <ellipse cx="10" cy="14" rx="11" ry="9.5" fill="#25356E" stroke="#E6C36A" strokeWidth="1.4" />
        {/* ปุยขนบนหัว */}
        <circle cx="5" cy="5" r="5.5" fill="#F8F5EE" />
        <circle cx="11" cy="4.5" r="5" fill="#F8F5EE" />
        <circle cx="15" cy="6.5" r="4" fill="#F8F5EE" />
        {/* ตาหลับพริ้มยิ้มน่ารัก */}
        <path d="M11 13 Q 14 10 17 13" stroke="#F6E3A1" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        {/* แก้มชมพูพาสเทล */}
        <circle cx="15" cy="16.5" r="2.3" fill="#F2B5D4" opacity="0.75" />
        {/* เขาแกะสีทองโค้งเล็กๆ */}
        <path
          d="M3 6 C -3 2, -5 10, 1 12"
          stroke="#E6C36A"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </g>
  </svg>
);

/**
 * แกะน้อยมาสคอตประจำหอดูดาว (แสดงในกรอบซุ้มโค้งเมื่อยังไม่ได้อัปโหลดรูปมาสคอต)
 */
export const MascotSheepSvg: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => (
  <svg
    viewBox="0 0 140 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* วงแหวนพระจันทร์และแสงเทอร์ควอยซ์ด้านหลัง */}
    <circle cx="70" cy="68" r="50" fill="#131D47" />
    <circle cx="70" cy="68" r="46" stroke="#7FDCE0" strokeWidth="1" strokeOpacity="0.45" strokeDasharray="3 3" />
    {/* พระจันทร์เสี้ยวสีทองโค้งสมมาตรโอบด้านหลังแกะ (ระยะคอร์ด 56 < เส้นผ่านศูนย์กลาง 62 < 70) */}
    <path
      d="M 78 40 A 35 35 0 1 0 78 96 A 31 31 0 1 1 78 40 Z"
      fill="#E6C36A"
      fillOpacity="0.28"
    />
    {/* ดาวเล็กๆ ประดับในวงกลมด้านหลังแกะ */}
    <circle cx="38" cy="52" r="1.5" fill="#F6E3A1" opacity="0.85" />
    <circle cx="102" cy="48" r="1.5" fill="#7FDCE0" opacity="0.85" />
    <path d="M98 32 L99.2 35.5 L102.7 36.7 L99.2 37.9 L98 41.4 L96.8 37.9 L93.3 36.7 L96.8 35.5 Z" fill="#F6E3A1" opacity="0.9" />

    {/* ตัวแกะน้อยนั่งถือดาว */}
    <g transform="translate(25, 32)">
      {/* ขาแกะ */}
      <rect x="28" y="64" width="6" height="14" rx="3" fill="#E6C36A" />
      <rect x="54" y="64" width="6" height="14" rx="3" fill="#E6C36A" />

      {/* ขนปุยลำตัว */}
      <circle cx="30" cy="48" r="16" fill="#F8F5EE" />
      <circle cx="58" cy="48" r="16" fill="#F8F5EE" />
      <circle cx="44" cy="38" r="18" fill="#F8F5EE" />
      <circle cx="44" cy="54" r="17" fill="#F8F5EE" />
      <path
        d="M20 48 C 16 34, 30 22, 44 22 C 58 22, 72 34, 68 48 C 72 62, 58 70, 44 70 C 30 70, 16 62, 20 48 Z"
        stroke="#E6C36A"
        strokeWidth="1.5"
        fill="#F8F5EE"
      />

      {/* ผ้าพันคอสีม่วงลาเวนเดอร์ประดับดาว */}
      <path d="M30 46 Q 44 53 58 46" stroke="#B9A6F0" strokeWidth="5" strokeLinecap="round" />

      {/* ใบหน้าแกะตรงกลาง */}
      <ellipse cx="44" cy="36" rx="14" ry="12" fill="#1B2A5C" stroke="#E6C36A" strokeWidth="1.5" />

      {/* เขาแกะสีทองคู่ */}
      <path d="M29 30 C 20 25, 19 38, 27 40" stroke="#E6C36A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      <path d="M59 30 C 68 25, 69 38, 61 40" stroke="#E6C36A" strokeWidth="2.8" strokeLinecap="round" fill="none" />

      {/* ปุยขนหน้าผาก */}
      <circle cx="38" cy="24" r="6" fill="#F8F5EE" />
      <circle cx="44" cy="22" r="7" fill="#F8F5EE" />
      <circle cx="50" cy="24" r="6" fill="#F8F5EE" />

      {/* ดวงตาสีทองประกายดาว */}
      <circle cx="38" cy="36" r="2.2" fill="#F6E3A1" />
      <circle cx="50" cy="36" r="2.2" fill="#F6E3A1" />
      {/* แก้มพาสเทล */}
      <circle cx="34" cy="39.5" r="2.5" fill="#F2B5D4" opacity="0.7" />
      <circle cx="54" cy="39.5" r="2.5" fill="#F2B5D4" opacity="0.7" />
      {/* ปากยิ้ม */}
      <path d="M41.5 40 Q 44 42.5 46.5 40" stroke="#F6E3A1" strokeWidth="1.4" strokeLinecap="round" fill="none" />

      {/* ดาวทองที่แกะอุ้มอยู่ตรงอก */}
      <path
        d="M44 47 L46.5 53 L53 55.5 L46.5 58 L44 64 L41.5 58 L35 55.5 L41.5 53 Z"
        fill="#F6E3A1"
        stroke="#E6C36A"
        strokeWidth="1"
      />
    </g>
  </svg>
);

/**
 * แกะน้อยนอนหลับใต้หมู่ดาว (ใช้สำหรับ Empty State)
 */
export const SleepingSheepSvg: React.FC<{ className?: string }> = ({ className = 'w-36 h-32' }) => (
  <svg
    viewBox="0 0 180 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="sleepingSkyBackdrop" cx="50%" cy="48%" r="55%">
        <stop offset="0%" stopColor="#657CE2" stopOpacity="0.48" />
        <stop offset="65%" stopColor="#9B86E8" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#7FDCE0" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* รัศมีท้องฟ้าพาสเทลด้านหลังตัวแกะเพื่อให้ขนแกะสีขาวและดาวสีทองโดดเด่นทั้งในโหมดกลางคืนและโหมดกลางวัน */}
    <ellipse cx="90" cy="68" rx="74" ry="52" fill="url(#sleepingSkyBackdrop)" />

    {/* วงโคจรดาวด้านหลัง */}
    <ellipse
      cx="90"
      cy="86"
      rx="72"
      ry="24"
      stroke="#E6C36A"
      strokeWidth="1.2"
      strokeDasharray="4 4"
      strokeOpacity="0.65"
    />
    {/* พระจันทร์เสี้ยวด้านบน */}
    <path
      d="M126 18 A 16 16 0 1 0 144 38 A 12 12 0 1 1 126 18 Z"
      fill="#F6E3A1"
      stroke="#E6C36A"
      strokeWidth="1"
    />
    {/* ดาวรอบๆ */}
    <path d="M42 26 L44 31 L49 33 L44 35 L42 40 L40 35 L35 33 L40 31 Z" fill="#7FDCE0" />
    <path d="M75 16 L76.5 20 L80.5 21.5 L76.5 23 L75 27 L73.5 23 L69.5 21.5 L73.5 20 Z" fill="#B9A6F0" />

    {/* ตัวหนังสือ Zzz สีทอง */}
    <text x="108" y="48" fill="#E6C36A" fontSize="13" fontWeight="700" fontFamily="Mali, sans-serif">
      z
    </text>
    <text x="118" y="38" fill="#D9A02E" fontSize="16" fontWeight="700" fontFamily="Mali, sans-serif">
      Z
    </text>

    {/* หมอนเมฆสีครามพาสเทล */}
    <ellipse cx="90" cy="98" rx="54" ry="14" fill="#3B4E9E" stroke="#E6C36A" strokeWidth="1.4" strokeOpacity="0.8" />

    {/* ตัวแกะนอนขดหลับปุ๋ย */}
    <g transform="translate(42, 46)">
      <path
        d="M18 32
           C 16 20, 30 14, 40 20
           C 48 12, 64 15, 68 25
           C 78 27, 80 42, 70 48
           C 60 54, 24 54, 16 46
           C 10 42, 12 34, 18 32 Z"
        fill="#FFFDF9"
        stroke="#E2B24A"
        strokeWidth="1.8"
      />
      {/* หัวแกะหมอบหลับ */}
      <ellipse cx="68" cy="38" rx="13" ry="10" fill="#253578" stroke="#E2B24A" strokeWidth="1.5" />
      <circle cx="63" cy="29" r="5" fill="#FFFDF9" />
      <circle cx="69" cy="28" r="5.5" fill="#FFFDF9" />
      {/* ตาหลับ */}
      <path d="M66 38 Q 70 41 74 38" stroke="#F6E3A1" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {/* แก้มชมพู */}
      <circle cx="73" cy="41.5" r="2.3" fill="#F2B5D4" opacity="0.85" />
    </g>
  </svg>
);

/**
 * ไอคอนแกะจิ๋ววิ่งนำที่ปลายหลอดสถานะ (Progress Bar Runner)
 */
export const MiniSheepRunnerSvg: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 40 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* ขนแกะปุยเมฆ */}
    <circle cx="14" cy="18" r="8" fill="#F8F5EE" stroke="#E6C36A" strokeWidth="1.4" />
    <circle cx="21" cy="15" r="7.5" fill="#F8F5EE" stroke="#E6C36A" strokeWidth="1.4" />
    <circle cx="20" cy="21" r="7" fill="#F8F5EE" stroke="#E6C36A" strokeWidth="1.4" />
    <circle cx="16" cy="18" r="7.5" fill="#F8F5EE" />
    {/* หน้าแกะ */}
    <circle cx="27" cy="17" r="6" fill="#1B2A5C" stroke="#E6C36A" strokeWidth="1.4" />
    {/* ปุยหัว */}
    <circle cx="25" cy="11.5" r="3" fill="#F8F5EE" />
    {/* ตา & แก้ม */}
    <circle cx="28.5" cy="16.5" r="1.1" fill="#F6E3A1" />
    <circle cx="29.5" cy="18.8" r="1.3" fill="#F2B5D4" />
    {/* ดาวจิ๋วติดหาง */}
    <path d="M6 12 L7.2 14.8 L10 16 L7.2 17.2 L6 20 L4.8 17.2 L2 16 L4.8 14.8 Z" fill="#F6E3A1" />
  </svg>
);
