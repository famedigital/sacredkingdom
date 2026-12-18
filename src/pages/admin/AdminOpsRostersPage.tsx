import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

const TABS = [
  { id: 'guides', label: 'Guides' },
  { id: 'vehicles', label: 'Cars' },
  { id: 'hotels', label: 'Hotels' },
  { id: 'rates', label: 'Rates' },
  { id: 'sources', label: 'Sources' },
  { id: 'flights', label: 'Flights' },
  { id: 'payments', label: 'Payments' },
  { id: 'expenses', label: 'Expenses' },
];

export function AdminOpsRostersPage() {
  const [params, setParams] = useSearchParams();
  const activeTab = params.get('tab') || 'guides';
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [formState, setFormState] = useState<Record<string, string>>({});

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'ops-roster', activeTab],
    queryFn: () =>
      apiFetch<{ items: any[]; resource: { title: string; description: string; fields: any[] } }>(
        `/api/admin/operations/${activeTab}`
      ),
  });

  const addItem = useMutation({
    mutationFn: () => {
      const payload: Record<string, unknown> = { ...formState };
      for (const f of data?.resource?.fields || []) {
        if (f.type === 'number' && payload[f.key] !== undefined && payload[f.key] !== '') {
          payload[f.key] = Number(payload[f.key]);
        }
      }
      return apiFetch(`/api/admin/operations/${activeTab}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      toast.success('Added to roster');
      setFormState({});
      qc.invalidateQueries({ queryKey: ['admin', 'ops-roster', activeTab] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const deleteItem = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/admin/operations/${activeTab}/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Removed');
      qc.invalidateQueries({ queryKey: ['admin', 'ops-roster', activeTab] });
    },
  });

  const fields = (data?.resource?.fields || []).filter((f) => f.type !== 'boolean' && f.type !== 'textarea').slice(0, 4);
  const items = (data?.items || []).filter((item) => {
    if (!search.trim()) return true;
    return JSON.stringify(item).toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-[#C4A35A] uppercase">Operations Department</p>
          <h1 className="font-accent text-4xl">Rosters, Fleet & Ledger</h1>
          {data?.resource?.description ? <p className="mt-1 text-xs text-[#C4B896]">{data.resource.description}</p> : null}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#C4A35A]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${activeTab}...`} className="w-full rounded-full border border-[#C4A35A]/25 bg-[#121212] py-2 pr-4 pl-10 text-sm focus:outline-none" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setFormState({});
              setParams({ tab: t.id });
            }}
            className={`rounded-full px-4 py-1.5 text-xs tracking-[0.14em] uppercase transition ${
              activeTab === t.id ? 'bg-[#C4A35A] font-semibold text-[#0A0A0A]' : 'bg-[#121212] text-[#C4B896] hover:text-[#F4F1EA]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          addItem.mutate();
        }}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-4 md:grid-cols-5"
      >
        {fields.map((f) => (
          <input
            key={f.key}
            required={f.required}
            type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
            value={formState[f.key] || ''}
            onChange={(e) => setFormState({ ...formState, [f.key]: e.target.value })}
            placeholder={f.label}
            className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm"
          />
        ))}
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C4A35A] px-4 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">
          <Plus className="h-4 w-4" /> Add {activeTab.slice(0, -1)}
        </button>
      </form>

      {isLoading ? (
        <p className="text-sm text-[#C4B896]">Loading {activeTab}...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#C4A35A]/25 bg-[#121212]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#C4A35A]/20 text-[11px] tracking-[0.16em] text-[#C4A35A] uppercase">
              <tr>
                <th className="p-4">Name / Reference</th>
                <th className="p-4">Details</th>
                <th className="p-4">Rate / Amount</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((item) => {
                const money = item.daily_rate ?? item.contracted_rate ?? item.amount;
                return (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="p-4 font-medium">{item.name || item.pnr || item.reference || item.vendor || item.id}</td>
                    <td className="p-4 text-xs text-[#C4B896]">
                      {[item.languages, item.license_no, item.driver_name, item.location, item.airline, item.method, item.category, item.notes]
                        .filter(Boolean)
                        .join(' · ') || '—'}
                    </td>
                    <td className="p-4">{money != null ? formatCurrency(money) : '—'}</td>
                    <td className="p-4 text-right">
                      <button type="button" onClick={() => deleteItem.mutate(item.id)} className="rounded-lg p-2 text-[#C4B896] hover:text-red-400">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
