import { useMemo, useState } from 'react';
import { Calculator, Sparkles } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { FolioChapter, MagneticButton } from '@/components/motion/KineticPrimitives';

const TIERS = [
  { id: 'heritage', label: 'Heritage Boutique (3–4★)', perNight: 320, desc: 'Curated Bhutanese heritage hotels, private SUV & senior guide' },
  { id: 'luxury', label: '5-Star Sanctuary (COMO / Pemako)', perNight: 680, desc: 'Luxury suites, gourmet dining, private transfers & cultural hosts' },
  { id: 'ultra', label: 'Ultra-Luxury Circuit (Amankora / Six Senses)', perNight: 1450, desc: 'Flagship circuit lodges, spa rituals & bespoke experiences' },
] as const;

export function BhutanTripEstimator({
  onRequestEstimate,
}: {
  onRequestEstimate: (summary: { travelers: number; notes: string }) => void;
}) {
  const [travelers, setTravelers] = useState(2);
  const [nights, setNights] = useState(7);
  const [tierId, setTierId] = useState<(typeof TIERS)[number]['id']>('luxury');

  const tier = TIERS.find((t) => t.id === tierId) || TIERS[1];

  const breakdown = useMemo(() => {
    const sdfTotal = travelers * nights * 100; // $100/person/night Bhutan SDF
    const visaTotal = travelers * 40; // $40/person Bhutan Visa
    const landTotal = travelers * nights * tier.perNight;
    const grandTotal = sdfTotal + visaTotal + landTotal;
    const perPerson = Math.round(grandTotal / Math.max(travelers, 1));
    return { sdfTotal, visaTotal, landTotal, grandTotal, perPerson };
  }, [travelers, nights, tier]);

  const handleLock = () => {
    const notes = `Trip Estimator Proposal:\n• Guests: ${travelers}\n• Duration: ${nights} Nights (${nights + 1} Days)\n• Sanctuary Tier: ${tier.label}\n• Est. Total (incl. $${breakdown.sdfTotal.toLocaleString()} SDF + $${breakdown.visaTotal} Visa): ${formatCurrency(breakdown.grandTotal)} (~${formatCurrency(breakdown.perPerson)}/guest)`;
    onRequestEstimate({ travelers, notes });
  };

  return (
    <section className="wash-obsidian relative overflow-hidden py-20 md:py-28">
      <div className="container">
        <FolioChapter index="04B" label="Travel Agent Concierge · Live Estimator" dark />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-accent text-[clamp(2.1rem,3.6vw,3.3rem)] leading-[1.06] font-medium">
              Bhutan Journey & SDF Cost Planner
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#C4B896]">
              Transparently calculate the Royal Government’s Sustainable Development Fee (USD 100/night), e-Visa, and private land arrangements before speaking with our Thimphu desk.
            </p>

            <div className="mt-8 space-y-6 rounded-3xl border border-[#C4A35A]/30 bg-[#121212] p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <div className="flex justify-between text-xs tracking-[0.16em] text-[#C4B896] uppercase">
                    <span>Guests</span>
                    <span className="font-semibold text-[#E8D5A3]">{travelers} {travelers === 1 ? 'Guest' : 'Guests'}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    value={travelers}
                    onChange={(e) => setTravelers(Number(e.target.value))}
                    className="mt-3 w-full accent-[#C4A35A]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs tracking-[0.16em] text-[#C4B896] uppercase">
                    <span>Duration</span>
                    <span className="font-semibold text-[#E8D5A3]">{nights} Nights / {nights + 1} Days</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={14}
                    value={nights}
                    onChange={(e) => setNights(Number(e.target.value))}
                    className="mt-3 w-full accent-[#C4A35A]"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs tracking-[0.16em] text-[#C4B896] uppercase">Sanctuary Tier</p>
                <div className="mt-3 grid grid-cols-1 gap-3">
                  {TIERS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTierId(t.id)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        tierId === t.id
                          ? 'border-[#C4A35A] bg-[#C4A35A]/15'
                          : 'border-white/10 bg-[#0A0A0A] hover:border-[#C4A35A]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-accent text-xl text-[#F4F1EA]">{t.label}</span>
                        <span className="text-xs text-[#E8D5A3]">~{formatCurrency(t.perNight)}/night</span>
                      </div>
                      <p className="mt-1 text-xs text-[#C4B896]/80">{t.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Live Quote Dossier */}
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-3xl border border-[#C4A35A]/40 bg-gradient-to-b from-[#161616] to-[#0A0A0A] p-8 shadow-2xl">
              <div>
                <div className="flex items-center gap-2 text-xs tracking-[0.22em] text-[#C4A35A] uppercase">
                  <Calculator className="h-4 w-4" />
                  <span>Indicative Land Dossier</span>
                </div>
                <p className="mt-5 font-accent text-5xl text-[#F4F1EA]">
                  {formatCurrency(breakdown.grandTotal)}
                </p>
                <p className="mt-1 text-xs text-[#E8D5A3]">
                  ~{formatCurrency(breakdown.perPerson)} per guest · {nights} nights
                </p>

                <div className="gold-rule my-6" />

                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between text-[#C4B896]">
                    <dt>Bhutan SDF ($100 × {travelers} × {nights}n)</dt>
                    <dd className="font-medium text-[#F4F1EA]">{formatCurrency(breakdown.sdfTotal)}</dd>
                  </div>
                  <div className="flex justify-between text-[#C4B896]">
                    <dt>Bhutan e-Visa ($40 × {travelers})</dt>
                    <dd className="font-medium text-[#F4F1EA]">{formatCurrency(breakdown.visaTotal)}</dd>
                  </div>
                  <div className="flex justify-between text-[#C4B896]">
                    <dt>Private Lodges, SUV, Guide & Meals</dt>
                    <dd className="font-medium text-[#F4F1EA]">{formatCurrency(breakdown.landTotal)}</dd>
                  </div>
                </dl>

                <p className="mt-5 text-[11px] leading-relaxed text-[#C4B896]/70">
                  * Excludes Drukair / Bhutan Airlines flights into Paro (PBH), which we ticket at official airline fares.
                </p>
              </div>

              <div className="mt-8">
                <MagneticButton className="w-full">
                  <button
                    type="button"
                    onClick={handleLock}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C4A35A] px-6 py-4 text-xs font-semibold tracking-[0.2em] text-[#0A0A0A] uppercase transition hover:bg-[#E8D5A3]"
                  >
                    <Sparkles className="h-4 w-4" />
                    Lock Estimate Into Proposal
                  </button>
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
