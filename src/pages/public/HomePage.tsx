import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Compass, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { useHomeData } from '@/hooks/usePublicData';
import { Hero3DStage } from '@/components/public/Hero3DStage';
import { ValleyExplorer3D } from '@/components/public/ValleyExplorer3D';
import { TourCard2027 } from '@/components/public/TourCard2027';
import { BhutanTripEstimator } from '@/components/public/BhutanTripEstimator';
import {
  ConciergeProcessSection,
  FestivalCalendarSection,
  SanctuariesSection,
} from '@/components/public/TravelAgentSections';
import { PartnersMarquee2027 } from '@/components/public/PartnersMarquee2027';
import { BhutanSeasonMatrix } from '@/components/public/BhutanSeasonMatrix';
import { FlightGatewaysSection } from '@/components/public/FlightGatewaysSection';
import { FolioChapter, KineticHeadline, MagneticButton, ParallaxPlate } from '@/components/motion/KineticPrimitives';
import { FALLBACK_BLOG_POSTS, FALLBACK_TESTIMONIALS, FALLBACK_TOURS } from '@/lib/fallback-data';

const PILLARS = [
  {
    icon: Compass,
    title: 'Bhutanese Ownership',
    body: 'Born in Thimphu and led by founder Kinzang Coth, with direct monastic, lodge, and aviation relationships.',
  },
  {
    icon: ShieldCheck,
    title: 'Seamless SDF & Visas',
    body: 'Complete Sustainable Development Fee ($100/night) processing, Drukair/Bhutan Airlines ticketing, and private permits.',
  },
  {
    icon: Award,
    title: 'Master Guides & Fleet',
    body: 'Senior cultural scholars, licensed trekking crews, and late-model luxury SUVs tailored to your pace.',
  },
];

const QUICK_FAQS = [
  {
    q: 'How does the Bhutan Sustainable Development Fee (SDF) work?',
    a: 'All international visitors contribute the daily SDF (currently USD 100/night for most nationalities). We handle all visa and SDF clearances directly before your arrival.',
  },
  {
    q: 'When is the best season to visit Bhutan?',
    a: 'Spring (March–May) brings rhododendron blooms and Paro Tshechu; Autumn (September–November) offers crystal Himalayan skies and Thimphu Tshechu. Winter is serene for Black-necked Cranes.',
  },
  {
    q: 'Can every itinerary be customized privately?',
    a: 'Yes. Every journey is 100% private—whether staying at Amankora, Six Senses, COMO Uma, Pemako, or heritage boutique lodges.',
  },
];

export function HomePage({
  onOpenBespoke,
}: {
  onOpenBespoke: (opts?: { id?: string; title?: string; travelers?: number; notes?: string }) => void;
}) {
  const { data } = useHomeData();
  const tours = (data?.featuredTours && data.featuredTours.length > 0) ? data.featuredTours : FALLBACK_TOURS;
  const slides = data?.heroSlides || [];
  const testimonials = (data?.testimonials && data.testimonials.length > 0) ? data.testimonials : FALLBACK_TESTIMONIALS;
  const posts = (data?.journalPosts && data.journalPosts.length > 0) ? data.journalPosts : FALLBACK_BLOG_POSTS;

  return (
    <div className="w-full">
      {/* 01. Cinematic 3D Hero Stage */}
      <Hero3DStage slides={slides} onOpenBespoke={() => onOpenBespoke()} />

      {/* 02. Official Partners & Affiliations (no white cards) */}
      <PartnersMarquee2027 />

      {/* 03. Interactive 3D Bhutan Valley Explorer */}
      <ValleyExplorer3D />

      {/* 04. Signature Journeys Grid */}
      <section className="wash-paper py-20 md:py-28">
        <div className="container">
          <FolioChapter index="04" label="Signature Journeys" />
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <KineticHeadline>
              <h2 className="max-w-2xl font-accent text-[clamp(2.1rem,3.8vw,3.4rem)] leading-[1.05] font-medium">
                Curated Bhutan Packages & Private Expeditions
              </h2>
            </KineticHeadline>
            <Link
              to="/tours"
              className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-[#8A6D2F] uppercase hover:underline"
            >
              View All Journeys <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tours.slice(0, 6).map((tour) => (
              <TourCard2027 key={tour.id} tour={tour} />
            ))}
          </div>
        </div>
      </section>

      {/* 04B. Interactive Bhutan Journey & SDF Estimator */}
      <BhutanTripEstimator
        onRequestEstimate={({ travelers, notes }) => onOpenBespoke({ travelers, notes })}
      />

      {/* 05A. Partner Sanctuaries & 5-Star Lodges */}
      <SanctuariesSection onInquireLodge={(notes) => onOpenBespoke({ notes })} />

      {/* 05B. 2027 Sacred Festival & Tshechu Calendar */}
      <FestivalCalendarSection onInquireFestival={(notes) => onOpenBespoke({ notes })} />

      {/* 05B2. 12-Month Weather & Season Matrix */}
      <BhutanSeasonMatrix onSelectMonth={(notes) => onOpenBespoke({ notes })} />

      {/* 05B3. Direct Flight Gateways into Paro (PBH) */}
      <FlightGatewaysSection />

      {/* 05C. 4-Step Travel Agent Concierge Process */}
      <ConciergeProcessSection />

      {/* 05. The Sacred Difference + Founder Kinzang Coth */}
      <section className="wash-dusk py-20 md:py-28">
        <div className="container grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-[#C4A35A]/35 bg-[#0A0A0A] shadow-2xl">
              <ParallaxPlate
                src="/images/founder-kinzang-coth.jpg"
                alt="Kinzang Coth — Founder, Sacred Kingdom Travel"
                className="aspect-[4/5]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-6 text-[#F4F1EA]">
                <p className="text-[10px] tracking-[0.24em] text-[#C4A35A] uppercase">Founder & Director</p>
                <p className="mt-1 font-accent text-2xl">Kinzang Coth</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <FolioChapter index="05" label="The Atelier" />
            <KineticHeadline>
              <h2 className="font-accent text-[clamp(2.1rem,3.6vw,3.3rem)] leading-[1.06] font-medium">
                Guided by Those Who Call the Thunder Dragon Home
              </h2>
            </KineticHeadline>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4C463C]">
              Every journey begins with a private conversation. From blessing ceremonies in cliffside lhakhangs to helicopter traverses across high Himalayan passes, we choreograph Bhutan with quiet precision.
            </p>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {PILLARS.map((p) => {
                const Icon = p.icon;
                return (
                  <motion.div
                    key={p.title}
                    whileHover={{ y: -4 }}
                    className="rounded-2xl border border-[#C4A35A]/30 bg-[#FFFDF8] p-5"
                  >
                    <Icon className="h-5 w-5 text-[#8A6D2F]" />
                    <h3 className="mt-3 font-accent text-xl font-medium">{p.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#4C463C]">{p.body}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 06. Guest Reflections */}
      <section className="wash-obsidian py-20 md:py-24">
        <div className="container">
          <FolioChapter index="06" label="Guest Reflections" dark />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.slice(0, 3).map((t, i) => (
              <div
                key={t.id || i}
                className="flex flex-col justify-between rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-7"
              >
                <div>
                  <div className="flex gap-1 text-[#C4A35A]">
                    {Array.from({ length: t.rating || 5 }).map((_, s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 font-accent text-xl leading-relaxed text-[#F4F1EA]">
                    “{t.text}”
                  </p>
                </div>
                <div className="mt-6 border-t border-white/10 pt-4 text-xs">
                  <p className="font-medium text-[#E8D5A3]">{t.name}</p>
                  <p className="text-[#C4B896]/70">{t.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 07. Field Journal */}
      <section className="wash-paper py-20 md:py-24">
        <div className="container">
          <FolioChapter index="07" label="Field Notes & Journal" />
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-accent text-3xl md:text-4xl">Stories from the Kingdom</h2>
            <Link to="/journal" className="text-xs tracking-[0.2em] text-[#8A6D2F] uppercase hover:underline">
              Read All
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                to={`/journal/${post.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#C4A35A]/25 bg-[#FFFDF8] transition hover:border-[#C4A35A]"
              >
                {post.featured_image_url ? (
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={post.featured_image_url}
                      alt={post.title}
                      className="luxury-photo h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                ) : null}
                <div className="p-6">
                  <p className="text-[10px] tracking-[0.2em] text-[#8A6D2F] uppercase">
                    {post.category || 'Journal'}
                  </p>
                  <h3 className="mt-2 font-accent text-2xl leading-snug group-hover:text-[#8A6D2F]">
                    {post.title}
                  </h3>
                  {post.excerpt ? (
                    <p className="mt-2 line-clamp-2 text-sm text-[#4C463C]">{post.excerpt}</p>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 08. Quick Answers */}
      <section className="wash-dusk py-20">
        <div className="container max-w-4xl">
          <FolioChapter index="08" label="Essential Guidance" />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-accent text-3xl md:text-4xl">Planning Bhutan with Clarity</h2>
            <Link to="/faq" className="text-xs tracking-[0.2em] text-[#8A6D2F] uppercase hover:underline">
              Full FAQ & Visa Rules
            </Link>
          </div>
          <div className="mt-8 space-y-4">
            {QUICK_FAQS.map((item) => (
              <div key={item.q} className="rounded-2xl border border-[#C4A35A]/30 bg-[#FFFDF8] p-6">
                <h3 className="font-accent text-2xl font-medium text-[#0A0A0A]">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4C463C]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 09. Obsidian Finale CTA */}
      <section className="wash-obsidian relative overflow-hidden py-24 text-center">
        <div className="container relative z-10 max-w-3xl">
          <p className="text-[11px] tracking-[0.28em] text-[#C4A35A] uppercase">Chapter 09 · Begin</p>
          <h2 className="mt-4 font-accent text-[clamp(2.4rem,4.5vw,4.2rem)] leading-[1.04]">
            Your Private Bhutan Folio Awaits
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base text-[#C4B896]">
            Share your dates and travel style. Our Thimphu atelier will craft a bespoke day-by-day proposal within 24 hours.
          </p>
          <div className="mt-9 flex justify-center">
            <MagneticButton>
              <button
                type="button"
                onClick={() => onOpenBespoke()}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#C4A35A] px-8 py-4 text-xs font-semibold tracking-[0.22em] text-[#0A0A0A] uppercase transition hover:bg-[#E8D5A3]"
              >
                <Sparkles className="h-4 w-4" />
                Commission a Journey
              </button>
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
