import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Search,
  Share2,
  Star,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import type { Tour } from '@/hooks/usePublicData';
import { focalToObjectPosition, formatCurrency } from '@/lib/utils';

type EditorTab = 'basics' | 'media' | 'itinerary' | 'inclusions' | 'seo';

interface EditableTour extends Tour {
  meta_title?: string | null;
  meta_description?: string | null;
}

export function AdminToursPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<EditableTour | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [tab, setTab] = useState<EditorTab>('basics');
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [clientForm, setClientForm] = useState({ name: '', email: '', phone: '', travel_date: '', number_of_travelers: 2 });

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'tours'],
    queryFn: () => apiFetch<{ tours: EditableTour[] }>('/api/admin/tours'),
  });

  const tours = useMemo(() => {
    const list = data?.tours || [];
    return list.filter((t) => {
      const q = search.trim().toLowerCase();
      const matchQ = !q || t.title?.toLowerCase().includes(q) || t.slug?.toLowerCase().includes(q) || t.category?.toLowerCase().includes(q);
      const matchCat = catFilter === 'all' || (t.category || '').toLowerCase() === catFilter;
      const matchStatus =
        statusFilter === 'all' || (statusFilter === 'active' && t.is_active !== false) || (statusFilter === 'draft' && t.is_active === false);
      return matchQ && matchCat && matchStatus;
    });
  }, [data?.tours, search, catFilter, statusFilter]);

  const saveTour = useMutation({
    mutationFn: (tour: EditableTour) => {
      const payload = {
        ...tour,
        slug: tour.slug || tour.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        duration: Number(tour.duration || 7),
        price: Number(tour.price || 0),
      };
      if (isNew) {
        return apiFetch('/api/admin/tours', { method: 'POST', body: JSON.stringify(payload) });
      }
      return apiFetch(`/api/admin/tours/${tour.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      toast.success(isNew ? 'Tour created' : 'Tour saved');
      setEditing(null);
      setIsNew(false);
      qc.invalidateQueries({ queryKey: ['admin', 'tours'] });
      qc.invalidateQueries({ queryKey: ['public'] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const toggleField = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Record<string, unknown> }) =>
      apiFetch(`/api/admin/tours/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'tours'] });
      qc.invalidateQueries({ queryKey: ['public'] });
    },
  });

  const deleteTour = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/admin/tours/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Tour deleted');
      qc.invalidateQueries({ queryKey: ['admin', 'tours'] });
    },
  });

  const addClientToTour = useMutation({
    mutationFn: (tourId: string) =>
      apiFetch(`/api/admin/tours/${tourId}/clients`, { method: 'POST', body: JSON.stringify(clientForm) }),
    onSuccess: () => {
      toast.success('Client & pending booking added to Operations');
      setClientForm({ name: '', email: '', phone: '', travel_date: '', number_of_travelers: 2 });
      qc.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      qc.invalidateQueries({ queryKey: ['admin', 'customers'] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const bulkAction = async (action: 'publish' | 'draft' | 'delete') => {
    for (const id of selectedIds) {
      if (action === 'delete') await deleteTour.mutateAsync(id);
      else await toggleField.mutateAsync({ id, patch: { is_active: action === 'publish' } });
    }
    setSelectedIds([]);
    toast.success(`Bulk ${action} complete`);
  };

  const openNew = () => {
    setIsNew(true);
    setTab('basics');
    setEditing({
      id: '',
      title: '',
      slug: '',
      tagline: '',
      description: '',
      long_description: '',
      category: 'cultural',
      duration: 7,
      duration_nights: 6,
      price: 4250,
      show_price: true,
      is_active: true,
      is_featured: false,
      altitude_range: '1,200m – 3,120m',
      difficulty_level: 'Moderate',
      best_season: ['Spring', 'Autumn'],
      hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140697/sacred-himalaya/tour-discover-bhutan.jpg',
      hero_image_focal_x: 50,
      hero_image_focal_y: 50,
      gallery_urls: [],
      highlights: [],
      included_items: [],
      excluded_items: [],
      itinerary: [{ day: 1, title: 'Arrival in Paro', location: 'Paro', description: '', meals: 'Lunch, Dinner', accommodation: '' }],
      faqs: [],
    });
  };

  const copyNakedShare = async (id: string) => {
    const res = await apiFetch<{ token: string }>(`/api/admin/tours/${id}/naked-share`, { method: 'POST' });
    const url = `${window.location.origin}/share/tour/${res.token}`;
    await navigator.clipboard.writeText(url);
    toast.success('Private tour share link copied');
  };

  const exportCsv = () => {
    const rows = [
      ['Title', 'Slug', 'Category', 'Days', 'Price USD', 'Active', 'Featured'],
      ...tours.map((t) => [`"${t.title}"`, t.slug, t.category || '', t.duration || '', t.price || '', t.is_active !== false, Boolean(t.is_featured)]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sacred-kingdom-tours.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const itinerary = editing?.itinerary || [];

  const moveDay = (idx: number, dir: -1 | 1) => {
    if (!editing) return;
    const next = [...itinerary];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setEditing({ ...editing, itinerary: next.map((d, i) => ({ ...d, day: i + 1 })) });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-[#C4A35A] uppercase">Website Content Studio</p>
          <h1 className="font-accent text-4xl">Tours & Expeditions</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 rounded-full border border-[#C4A35A]/40 px-4 py-2 text-xs text-[#E8D5A3] uppercase">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button type="button" onClick={openNew} className="inline-flex items-center gap-2 rounded-full bg-[#C4A35A] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#0A0A0A] uppercase hover:bg-[#E8D5A3]">
            <Plus className="h-4 w-4" /> New Tour Folio
          </button>
        </div>
      </div>

      {/* Filters & Bulk Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-4">
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'cultural', 'trekking', 'festival', 'luxury'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs uppercase ${catFilter === c ? 'bg-[#C4A35A] font-semibold text-[#0A0A0A]' : 'bg-[#0A0A0A] text-[#C4B896]'}`}
            >
              {c}
            </button>
          ))}
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)} className="rounded-full border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-1.5 text-xs text-[#E8D5A3]">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.length > 0 ? (
            <div className="flex items-center gap-1.5 rounded-full border border-[#C4A35A]/40 bg-[#0A0A0A] px-3 py-1 text-xs">
              <span className="text-[#E8D5A3]">{selectedIds.length} selected:</span>
              <button type="button" onClick={() => bulkAction('publish')} className="text-emerald-300 hover:underline">Publish</button>
              <button type="button" onClick={() => bulkAction('draft')} className="text-amber-300 hover:underline">Draft</button>
              <button type="button" onClick={() => bulkAction('delete')} className="text-red-400 hover:underline">Delete</button>
            </div>
          ) : null}
          <div className="relative w-64">
            <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#C4A35A]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tours..." className="w-full rounded-full border border-[#C4A35A]/25 bg-[#0A0A0A] py-1.5 pr-3 pl-9 text-xs focus:outline-none" />
          </div>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <p className="text-sm text-[#C4B896]">Loading tours...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#C4A35A]/25 bg-[#121212]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#C4A35A]/20 text-[11px] tracking-[0.16em] text-[#C4A35A] uppercase">
              <tr>
                <th className="p-4 w-10">
                  <input
                    type="checkbox"
                    checked={tours.length > 0 && selectedIds.length === tours.length}
                    onChange={(e) => setSelectedIds(e.target.checked ? tours.map((t) => t.id) : [])}
                  />
                </th>
                <th className="p-4">Tour</th>
                <th className="p-4">Category</th>
                <th className="p-4">Duration & Altitude</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Studio Tools</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {tours.map((t) => (
                <tr key={t.id} className="hover:bg-white/[0.02]">
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(t.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) => (e.target.checked ? [...prev, t.id] : prev.filter((x) => x !== t.id)))
                      }
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      {t.hero_image_url ? <img src={t.hero_image_url} alt={t.title} className="h-10 w-14 rounded-lg object-cover" /> : null}
                      <div>
                        <p className="font-medium text-[#F4F1EA]">{t.title}</p>
                        <p className="text-xs text-[#C4B896]">/{t.slug} · {(t.itinerary?.length || 0)} days</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 capitalize text-[#C4B896]">{t.category || '—'}</td>
                  <td className="p-4 text-xs">
                    <div>{t.duration ? `${t.duration} Days` : '—'}</div>
                    <div className="text-[#C4B896]/70">{t.altitude_range || ''}</div>
                  </td>
                  <td className="p-4 font-medium">{formatCurrency(t.price)}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleField.mutate({ id: t.id, patch: { is_active: t.is_active === false } })}
                        className={`rounded-full px-3 py-1 text-xs ${t.is_active !== false ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-[#C4B896]'}`}
                      >
                        {t.is_active !== false ? 'Active' : 'Draft'}
                      </button>
                      <button
                        type="button"
                        title="Toggle Featured"
                        onClick={() => toggleField.mutate({ id: t.id, patch: { is_featured: !t.is_featured } })}
                        className={`rounded-lg p-1.5 ${t.is_featured ? 'text-[#C4A35A]' : 'text-white/25 hover:text-white/60'}`}
                      >
                        <Star className="h-4 w-4 fill-current" />
                      </button>
                    </div>
                  </td>
                  <td className="flex justify-end gap-1.5 p-4">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setTab('basics');
                        setEditing(t);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C4A35A]/40 px-2.5 py-1.5 text-xs text-[#E8D5A3] hover:bg-[#C4A35A]/15"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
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
                    <a href={`/tours/${t.slug}`} target="_blank" rel="noreferrer" title="Preview public page" className="rounded-lg border border-white/10 p-2 text-[#C4B896] hover:text-[#E8D5A3]">
                      <ExternalLink className="h-4 w-4" />
                    </a>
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

      {/* Full 5-Tab Tour Studio Modal */}
      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#C4A35A]/35 bg-[#0E0E0E] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#C4A35A]/20 px-6 py-4">
              <div>
                <p className="text-[10px] tracking-[0.22em] text-[#C4A35A] uppercase">{isNew ? 'New Tour Folio' : 'Editing Tour Studio'}</p>
                <h2 className="font-accent text-3xl text-[#F4F1EA]">{editing.title || 'Untitled Journey'}</h2>
              </div>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-2 text-[#C4B896] hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Studio Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-white/10 bg-[#0A0A0A] px-6 py-3">
              {(
                [
                  ['basics', '1. Basics & Pricing'],
                  ['media', '2. Media & Focal Point'],
                  ['itinerary', `3. Day-by-Day (${itinerary.length})`],
                  ['inclusions', '4. Highlights, Inclusions & FAQs'],
                  ['seo', '5. SEO, Clients & Share'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`rounded-full px-4 py-1.5 text-xs uppercase transition ${tab === id ? 'bg-[#C4A35A] font-semibold text-[#0A0A0A]' : 'text-[#C4B896] hover:text-white'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Tab Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {tab === 'basics' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-[11px] text-[#C4B896] uppercase">Tour Title *</label>
                      <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#C4B896] uppercase">URL Slug</label>
                      <input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] text-[#C4B896] uppercase">Tagline</label>
                    <input value={editing.tagline || ''} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                    <div>
                      <label className="text-[11px] text-[#C4B896] uppercase">Category</label>
                      <select value={editing.category || 'cultural'} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm">
                        <option value="cultural">Cultural</option>
                        <option value="trekking">Trekking</option>
                        <option value="festival">Festival</option>
                        <option value="luxury">Luxury</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-[#C4B896] uppercase">Days</label>
                      <input type="number" value={editing.duration || 7} onChange={(e) => setEditing({ ...editing, duration: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#C4B896] uppercase">Price (USD)</label>
                      <input type="number" value={editing.price || 0} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#C4B896] uppercase">Altitude Range</label>
                      <input value={editing.altitude_range || ''} onChange={(e) => setEditing({ ...editing, altitude_range: e.target.value })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#C4B896] uppercase">Difficulty</label>
                      <input value={editing.difficulty_level || ''} onChange={(e) => setEditing({ ...editing, difficulty_level: e.target.value })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-6 pt-1 text-xs">
                    <label className="flex items-center gap-2"><input type="checkbox" checked={editing.is_active !== false} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /> Active / Published</label>
                    <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(editing.is_featured)} onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })} /> Featured on Homepage</label>
                    <label className="flex items-center gap-2"><input type="checkbox" checked={editing.show_price !== false} onChange={(e) => setEditing({ ...editing, show_price: e.target.checked })} /> Show Public Price</label>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-[11px] text-[#C4B896] uppercase">Short Summary</label>
                      <textarea rows={4} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] p-3 text-sm" />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#C4B896] uppercase">Editorial Long Description</label>
                      <textarea rows={4} value={editing.long_description || ''} onChange={(e) => setEditing({ ...editing, long_description: e.target.value })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] p-3 text-sm" />
                    </div>
                  </div>
                </div>
              ) : tab === 'media' ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="space-y-3">
                      <label className="text-[11px] text-[#C4B896] uppercase">Hero Image URL</label>
                      <input value={editing.hero_image_url || ''} onChange={(e) => setEditing({ ...editing, hero_image_url: e.target.value })} className="w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
                      <p className="text-xs text-[#C4B896]">Click on the photo preview to set the focal point ({editing.hero_image_focal_x ?? 50}%, {editing.hero_image_focal_y ?? 50}%).</p>
                    </div>
                    <div
                      onClick={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        const x = Math.round(((e.clientX - r.left) / r.width) * 100);
                        const y = Math.round(((e.clientY - r.top) / r.height) * 100);
                        setEditing({ ...editing, hero_image_focal_x: x, hero_image_focal_y: y });
                      }}
                      className="relative aspect-[16/9] cursor-crosshair overflow-hidden rounded-2xl border border-[#C4A35A]/40"
                    >
                      <img
                        src={editing.hero_image_url || '/og-default.jpg'}
                        alt="Focal preview"
                        style={{ objectPosition: focalToObjectPosition(editing.hero_image_focal_x, editing.hero_image_focal_y) }}
                        className="h-full w-full object-cover"
                      />
                      <span
                        style={{ left: `${editing.hero_image_focal_x ?? 50}%`, top: `${editing.hero_image_focal_y ?? 50}%` }}
                        className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#C4A35A] bg-black/50"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] text-[#C4B896] uppercase">Gallery Photos</label>
                    <div className="mt-2 flex gap-2">
                      <input value={newGalleryUrl} onChange={(e) => setNewGalleryUrl(e.target.value)} placeholder="Paste Cloudinary image URL..." className="flex-1 rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newGalleryUrl.trim()) return;
                          setEditing({ ...editing, gallery_urls: [...(editing.gallery_urls || []), newGalleryUrl.trim()] });
                          setNewGalleryUrl('');
                        }}
                        className="rounded-xl bg-[#C4A35A] px-4 text-xs font-semibold text-[#0A0A0A] uppercase"
                      >
                        Add Photo
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                      {(editing.gallery_urls || []).map((url, idx) => (
                        <div key={idx} className="group relative overflow-hidden rounded-xl border border-white/10">
                          <img src={url} alt="" className="aspect-[4/3] w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setEditing({ ...editing, gallery_urls: (editing.gallery_urls || []).filter((_, i) => i !== idx) })}
                            className="absolute top-1.5 right-1.5 rounded-full bg-black/75 p-1 text-red-400"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : tab === 'itinerary' ? (
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <p className="text-xs text-[#C4B896]">Build or reorder every day of the journey.</p>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          itinerary: [
                            ...itinerary,
                            { day: itinerary.length + 1, title: `Day ${itinerary.length + 1}`, location: '', description: '', meals: 'Breakfast, Lunch, Dinner', accommodation: '' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-[#C4A35A] px-4 py-1.5 text-xs font-semibold text-[#0A0A0A] uppercase"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Day
                    </button>
                  </div>
                  {itinerary.map((d, idx) => (
                    <div key={idx} className="space-y-3 rounded-2xl border border-[#C4A35A]/25 bg-[#0A0A0A] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-[0.18em] text-[#C4A35A] uppercase">Day {idx + 1}</span>
                        <div className="flex gap-1">
                          <button type="button" onClick={() => moveDay(idx, -1)} className="rounded p-1 text-[#C4B896] hover:text-white"><ArrowUp className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => moveDay(idx, 1)} className="rounded p-1 text-[#C4B896] hover:text-white"><ArrowDown className="h-3.5 w-3.5" /></button>
                          <button
                            type="button"
                            onClick={() => setEditing({ ...editing, itinerary: itinerary.filter((_, i) => i !== idx).map((x, i) => ({ ...x, day: i + 1 })) })}
                            className="rounded p-1 text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <input
                          value={d.title}
                          onChange={(e) => {
                            const next = [...itinerary];
                            next[idx] = { ...d, title: e.target.value };
                            setEditing({ ...editing, itinerary: next });
                          }}
                          placeholder="Day Title"
                          className="rounded-xl border border-white/10 bg-[#121212] px-3 py-2 text-sm"
                        />
                        <input
                          value={d.location || ''}
                          onChange={(e) => {
                            const next = [...itinerary];
                            next[idx] = { ...d, location: e.target.value };
                            setEditing({ ...editing, itinerary: next });
                          }}
                          placeholder="Location / Altitude"
                          className="rounded-xl border border-white/10 bg-[#121212] px-3 py-2 text-sm"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={d.description}
                        onChange={(e) => {
                          const next = [...itinerary];
                          next[idx] = { ...d, description: e.target.value };
                          setEditing({ ...editing, itinerary: next });
                        }}
                        placeholder="Day description..."
                        className="w-full rounded-xl border border-white/10 bg-[#121212] p-2.5 text-sm"
                      />
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <input
                          value={d.meals || ''}
                          onChange={(e) => {
                            const next = [...itinerary];
                            next[idx] = { ...d, meals: e.target.value };
                            setEditing({ ...editing, itinerary: next });
                          }}
                          placeholder="Meals (e.g. Breakfast, Lunch, Dinner)"
                          className="rounded-xl border border-white/10 bg-[#121212] px-3 py-2 text-xs"
                        />
                        <input
                          value={d.accommodation || ''}
                          onChange={(e) => {
                            const next = [...itinerary];
                            next[idx] = { ...d, accommodation: e.target.value };
                            setEditing({ ...editing, itinerary: next });
                          }}
                          placeholder="Lodge / Hotel"
                          className="rounded-xl border border-white/10 bg-[#121212] px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : tab === 'inclusions' ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {(
                      [
                        ['highlights', 'Highlights (1 per line)'],
                        ['included_items', 'Included Items (1 per line)'],
                        ['excluded_items', 'Excluded Items (1 per line)'],
                      ] as const
                    ).map(([field, label]) => (
                      <div key={field}>
                        <label className="text-[11px] text-[#C4B896] uppercase">{label}</label>
                        <textarea
                          rows={8}
                          value={(editing[field] || []).join('\n')}
                          onChange={(e) =>
                            setEditing({
                              ...editing,
                              [field]: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                            })
                          }
                          className="mt-2 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] p-3 text-xs leading-relaxed"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Tour FAQs */}
                  <div className="border-t border-white/10 pt-5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] text-[#C4B896] uppercase">Tour FAQs ({(editing.faqs || []).length})</label>
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, faqs: [...(editing.faqs || []), { question: '', answer: '' }] })}
                        className="inline-flex items-center gap-1 rounded-full border border-[#C4A35A]/40 px-3 py-1 text-[11px] text-[#E8D5A3] uppercase"
                      >
                        <Plus className="h-3 w-3" /> Add FAQ
                      </button>
                    </div>
                    <div className="mt-3 space-y-3">
                      {(editing.faqs || []).map((faq, idx) => (
                        <div key={idx} className="grid grid-cols-1 gap-2 rounded-xl border border-white/10 bg-[#0A0A0A] p-3 md:grid-cols-12">
                          <input
                            value={faq.question}
                            onChange={(e) => {
                              const next = [...(editing.faqs || [])];
                              next[idx] = { ...faq, question: e.target.value };
                              setEditing({ ...editing, faqs: next });
                            }}
                            placeholder="Question"
                            className="rounded-lg border border-white/10 bg-[#121212] px-3 py-2 text-xs md:col-span-5"
                          />
                          <input
                            value={faq.answer}
                            onChange={(e) => {
                              const next = [...(editing.faqs || [])];
                              next[idx] = { ...faq, answer: e.target.value };
                              setEditing({ ...editing, faqs: next });
                            }}
                            placeholder="Answer"
                            className="rounded-lg border border-white/10 bg-[#121212] px-3 py-2 text-xs md:col-span-6"
                          />
                          <button
                            type="button"
                            onClick={() => setEditing({ ...editing, faqs: (editing.faqs || []).filter((_, i) => i !== idx) })}
                            className="flex items-center justify-center rounded-lg text-red-400 md:col-span-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-[11px] text-[#C4B896] uppercase">SEO Meta Title</label>
                      <input value={editing.meta_title || ''} onChange={(e) => setEditing({ ...editing, meta_title: e.target.value })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#C4B896] uppercase">SEO Meta Description</label>
                      <input value={editing.meta_description || ''} onChange={(e) => setEditing({ ...editing, meta_description: e.target.value })} className="mt-1 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
                    </div>
                  </div>
                  {!isNew ? (
                    <div className="rounded-2xl border border-[#C4A35A]/25 bg-[#0A0A0A] p-5">
                      <h3 className="flex items-center gap-2 font-accent text-xl text-[#E8D5A3]"><UserPlus className="h-4 w-4 text-[#C4A35A]" /> Assign New Client to This Tour</h3>
                      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-5">
                        <input value={clientForm.name} onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })} placeholder="Client Name" className="rounded-xl border border-white/10 bg-[#121212] px-3 py-2 text-xs" />
                        <input value={clientForm.email} onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })} placeholder="Email" className="rounded-xl border border-white/10 bg-[#121212] px-3 py-2 text-xs" />
                        <input value={clientForm.phone} onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })} placeholder="Phone" className="rounded-xl border border-white/10 bg-[#121212] px-3 py-2 text-xs" />
                        <input type="date" value={clientForm.travel_date} onChange={(e) => setClientForm({ ...clientForm, travel_date: e.target.value })} className="rounded-xl border border-white/10 bg-[#121212] px-3 py-2 text-xs" />
                        <button type="button" onClick={() => addClientToTour.mutate(editing.id)} className="rounded-xl bg-[#C4A35A] px-3 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">Add Client</button>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#C4A35A]/20 bg-[#0A0A0A] px-6 py-4">
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-white/15 px-5 py-2 text-xs uppercase">Cancel</button>
              <button type="button" onClick={() => saveTour.mutate(editing)} className="rounded-full bg-[#C4A35A] px-7 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#0A0A0A] uppercase hover:bg-[#E8D5A3]">
                {saveTour.isPending ? 'Saving...' : isNew ? 'Create Tour' : 'Save All Changes'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
