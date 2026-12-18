import { Link } from 'react-router-dom';
import { DEFAULT_COMPANY_NAME, normalizeCompanyName } from '@/lib/brand';

export function PublicFooter({
  companyName,
  email = 'info@sacredkingdom.travel',
  phone = '+975 17 00 00 00',
  address = 'Thimphu, Kingdom of Bhutan',
}: {
  companyName?: string;
  email?: string;
  phone?: string;
  address?: string;
}) {
  const brand = normalizeCompanyName(companyName || DEFAULT_COMPANY_NAME);

  return (
    <footer className="wash-obsidian border-t border-[#C4A35A]/25 pt-16 pb-10">
      <div className="container">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img src="/brand/logo-3d-quiet-luxury.png" alt={brand} className="h-11 w-auto" />
              <span className="font-accent text-2xl tracking-wide text-[#E8D5A3]">{brand}</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#C4B896]/85">
              Licensed Bhutanese luxury travel atelier crafting private cultural immersions, sacred festival access, and high-altitude expeditions.
            </p>
            <p className="mt-5 text-xs tracking-[0.18em] text-[#C4A35A] uppercase">
              {address} · {phone} · {email}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#C4A35A] uppercase">Journeys</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F4F1EA]/80">
              <li><Link to="/tours" className="hover:text-[#E8D5A3]">All Bhutan Packages</Link></li>
              <li><Link to="/experience" className="hover:text-[#E8D5A3]">Sacred Valleys</Link></li>
              <li><Link to="/bhutan" className="hover:text-[#E8D5A3]">Bhutan Travel Guide</Link></li>
              <li><Link to="/journal" className="hover:text-[#E8D5A3]">Field Journal</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#C4A35A] uppercase">Atelier</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F4F1EA]/80">
              <li><Link to="/about" className="hover:text-[#E8D5A3]">About & Founder</Link></li>
              <li><Link to="/faq" className="hover:text-[#E8D5A3]">Quick Answers</Link></li>
              <li><Link to="/contact" className="hover:text-[#E8D5A3]">Contact</Link></li>
              <li><Link to="/admin/login" className="text-[#C4A35A] hover:text-[#E8D5A3]">Staff Portal</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#C4A35A] uppercase">Legal</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F4F1EA]/80">
              <li><Link to="/privacy" className="hover:text-[#E8D5A3]">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#E8D5A3]">Terms & SDF</Link></li>
            </ul>
          </div>
        </div>

        <div className="gold-rule my-10" />

        <div className="flex flex-col items-start justify-between gap-4 text-xs text-[#C4B896]/70 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} {brand}. All rights reserved.</span>
          <span>27.4728° N, 89.6393° E · Kingdom of Bhutan</span>
        </div>
      </div>
    </footer>
  );
}
