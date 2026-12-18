import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Mountain, Sun } from 'lucide-react';
import { BHUTAN_VALLEYS } from '@/lib/brand';
import { FolioChapter } from '@/components/motion/KineticPrimitives';

const HimalayanTerrainCanvas = lazy(() =>
  import('@/components/three/HimalayanTerrainCanvas').then((m) => ({ default: m.HimalayanTerrainCanvas }))
);

export function ValleyExplorer3D() {
  const [selectedSlug, setSelectedSlug] = useState(BHUTAN_VALLEYS[0].slug);
  const active = BHUTAN_VALLEYS.find((v) => v.slug === selectedSlug) || BHUTAN_VALLEYS[0];

  return (
    <section className="wash-obsidian relative overflow-hidden py-20 md:py-28">
      <Suspense fallback={null}>
        <HimalayanTerrainCanvas className="pointer-events-none absolute inset-0 opacity-35" intensity={0.75} />
      </Suspense>

      <div className="container relative z-10">
        <FolioChapter index="03" label="The Kingdom Folio · Interactive Valleys" dark />
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="max-w-2xl font-accent text-[clamp(2.2rem,4vw,3.8rem)] leading-[1.04] font-medium">
            Six Sacred Valleys Across the Dragon’s Spine
          </h2>
          <Link
            to="/experience"
            className="inline-flex items-center gap-2 text-xs tracking-[0.2em] text-[#E8D5A3] uppercase hover:underline"
          >
            All Dzongkhags <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Valley Selector Rail */}
          <div className="flex flex-col gap-2 lg:col-span-5">
            {BHUTAN_VALLEYS.map((valley, idx) => {
              const isSelected = valley.slug === active.slug;
              return (
                <button
                  key={valley.slug}
                  type="button"
                  onClick={() => setSelectedSlug(valley.slug)}
                  className={`group flex items-center justify-between rounded-2xl border px-5 py-4 text-left transition-all duration-300 ${
                    isSelected
                      ? 'border-[#C4A35A] bg-[#C4A35A]/12 text-[#F4F1EA]'
                      : 'border-white/10 bg-white/[0.02] text-[#C4B896] hover:border-[#C4A35A]/40 hover:text-[#F4F1EA]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] tracking-[0.2em] text-[#C4A35A]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-accent text-2xl">{valley.name}</span>
                      <span className="text-sm text-[#C4A35A]/70">{valley.dzongkha}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#C4B896]/75">{valley.coords}</p>
                  </div>
                  <span className="rounded-full border border-[#C4A35A]/30 px-3 py-1 text-[11px] text-[#E8D5A3]">
                    {valley.altitude}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Valley Stage */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.slug}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-3xl border border-[#C4A35A]/30 bg-[#121212]"
              >
                <div className="relative h-72 overflow-hidden sm:h-88">
                  <img
                    src={active.image}
                    alt={active.name}
                    className="luxury-photo h-full w-full object-cover transition duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-black/25" />
                  <div className="absolute bottom-4 left-6 flex flex-wrap gap-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3.5 py-1.5 text-[#E8D5A3] backdrop-blur-md">
                      <Mountain className="h-3.5 w-3.5 text-[#C4A35A]" /> {active.altitude}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3.5 py-1.5 text-[#E8D5A3] backdrop-blur-md">
                      <Sun className="h-3.5 w-3.5 text-[#C4A35A]" /> {active.season}
                    </span>
                  </div>
                </div>

                <div className="p-7">
                  <p className="text-base leading-relaxed text-[#F4F1EA]/90">{active.summary}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {active.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-full border border-[#C4A35A]/25 bg-[#C4A35A]/10 px-3 py-1 text-xs text-[#E8D5A3]"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex justify-end">
                    <Link
                      to={`/experience/${active.slug}`}
                      className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-[#C4A35A] uppercase hover:text-[#E8D5A3]"
                    >
                      Explore {active.name} <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
