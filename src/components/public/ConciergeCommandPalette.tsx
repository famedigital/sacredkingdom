import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { Compass, MapPin, Search, Sparkles, X } from 'lucide-react';
import { BHUTAN_VALLEYS } from '@/lib/brand';
import type { Tour } from '@/hooks/usePublicData';

export function ConciergeCommandPalette({
  tours = [],
  onOpenBespoke,
}: {
  tours?: Tour[];
  onOpenBespoke: () => void;
}) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onCustom = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('skt:open-command', onCustom);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('skt:open-command', onCustom);
    };
  }, []);

  if (!open) return null;

  const go = (to: string) => {
    setOpen(false);
    navigate(to);
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center bg-black/70 px-4 pt-[14vh] backdrop-blur-md">
      <Command className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#C4A35A]/35 bg-[#0A0A0A] text-[#F4F1EA] shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
        <div className="flex items-center border-b border-[#C4A35A]/20 px-4">
          <Search className="mr-3 h-4 w-4 text-[#C4A35A]" />
          <Command.Input
            autoFocus
            placeholder="Search journeys, valleys, festivals, or private concierge..."
            className="h-14 w-full bg-transparent text-sm text-[#F4F1EA] placeholder:text-[#C4B896]/60 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1.5 text-[#C4B896] hover:bg-white/5 hover:text-[#F4F1EA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <Command.List className="max-h-[380px] overflow-y-auto p-3">
          <Command.Empty className="py-10 text-center text-sm text-[#C4B896]">
            No matching Bhutan journeys or valleys found.
          </Command.Empty>

          <Command.Group heading="Concierge" className="px-2 py-1.5 text-[10px] tracking-[0.22em] text-[#C4A35A] uppercase">
            <Command.Item
              onSelect={() => {
                setOpen(false);
                onOpenBespoke();
              }}
              className="mt-1 flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm aria-selected:bg-[#C4A35A]/15 aria-selected:text-[#E8D5A3]"
            >
              <Sparkles className="h-4 w-4 text-[#C4A35A]" />
              <span>Design a Bespoke Private Journey</span>
            </Command.Item>
          </Command.Group>

          {tours.length > 0 ? (
            <Command.Group heading="Signature Journeys" className="mt-2 px-2 py-1.5 text-[10px] tracking-[0.22em] text-[#C4A35A] uppercase">
              {tours.slice(0, 6).map((t) => (
                <Command.Item
                  key={t.id}
                  onSelect={() => go(`/tours/${t.slug}`)}
                  className="mt-1 flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm aria-selected:bg-[#C4A35A]/15 aria-selected:text-[#E8D5A3]"
                >
                  <span className="flex items-center gap-3">
                    <Compass className="h-4 w-4 text-[#C4A35A]" />
                    <span>{t.title}</span>
                  </span>
                  {t.duration ? <span className="text-xs text-[#C4B896]">{t.duration} Days</span> : null}
                </Command.Item>
              ))}
            </Command.Group>
          ) : null}

          <Command.Group heading="Sacred Valleys" className="mt-2 px-2 py-1.5 text-[10px] tracking-[0.22em] text-[#C4A35A] uppercase">
            {BHUTAN_VALLEYS.map((v) => (
              <Command.Item
                key={v.slug}
                onSelect={() => go(`/experience/${v.slug}`)}
                className="mt-1 flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm aria-selected:bg-[#C4A35A]/15 aria-selected:text-[#E8D5A3]"
              >
                <span className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-[#C4A35A]" />
                  <span>{v.name}</span>
                </span>
                <span className="text-xs text-[#C4B896]">{v.altitude}</span>
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}
