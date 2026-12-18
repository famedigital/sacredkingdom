import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

export function BespokeDrawer({
  open,
  onClose,
  defaultTourId,
  defaultTourTitle,
  defaultTravelers,
  defaultNotes,
}: {
  open: boolean;
  onClose: () => void;
  defaultTourId?: string;
  defaultTourTitle?: string;
  defaultTravelers?: number;
  defaultNotes?: string;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [travelers, setTravelers] = useState(defaultTravelers || 2);
  const [notes, setNotes] = useState(defaultNotes || (defaultTourTitle ? `Interested in: ${defaultTourTitle}` : ''));
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  useEffect(() => {
    if (defaultTravelers) setTravelers(defaultTravelers);
  }, [defaultTravelers]);

  useEffect(() => {
    if (defaultNotes) {
      setNotes(defaultNotes);
    } else if (defaultTourTitle) {
      setNotes(`Interested in: ${defaultTourTitle}`);
    }
  }, [defaultNotes, defaultTourTitle, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ booking?: { booking_number?: string } }>('/api/booking-request', {
        method: 'POST',
        body: JSON.stringify({
          tour_id: defaultTourId || null,
          client_name: name,
          client_email: email,
          client_phone: phone,
          travel_date: travelDate || null,
          number_of_travelers: travelers,
          custom_requests: notes,
        }),
      });
      setBookingRef(res.booking?.booking_number || 'SKT-REQUEST');
      toast.success('Private journey request received');
    } catch (err) {
      toast.error((err as Error).message || 'Could not submit request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[95] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#C4A35A]/30 bg-[#0A0A0A] p-7 text-[#F4F1EA] shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#C4A35A]/20 pb-5">
              <div>
                <p className="text-[10px] tracking-[0.26em] text-[#C4A35A] uppercase">Private Concierge</p>
                <h2 className="mt-1 font-accent text-3xl text-[#F4F1EA]">Commission Your Journey</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/10 p-2 text-[#C4B896] hover:border-[#C4A35A]/50 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {bookingRef ? (
              <div className="my-auto flex flex-col items-center text-center">
                <CheckCircle2 className="h-12 w-12 text-[#C4A35A]" />
                <h3 className="mt-4 font-accent text-3xl">Dossier Opened</h3>
                <p className="mt-2 text-sm text-[#C4B896]">
                  Reference <span className="font-semibold text-[#E8D5A3]">{bookingRef}</span>. Our Thimphu specialists will reply within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBookingRef(null);
                    onClose();
                  }}
                  className="mt-8 rounded-full border border-[#C4A35A] px-7 py-2.5 text-xs tracking-[0.18em] text-[#E8D5A3] uppercase hover:bg-[#C4A35A] hover:text-[#0A0A0A]"
                >
                  Return to Folio
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 flex flex-1 flex-col gap-4 overflow-y-auto pr-1">
                <div>
                  <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Full Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Lady / Mr. / Ms."
                    className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#141414] px-4 py-3 text-sm text-[#F4F1EA] focus:border-[#C4A35A] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Email *</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#141414] px-4 py-3 text-sm text-[#F4F1EA] focus:border-[#C4A35A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">WhatsApp / Phone</label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 / +975 ..."
                      className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#141414] px-4 py-3 text-sm text-[#F4F1EA] focus:border-[#C4A35A] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Preferred Arrival</label>
                    <input
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#141414] px-4 py-3 text-sm text-[#F4F1EA] focus:border-[#C4A35A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Travelers</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={travelers}
                      onChange={(e) => setTravelers(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#141414] px-4 py-3 text-sm text-[#F4F1EA] focus:border-[#C4A35A] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Journey Preferences</label>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Valleys, luxury lodges (Amankora / Six Senses), festivals, helicopter transfers..."
                    className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#141414] px-4 py-3 text-sm text-[#F4F1EA] focus:border-[#C4A35A] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-auto flex items-center justify-center gap-2 rounded-full bg-[#C4A35A] px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-[#0A0A0A] uppercase transition hover:bg-[#E8D5A3] disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {submitting ? 'Dispatching...' : 'Submit Private Request'}
                </button>
              </form>
            )}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
