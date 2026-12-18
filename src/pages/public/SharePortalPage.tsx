import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

export function SharePortalPage({ mode }: { mode: 'itinerary' | 'tour' }) {
  const { token = '' } = useParams();
  const endpoint = mode === 'itinerary' ? `/api/share/itinerary/${token}` : `/api/share/tour/${token}`;

  const { data, isLoading, error } = useQuery({
    queryKey: ['share', mode, token],
    queryFn: () => apiFetch<Record<string, any>>(endpoint),
    enabled: Boolean(token),
  });

  if (isLoading) return <div className="wash-paper min-h-screen pt-24 text-center">Loading private folio...</div>;
  if (error || !data) return <div className="wash-paper min-h-screen pt-24 text-center">This private folio link is inactive or expired.</div>;

  const tour = mode === 'tour' ? data.tour : data.share?.bookings?.tours;
  const booking = mode === 'itinerary' ? data.share?.bookings : null;

  return (
    <div className="wash-paper min-h-screen py-16">
      <div className="container max-w-4xl">
        <p className="text-[11px] tracking-[0.26em] text-[#8A6D2F] uppercase">Private Client Folio</p>
        <h1 className="mt-2 font-accent text-4xl md:text-5xl">{tour?.title || 'Bhutan Private Itinerary'}</h1>
        {booking ? (
          <p className="mt-3 text-sm text-[#4C463C]">
            Prepared for <strong>{booking.client_name}</strong> · Ref {booking.booking_number}
          </p>
        ) : null}
        <div className="gold-rule my-8" />
        {Array.isArray(tour?.itinerary) ? (
          <div className="space-y-4">
            {tour.itinerary.map((d: any, i: number) => (
              <div key={i} className="rounded-2xl border border-[#C4A35A]/30 bg-[#FFFDF8] p-6">
                <p className="text-xs font-semibold tracking-[0.18em] text-[#8A6D2F] uppercase">Day {d.day}</p>
                <h2 className="mt-1 font-accent text-2xl">{d.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4C463C]">{d.description}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
