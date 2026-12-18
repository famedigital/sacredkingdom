import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Mountain, Sun } from 'lucide-react';
import { BHUTAN_VALLEYS } from '@/lib/brand';
import { PagePhotoHero } from '@/components/public/PagePhotoHero';
import { TourCard2027 } from '@/components/public/TourCard2027';
import { FALLBACK_TOURS } from '@/lib/fallback-data';

export function ExperiencePage() {
  const { slug } = useParams();
  const valley = slug ? BHUTAN_VALLEYS.find((v) => v.slug === slug) : null;

  if (slug && !valley) {
    return (
      <div className="wash-paper flex min-h-screen flex-col items-center justify-center pt-28 text-center">
        <h1 className="font-accent text-4xl">Valley Not Found</h1>
        <Link to="/experience" className="mt-4 text-xs tracking-[0.2em] text-[#8A6D2F] uppercase underline">
          Explore All Valleys
        </Link>
      </div>
    );
  }

  if (valley) {
    return (
      <div className="wash-paper min-h-screen">
        <PagePhotoHero
          index="VALLEY"
          eyebrow={valley.coords}
          title={`${valley.name} ${valley.dzongkha}`}
          subtitle={valley.summary}
          image={valley.image}
        >
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C4A35A]/45 bg-black/55 px-4 py-2 backdrop-blur-md">
              <Mountain className="h-3.5 w-3.5 text-[#C4A35A]" /> {valley.altitude}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C4A35A]/45 bg-black/55 px-4 py-2 backdrop-blur-md">
              <Sun className="h-3.5 w-3.5 text-[#C4A35A]" /> Best Season: {valley.season}
            </span>
          </div>
        </PagePhotoHero>

        <div className="container py-16">
          <Link to="/experience" className="inline-flex items-center gap-2 text-xs tracking-[0.2em] text-[#8A6D2F] uppercase hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> All Sacred Valleys
          </Link>

          <h2 className="mt-8 font-accent text-3xl">Signature Landmarks & Experiences</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {valley.highlights.map((h) => (
              <div key={h} className="rounded-2xl border border-[#C4A35A]/30 bg-[#FFFDF8] p-5 font-medium">
                {h}
              </div>
            ))}
          </div>

          <h2 className="mt-16 font-accent text-3xl">Recommended Journeys</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {FALLBACK_TOURS.map((t) => (
              <TourCard2027 key={t.id} tour={t} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wash-paper min-h-screen">
      <PagePhotoHero
        index="01"
        eyebrow="Dzongkhags & Valleys"
        title="Explore the Kingdom of Bhutan"
        subtitle="From subtropical Punakha rice terraces to the 3,000-meter glacial bowl of Phobjikha and spiritual Bumthang."
        image="https://res.cloudinary.com/hqxti5zm/image/upload/v1787140706/sacred-himalaya/place-dochula.jpg"
      />

      <div className="container py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {BHUTAN_VALLEYS.map((v) => (
            <Link
              key={v.slug}
              to={`/experience/${v.slug}`}
              className="group overflow-hidden rounded-2xl border border-[#C4A35A]/25 bg-[#FFFDF8] transition hover:border-[#C4A35A]"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img src={v.image} alt={v.name} className="luxury-photo h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-accent text-2xl">{v.name}</h2>
                  <span className="text-xs text-[#8A6D2F]">{v.altitude}</span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-[#4C463C]">{v.summary}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs tracking-[0.16em] text-[#8A6D2F] uppercase">
                  Explore <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
