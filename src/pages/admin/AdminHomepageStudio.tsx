import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

export function AdminHomepageStudio() {
  const [featuredEyebrow, setFeaturedEyebrow] = useState('Signature Journeys');
  const [featuredTitle, setFeaturedTitle] = useState('Curated Bhutan Packages & Private Expeditions');
  const [aboutTitle, setAboutTitle] = useState('Guided by Those Who Call the Thunder Dragon Home');
  const [aboutBody, setAboutBody] = useState('Every journey begins with a private conversation. From blessing ceremonies in cliffside lhakhangs to helicopter traverses across high Himalayan passes, we choreograph Bhutan with quiet precision.');
  const [ctaTitle, setCtaTitle] = useState('Your Private Bhutan Folio Awaits');

  const { data } = useQuery({
    queryKey: ['admin', 'content', 'home'],
    queryFn: () => apiFetch<{ data: { content?: Record<string, any> } | null }>('/api/admin/content?type=home'),
  });

  useEffect(() => {
    const c = data?.data?.content;
    if (!c) return;
    if (c.featured?.eyebrow) setFeaturedEyebrow(c.featured.eyebrow);
    if (c.featured?.title) setFeaturedTitle(c.featured.title);
    if (c.aboutCompany?.title) setAboutTitle(c.aboutCompany.title);
    if (c.aboutCompany?.body) setAboutBody(c.aboutCompany.body);
    if (c.cta?.title) setCtaTitle(c.cta.title);
  }, [data]);

  const saveContent = useMutation({
    mutationFn: () =>
      apiFetch('/api/admin/content', {
        method: 'POST',
        body: JSON.stringify({
          page_type: 'home',
          content: {
            featured: { eyebrow: featuredEyebrow, title: featuredTitle },
            aboutCompany: { title: aboutTitle, body: aboutBody },
            cta: { title: ctaTitle },
          },
        }),
      }),
    onSuccess: () => toast.success('Homepage editorial content saved'),
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.22em] text-[#C4A35A] uppercase">Website Content Studio</p>
        <h1 className="font-accent text-4xl">Homepage Editorial Editor</h1>
      </div>

      <div className="space-y-5 rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-[11px] text-[#C4B896] uppercase">Featured Section Eyebrow</label>
            <input value={featuredEyebrow} onChange={(e) => setFeaturedEyebrow(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="text-[11px] text-[#C4B896] uppercase">Featured Section Headline</label>
            <input value={featuredTitle} onChange={(e) => setFeaturedTitle(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
          </div>
        </div>
        <div>
          <label className="text-[11px] text-[#C4B896] uppercase">Atelier Section Headline</label>
          <input value={aboutTitle} onChange={(e) => setAboutTitle(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
        </div>
        <div>
          <label className="text-[11px] text-[#C4B896] uppercase">Atelier Editorial Copy</label>
          <textarea rows={4} value={aboutBody} onChange={(e) => setAboutBody(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] p-3 text-sm" />
        </div>
        <div>
          <label className="text-[11px] text-[#C4B896] uppercase">Finale CTA Headline</label>
          <input value={ctaTitle} onChange={(e) => setCtaTitle(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm" />
        </div>
        <button
          type="button"
          onClick={() => saveContent.mutate()}
          className="inline-flex items-center gap-2 rounded-full bg-[#C4A35A] px-6 py-2.5 text-xs font-semibold text-[#0A0A0A] uppercase"
        >
          <Save className="h-3.5 w-3.5" /> Save Homepage Copy
        </button>
      </div>
    </div>
  );
}
