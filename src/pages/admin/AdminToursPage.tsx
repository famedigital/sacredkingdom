import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Eye, EyeOff, Plus, Share2, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import type { Tour } from '@/hooks/usePublicData';
import { formatCurrency } from '@/lib/utils';

export function AdminToursPage() {
  const qc = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Tour | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('cultural');
  const [duration, setDuration] = useState(7);
  const [price, setPrice] = useState(3500);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'tours'],
    queryFn: () => apiFetch<{ tours: Tour[] }>('/api/admin/tours'),
  });

  const createTour = useMutation({
    mutationFn: () =>
      apiFetch('/api/admin/tours', {
        method: 'POST',
        body: JSON.stringify({
          title,
          slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          category,
          duration,
          price,
          is_active: true,
          show_price: true,
        }),
      }),
    onSuccess: () => {
      toast.success('Tour created');
      setCreating(false);
      setTitle('');
      setSlug('');
      qc.invalidateQueries({ queryKey: ['admin', 'tours'] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const toggleField = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Record<string, unknown> }) =>
      apiFetch(`/api/admin/tours/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'tours'] });
    },
  });

  const saveEdit = useMutation({
    mutationFn: (tour: Tour) =>
      apiFetch(`/api/admin/tours/${tour.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: tour.title,
          tagline: tour.tagline,
          description: tour.description,
          category: tour.category,
          duration: Number(tour.duration || 7),
          price: Number(tour.price || 0),
          altitude_range: tour.altitude_range,
          difficulty_level: tour.difficulty_level,
          hero_image_url: tour.hero_image_url,
          itinerary: tour.itinerary || [],
        }),
      }),
    onSuccess: () => {
      toast.success('Tour updated');
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['admin', 'tours'] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const deleteTour = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/admin/tours/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Tour deleted');
      qc.invalidateQueries({ queryKey: ['admin', 'tours'] });
    },
  });

  const copyNakedShare = async (id: string) => {
    const res = await apiFetch<{ token: string }>(`/api/admin/tours/${id}/naked-share`, { method: 'POST' });
    const url = `${window.location.origin}/share/tour/${res.token}`;
    await navigator.clipboard.writeText(url);
    toast.success('Private tour share link copied');
  };

  const tours = data?.tours || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-[#C4A35A] uppercase">Website Content</p>
          <h1 className="font-accent text-4xl">Tours & Expeditions</h1>
        </div>
        <button
          type="button"
          onClick={() => setCreating((p) => !p)}
          className="inline-flex items-center gap-2 rounded-full bg-[#C4A35A] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#0A0A0A] uppercase hover:bg-[#E8D5A3]"
        >
          <Plus className="h-4 w-4" /> New Tour
        </button>
      </div>

      {creating ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createTour.mutate();
          }}
          className="grid grid-cols-1 gap-4 rounded-2xl border border-[#C4A35A]/35 bg-[#121212] p-6 md:grid-cols-5"
        >
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tour Title" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm md:col-span-2" />
          <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Slug (optional)" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
          <input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} placeholder="Days" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
          <div className="flex gap-2">
            <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} placeholder="Price USD" className="w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <button type="submit" className="rounded-xl bg-[#C4A35A] px-4 text-xs font-semibold text-[#0A0A0A] uppercase">Save</button>
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm">
            <option value="cultural">Cultural</option>
            <option value="trekking">Trekking</option>
            <option value="festival">Festival</option>
            <option value="luxury">Luxury</option>
          </select>
        </form>
      ) : null}

      {isLoading ? (
        <p className="text-sm text-[#C4B896]">Loading tours...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#C4A35A]/25 bg-[#121212]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#C4A35A]/20 text-[11px] tracking-[0.16em] text-[#C4A35A] uppercase">
              <tr>
                <th className="p-4">Tour</th>
                <th className="p-4">Category</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {tours.map((t) => (
                <tr key={t.id} className="hover:bg-white/[0.02]">
                  <td className="p-4 font-medium">{t.title}</td>
                  <td className="p-4 text-[#C4B896] capitalize">{t.category || '—'}</td>
                  <td className="p-4">{t.duration ? `${t.duration}d` : '—'}</td>
                  <td className="p-4">{formatCurrency(t.price)}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => toggleField.mutate({ id: t.id, patch: { is_active: !t.is_active } })}
                      className={`rounded-full px-3 py-1 text-xs ${
                        t.is_active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-[#C4B896]'
                      }`}
                    >
                      {t.is_active ? 'Active' : 'Draft'}
                    </button>
                  </td>
                  <td className="flex justify-end gap-2 p-4">
                    <button type="button" title="Edit tour" onClick={() => setEditing(t)} className="rounded-lg border border-white/10 p-2 text-[#C4B896] hover:text-[#E8D5A3]">
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Toggle public price"
                      onClick={() => toggleField.mutate({ id: t.id, patch: { show_price: t.show_price === false } })}
                      className="rounded-lg border border-white/10 p-2 text-[#C4B896] hover:text-[#E8D5A3]"
                    >
                      {t.show_price === false ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button type="button" title="Copy private share link" onClick={() => copyNakedShare(t.id)} className="rounded-lg border border-white/10 p-2 text-[#C4B896] hover:text-[#E8D5A3]">
                      <Share2 className="h-4 w-4" />
                    </button>
                    <button type="button" title="Delete" onClick={() => deleteTour.mutate(t.id)} className="rounded-lg border border-white/10 p-2 text-[#C4B896] hover:text-red-400">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-over Tour Editor Drawer */}
      {editing ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[#C4A35A]/30 bg-[#0E0E0E] p-6">
            <div className="flex items-center justify-between border-b border-[#C4A35A]/20 pb-4">
              <h2 className="font-accent text-3xl text-[#E8D5A3]">Edit Tour Folio</h2>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-2 text-[#C4B896] hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 space-y-4">
              <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Title" className="w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
              <input value={editing.tagline || ''} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} placeholder="Tagline" className="w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
              <div className="grid grid-cols-3 gap-3">
                <input type="number" value={editing.duration || 7} onChange={(e) => setEditing({ ...editing, duration: Number(e.target.value) })} placeholder="Days" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
                <input type="number" value={editing.price || 0} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} placeholder="Price USD" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
                <input value={editing.altitude_range || ''} onChange={(e) => setEditing({ ...editing, altitude_range: e.target.value })} placeholder="Altitude" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
              </div>
              <input value={editing.hero_image_url || ''} onChange={(e) => setEditing({ ...editing, hero_image_url: e.target.value })} placeholder="Hero Image URL" className="w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
              <textarea rows={4} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Description" className="w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] p-3 text-sm" />
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-white/15 px-5 py-2 text-xs uppercase">Cancel</button>
                <button type="button" onClick={() => saveEdit.mutate(editing)} className="rounded-full bg-[#C4A35A] px-6 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
