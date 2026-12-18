import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { MagneticButton } from '@/components/motion/KineticPrimitives';
import type { HeroSlide } from '@/hooks/usePublicData';
import { focalToObjectPosition, optimizeCloudinaryUrl } from '@/lib/utils';

const HimalayanTerrainCanvas = lazy(() =>
  import('@/components/three/HimalayanTerrainCanvas').then((m) => ({ default: m.HimalayanTerrainCanvas }))
);

const FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: 'fallback-1',
    title: 'Where the Clouds Bow to Ancient Monasteries',
    subtitle: 'Private, tailor-made luxury journeys across the Kingdom of Bhutan.',
    image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140687/sacred-himalaya/hero-1.jpg',
    cta_text: 'Explore Journeys',
    cta_link: '/tours',
  },
  {
    id: 'fallback-2',
    title: 'Sacred Valleys & Fortress Sanctuaries',
    subtitle: 'Curated by Bhutanese hosts with direct access to flagship lodges and festivals.',
    image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140688/sacred-himalaya/hero-2.jpg',
    cta_text: 'Explore Valleys',
    cta_link: '/experience',
  },
  {
    id: 'fallback-3',
    title: 'Unhurried Himalayan Expeditions',
    subtitle: 'From Paro Taktsang to the alpine passes of Bumthang and Phobjikha.',
    image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140689/sacred-himalaya/hero-3.jpg',
    cta_text: 'Bhutan Guide',
    cta_link: '/bhutan',
  },
];

export function Hero3DStage({
  slides = [],
  onOpenBespoke,
}: {
  slides?: HeroSlide[];
  onOpenBespoke: () => void;
}) {
  const activeSlides = slides.length > 0 ? slides : FALLBACK_SLIDES;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [activeSlides.length]);

  const current = activeSlides[index] || activeSlides[0];

  return (
    <section className="relative flex min-h-[100svh] w-full items-end overflow-hidden bg-[#0A0A0A] pt-24 pb-14 text-[#F4F1EA]">
      {/* Background Photography with Ken Burns */}
      <AnimatePresence mode="sync">
        <motion.img
          key={current.id}
          src={optimizeCloudinaryUrl(current.image_url, 1440)}
          alt={current.title || 'Bhutan'}
          fetchPriority="high"
          initial={{ opacity: 0, scale: 1.07 }}
          animate={{ opacity: 0.72, scale: 1.0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          style={{ objectPosition: focalToObjectPosition(current.image_focal_x, current.image_focal_y) }}
          className="luxury-photo pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>

      {/* Atmospheric Gradients */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/45 to-black/50" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/80 via-transparent to-transparent" />

      {/* 3D Three.js Himalayan Topographic Ridge & Golden Dust (Lazy loaded) */}
      <Suspense fallback={null}>
        <HimalayanTerrainCanvas className="pointer-events-none absolute inset-0 z-10 h-full w-full opacity-90" />
      </Suspense>

      {/* Foreground Content */}
      <div className="container relative z-20 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="mb-5 flex items-center gap-3 text-[11px] tracking-[0.28em] text-[#E8D5A3] uppercase">
            <Compass className="h-3.5 w-3.5 text-[#C4A35A]" />
            <span>27.4728° N · 89.6393° E · Kingdom of Bhutan</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="font-accent text-[clamp(2.7rem,6vw,5.4rem)] leading-[0.98] font-medium tracking-tight text-[#F4F1EA]">
                {current.title || 'Bhutan, Curated in Quiet Luxury'}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#E8D5A3]/85 md:text-lg">
                {current.subtitle || current.description || 'Private cultural immersions, sacred festivals, and Himalayan expeditions.'}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <MagneticButton>
              <Link
                to={current.cta_link || '/tours'}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#C4A35A] px-7 py-3.5 text-xs font-semibold tracking-[0.2em] text-[#0A0A0A] uppercase transition hover:bg-[#E8D5A3]"
              >
                <span>{current.cta_text || 'Explore Journeys'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </MagneticButton>
            <MagneticButton>
              <button
                type="button"
                onClick={onOpenBespoke}
                className="inline-flex items-center gap-2.5 rounded-full border border-[#C4A35A]/60 bg-black/40 px-7 py-3.5 text-xs font-medium tracking-[0.2em] text-[#E8D5A3] uppercase backdrop-blur-md transition hover:border-[#E8D5A3] hover:bg-[#C4A35A]/15"
              >
                <Sparkles className="h-4 w-4" />
                <span>Commission Private Trip</span>
              </button>
            </MagneticButton>
          </div>
        </div>

        {/* Slide Scrubber HUD */}
        <div className="flex items-center gap-4 self-start lg:self-end">
          <span className="font-accent text-2xl text-[#E8D5A3]">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div className="flex gap-1.5">
            {activeSlides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-1 rounded-full transition-all duration-500 ${
                  idx === index ? 'w-10 bg-[#C4A35A]' : 'w-3 bg-white/30 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-[#C4B896]/70">
            {String(activeSlides.length).padStart(2, '0')}
          </span>
        </div>
      </div>
    </section>
  );
}
