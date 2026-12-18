import { Plane } from 'lucide-react';
import { FolioChapter } from '@/components/motion/KineticPrimitives';

const GATEWAYS = [
  { city: 'Bangkok (BKK)', airlines: 'Drukair & Bhutan Airlines', duration: '3h 15m', freq: 'Daily' },
  { city: 'New Delhi (DEL)', airlines: 'Drukair & Bhutan Airlines', duration: '2h 15m', freq: 'Daily' },
  { city: 'Singapore (SIN)', airlines: 'Drukair', duration: '4h 30m', freq: 'Twice Weekly' },
  { city: 'Kathmandu (KTM)', airlines: 'Drukair & Bhutan Airlines', duration: '1h 05m', freq: 'Daily (Mt. Everest View)' },
  { city: 'Dubai (DXB)', airlines: 'Drukair', duration: '4h 45m', freq: 'Seasonal / Weekly' },
  { city: 'Kolkata (CCU)', airlines: 'Drukair & Bhutan Airlines', duration: '1h 20m', freq: '4× Weekly' },
];

export function FlightGatewaysSection() {
  return (
    <section className="wash-dusk py-20">
      <div className="container">
        <FolioChapter index="AVIATION" label="Paro International (PBH)" />
        <h2 className="font-accent text-3xl md:text-4xl">Direct Flight Gateways into Bhutan</h2>
        <p className="mt-3 max-w-2xl text-sm text-[#4C463C]">
          Only two carriers—Drukair (Royal Bhutan Airlines) and Bhutan Airlines—operate into Paro. As an authorized ticketing agent, we coordinate your flights alongside your visa.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GATEWAYS.map((g) => (
            <div key={g.city} className="rounded-2xl border border-[#C4A35A]/30 bg-[#FFFDF8] p-5">
              <div className="flex items-center justify-between">
                <span className="font-accent text-2xl">{g.city}</span>
                <Plane className="h-4 w-4 text-[#8A6D2F]" />
              </div>
              <p className="mt-2 text-xs font-medium text-[#8A6D2F]">{g.airlines}</p>
              <div className="mt-3 flex justify-between border-t border-[#D6CDB8]/60 pt-3 text-xs text-[#4C463C]">
                <span>Flight: {g.duration}</span>
                <span>{g.freq}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
