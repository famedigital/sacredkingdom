import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, FileText, Plus, Save, Share2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

const OPS_TABS = ['Dispatch', 'Flights', 'Payments', 'Expenses', 'Docs & Share'] as const;

export function AdminOpsClientFilePage() {
  const { id = '' } = useParams();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<(typeof OPS_TABS)[number]>('Dispatch');
  const [selectedBookingId, setSelectedBookingId] = useState<string>('');

  // Dispatch state
  const [guideId, setGuideId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [hotelId, setHotelId] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [rateName, setRateName] = useState('');
  const [notes, setNotes] = useState('');

  // Sub-record forms
  const [flightForm, setFlightForm] = useState({ pnr: '', airline: 'Drukair', flight_no: '', direction: 'arrival', scheduled_at: '' });
  const [payForm, setPayForm] = useState({ amount: '', method: 'SWIFT Wire', paid_on: '', status: 'received', reference: '' });
  const [expForm, setExpForm] = useState({ category: 'hotel', amount: '', vendor: '', incurred_on: '', notes: '' });

  const { data: customerData, isLoading } = useQuery({
    queryKey: ['admin', 'customer', id],
    queryFn: () => apiFetch<{ customer: any }>(`/api/admin/customers/${id}`),
    enabled: Boolean(id),
  });

  const customer = customerData?.customer;
  const bookings: any[] = customer?.bookings || [];
  const activeBooking = bookings.find((b) => b.id === selectedBookingId) || bookings[0];
  const activeBookingId = activeBooking?.id || '';

  const { data: opsData } = useQuery({
    queryKey: ['admin', 'booking-ops', activeBookingId],
    queryFn: () => apiFetch<Record<string, any>>(`/api/admin/bookings/${activeBookingId}/operations`),
    enabled: Boolean(activeBookingId),
  });

  const { data: guidesRes } = useQuery({ queryKey: ['admin', 'ops-roster', 'guides'], queryFn: () => apiFetch<{ items: any[] }>('/api/admin/operations/guides') });
  const { data: vehiclesRes } = useQuery({ queryKey: ['admin', 'ops-roster', 'vehicles'], queryFn: () => apiFetch<{ items: any[] }>('/api/admin/operations/vehicles') });
  const { data: hotelsRes } = useQuery({ queryKey: ['admin', 'ops-roster', 'hotels'], queryFn: () => apiFetch<{ items: any[] }>('/api/admin/operations/hotels') });
  const { data: ratesRes } = useQuery({ queryKey: ['admin', 'ops-roster', 'rates'], queryFn: () => apiFetch<{ items: any[] }>('/api/admin/operations/rates') });
  const { data: sourcesRes } = useQuery({ queryKey: ['admin', 'ops-roster', 'sources'], queryFn: () => apiFetch<{ items: any[] }>('/api/admin/operations/sources') });

  useEffect(() => {
    const ops = opsData?.operations;
    if (!ops) return;
    setGuideId(ops.guide_id || '');
    setVehicleId(ops.vehicle_id || '');
    setHotelId(ops.hotel_id || '');
    setSourceId(ops.source_id || '');
    const match = String(ops.internal_notes || '').match(/^Rate:\s*(.+)$/m);
    if (match) setRateName(match[1].trim());
    setNotes(ops.internal_notes || '');
  }, [opsData]);

  const saveDispatch = useMutation({
    mutationFn: () => {
      const cleanedNotes = notes.replace(/^Rate:.*\n?/gm, '').trim();
      const finalNotes = rateName ? `Rate: ${rateName}\n${cleanedNotes}`.trim() : cleanedNotes;
      return apiFetch(`/api/admin/bookings/${activeBookingId}/operations`, {
        method: 'PUT',
        body: JSON.stringify({
          guide_id: guideId || null,
          vehicle_id: vehicleId || null,
          hotel_id: hotelId || null,
          source_id: sourceId || null,
          internal_notes: finalNotes,
        }),
      });
    },
    onSuccess: () => {
      toast.success('Dispatch assignments saved');
      qc.invalidateQueries({ queryKey: ['admin', 'booking-ops', activeBookingId] });
    },
  });

  const addRosterRecord = useMutation({
    mutationFn: ({ resource, payload }: { resource: string; payload: Record<string, unknown> }) =>
      apiFetch(`/api/admin/operations/${resource}`, {
        method: 'POST',
        body: JSON.stringify({ ...payload, booking_id: activeBookingId }),
      }),
    onSuccess: (_d, vars) => {
      toast.success(`Added to ${vars.resource}`);
      qc.invalidateQueries({ queryKey: ['admin', 'booking-ops', activeBookingId] });
      qc.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });

  const createShareLink = async () => {
    if (!activeBookingId) return;
    const res = await apiFetch<{ shareLink: { token: string } }>(`/api/admin/bookings/${activeBookingId}/share-links`, { method: 'POST' });
    const url = `${window.location.origin}/share/i/${res.shareLink.token}`;
    await navigator.clipboard.writeText(url);
    toast.success('Client itinerary share link copied to clipboard');
  };

  const downloadDossierPdf = () => {
    if (!activeBooking) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('SACRED KINGDOM TRAVEL — OPERATIONS DOSSIER', 18, 22);
    doc.setFontSize(11);
    doc.text(`Client: ${customer.name} (${customer.email})`, 18, 36);
    doc.text(`Booking Ref: ${activeBooking.booking_number} | Travel Date: ${activeBooking.travel_date || 'TBD'}`, 18, 44);
    doc.text(`Journey: ${activeBooking.tours?.title || 'Bespoke Bhutan'}`, 18, 52);
    doc.text(`Gross Tariff: ${formatCurrency(activeBooking.total_amount)} | Pax: ${activeBooking.number_of_travelers || 2}`, 18, 60);
    doc.text(`Assigned Guide ID: ${guideId || 'Unassigned'} | Vehicle ID: ${vehicleId || 'Unassigned'}`, 18, 70);
    doc.text(`Rate Template: ${rateName || 'Custom'}`, 18, 78);
    doc.save(`${activeBooking.booking_number}-Ops-Dossier.pdf`);
    toast.success('Operations Dossier PDF downloaded');
  };

  if (isLoading) return <p className="text-sm text-[#C4B896]">Loading client file...</p>;
  if (!customer) return <p className="text-sm text-red-400">Client not found.</p>;

  const flights: any[] = opsData?.flights || [];
  const payments: any[] = opsData?.payments || [];
  const expenses: any[] = opsData?.expenses || [];

  const gross = Number(activeBooking?.total_amount || 0);
  const totalPaid = payments.filter((p) => p.status !== 'refunded').reduce((s, p) => s + Number(p.amount || 0), 0);
  const totalExp = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const netProfit = gross - totalExp;
  const marginPct = gross > 0 ? Math.round((netProfit / gross) * 100) : 0;

  return (
    <div className="space-y-6">
      <Link to="/admin/operations" className="inline-flex items-center gap-2 text-xs tracking-[0.18em] text-[#C4A35A] uppercase hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> All Clients
      </Link>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#C4A35A]/30 bg-[#121212] p-6">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-[#C4A35A] uppercase">Operations Client File</p>
          <h1 className="mt-1 font-accent text-4xl">{customer.name}</h1>
          <p className="mt-1 text-sm text-[#C4B896]">{customer.email} {customer.phone ? `· ${customer.phone}` : ''}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {bookings.length > 0 ? (
            <select
              value={activeBookingId}
              onChange={(e) => setSelectedBookingId(e.target.value)}
              className="rounded-xl border border-[#C4A35A]/30 bg-[#0A0A0A] px-3 py-2 text-xs text-[#E8D5A3]"
            >
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.booking_number} · {b.tours?.title || 'Custom'}
                </option>
              ))}
            </select>
          ) : null}
          {activeBookingId ? (
            <>
              <button type="button" onClick={downloadDossierPdf} className="inline-flex items-center gap-2 rounded-full border border-[#C4A35A]/50 px-4 py-2 text-xs text-[#E8D5A3] hover:bg-[#C4A35A]/15">
                <FileText className="h-3.5 w-3.5" /> PDF Dossier
              </button>
              <button type="button" onClick={createShareLink} className="inline-flex items-center gap-2 rounded-full bg-[#C4A35A] px-4 py-2 text-xs font-semibold text-[#0A0A0A] hover:bg-[#E8D5A3]">
                <Share2 className="h-3.5 w-3.5" /> Share Itinerary
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Financial Strip */}
      {activeBooking ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-[#C4A35A]/20 bg-[#121212] p-4">
            <p className="text-[10px] tracking-[0.16em] text-[#C4B896] uppercase">Gross Tariff</p>
            <p className="mt-1 font-accent text-2xl text-[#F4F1EA]">{formatCurrency(gross)}</p>
          </div>
          <div className="rounded-2xl border border-[#C4A35A]/20 bg-[#121212] p-4">
            <p className="text-[10px] tracking-[0.16em] text-[#C4B896] uppercase">Paid / Balance</p>
            <p className="mt-1 font-accent text-2xl text-emerald-300">{formatCurrency(totalPaid)}</p>
            <p className="text-[11px] text-[#C4B896]">Due: {formatCurrency(Math.max(0, gross - totalPaid))}</p>
          </div>
          <div className="rounded-2xl border border-[#C4A35A]/20 bg-[#121212] p-4">
            <p className="text-[10px] tracking-[0.16em] text-[#C4B896] uppercase">Trip Expenses</p>
            <p className="mt-1 font-accent text-2xl text-amber-300">{formatCurrency(totalExp)}</p>
          </div>
          <div className="rounded-2xl border border-[#C4A35A]/20 bg-[#121212] p-4">
            <p className="text-[10px] tracking-[0.16em] text-[#C4B896] uppercase">Net Profit & Margin</p>
            <p className="mt-1 font-accent text-2xl text-[#E8D5A3]">{formatCurrency(netProfit)} ({marginPct}%)</p>
          </div>
        </div>
      ) : null}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {OPS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-full px-4 py-1.5 text-xs tracking-[0.14em] uppercase transition ${
              activeTab === tab ? 'bg-[#C4A35A] font-semibold text-[#0A0A0A]' : 'bg-[#121212] text-[#C4B896] hover:text-[#F4F1EA]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {!activeBookingId ? (
        <div className="rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6 text-sm text-[#C4B896]">
          No booking linked to this client yet.
        </div>
      ) : activeTab === 'Dispatch' ? (
        <div className="space-y-5 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Assigned Guide</label>
              <select value={guideId} onChange={(e) => setGuideId(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm">
                <option value="">Select Guide...</option>
                {(guidesRes?.items || []).map((g) => <option key={g.id} value={g.id}>{g.name} ({g.languages || 'EN'})</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Assigned Vehicle & Driver</label>
              <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm">
                <option value="">Select Vehicle...</option>
                {(vehiclesRes?.items || []).map((v) => <option key={v.id} value={v.id}>{v.name} · {v.driver_name || v.plate}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Primary Sanctuary / Hotel</label>
              <select value={hotelId} onChange={(e) => setHotelId(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm">
                <option value="">Select Property...</option>
                {(hotelsRes?.items || []).map((h) => <option key={h.id} value={h.id}>{h.name} ({h.location})</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Rate Template</label>
              <select value={rateName} onChange={(e) => setRateName(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm">
                <option value="">Select Rate...</option>
                {(ratesRes?.items || []).map((r) => <option key={r.id} value={r.name}>{r.name} ({formatCurrency(r.amount)})</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Booking Source</label>
              <select value={sourceId} onChange={(e) => setSourceId(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm">
                <option value="">Select Source...</option>
                {(sourcesRes?.items || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Operational Notes & VIP Brief</label>
            <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] p-4 text-sm focus:outline-none" />
          </div>
          <button type="button" onClick={() => saveDispatch.mutate()} className="inline-flex items-center gap-2 rounded-full bg-[#C4A35A] px-6 py-2.5 text-xs font-semibold text-[#0A0A0A] uppercase">
            <Save className="h-3.5 w-3.5" /> Save Dispatch File
          </button>
        </div>
      ) : activeTab === 'Flights' ? (
        <div className="space-y-4 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addRosterRecord.mutate({ resource: 'flights', payload: flightForm });
              setFlightForm({ pnr: '', airline: 'Drukair', flight_no: '', direction: 'arrival', scheduled_at: '' });
            }}
            className="grid grid-cols-1 gap-3 md:grid-cols-6"
          >
            <input required value={flightForm.pnr} onChange={(e) => setFlightForm({ ...flightForm, pnr: e.target.value })} placeholder="PNR *" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <input value={flightForm.airline} onChange={(e) => setFlightForm({ ...flightForm, airline: e.target.value })} placeholder="Airline" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <input value={flightForm.flight_no} onChange={(e) => setFlightForm({ ...flightForm, flight_no: e.target.value })} placeholder="Flight No (KB131)" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <select value={flightForm.direction} onChange={(e) => setFlightForm({ ...flightForm, direction: e.target.value })} className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm">
              <option value="arrival">Arrival</option>
              <option value="departure">Departure</option>
            </select>
            <input type="date" value={flightForm.scheduled_at} onChange={(e) => setFlightForm({ ...flightForm, scheduled_at: e.target.value })} className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C4A35A] px-4 py-2 text-xs font-semibold text-[#0A0A0A] uppercase"><Plus className="h-4 w-4" /> Add Flight</button>
          </form>
          <div className="space-y-2">
            {flights.map((f) => (
              <div key={f.id} className="flex flex-wrap justify-between rounded-xl border border-white/10 bg-[#0A0A0A] p-4 text-sm">
                <span><strong>{f.pnr}</strong> · {f.airline} {f.flight_no} ({f.direction})</span>
                <span className="text-xs text-[#C4B896]">{f.scheduled_at || 'TBD'}</span>
              </div>
            ))}
          </div>
        </div>
      ) : activeTab === 'Payments' ? (
        <div className="space-y-4 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addRosterRecord.mutate({ resource: 'payments', payload: { ...payForm, amount: Number(payForm.amount) } });
              setPayForm({ amount: '', method: 'SWIFT Wire', paid_on: '', status: 'received', reference: '' });
            }}
            className="grid grid-cols-1 gap-3 md:grid-cols-6"
          >
            <input required type="number" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} placeholder="Amount USD *" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <input value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })} placeholder="Method" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <input value={payForm.reference} onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })} placeholder="Reference" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <input type="date" value={payForm.paid_on} onChange={(e) => setPayForm({ ...payForm, paid_on: e.target.value })} className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <select value={payForm.status} onChange={(e) => setPayForm({ ...payForm, status: e.target.value })} className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm">
              <option value="received">Received</option>
              <option value="pending">Pending</option>
              <option value="refunded">Refunded</option>
            </select>
            <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C4A35A] px-4 py-2 text-xs font-semibold text-[#0A0A0A] uppercase"><Plus className="h-4 w-4" /> Record</button>
          </form>
          <div className="space-y-2">
            {payments.map((p) => (
              <div key={p.id} className="flex justify-between rounded-xl border border-white/10 bg-[#0A0A0A] p-4 text-sm">
                <span><strong>{formatCurrency(p.amount)}</strong> · {p.method} ({p.reference || 'No Ref'})</span>
                <span className="text-xs text-emerald-300 uppercase">{p.status} · {p.paid_on || ''}</span>
              </div>
            ))}
          </div>
        </div>
      ) : activeTab === 'Expenses' ? (
        <div className="space-y-4 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addRosterRecord.mutate({ resource: 'expenses', payload: { ...expForm, amount: Number(expForm.amount) } });
              setExpForm({ category: 'hotel', amount: '', vendor: '', incurred_on: '', notes: '' });
            }}
            className="grid grid-cols-1 gap-3 md:grid-cols-6"
          >
            <select value={expForm.category} onChange={(e) => setExpForm({ ...expForm, category: e.target.value })} className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm">
              <option value="hotel">Hotel</option>
              <option value="guide">Guide</option>
              <option value="fuel">Fuel / Car</option>
              <option value="misc">SDF / Misc</option>
            </select>
            <input required type="number" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} placeholder="Amount USD *" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <input value={expForm.vendor} onChange={(e) => setExpForm({ ...expForm, vendor: e.target.value })} placeholder="Vendor" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <input type="date" value={expForm.incurred_on} onChange={(e) => setExpForm({ ...expForm, incurred_on: e.target.value })} className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <input value={expForm.notes} onChange={(e) => setExpForm({ ...expForm, notes: e.target.value })} placeholder="Notes" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C4A35A] px-4 py-2 text-xs font-semibold text-[#0A0A0A] uppercase"><Plus className="h-4 w-4" /> Add Expense</button>
          </form>
          <div className="space-y-2">
            {expenses.map((ex) => (
              <div key={ex.id} className="flex justify-between rounded-xl border border-white/10 bg-[#0A0A0A] p-4 text-sm">
                <span><strong>{formatCurrency(ex.amount)}</strong> · {ex.vendor || ex.category}</span>
                <span className="text-xs text-[#C4B896] uppercase">{ex.category} · {ex.incurred_on || ''}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
          <h2 className="font-accent text-2xl text-[#E8D5A3]">Client Documents & Private Share Links</h2>
          <p className="mt-2 text-sm text-[#C4B896]">Generate a live client itinerary URL or export the operational PDF dossier.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={createShareLink} className="inline-flex items-center gap-2 rounded-full bg-[#C4A35A] px-5 py-2.5 text-xs font-semibold text-[#0A0A0A] uppercase">
              <Share2 className="h-3.5 w-3.5" /> Generate & Copy Client Link
            </button>
            <button type="button" onClick={downloadDossierPdf} className="inline-flex items-center gap-2 rounded-full border border-[#C4A35A]/50 px-5 py-2.5 text-xs text-[#E8D5A3] uppercase">
              <FileText className="h-3.5 w-3.5" /> Download PDF Dossier
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
