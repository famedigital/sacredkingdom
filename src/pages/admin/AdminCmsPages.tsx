import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Edit3, Plus, Save, Trash2, Upload, UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

export function AdminHeroPage() {
  const qc = useQueryClient();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [editing, setEditing] = useState<any | null>(null);

  const { data } = useQuery({
    queryKey: ['admin', 'hero-slides'],
    queryFn: () => apiFetch<{ slides: any[] }>('/api/admin/hero-slides'),
  });

  const addSlide = useMutation({
    mutationFn: () =>
      apiFetch('/api/admin/hero-slides', {
        method: 'POST',
        body: JSON.stringify({ title, subtitle, image_url: imageUrl, image_public_id: imageUrl, is_active: true, slide_order: (data?.slides?.length || 0) + 1 }),
      }),
    onSuccess: () => {
      toast.success('Hero slide added');
      setTitle('');
      setSubtitle('');
      setImageUrl('');
      qc.invalidateQueries({ queryKey: ['admin', 'hero-slides'] });
    },
  });

  const updateSlide = useMutation({
    mutationFn: (s: any) =>
      apiFetch(`/api/admin/hero-slides/${s.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ title: s.title, subtitle: s.subtitle, image_url: s.image_url, cta_text: s.cta_text, cta_link: s.cta_link, is_active: s.is_active }),
      }),
    onSuccess: () => {
      toast.success('Hero slide updated');
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['admin', 'hero-slides'] });
    },
  });

  const delSlide = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/admin/hero-slides/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Slide deleted');
      qc.invalidateQueries({ queryKey: ['admin', 'hero-slides'] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.22em] text-[#C4A35A] uppercase">Website Content Studio</p>
        <h1 className="font-accent text-4xl">Hero Slideshow Manager</h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          addSlide.mutate();
        }}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-4 md:grid-cols-4"
      >
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Hero Headline *" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
        <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Subtitle / Dek" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
        <input required value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Cloudinary Image URL *" className="rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2 text-sm" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C4A35A] px-4 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">
          <Plus className="h-4 w-4" /> Add Slide
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(data?.slides || []).map((s) => (
          <div key={s.id} className="overflow-hidden rounded-2xl border border-[#C4A35A]/25 bg-[#121212]">
            <img src={s.image_url} alt={s.title || ''} className="h-48 w-full object-cover" />
            <div className="flex items-start justify-between gap-3 p-4">
              <div>
                <p className="font-medium text-[#F4F1EA]">{s.title || 'Untitled Slide'}</p>
                {s.subtitle ? <p className="mt-1 text-xs text-[#C4B896]">{s.subtitle}</p> : null}
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => setEditing(s)} className="rounded-lg border border-white/10 p-2 text-[#C4B896] hover:text-[#E8D5A3]">
                  <Edit3 className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => delSlide.mutate(s.id)} className="rounded-lg border border-white/10 p-2 text-[#C4B896] hover:text-red-400">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg space-y-4 rounded-3xl border border-[#C4A35A]/35 bg-[#121212] p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-accent text-2xl text-[#E8D5A3]">Edit Hero Slide</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5" /></button>
            </div>
            <input value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Title" className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <input value={editing.subtitle || ''} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} placeholder="Subtitle" className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <input value={editing.image_url || ''} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} placeholder="Image URL" className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input value={editing.cta_text || ''} onChange={(e) => setEditing({ ...editing, cta_text: e.target.value })} placeholder="CTA Label" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm" />
              <input value={editing.cta_link || ''} onChange={(e) => setEditing({ ...editing, cta_link: e.target.value })} placeholder="CTA Link (/tours)" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-white/15 px-4 py-2 text-xs uppercase">Cancel</button>
              <button type="button" onClick={() => updateSlide.mutate(editing)} className="rounded-full bg-[#C4A35A] px-5 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">Save Slide</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AdminBlogPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any | null>(null);
  const [isNew, setIsNew] = useState(false);

  const { data } = useQuery({
    queryKey: ['admin', 'blog'],
    queryFn: () => apiFetch<{ posts: any[] }>('/api/admin/blog'),
  });

  const savePost = useMutation({
    mutationFn: (p: any) => {
      const payload = {
        ...p,
        slug: p.slug || p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      };
      if (isNew) return apiFetch('/api/admin/blog', { method: 'POST', body: JSON.stringify(payload) });
      return apiFetch(`/api/admin/blog/${p.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      toast.success(isNew ? 'Journal article published' : 'Article updated');
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['admin', 'blog'] });
      qc.invalidateQueries({ queryKey: ['public'] });
    },
  });

  const deletePost = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/admin/blog/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Article deleted');
      qc.invalidateQueries({ queryKey: ['admin', 'blog'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-[#C4A35A] uppercase">Website Content Studio</p>
          <h1 className="font-accent text-4xl">Journal &amp; Editorial Studio</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setEditing({ title: '', slug: '', category: 'Travel Guide', author_name: 'Kinzang Coth', reading_time: 5, excerpt: '', featured_image_url: '', content: '', is_published: true });
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#C4A35A] px-5 py-2.5 text-xs font-semibold text-[#0A0A0A] uppercase"
        >
          <Plus className="h-4 w-4" /> New Article
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(data?.posts || []).map((p) => (
          <div key={p.id} className="flex items-start justify-between gap-4 rounded-2xl border border-[#C4A35A]/20 bg-[#121212] p-5">
            <div>
              <span className="text-[10px] tracking-[0.18em] text-[#C4A35A] uppercase">{p.category || 'Journal'}</span>
              <h2 className="mt-1 font-accent text-2xl text-[#F4F1EA]">{p.title}</h2>
              <p className="mt-1 line-clamp-2 text-xs text-[#C4B896]">{p.excerpt || p.slug}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button type="button" onClick={() => { setIsNew(false); setEditing(p); }} className="rounded-lg border border-white/10 p-2 text-[#C4B896] hover:text-[#E8D5A3]">
                <Edit3 className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => deletePost.mutate(p.id)} className="rounded-lg border border-white/10 p-2 text-[#C4B896] hover:text-red-400">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#C4A35A]/35 bg-[#121212]">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <h2 className="font-accent text-2xl text-[#E8D5A3]">{isNew ? 'New Journal Article' : 'Edit Article'}</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Article Title *" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
                <input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="URL Slug" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input value={editing.category || ''} onChange={(e) => setEditing({ ...editing, category: e.target.value })} placeholder="Category" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm" />
                <input value={editing.author_name || ''} onChange={(e) => setEditing({ ...editing, author_name: e.target.value })} placeholder="Author" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm" />
                <input type="number" value={editing.reading_time || 5} onChange={(e) => setEditing({ ...editing, reading_time: Number(e.target.value) })} placeholder="Min read" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm" />
              </div>
              <input value={editing.featured_image_url || ''} onChange={(e) => setEditing({ ...editing, featured_image_url: e.target.value })} placeholder="Featured Image URL" className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm" />
              <textarea rows={2} value={editing.excerpt || ''} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} placeholder="Short Excerpt" className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] p-3 text-sm" />
              <textarea rows={8} value={editing.content || ''} onChange={(e) => setEditing({ ...editing, content: e.target.value })} placeholder="Full Article Content (Markdown or HTML)..." className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] p-3 font-mono text-xs" />
            </div>
            <div className="flex justify-end gap-2 border-t border-white/10 px-6 py-4">
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-white/15 px-5 py-2 text-xs uppercase">Cancel</button>
              <button type="button" onClick={() => savePost.mutate(editing)} className="rounded-full bg-[#C4A35A] px-6 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">Save Article</button>
            </div>
          </div>
        </div>
      ) : null}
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
        <div>
          <p className="text-[11px] tracking-[0.22em] text-[#C4A35A] uppercase">Cloudinary Assets</p>
          <h1 className="font-accent text-4xl">Media Library</h1>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C4A35A] px-5 py-2.5 text-xs font-semibold text-[#0A0A0A] uppercase">
          <Upload className="h-4 w-4" /> Upload Image
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {(data?.media || []).map((m) => (
          <div key={m.id} className="group relative overflow-hidden rounded-xl border border-[#C4A35A]/20 bg-[#121212]">
            <img src={m.url} alt={m.public_id} className="aspect-square w-full object-cover" />
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(m.url);
                toast.success('Image URL copied');
              }}
              className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/80 px-3 py-1 text-[10px] text-[#E8D5A3] opacity-0 transition group-hover:opacity-100"
            >
              <Copy className="h-3 w-3" /> Copy URL
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const qc = useQueryClient();
  const [brand, setBrand] = useState({ company_name: 'Sacred Kingdom Travel', company_tagline: '', company_email: '', company_phone: '', company_address: '' });
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'editor' });

  const { data: settingsRes } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: () => apiFetch<{ settings: Array<{ key: string; value: any }> }>('/api/admin/settings'),
  });
  const { data: usersRes } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => apiFetch<{ users: any[] }>('/api/admin/users'),
  });
  const { data: diag } = useQuery({
    queryKey: ['admin', 'diag'],
    queryFn: () => apiFetch<{ tables: Record<string, string> }>('/api/diagnostics/database'),
  });

  useEffect(() => {
    const map = new Map((settingsRes?.settings || []).map((s) => [s.key, s.value]));
    if (map.size > 0) {
      setBrand({
        company_name: String(map.get('company_name') || 'Sacred Kingdom Travel'),
        company_tagline: String(map.get('company_tagline') || ''),
        company_email: String(map.get('company_email') || ''),
        company_phone: String(map.get('company_phone') || ''),
        company_address: String(map.get('company_address') || ''),
      });
    }
  }, [settingsRes]);

  const saveSettings = useMutation({
    mutationFn: () =>
      apiFetch('/api/admin/settings', {
        method: 'POST',
        body: JSON.stringify({
          entries: Object.entries(brand).map(([key, value]) => ({ key, value, is_public: true })),
        }),
      }),
    onSuccess: () => toast.success('Company settings saved'),
  });

  const addUser = useMutation({
    mutationFn: () => apiFetch('/api/admin/users', { method: 'POST', body: JSON.stringify(newUser) }),
    onSuccess: () => {
      toast.success('Staff user created');
      setNewUser({ name: '', email: '', password: '', role: 'editor' });
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="space-y-8">
      <h1 className="font-accent text-4xl">Brand Settings, Team RBAC &amp; Diagnostics</h1>

      {/* Brand Settings */}
      <div className="space-y-4 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
        <h2 className="font-accent text-2xl text-[#E8D5A3]">Brand &amp; Contact Settings</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <input value={brand.company_name} onChange={(e) => setBrand({ ...brand, company_name: e.target.value })} placeholder="Company Name" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
          <input value={brand.company_tagline} onChange={(e) => setBrand({ ...brand, company_tagline: e.target.value })} placeholder="Tagline" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
          <input value={brand.company_email} onChange={(e) => setBrand({ ...brand, company_email: e.target.value })} placeholder="Public Email" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
          <input value={brand.company_phone} onChange={(e) => setBrand({ ...brand, company_phone: e.target.value })} placeholder="Public Phone" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
        </div>
        <button type="button" onClick={() => saveSettings.mutate()} className="inline-flex items-center gap-2 rounded-full bg-[#C4A35A] px-5 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">
          <Save className="h-3.5 w-3.5" /> Save Brand Settings
        </button>
      </div>

      {/* Team & RBAC Users */}
      <div className="space-y-4 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
        <h2 className="font-accent text-2xl text-[#E8D5A3]">Team &amp; Role-Based Access</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addUser.mutate();
          }}
          className="grid grid-cols-1 gap-3 md:grid-cols-5"
        >
          <input required value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} placeholder="Staff Name" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-xs" />
          <input required type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="Email" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-xs" />
          <input required type="password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} placeholder="Password" className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-xs" />
          <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-xs">
            <option value="admin">Admin</option>
            <option value="editor">Editor</option>
            <option value="operations">Operations</option>
          </select>
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C4A35A] px-3 py-2 text-xs font-semibold text-[#0A0A0A] uppercase">
            <UserPlus className="h-3.5 w-3.5" /> Add Staff
          </button>
        </form>
        <div className="space-y-2">
          {(usersRes?.users || []).map((u) => (
            <div key={u.id} className="flex items-center justify-between rounded-xl border border-white/10 px-4 py-2.5 text-xs">
              <span><strong>{u.name}</strong> · {u.email}</span>
              <span className="rounded-full bg-[#C4A35A]/15 px-2.5 py-0.5 text-[#E8D5A3] uppercase">{u.role}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Diagnostics */}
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
      <h1 className="font-accent text-4xl">Staff &amp; Operations Manual</h1>
      <div className="space-y-3 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6 text-sm leading-relaxed text-[#C4B896]">
        <p>1. <strong>Tours Studio (/admin/tours):</strong> Click Edit on any tour to manage basics, focal-point crosshairs, gallery photos, day-by-day itineraries, inclusions, SEO, and client assignments.</p>
        <p>2. <strong>Finance &amp; P&amp;L (/admin/finance):</strong> Track annual gross revenue, cash collected, accounts receivable, expense allocation, and per-departure profit margins.</p>
        <p>3. <strong>Operations (/admin/operations):</strong> Open any client file to assign guides, vehicles, hotels, flights, payments, expenses, and generate PDF dossiers or share links.</p>
      </div>
    </div>
  );
}
