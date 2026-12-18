import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { usePublicTours } from '@/hooks/usePublicData';
import { TourCard2027 } from '@/components/public/TourCard2027';
import { PagePhotoHero } from '@/components/public/PagePhotoHero';
import { ConciergeProcessSection } from '@/components/public/TravelAgentSections';
import { FALLBACK_TOURS } from '@/lib/fallback-data';

const CATEGORIES = [
  { id: 'all', label: 'All Journeys' },
  { id: 'cultural', label: 'Cultural' },
  { id: 'trekking', label: 'Trekking' },
  { id: 'festival', label: 'Festivals' },
  { id: 'luxury', label: 'Luxury' },
];

export function ToursPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const [category, setCategory] = useState(initialCat);
  const [durationFilter, setDurationFilter] = useState<'all' | 'short' | 'long'>('all');
  const [query, setQuery] = useState('');

  const { data, isLoading } = usePublicTours('all', '');
  const sourceTours = (data?.tours && data.tours.length > 0) ? data.tours : FALLBACK_TOURS;

  const filtered = useMemo(() => {
    return sourceTours.filter((t) => {
      const catMatch =
        category === 'all' || (t.category || '').toLowerCase().includes(category.toLowerCase());
      const days = Number(t.duration || 0);
      const durMatch =
        durationFilter === 'all' ||
        (durationFilter === 'short' && days > 0 && days <= 7) ||
        (durationFilter === 'long' && days >= 8);
      const q = query.trim().toLowerCase();
      const qMatch =
        !q ||
        t.title?.toLowerCase().includes(q) ||
        t.tagline?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q);
      return catMatch && durMatch && qMatch;
    });
  }, [sourceTours, category, durationFilter, query]);

  const selectCategory = (id: string) => {
    setCategory(id);
    if (id === 'all') setSearchParams({});
    else setSearchParams({ category: id });
  };

  return (
    <div className="wash-paper min-h-screen">
      <PagePhotoHero
        index="01"
        eyebrow="Bhutan Collection"
        title="Private Journeys & Expeditions"
        subtitle="Every itinerary includes Bhutan SDF & visa processing, private SUV with chauffeur, senior cultural guide, and curated sanctuaries."
        image="https://res.cloudinary.com/hqxti5zm/image/upload/v1787140691/sacred-himalaya/hero-4.jpg"
      />

      <div className="container py-16">
        {/* Filter & Search Bar */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C4A35A]/30 bg-[#FFFDF8] p-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCategory(c.id)}
                className={`rounded-full px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase transition ${
                  category === c.id
                    ? 'bg-[#0A0A0A] text-[#E8D5A3]'
                    : 'bg-[#F4F1EA] text-[#4C463C] hover:bg-[#E8D5A3]/40'
                }`}
              >
                {c.label}
              </button>
            ))}
            <span className="mx-1 hidden h-4 w-px bg-[#D6CDB8] sm:inline-block" />
            {(['all', 'short', 'long'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDurationFilter(d)}
                className={`rounded-full px-3 py-1.5 text-[11px] uppercase transition ${
                  durationFilter === d ? 'bg-[#C4A35A] font-semibold text-[#0A0A0A]' : 'text-[#4C463C] hover:bg-[#F4F1EA]'
                }`}
              >
                {d === 'all' ? 'Any Length' : d === 'short' ? '4–7 Days' : '8+ Days'}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8A6D2F]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search journeys..."
              className="w-full rounded-full border border-[#C4A35A]/30 bg-[#F4F1EA] py-2 pr-4 pl-10 text-sm focus:border-[#C4A35A] focus:outline-none"
            />
          </div>
        </div>

        {isLoading && !data ? (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-2xl bg-[#E6E0d4]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-[#C4A35A]/25 bg-[#FFFDF8] p-12 text-center">
            <p className="font-accent text-2xl">No journeys match your filter.</p>
          </div>
        ) : (
          <motion.div layout className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((tour) => (
              <TourCard2027 key={tour.id} tour={tour} />
            ))}
          </motion.div>
        )}
      </div>

      <ConciergeProcessSection />
    </div>
  );
}
