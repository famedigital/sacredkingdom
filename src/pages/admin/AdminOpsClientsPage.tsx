import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  source?: string | null;
  bookings?: Array<{ id: string; booking_number: string; status: string }>;
}

export function AdminOpsClientsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'customers'],
    queryFn: () => apiFetch<{ customers: Customer[] }>('/api/admin/customers'),
  });

  const addClient = useMutation({
    mutationFn: () =>
      apiFetch('/api/admin/customers', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone }),
      }),
    onSuccess: () => {
      toast.success('Client added to master roster');
      setAdding(false);
      setName('');
      setEmail('');
      setPhone('');
      qc.invalidateQueries({ queryKey: ['admin', 'customers'] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const list = (data?.customers || []).filter(
    (c) =>
      !search ||
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-[#C4A35A] uppercase">Operations Department</p>
          <h1 className="font-accent text-4xl">Clients & Files</h1>
        </div>
        <button
          type="button"
          onClick={() => setAdding((p) => !p)}
          className="inline-flex items-center gap-2 rounded-full bg-[#C4A35A] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#0A0A0A] uppercase hover:bg-[#E8D5A3]"
        >
          <Plus className="h-4 w-4" /> Add Client
        </button>
      </div>

      {adding ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addClient.mutate();
          }}
          className="grid grid-cols-1 gap-4 rounded-2xl border border-[#C4A35A]/35 bg-[#121212] p-5 md:grid-cols-4"
        >
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Client Name *" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email *" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
          <button type="submit" className="rounded-xl bg-[#C4A35A] px-4 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">Create Client File</button>
        </form>
      ) : null}

      <div className="relative max-w-md">
        <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#C4A35A]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clients by name or email..."
          className="w-full rounded-full border border-[#C4A35A]/25 bg-[#121212] py-2.5 pr-4 pl-10 text-sm focus:border-[#C4A35A] focus:outline-none"
        />
      </div>

      {isLoading ? (
        <p className="text-sm text-[#C4B896]">Loading clients...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => (
            <Link
              key={c.id}
              to={`/admin/operations/clients/${c.id}`}
              className="group rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-5 transition hover:border-[#C4A35A]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-accent text-2xl text-[#F4F1EA] group-hover:text-[#E8D5A3]">{c.name}</h2>
                  <p className="text-xs text-[#C4B896]">{c.email}</p>
                  {c.phone ? <p className="mt-1 text-xs text-[#C4B896]/70">{c.phone}</p> : null}
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#C4A35A]" />
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-[#C4B896]">
                <span>{c.bookings?.length || 0} Booking(s)</span>
                <span className="uppercase">{c.source || 'direct'}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
