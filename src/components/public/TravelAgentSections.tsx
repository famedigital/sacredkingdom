import { Calendar, Plane, ShieldCheck, Sparkles, Compass, Building2 } from 'lucide-react';
import { BHUTAN_FESTIVALS, BHUTAN_SANCTUARIES } from '@/lib/fallback-data';
import { FolioChapter, SpecularCard } from '@/components/motion/KineticPrimitives';

export function SanctuariesSection({
  onInquireLodge,
}: {
  onInquireLodge: (lodgeName: string) => void;
}) {
  return (
    <section className="wash-paper py-20 md:py-28">
      <div className="container">
        <FolioChapter index="05A" label="Partner Sanctuaries" />
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="max-w-2xl font-accent text-[clamp(2.1rem,3.6vw,3.3rem)] leading-[1.06] font-medium">
            Bhutan’s Finest Lodges & Heritage Estates
          </h2>
          <p className="max-w-md text-sm text-[#4C463C]">
            We hold preferred allocations and private dining privileges across the Kingdom’s flagship sanctuaries.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {BHUTAN_SANCTUARIES.map((s) => (
            <SpecularCard
              key={s.name}
              className="group flex flex-col rounded-2xl border border-[#C4A35A]/30 bg-[#FFFDF8]"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={s.image}
                  alt={s.name}
                  className="luxury-photo h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 rounded-full bg-black/70 px-3 py-1 text-[10px] tracking-[0.16em] text-[#E8D5A3] uppercase backdrop-blur-md">
                  {s.tier}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-accent text-2xl font-medium text-[#0A0A0A]">{s.name}</h3>
                <p className="mt-1 text-[11px] font-medium tracking-wide text-[#8A6D2F]">{s.valley}</p>
                <p className="mt-3 text-xs leading-relaxed text-[#4C463C]">{s.description}</p>
                <button
                  type="button"
                  onClick={() => onInquireLodge(`Lodge circuit interest: ${s.name} (${s.valley})`)}
                  className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[11px] font-semibold tracking-[0.18em] text-[#8A6D2F] uppercase hover:text-[#0A0A0A]"
                >
                  <Building2 className="h-3.5 w-3.5" /> Request Allocation
                </button>
              </div>
            </SpecularCard>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FestivalCalendarSection({
  onInquireFestival,
}: {
  onInquireFestival: (festivalName: string) => void;
}) {
  return (
    <section className="wash-dusk py-20 md:py-24">
      <div className="container">
        <FolioChapter index="05B" label="2027 Sacred Calendar" />
        <h2 className="font-accent text-[clamp(2.1rem,3.6vw,3.3rem)] leading-[1.06] font-medium">
          Tshechus & Royal Festivals
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-[#4C463C]">
          Festival departures sell out 6–9 months ahead. Reserve your Paro or Thimphu Tshechu lodge and Drukair seats early.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          {BHUTAN_FESTIVALS.map((f) => (
            <div
              key={f.name}
              className="flex flex-col justify-between rounded-2xl border border-[#C4A35A]/30 bg-[#FFFDF8] p-5 transition hover:border-[#C4A35A]"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] tracking-[0.16em] text-[#8A6D2F] uppercase">
                  <span>{f.valley}</span>
                  <span>{f.dates}</span>
                </div>
                <h3 className="mt-2 font-accent text-xl font-medium text-[#0A0A0A]">{f.name}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4C463C]">{f.highlight}</p>
              </div>
              <button
                type="button"
                onClick={() => onInquireFestival(`Festival Departure Inquiry: ${f.name} (${f.dates}, ${f.valley})`)}
                className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#8A6D2F] uppercase hover:text-[#0A0A0A]"
              >
                <Calendar className="h-3.5 w-3.5" /> Hold Dates
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    step: '01',
    icon: Sparkles,
    title: 'Private Consultation',
    body: 'Share your dates, preferred pace, and lodge style. Speak directly with our Thimphu directors—never a call center.',
  },
  {
    step: '02',
    icon: Compass,
    title: 'Bespoke Dossier & Holds',
    body: 'Within 24 hours receive a day-by-day folio with transparent pricing and provisional room holds at top sanctuaries.',
  },
  {
    step: '03',
    icon: Plane,
    title: 'Visa, SDF & Drukair',
    body: 'We process your Bhutan e-Visa, USD 100/night SDF, monastery permits, and Drukair / Bhutan Airlines Paro flights.',
  },
  {
    step: '04',
    icon: ShieldCheck,
    title: 'On-Ground Operations',
    body: 'Our Thimphu operations desk tracks your flight, guide, luxury SUV, and 24/7 concierge throughout your stay.',
  },
];

export function ConciergeProcessSection() {
  return (
    <section className="wash-paper border-t border-[#C4A35A]/20 py-20">
      <div className="container">
        <FolioChapter index="05C" label="How We Operate" />
        <h2 className="font-accent text-3xl md:text-4xl">From First Inquiry to Paro Touchdown</h2>
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.step} className="rounded-2xl border border-[#C4A35A]/25 bg-[#FFFDF8] p-6">
                <div className="flex items-center justify-between">
                  <span className="font-accent text-2xl text-[#C4A35A]">{s.step}</span>
                  <Icon className="h-4 w-4 text-[#8A6D2F]" />
                </div>
                <h3 className="mt-4 font-accent text-2xl font-medium">{s.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4C463C]">{s.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
