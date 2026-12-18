import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

export function AdminHeroPage() {
  const qc = useQueryClient();
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const { data } = useQuery({
    queryKey: ['admin', 'hero-slides'],
    queryFn: () => apiFetch<{ slides: any[] }>('/api/admin/hero-slides'),
  });

  const addSlide = useMutation({
    mutationFn: () =>
      apiFetch('/api/admin/hero-slides', {
        method: 'POST',
        body: JSON.stringify({ title, image_url: imageUrl, image_public_id: imageUrl, is_active: true, slide_order: 1 }),
      }),
    onSuccess: () => {
      toast.success('Hero slide added');
      setTitle('');
      setImageUrl('');
      qc.invalidateQueries({ queryKey: ['admin', 'hero-slides'] });
    },
  });

  const delSlide = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/admin/hero-slides/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'hero-slides'] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-accent text-4xl">Hero Slides</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          addSlide.mutate();
        }}
        className="flex flex-wrap gap-3 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-4"
      >
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Headline" className="flex-1 rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
        <input required value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Cloudinary Image URL" className="flex-1 rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-[#C4A35A] px-4 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">
          <Plus className="h-4 w-4" /> Add Slide
        </button>
      </form>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(data?.slides || []).map((s) => (
          <div key={s.id} className="overflow-hidden rounded-2xl border border-[#C4A35A]/25 bg-[#121212]">
            <img src={s.image_url} alt={s.title || ''} className="h-48 w-full object-cover" />
            <div className="flex items-center justify-between p-4">
              <p className="font-medium">{s.title || 'Untitled Slide'}</p>
              <button type="button" onClick={() => delSlide.mutate(s.id)} className="text-[#C4B896] hover:text-red-400">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminBlogPage() {
  const qc = useQueryClient();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const { data } = useQuery({
    queryKey: ['admin', 'blog'],
    queryFn: () => apiFetch<{ posts: any[] }>('/api/admin/blog'),
  });

  const createPost = useMutation({
    mutationFn: () =>
      apiFetch('/api/admin/blog', {
        method: 'POST',
        body: JSON.stringify({
          title,
          slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          content,
          category: 'Culture',
          is_published: true,
        }),
      }),
    onSuccess: () => {
      toast.success('Journal post published');
      setTitle('');
      setContent('');
      qc.invalidateQueries({ queryKey: ['admin', 'blog'] });
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-accent text-4xl">Journal & Blog</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          createPost.mutate();
        }}
        className="space-y-3 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-5"
      >
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Article Title" className="w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
        <textarea required rows={4} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Article HTML or prose..." className="w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
        <button type="submit" className="rounded-xl bg-[#C4A35A] px-5 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">Publish Article</button>
      </form>
      <div className="space-y-3">
        {(data?.posts || []).map((p) => (
          <div key={p.id} className="rounded-2xl border border-[#C4A35A]/20 bg-[#121212] p-4">
            <h2 className="font-accent text-2xl">{p.title}</h2>
            <p className="text-xs text-[#C4B896]">{p.slug}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminMediaPage() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ['admin', 'media'],
    queryFn: () => apiFetch<{ media: any[] }>('/api/admin/media'),
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'sacred-himalaya');
    try {
      await apiFetch('/api/upload', { method: 'POST', body: fd });
      toast.success('Uploaded to Cloudinary');
      qc.invalidateQueries({ queryKey: ['admin', 'media'] });
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-accent text-4xl">Media Library</h1>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C4A35A] px-5 py-2.5 text-xs font-semibold text-[#0A0A0A] uppercase">
          <Upload className="h-4 w-4" /> Upload Image
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {(data?.media || []).map((m) => (
          <div key={m.id} className="overflow-hidden rounded-xl border border-[#C4A35A]/20 bg-[#121212]">
            <img src={m.url} alt={m.public_id} className="aspect-square w-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const { data: diag } = useQuery({
    queryKey: ['admin', 'diag'],
    queryFn: () => apiFetch<{ tables: Record<string, string> }>('/api/diagnostics/database'),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-accent text-4xl">Settings & System Diagnostics</h1>
      <div className="rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
        <h2 className="font-accent text-2xl text-[#E8D5A3]">Supabase Table Health</h2>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Object.entries(diag?.tables || {}).map(([table, status]) => (
            <div key={table} className="flex items-center justify-between rounded-xl border border-white/10 px-4 py-2.5 text-xs">
              <span className="font-mono">{table}</span>
              <span className={status === 'ok' ? 'text-emerald-400' : 'text-amber-400'}>{status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminDocsPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-accent text-4xl">Staff & Operations Manual</h1>
      <div className="rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6 text-sm leading-relaxed text-[#C4B896]">
        <p>1. Use <strong>Operations → Clients</strong> to create or search master client files and open their booking workspace.</p>
        <p className="mt-2">2. Use <strong>Operations → Rosters</strong> to maintain Guides, Cars, Hotels, Rates, Sources, Flights, Payments, and Expenses.</p>
        <p className="mt-2">3. Use <strong>Website Content → Tours</strong> to manage itineraries, public price visibility, and private share links.</p>
      </div>
    </div>
  );
}
