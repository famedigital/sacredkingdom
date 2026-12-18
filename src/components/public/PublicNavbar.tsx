import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, Search, Sparkles, X } from 'lucide-react';
import { BHUTAN_VALLEYS, DEFAULT_COMPANY_NAME, normalizeCompanyName } from '@/lib/brand';
import { cn } from '@/lib/utils';

export function PublicNavbar({
  companyName,
  onOpenBespoke,
}: {
  companyName?: string;
  onOpenBespoke: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const brandName = normalizeCompanyName(companyName || DEFAULT_COMPANY_NAME);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  const isHome = location.pathname === '/';
  const transparent = isHome && !scrolled && !megaOpen;

  return (
    <header
      onMouseLeave={() => setMegaOpen(false)}
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-500',
        transparent
          ? 'bg-gradient-to-b from-black/70 via-black/30 to-transparent text-[#F4F1EA]'
          : 'border-b border-[#C4A35A]/25 bg-[#0A0A0A]/92 text-[#F4F1EA] backdrop-blur-xl'
      )}
    >
      <div className="container flex h-20 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/brand/logo-3d-quiet-luxury.png"
            alt={brandName}
            className="h-10 w-auto object-contain"
          />
          <span className="hidden font-accent text-lg tracking-[0.12em] text-[#E8D5A3] sm:inline">
            {brandName}
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-[13px] tracking-[0.12em] uppercase lg:flex">
          <Link to="/tours" className="text-[#F4F1EA]/85 transition hover:text-[#E8D5A3]">
            Journeys
          </Link>
          <button
            type="button"
            onMouseEnter={() => setMegaOpen(true)}
            onClick={() => setMegaOpen((p) => !p)}
            className="flex items-center gap-1.5 text-[#F4F1EA]/85 transition hover:text-[#E8D5A3]"
          >
            Valleys <ChevronDown className="h-3.5 w-3.5" />
          </button>
          <Link to="/bhutan" className="text-[#F4F1EA]/85 transition hover:text-[#E8D5A3]">
            Bhutan
          </Link>
          <Link to="/journal" className="text-[#F4F1EA]/85 transition hover:text-[#E8D5A3]">
            Journal
          </Link>
          <Link to="/about" className="text-[#F4F1EA]/85 transition hover:text-[#E8D5A3]">
            Atelier
          </Link>
          <Link to="/contact" className="text-[#F4F1EA]/85 transition hover:text-[#E8D5A3]">
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('skt:open-command'))}
            className="hidden items-center gap-2 rounded-full border border-[#C4A35A]/30 bg-white/5 px-3.5 py-1.5 text-xs text-[#E8D5A3] transition hover:border-[#C4A35A] sm:flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="tracking-wider">⌘K</span>
          </button>
          <button
            type="button"
            onClick={onOpenBespoke}
            className="flex items-center gap-2 rounded-full border border-[#C4A35A] bg-[#C4A35A]/15 px-4 py-2 text-[11px] font-medium tracking-[0.16em] text-[#E8D5A3] uppercase transition hover:bg-[#C4A35A] hover:text-[#0A0A0A]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Bespoke</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className="rounded-lg border border-white/15 p-2 text-[#F4F1EA] lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mega Menu for Valleys */}
      <AnimatePresence>
        {megaOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="hidden border-t border-[#C4A35A]/20 bg-[#0A0A0A]/98 py-7 lg:block"
          >
            <div className="container grid grid-cols-3 gap-4">
              {BHUTAN_VALLEYS.map((v) => (
                <Link
                  key={v.slug}
                  to={`/experience/${v.slug}`}
                  className="group rounded-xl border border-transparent p-3.5 transition hover:border-[#C4A35A]/45 hover:bg-[#C4A35A]/10"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-accent text-xl text-[#F4F1EA] group-hover:text-[#E8D5A3]">
                      {v.name}
                    </span>
                    <span className="text-[11px] text-[#C4A35A]">{v.altitude}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-[#C4B896]/80">{v.summary}</p>
                </Link>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-[#C4A35A]/20 bg-[#0A0A0A] px-6 py-6 lg:hidden"
          >
            <div className="flex flex-col gap-4 text-sm tracking-[0.14em] uppercase">
              <Link to="/tours">Journeys</Link>
              <Link to="/experience">Valleys & Dzongkhags</Link>
              <Link to="/bhutan">Bhutan Guide</Link>
              <Link to="/journal">Journal</Link>
              <Link to="/about">Atelier & Founder</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/admin/login" className="pt-2 text-xs text-[#C4A35A]">
                Staff & Operations Portal
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
