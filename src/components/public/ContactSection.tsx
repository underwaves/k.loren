import React from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import type { SiteSettings } from '../../types/api';
import { sanitizeHttpsUrl } from '../../utils/url';
import { BlueCrystalSvg, VintageKeySvg } from '../svg/CelestialMotifs';

interface ContactSectionProps {
  settings: SiteSettings;
}

/**
 * ข้อ 5.6: ส่วนติดต่อช่องทางร้าน
 * - Facebook: Loren Tzx
 * - Instagram: lorentzx_pi3.14
 */
export const ContactSection: React.FC<ContactSectionProps> = ({ settings }) => {
  const fbName = settings.facebook_name || 'Loren Tzx';
  const fbUrl = sanitizeHttpsUrl(
    settings.facebook_url,
    'https://www.facebook.com/search/top?q=Loren%20Tzx'
  );
  const igName = settings.instagram_name || 'lorentzx_pi3.14';
  const igUrl = sanitizeHttpsUrl(
    settings.instagram_url,
    'https://www.instagram.com/lorentzx_pi3.14/'
  );

  return (
    <section
      id="section-contact"
      aria-label="ช่องทางติดต่อร้าน"
      className="mystic-card rounded-3xl p-5 md:p-6 relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BlueCrystalSvg className="w-5 h-5" />
          <h2 className="text-lg font-heading font-semibold text-[#F6E3A1] tracking-wide">
            ช่องทางติดต่อ & สอบถามคิว
          </h2>
        </div>
        <VintageKeySvg className="w-5 h-5 opacity-80" />
      </div>

      <p className="text-xs md:text-sm text-[#D3DCF2] mb-4">
        สนใจจองคิวคอมมิชชัน สอบถามเรทราคา หรือแจ้งแก้ไขงาน ติดต่อผ่านช่องทางด้านล่างได้เลยนะคะ ✦
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Facebook */}
        <a
          href={fbUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between p-3.5 rounded-2xl bg-[#0B1030]/70 border border-[#E6C36A]/35 hover:border-[#F6E3A1] hover:bg-[#131D47] transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1B2A5C] border border-[#7FDCE0]/45 flex items-center justify-center text-[#7FDCE0] font-heading font-bold text-base">
              f
            </div>
            <div>
              <span className="text-[11px] text-[#9AA8CC] block">Facebook</span>
              <span className="text-sm font-heading font-medium text-[#F8F5EE] group-hover:text-[#F6E3A1] transition-colors">
                {fbName}
              </span>
            </div>
          </div>
          <ExternalLink className="w-4 h-4 text-[#E6C36A] group-hover:translate-x-0.5 transition-transform" />
        </a>

        {/* Instagram */}
        <a
          href={igUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between p-3.5 rounded-2xl bg-[#0B1030]/70 border border-[#E6C36A]/35 hover:border-[#F6E3A1] hover:bg-[#131D47] transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1B2A5C] border border-[#B9A6F0]/45 flex items-center justify-center text-[#B9A6F0]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-[#9AA8CC] block">Instagram</span>
              <span className="text-sm font-heading font-medium text-[#F8F5EE] group-hover:text-[#F6E3A1] transition-colors">
                {igName}
              </span>
            </div>
          </div>
          <ExternalLink className="w-4 h-4 text-[#E6C36A] group-hover:translate-x-0.5 transition-transform" />
        </a>
      </div>
    </section>
  );
};
