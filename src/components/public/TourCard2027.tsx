import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock } from 'lucide-react';
import { SpecularCard } from '@/components/motion/KineticPrimitives';
import type { Tour } from '@/hooks/usePublicData';
import { focalToObjectPosition, formatCurrency, optimizeCloudinaryUrl } from '@/lib/utils';

export function TourCard2027({ tour }: { tour: Tour }) {
  const image = optimizeCloudinaryUrl(tour.hero_image_url || tour.thumbnail_url || '/og-default.jpg', 800);
  const showPrice = tour.show_price !== false && tour.price != null;

  return (
    <SpecularCard className="group rounded-2xl border border-[#C4A35A]/25 bg-[#FFFDF8] shadow-sm transition hover:border-[#C4A35A]/60 hover:shadow-xl">
      <Link to={`/tours/${tour.slug}`} className="flex h-full flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#141414]">
          <img
            src={image}
            alt={tour.title}
            style={{ objectPosition: focalToObjectPosition(tour.hero_image_focal_x, tour.hero_image_focal_y) }}
            className="luxury-photo h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
          <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
            {tour.category ? (
              <span className="rounded-full bg-black/65 px-3 py-1 text-[10px] tracking-[0.18em] text-[#E8D5A3] uppercase backdrop-blur-md">
                {tour.category}
              </span>
            ) : null}
          </div>
          {tour.duration ? (
            <span className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-xs text-[#F4F1EA] backdrop-blur-md">
              <Clock className="h-3.5 w-3.5 text-[#C4A35A]" />
              {tour.duration} Days
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="font-accent text-2xl leading-snug font-medium text-[#0A0A0A] group-hover:text-[#8A6D2F]">
            {tour.title}
          </h3>
          {tour.tagline || tour.description ? (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#4C463C]">
              {tour.tagline || tour.description}
            </p>
          ) : null}

          <div className="mt-auto flex items-center justify-between border-t border-[#D6CDB8]/70 pt-4 text-xs">
            <span className="font-medium text-[#0A0A0A]">
              {showPrice ? `From ${formatCurrency(tour.price)}` : 'Private Quotation'}
            </span>
            <span className="inline-flex items-center gap-1 font-medium tracking-[0.14em] text-[#8A6D2F] uppercase">
              Folio <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </SpecularCard>
  );
}
