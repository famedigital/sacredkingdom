import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Download, FileText, Plus, Search, Sparkles } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

export function AdminBookingsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ client_name: '', client_email: '', client_phone: '', travel_date: '', number_of_travelers: 2, total_amount: 12000 });

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'bookings'],
    queryFn: () => apiFetch<{ bookings: any[] }>('/api/admin/bookings'),
  });

  const createBooking = useMutation({
    mutationFn: () =>
      apiFetch('/api/admin/bookings', {
        method: 'POST',
        body: JSON.stringify({ ...form, status: 'pending' }),
      }),
    onSuccess: () => {
      toast.success('Booking & client file created');
      setCreating(false);
      setForm({ client_name: '', client_email: '', client_phone: '', travel_date: '', number_of_travelers: 2, total_amount: 12000 });
      qc.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      qc.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiFetch(`/api/admin/bookings/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: () => {
      toast.success('Booking status updated');
      qc.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      qc.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });

  const downloadInvoicePdf = (b: any) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('SACRED KINGDOM TRAVEL', 20, 24);
    doc.setFontSize(10);
    doc.text('Thimphu, Kingdom of Bhutan · Licensed Inbound Operator', 20, 31);
    doc.line(20, 36, 190, 36);
    doc.setFontSize(14);
    doc.text(`CLIENT INVOICE & FOLIO — ${b.booking_number}`, 20, 48);
    doc.setFontSize(11);
    doc.text(`Client: ${b.client_name}`, 20, 62);
    doc.text(`Email: ${b.client_email}`, 20, 70);
    doc.text(`Journey: ${b.tours?.title || 'Bespoke Private Bhutan Expedition'}`, 20, 78);
    doc.text(`Travel Date: ${b.travel_date || 'To Be Confirmed'}`, 20, 86);
    doc.text(`Party Size: ${b.number_of_travelers || 2} Guests`, 20, 94);
    doc.text(`Status: ${String(b.status || 'pending').toUpperCase()}`, 20, 102);
    doc.setFontSize(14);
    doc.text(`Total Tariff (incl. Bhutan SDF & Visa): ${formatCurrency(b.total_amount)}`, 20, 118);
    doc.save(`${b.booking_number}-Invoice.pdf`);
    toast.success(`Downloaded ${b.booking_number}-Invoice.pdf`);
  };

  const bookings = (data?.bookings || []).filter((b) => {
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ = !q || b.client_name?.toLowerCase().includes(q) || b.booking_number?.toLowerCase().includes(q) || b.client_email?.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const exportCsv = () => {
    const rows = [
      ['Ref', 'Client', 'Email', 'Date', 'Pax', 'Amount', 'Status'],
      ...bookings.map((b) => [b.booking_number, `"${b.client_name}"`, b.client_email, b.travel_date || '', b.number_of_travelers || 2, b.total_amount || 0, b.status]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sacred-kingdom-bookings.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-[#C4A35A] uppercase">Customers & Revenue</p>
          <h1 className="font-accent text-4xl">Bookings & Invoices</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 rounded-full border border-[#C4A35A]/40 px-4 py-2 text-xs text-[#E8D5A3] uppercase">
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
          <button type="button" onClick={() => setCreating((p) => !p)} className="inline-flex items-center gap-2 rounded-full bg-[#C4A35A] px-5 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">
            <Plus className="h-4 w-4" /> New Booking
          </button>
        </div>
      </div>

      {creating ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createBooking.mutate();
          }}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-[#C4A35A]/35 bg-[#121212] p-5 md:grid-cols-3"
        >
          <input required value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} placeholder="Client / Group Name *" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
          <input required type="email" value={form.client_email} onChange={(e) => setForm({ ...form, client_email: e.target.value })} placeholder="Client Email *" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
          <input value={form.client_phone} onChange={(e) => setForm({ ...form, client_phone: e.target.value })} placeholder="Phone / WhatsApp" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
          <input type="date" value={form.travel_date} onChange={(e) => setForm({ ...form, travel_date: e.target.value })} className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
          <input type="number" min={1} value={form.number_of_travelers} onChange={(e) => setForm({ ...form, number_of_travelers: Number(e.target.value) })} placeholder="Guests" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
          <div className="flex gap-2">
            <input type="number" value={form.total_amount} onChange={(e) => setForm({ ...form, total_amount: Number(e.target.value) })} placeholder="Total USD" className="w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <button type="submit" className="rounded-xl bg-[#C4A35A] px-5 text-xs font-semibold text-[#0A0A0A] uppercase">Create</button>
          </div>
        </form>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs uppercase ${
                statusFilter === s ? 'bg-[#C4A35A] font-semibold text-[#0A0A0A]' : 'bg-[#121212] text-[#C4B896]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#C4A35A]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ref, client, email..." className="w-full rounded-full border border-[#C4A35A]/25 bg-[#121212] py-2 pr-4 pl-10 text-sm focus:outline-none" />
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#C4B896]">Loading bookings...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#C4A35A]/25 bg-[#121212]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#C4A35A]/20 text-[11px] tracking-[0.16em] text-[#C4A35A] uppercase">
              <tr>
                <th className="p-4">Ref</th>
                <th className="p-4">Client</th>
                <th className="p-4">Date & Pax</th>
                <th className="p-4">Gross</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-white/[0.02]">
                  <td className="p-4 font-mono text-xs text-[#E8D5A3]">{b.booking_number}</td>
                  <td className="p-4">
                    <div className="font-medium">{b.client_name}</div>
                    <div className="text-xs text-[#C4B896]">{b.tours?.title || b.client_email}</div>
                  </td>
                  <td className="p-4 text-xs text-[#C4B896]">
                    <div>{b.travel_date || 'TBD'}</div>
                    <div>{b.number_of_travelers || 2} Guests</div>
                  </td>
                  <td className="p-4 font-medium">{formatCurrency(b.total_amount)}</td>
                  <td className="p-4">
                    <select
                      value={b.status || 'pending'}
                      onChange={(e) => updateStatus.mutate({ id: b.id, status: e.target.value })}
                      className="rounded-lg border border-[#C4A35A]/30 bg-[#0A0A0A] px-2.5 py-1 text-xs"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="flex justify-end gap-2 p-4">
                    <button type="button" onClick={() => downloadInvoicePdf(b)} title="Download PDF Invoice" className="rounded-lg border border-white/10 p-2 text-[#C4B896] hover:text-[#E8D5A3]">
                      <FileText className="h-4 w-4" />
                    </button>
                    {b.client_id ? (
                      <Link to={`/admin/operations/clients/${b.client_id}`} className="inline-flex items-center gap-1 rounded-lg border border-[#C4A35A]/30 px-3 py-1.5 text-xs text-[#E8D5A3] hover:bg-[#C4A35A]/15">
                        Ops File <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminInquiriesPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'inquiries'],
    queryFn: () => apiFetch<{ inquiries: any[] }>('/api/admin/inquiries'),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiFetch(`/api/admin/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: () => {
      toast.success('Inquiry updated');
      qc.invalidateQueries({ queryKey: ['admin', 'inquiries'] });
      qc.invalidateQueries({ queryKey: ['admin', 'alerts'] });
    },
  });

  const convertToBooking = useMutation({
    mutationFn: (inq: any) =>
      apiFetch<{ clientId: string }>(`/api/admin/inquiries/${inq.id}/convert`, {
        method: 'POST',
        body: JSON.stringify({ name: inq.name, email: inq.email, phone: inq.phone }),
      }),
    onSuccess: (res) => {
      toast.success('Converted to Booking & Client File');
      qc.invalidateQueries({ queryKey: ['admin', 'inquiries'] });
      qc.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      navigate(`/admin/operations/clients/${res.clientId}`);
    },
  });

  const inquiries = data?.inquiries || [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.22em] text-[#C4A35A] uppercase">Concierge Pipeline</p>
        <h1 className="font-accent text-4xl">Inquiries</h1>
      </div>
      {isLoading ? (
        <p className="text-sm text-[#C4B896]">Loading inquiries...</p>
      ) : (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div key={inq.id} className="rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-medium text-[#F4F1EA]">{inq.name}</h2>
                    {inq.priority ? (
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase ${inq.priority === 'urgent' ? 'bg-red-500/20 text-red-300' : 'bg-[#C4A35A]/15 text-[#E8D5A3]'}`}>
                        {inq.priority}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-[#C4B896]">{inq.email} {inq.phone ? `· ${inq.phone}` : ''}</p>
                  <p className="mt-1 text-xs font-medium text-[#C4A35A]">{inq.subject || 'Inquiry'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={inq.status || 'new'}
                    onChange={(e) => updateStatus.mutate({ id: inq.id, status: e.target.value })}
                    className="rounded-lg border border-[#C4A35A]/30 bg-[#0A0A0A] px-2.5 py-1.5 text-xs"
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="responded">Responded</option>
                    <option value="closed">Closed</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => convertToBooking.mutate(inq)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#C4A35A] px-3.5 py-1.5 text-xs font-semibold text-[#0A0A0A] uppercase hover:bg-[#E8D5A3]"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Convert to Booking
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm text-[#C4B896]">{inq.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
