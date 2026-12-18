import { useState } from 'react';
import { CloudSun, Compass, Sparkles } from 'lucide-react';
import { FolioChapter } from '@/components/motion/KineticPrimitives';

const MONTHS = [
  { m: 'Jan', season: 'Winter', temp: '-2°C – 13°C', sky: 'Crystal Clear', highlight: 'Black-necked Cranes in Phobjikha; crisp Himalayan views & quiet lodges.' },
  { m: 'Feb', season: 'Winter', temp: '1°C – 15°C', sky: 'Clear', highlight: 'Punakha Drubchen & Losar New Year celebrations; warm Punakha days.' },
  { m: 'Mar', season: 'Spring', temp: '4°C – 17°C', sky: 'Mostly Clear', highlight: 'Paro Tshechu & early rhododendron blossoms across Dochula Pass.' },
  { m: 'Apr', season: 'Spring', temp: '7°C – 20°C', sky: 'Clear', highlight: 'Peak spring trekking, wild orchids, and Paro valley festivals.' },
  { m: 'May', season: 'Spring', temp: '10°C – 22°C', sky: 'Warm & Lush', highlight: 'High-altitude wildflowers and uncrowded cultural circuits.' },
  { m: 'Jun', season: 'Monsoon', temp: '13°C – 24°C', sky: 'Misty', highlight: 'Emerald rice terraces, misty monasteries, and wellness spa retreats.' },
  { m: 'Jul', season: 'Monsoon', temp: '14°C – 25°C', sky: 'Misty', highlight: 'Mushroom foraging in Genekha & serene luxury lodge stays.' },
  { m: 'Aug', season: 'Monsoon', temp: '14°C – 24°C', sky: 'Misty', highlight: 'Matsutake Festival in Ura, Bumthang & lush Himalayan valleys.' },
  { m: 'Sep', season: 'Autumn', temp: '11°C – 22°C', sky: 'Clearing', highlight: 'Thimphu Tshechu & golden harvest across Paro and Punakha.' },
  { m: 'Oct', season: 'Autumn', temp: '6°C – 19°C', sky: 'Crystal Clear', highlight: 'Peak trekking season (Druk Path, Jomolhari) & Jambay Lhakhang Drup.' },
  { m: 'Nov', season: 'Autumn', temp: '2°C – 16°C', sky: 'Crystal Clear', highlight: 'Black-necked Crane Festival (Nov 11) in Gangtey; razor-sharp peaks.' },
  { m: 'Dec', season: 'Winter', temp: '-1°C – 13°C', sky: 'Crystal Clear', highlight: 'Druk Wangyel Festival at Dochula (Dec 13) & festive sanctuary stays.' },
];

export function BhutanSeasonMatrix({
  onSelectMonth,
}: {
  onSelectMonth?: (notes: string) => void;
}) {
  const [selected, setSelected] = useState(3); // Apr default
  const active = MONTHS[selected];

  return (
    <section className="wash-paper py-20">
      <div className="container">
        <FolioChapter index="SEASON" label="12-Month Bhutan Intelligence" />
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="font-accent text-3xl md:text-4xl">When to Travel · Weather & Festival Matrix</h2>
          <p className="text-xs tracking-[0.16em] text-[#8A6D2F] uppercase">Click any month to inspect conditions</p>
        </div>

        <div className="mt-8 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
          {MONTHS.map((item, idx) => (
            <button
              key={item.m}
              type="button"
              onClick={() => setSelected(idx)}
              className={`rounded-xl border py-3 text-center text-xs font-medium tracking-[0.14em] uppercase transition ${
                selected === idx
                  ? 'border-[#C4A35A] bg-[#0A0A0A] text-[#E8D5A3]'
                  : 'border-[#D6CDB8] bg-[#FFFDF8] text-[#4C463C] hover:border-[#C4A35A]'
              }`}
            >
              {item.m}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 rounded-3xl border border-[#C4A35A]/30 bg-[#FFFDF8] p-7 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <span className="rounded-full bg-[#C4A35A]/20 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#8A6D2F] uppercase">
              {active.season}
            </span>
            <h3 className="mt-3 font-accent text-3xl">{active.m} in Bhutan</h3>
            <div className="mt-4 space-y-2 text-sm text-[#4C463C]">
              <p className="flex items-center gap-2"><CloudSun className="h-4 w-4 text-[#8A6D2F]" /> Day/Night: <strong>{active.temp}</strong></p>
              <p className="flex items-center gap-2"><Compass className="h-4 w-4 text-[#8A6D2F]" /> Sky Clarity: <strong>{active.sky}</strong></p>
            </div>
          </div>
          <div className="flex flex-col justify-between lg:col-span-8">
            <p className="text-base leading-relaxed text-[#4C463C]">{active.highlight}</p>
            {onSelectMonth ? (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onSelectMonth(`Preferred Month: ${active.m} (${active.season}) — ${active.highlight}`)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] px-6 py-3 text-xs font-medium tracking-[0.18em] text-[#E8D5A3] uppercase transition hover:bg-[#C4A35A] hover:text-[#0A0A0A]"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Plan a {active.m} Departure
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
