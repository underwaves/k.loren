import React from 'react';

/**
 * แผนที่ดาวโบราณ (Star Chart) เส้นรัศมีและวงกลมบางสีทองบนพื้นน้ำเงิน
 */
export const StarChartSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 600 600"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <g stroke="#E6C36A" strokeOpacity="0.22">
      {/* วงกลมแผนที่ดาวซ้อนกัน */}
      <circle cx="300" cy="300" r="260" strokeWidth="1" />
      <circle cx="300" cy="300" r="248" strokeWidth="0.7" strokeDasharray="3 6" />
      <circle cx="300" cy="300" r="195" strokeWidth="0.9" />
      <circle cx="300" cy="300" r="140" strokeWidth="0.8" strokeDasharray="6 4" />
      <circle cx="300" cy="300" r="85" strokeWidth="1" />
      <circle cx="300" cy="300" r="38" strokeWidth="0.8" />

      {/* เส้นรัศมีดาราศาสตร์ 12 ทิศ */}
      <line x1="300" y1="20" x2="300" y2="580" strokeWidth="0.7" />
      <line x1="20" y1="300" x2="580" y2="300" strokeWidth="0.7" />
      <line x1="102" y1="102" x2="498" y2="498" strokeWidth="0.6" />
      <line x1="498" y1="102" x2="102" y2="498" strokeWidth="0.6" />
      <line x1="170" y1="58" x2="430" y2="542" strokeWidth="0.5" strokeDasharray="4 4" />
      <line x1="430" y1="58" x2="170" y2="542" strokeWidth="0.5" strokeDasharray="4 4" />
      <line x1="58" y1="170" x2="542" y2="430" strokeWidth="0.5" strokeDasharray="4 4" />
      <line x1="58" y1="430" x2="542" y2="170" strokeWidth="0.5" strokeDasharray="4 4" />

      {/* รูปดาวเรขาคณิตใจกลางแผนที่ดาว */}
      <polygon
        points="300,215 322,278 385,300 322,322 300,385 278,322 215,300 278,278"
        strokeWidth="0.9"
      />
      {/* วงโคจรเยื้องศูนย์แบบแผนที่ดาราศาสตร์โบราณ */}
      <circle cx="300" cy="245" r="115" strokeWidth="0.7" />
      <circle cx="255" cy="330" r="95" strokeWidth="0.7" />
      <circle cx="345" cy="330" r="95" strokeWidth="0.7" />

      {/* เส้นกลุ่มดาว (Constellations) */}
      <polyline points="145,190 180,165 225,180 245,145" strokeWidth="1" stroke="#7FDCE0" strokeOpacity="0.35" />
      <polyline points="420,410 455,380 485,415 515,390" strokeWidth="1" stroke="#B9A6F0" strokeOpacity="0.35" />
    </g>

    {/* จุดดาวบนแผนที่ */}
    <circle cx="145" cy="190" r="2.5" fill="#7FDCE0" fillOpacity="0.6" />
    <circle cx="180" cy="165" r="3" fill="#F6E3A1" fillOpacity="0.7" />
    <circle cx="225" cy="180" r="2" fill="#7FDCE0" fillOpacity="0.6" />
    <circle cx="245" cy="145" r="3.5" fill="#F6E3A1" fillOpacity="0.8" />
    <circle cx="420" cy="410" r="2.5" fill="#B9A6F0" fillOpacity="0.6" />
    <circle cx="455" cy="380" r="3" fill="#F6E3A1" fillOpacity="0.7" />
    <circle cx="485" cy="415" r="2.5" fill="#8FD3C0" fillOpacity="0.6" />
  </svg>
);

/**
 * ตราพระจันทร์เสี้ยวคู่ดวงอาทิตย์ (แรงบันดาลใจจากปกหนังสือสีกรมท่าลายทองโรโคโคใน moodboard)
 */
export const SunMoonCrestSvg: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* วงแหวนรอบนอกประดับจุดดาว */}
    <circle cx="32" cy="32" r="29" stroke="#E6C36A" strokeWidth="1" strokeOpacity="0.55" strokeDasharray="2 3" />
    {/* รัศมีดวงอาทิตย์ตรงกลาง */}
    <g stroke="#E6C36A" strokeWidth="1.2" strokeLinecap="round" opacity="0.85">
      <line x1="28" y1="14" x2="28" y2="19" />
      <line x1="28" y1="45" x2="28" y2="50" />
      <line x1="10" y1="32" x2="15" y2="32" />
      <line x1="15" y1="19" x2="19" y2="23" />
      <line x1="15" y1="45" x2="19" y2="41" />
      <line x1="38" y1="19" x2="35" y2="23" />
      <line x1="38" y1="45" x2="35" y2="41" />
    </g>
    <circle cx="28" cy="32" r="8" fill="#E6C36A" fillOpacity="0.3" stroke="#F6E3A1" strokeWidth="1.4" />
    {/* พระจันทร์เสี้ยวโอบด้านขวา */}
    <path
      d="M30 12 A 20 20 0 1 1 30 52 A 15 15 0 1 0 30 12 Z"
      fill="#F6E3A1"
      stroke="#E6C36A"
      strokeWidth="1.2"
    />
    {/* ประกายเทอร์ควอยซ์ */}
    <circle cx="28" cy="32" r="3" fill="#7FDCE0" />
  </svg>
);

/**
 * ลูกแก้วดาราศาสตร์ (Armillary Sphere) วงโคจรสีทองและดาวหลายแฉก
 */
export const ArmillarySphereSvg: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="50" cy="50" r="42" stroke="#E6C36A" strokeWidth="1.4" strokeOpacity="0.7" />
    <circle cx="50" cy="50" r="36" stroke="#E6C36A" strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.5" />
    <ellipse cx="50" cy="50" rx="42" ry="16" transform="rotate(-28 50 50)" stroke="#F6E3A1" strokeWidth="1.3" strokeOpacity="0.75" />
    <ellipse cx="50" cy="50" rx="42" ry="16" transform="rotate(32 50 50)" stroke="#7FDCE0" strokeWidth="1.1" strokeOpacity="0.55" />
    <ellipse cx="50" cy="50" rx="18" ry="42" transform="rotate(12 50 50)" stroke="#E6C36A" strokeWidth="1" strokeOpacity="0.5" />
    <line x1="50" y1="4" x2="50" y2="96" stroke="#E6C36A" strokeWidth="1" strokeOpacity="0.45" />
    {/* ดาวทองแปดแฉกตรงใจกลาง */}
    <path
      d="M50 34 L53 45 L64 45 L55 51 L58 62 L50 55 L42 62 L45 51 L36 45 L47 45 Z"
      fill="#F6E3A1"
      fillOpacity="0.25"
    />
    <path
      d="M50 36 L52.5 47.5 L64 50 L52.5 52.5 L50 64 L47.5 52.5 L36 50 L47.5 47.5 Z"
      fill="#F6E3A1"
      stroke="#E6C36A"
      strokeWidth="0.8"
    />
    <circle cx="50" cy="50" r="3" fill="#7FDCE0" />
  </svg>
);

/**
 * ผลึกคริสตัลสีน้ำเงินเทอร์ควอยซ์ (Blue Crystal Motif)
 */
export const BlueCrystalSvg: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <polygon
      points="18,3 27,11 24,31 12,31 9,11"
      fill="url(#crystalGrad)"
      stroke="#7FDCE0"
      strokeWidth="1.3"
    />
    <polyline points="18,3 18,31" stroke="#F6E3A1" strokeWidth="0.9" strokeOpacity="0.7" />
    <polyline points="9,11 18,15 27,11" stroke="#7FDCE0" strokeWidth="1" strokeOpacity="0.8" />
    {/* แท่งคริสตัลรองด้านข้าง */}
    <polygon
      points="6,15 11,18 11,30 5,28"
      fill="#1B2A5C"
      stroke="#B9A6F0"
      strokeWidth="1"
    />
    <polygon
      points="30,16 25,19 25,30 31,28"
      fill="#1B2A5C"
      stroke="#7FDCE0"
      strokeWidth="1"
    />
    <defs>
      <linearGradient id="crystalGrad" x1="9" y1="3" x2="27" y2="31" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7FDCE0" stopOpacity="0.75" />
        <stop offset="50%" stopColor="#284B8C" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#131D47" stopOpacity="0.95" />
      </linearGradient>
    </defs>
  </svg>
);

/**
 * ลายมุมกรอบทองแบบโรโคโค (Rococo Gold Corner Ornament)
 */
export const RococoCornerSvg: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M2 34 V 12 C 2 6, 6 2, 12 2 H 34"
      stroke="#E6C36A"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M6 26 V 13 C 6 9, 9 6, 13 6 H 26"
      stroke="#F6E3A1"
      strokeWidth="1"
      strokeLinecap="round"
      strokeOpacity="0.65"
    />
    <path
      d="M8 8 L11 11 M12 4 C 15 8, 8 15, 4 12"
      stroke="#E6C36A"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <circle cx="6" cy="6" r="2" fill="#F6E3A1" />
  </svg>
);

/**
 * กุญแจโบราณและช่อลาเวนเดอร์เล็กๆ (Vintage Key & Lavender Accent)
 */
export const VintageKeySvg: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="11" cy="18" r="6" stroke="#E6C36A" strokeWidth="1.8" />
    <circle cx="11" cy="18" r="2.5" fill="#B9A6F0" fillOpacity="0.7" />
    <path d="M17 18 H 31 M26 18 V 23 M30 18 V 24" stroke="#E6C36A" strokeWidth="1.8" strokeLinecap="round" />
    {/* กลีบดอกลาเวนเดอร์เล็กๆ */}
    <ellipse cx="19" cy="13" rx="2.5" ry="1.3" transform="rotate(-30 19 13)" fill="#B9A6F0" />
    <ellipse cx="23" cy="13.5" rx="2.2" ry="1.2" transform="rotate(-25 23 13.5)" fill="#B9A6F0" opacity="0.85" />
  </svg>
);
