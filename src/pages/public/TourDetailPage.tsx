import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Building2, Check, Clock, Mountain, Printer, Sparkles, Utensils, X } from 'lucide-react';
import { usePublicTour } from '@/hooks/usePublicData';
import { focalToObjectPosition, formatCurrency, optimizeCloudinaryUrl } from '@/lib/utils';
import { MagneticButton } from '@/components/motion/KineticPrimitives';
import { TourCard2027 } from '@/components/public/TourCard2027';
import { FALLBACK_TOURS } from '@/lib/fallback-data';

export function TourDetailPage({
  onOpenBespokeForTour,
}: {
  onOpenBespokeForTour: (opts: { id: string; title: string; travelers?: number; notes?: string }) => void;
}) {
  const { slug = '' } = useParams();
  const { data, isLoading } = usePublicTour(slug);
  const [guests, setGuests] = useState(2);

  const fallback = FALLBACK_TOURS.find((t) => t.slug === slug);
  const tour = data?.tour
    ? {
        ...fallback,
        ...data.tour,
        long_description: data.tour.long_description || fallback?.long_description,
        highlights: data.tour.highlights?.length ? data.tour.highlights : fallback?.highlights,
        itinerary: data.tour.itinerary?.length ? data.tour.itinerary : fallback?.itinerary,
        included_items: data.tour.included_items?.length ? data.tour.included_items : fallback?.included_items,
        excluded_items: data.tour.excluded_items?.length ? data.tour.excluded_items : fallback?.excluded_items,
      }
    : fallback;

  if (isLoading && !tour) {
    return (
      <div className="wash-paper flex min-h-screen items-center justify-center pt-24">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C4A35A] border-t-transparent" />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="wash-paper flex min-h-screen flex-col items-center justify-center pt-24 text-center">
        <h1 className="font-accent text-4xl">Journey Not Found</h1>
        <Link to="/tours" className="mt-6 text-xs tracking-[0.2em] text-[#8A6D2F] uppercase underline">
          Return to Journeys
        </Link>
      </div>
    );
  }

  const showPrice = tour.show_price !== false && tour.price != null;
  const itinerary = Array.isArray(tour.itinerary) ? tour.itinerary : [];
  const highlights = Array.isArray(tour.highlights) ? tour.highlights : [];
  const included = Array.isArray(tour.included_items) ? tour.included_items : [];
  const excluded = Array.isArray(tour.excluded_items) ? tour.excluded_items : [];

  return (
    <div className="wash-paper min-h-screen">
      {/* Hero */}
      <section className="relative flex min-h-[72vh] items-end bg-[#0A0A0A] pt-28 pb-14 text-[#F4F1EA]">
        <img
          src={optimizeCloudinaryUrl(tour.hero_image_url || tour.thumbnail_url || '/og-default.jpg', 1440)}
          alt={tour.title}
          fetchPriority="high"
          style={{ objectPosition: focalToObjectPosition(tour.hero_image_focal_x, tour.hero_image_focal_y) }}
          className="luxury-photo absolute inset-0 h-full w-full object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/45 to-black/40" />
        <div className="container relative z-10">
          <Link to="/tours" className="inline-flex items-center gap-2 text-xs tracking-[0.2em] text-[#E8D5A3] uppercase hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> All Journeys
          </Link>
          <h1 className="mt-4 max-w-4xl font-accent text-[clamp(2.4rem,5vw,4.5rem)] leading-[1.02] font-medium">
            {tour.title}
          </h1>
          {tour.tagline ? (
            <p className="mt-4 max-w-2xl text-lg text-[#E8D5A3]/85">{tour.tagline}</p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-4 text-xs">
            {tour.duration ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C4A35A]/40 bg-black/50 px-4 py-2 backdrop-blur-md">
                <Clock className="h-3.5 w-3.5 text-[#C4A35A]" /> {tour.duration} Days
              </span>
            ) : null}
            {tour.altitude_range ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C4A35A]/40 bg-black/50 px-4 py-2 backdrop-blur-md">
                <Mountain className="h-3.5 w-3.5 text-[#C4A35A]" /> {tour.altitude_range}
              </span>
            ) : null}
            {tour.difficulty_level ? (
              <span className="rounded-full border border-[#C4A35A]/40 bg-black/50 px-4 py-2 backdrop-blur-md">
                {tour.difficulty_level}
              </span>
            ) : null}
            <span className="rounded-full border border-[#C4A35A]/40 bg-black/50 px-4 py-2 font-medium text-[#E8D5A3]">
              {showPrice ? `From ${formatCurrency(tour.price)}` : 'Private Quotation'}
            </span>
          </div>
        </div>
      </section>

      {/* Body */}
      <section className="container grid grid-cols-1 gap-12 py-16 lg:grid-cols-12">
        <div className="space-y-12 lg:col-span-8">
          <div>
            <h2 className="font-accent text-3xl">Journey Overview</h2>
            <p className="mt-4 leading-relaxed text-[#4C463C]">
              {tour.long_description || tour.description}
            </p>
          </div>

          {highlights.length > 0 ? (
            <div>
              <h2 className="font-accent text-3xl">Signature Highlights</h2>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 rounded-xl border border-[#C4A35A]/25 bg-[#FFFDF8] p-4 text-sm">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6D2F]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {itinerary.length > 0 ? (
            <div>
              <h2 className="font-accent text-3xl">Day-by-Day Folio</h2>
              <div className="mt-6 space-y-5 border-l border-[#C4A35A]/45 pl-6">
                {itinerary.map((day, idx) => (
                  <div key={idx} className="relative rounded-2xl border border-[#C4A35A]/25 bg-[#FFFDF8] p-6">
                    <span className="absolute top-6 -left-[31px] h-3 w-3 rounded-full border-2 border-[#C4A35A] bg-[#F4F1EA]" />
                    <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8A6D2F] uppercase">
                      Day {day.day} {day.location ? `· ${day.location}` : ''}
                    </p>
                    <h3 className="mt-1 font-accent text-2xl">{day.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4C463C]">{day.description}</p>
                    {(day.meals || day.accommodation) ? (
                      <div className="mt-4 flex flex-wrap gap-3 border-t border-[#D6CDB8]/60 pt-3 text-xs text-[#4C463C]">
                        {day.meals ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Utensils className="h-3.5 w-3.5 text-[#8A6D2F]" /> {day.meals}
                          </span>
                        ) : null}
                        {day.accommodation ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 text-[#8A6D2F]" /> {day.accommodation}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {(included.length > 0 || excluded.length > 0) ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {included.length > 0 ? (
                <div className="rounded-2xl border border-[#C4A35A]/25 bg-[#FFFDF8] p-6">
                  <h3 className="font-accent text-2xl">Included in Your Tariff</h3>
                  <ul className="mt-4 space-y-2 text-sm text-[#4C463C]">
                    {included.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6D2F]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {excluded.length > 0 ? (
                <div className="rounded-2xl border border-[#C4A35A]/25 bg-[#FFFDF8] p-6">
                  <h3 className="font-accent text-2xl">Excluded</h3>
                  <ul className="mt-4 space-y-2 text-sm text-[#4C463C]">
                    {excluded.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <X className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6D2F]/60" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Sticky Concierge Card */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl border border-[#C4A35A]/35 bg-[#0A0A0A] p-7 text-[#F4F1EA] shadow-2xl">
            <p className="text-[10px] tracking-[0.26em] text-[#C4A35A] uppercase">Private Departure</p>
            <h3 className="mt-2 font-accent text-3xl">{tour.title}</h3>
            <p className="mt-3 text-sm text-[#C4B896]">
              {showPrice ? `From ${formatCurrency(tour.price)} per guest (incl. Bhutan SDF)` : 'Tailored private quotation upon request'}
            </p>

            <div className="mt-5">
              <div className="flex justify-between text-xs text-[#C4B896]">
                <span>Party Size</span>
                <span className="font-semibold text-[#E8D5A3]">{guests} Guests</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="mt-2 w-full accent-[#C4A35A]"
              />
              {showPrice && tour.price ? (
                <p className="mt-2 text-xs text-[#E8D5A3]">
                  Estimated Group Total: <strong>{formatCurrency(Number(tour.price) * guests)}</strong>
                </p>
              ) : null}
            </div>

            <div className="gold-rule my-6" />
            <MagneticButton className="w-full">
              <button
                type="button"
                onClick={() =>
                  onOpenBespokeForTour({
                    id: tour.id,
                    title: tour.title,
                    travelers: guests,
                    notes: `Journey Inquiry: ${tour.title} for ${guests} guests.`,
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C4A35A] px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-[#0A0A0A] uppercase transition hover:bg-[#E8D5A3]"
              >
                <Sparkles className="h-4 w-4" />
                Request This Journey
              </button>
            </MagneticButton>
            <button
              type="button"
              onClick={() => window.print()}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#C4A35A]/35 px-6 py-3 text-xs tracking-[0.18em] text-[#E8D5A3] uppercase transition hover:border-[#C4A35A]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save Folio PDF
            </button>
          </div>
        </aside>
      </section>

      {/* Related Journeys */}
      <section className="wash-dusk border-t border-[#C4A35A]/25 py-16">
        <div className="container">
          <h2 className="font-accent text-3xl">Complementary Bhutan Journeys</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {(data?.related && data.related.length > 0 ? data.related : FALLBACK_TOURS.filter((t) => t.slug !== tour.slug).slice(0, 3)).map((r) => (
              <TourCard2027 key={r.id} tour={r} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
