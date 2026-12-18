import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronDown, Clock, Mail, MapPin, Phone, Plane, Send, ShieldCheck, Sun, User } from 'lucide-react';
import { marked } from 'marked';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { usePublicBlog, usePublicBlogPost } from '@/hooks/usePublicData';
import { PagePhotoHero } from '@/components/public/PagePhotoHero';
import { ConciergeProcessSection } from '@/components/public/TravelAgentSections';
import { BhutanSeasonMatrix } from '@/components/public/BhutanSeasonMatrix';
import { FlightGatewaysSection } from '@/components/public/FlightGatewaysSection';
import { ParallaxPlate } from '@/components/motion/KineticPrimitives';
import { FALLBACK_BLOG_POSTS } from '@/lib/fallback-data';
import { optimizeCloudinaryUrl } from '@/lib/utils';

export function AboutPage() {
  return (
    <div className="wash-paper min-h-screen">
      <PagePhotoHero
        index="01"
        eyebrow="The Thimphu Atelier"
        title="Crafted by Bhutanese Hosts"
        subtitle="Founded by Kinzang Coth in Thimphu, Sacred Kingdom Travel pairs royal-standard hospitality with deep monastic and wilderness access."
        image="https://res.cloudinary.com/hqxti5zm/image/upload/v1787140693/sacred-himalaya/theme-heritage.jpg"
      />

      <div className="container grid grid-cols-1 items-center gap-12 py-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-[#C4A35A]/35 shadow-xl">
            <ParallaxPlate
              src="/images/founder-kinzang-coth.jpg"
              alt="Kinzang Coth — Founder, Sacred Kingdom Travel"
              className="aspect-[4/5]"
            />
          </div>
        </div>
        <div className="lg:col-span-7">
          <p className="text-xs tracking-[0.22em] text-[#8A6D2F] uppercase">Founder & Managing Director</p>
          <h2 className="mt-2 font-accent text-4xl md:text-5xl">Kinzang Coth</h2>
          <p className="mt-5 text-base leading-relaxed text-[#4C463C]">
            Sacred Kingdom Travel is an independent, licensed Bhutanese inbound travel house dedicated to unhurried, deeply authentic journeys across the Thunder Dragon Kingdom.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#4C463C]">
            Every itinerary is personally overseen by our senior Thimphu operations team—pairing private cultural scholars, trusted mountain crews, and Bhutan’s finest sanctuaries.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: 'Department of Tourism', value: 'Licensed Inbound' },
              { label: 'Aviation Desk', value: 'Drukair & Bhutan Air' },
              { label: 'Operations', value: '24/7 Thimphu Host' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-[#C4A35A]/30 bg-[#FFFDF8] p-4">
                <p className="text-[10px] tracking-[0.18em] text-[#8A6D2F] uppercase">{stat.label}</p>
                <p className="mt-1 font-accent text-xl">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <BhutanSeasonMatrix />
      <FlightGatewaysSection />
      <ConciergeProcessSection />
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const officeHoursNote = 'Mon – Sat, 09:00 – 18:00 BTT (UTC+6)';
  const contactItems = [
    { icon: MapPin, label: 'Thimphu Atelier', value: 'Thimphu, Kingdom of Bhutan' },
    { icon: Mail, label: 'Concierge Desk', value: 'info@sacredkingdom.travel' },
    { icon: Phone, label: 'Office Hours', value: officeHoursNote },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      setSent(true);
      toast.success('Inquiry sent to our Thimphu desk');
    } catch (err) {
      toast.error((err as Error).message || 'Could not send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wash-paper min-h-screen">
      <PagePhotoHero
        index="01"
        eyebrow="Concierge Desk"
        title="Begin a Private Conversation"
        subtitle="Speak directly with our Bhutan travel specialists for bespoke itineraries, festival dates, and Drukair ticketing."
        image="https://res.cloudinary.com/hqxti5zm/image/upload/v1787140692/sacred-himalaya/hero-5.jpg"
      />

      <div className="container grid grid-cols-1 gap-12 py-20 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-[#C4A35A]/30">
            <img
              src="https://res.cloudinary.com/hqxti5zm/image/upload/v1787140705/sacred-himalaya/place-buddha.jpg"
              alt="Thimphu Valley"
              className="luxury-photo aspect-[16/10] w-full object-cover"
            />
          </div>
          {contactItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-start gap-3 rounded-2xl border border-[#C4A35A]/25 bg-[#FFFDF8] p-4">
                <Icon className="mt-0.5 h-4 w-4 text-[#8A6D2F]" />
                <div>
                  <p className="text-[11px] tracking-[0.18em] text-[#8A6D2F] uppercase">{item.label}</p>
                  <p className="mt-0.5 text-sm font-medium">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-[#C4A35A]/30 bg-[#FFFDF8] p-8 shadow-sm">
            {sent ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#8A6D2F]" />
                <h2 className="mt-4 font-accent text-3xl">Message Received</h2>
                <p className="mt-2 text-sm text-[#4C463C]">Our Thimphu team will respond within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-accent text-3xl">Send a Direct Inquiry</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" className="rounded-xl border border-[#D6CDB8] bg-[#F4F1EA]/60 px-4 py-3 text-sm focus:border-[#C4A35A] focus:outline-none" />
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email *" className="rounded-xl border border-[#D6CDB8] bg-[#F4F1EA]/60 px-4 py-3 text-sm focus:border-[#C4A35A] focus:outline-none" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone / WhatsApp" className="rounded-xl border border-[#D6CDB8] bg-[#F4F1EA]/60 px-4 py-3 text-sm focus:border-[#C4A35A] focus:outline-none" />
                  <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="rounded-xl border border-[#D6CDB8] bg-[#F4F1EA]/60 px-4 py-3 text-sm focus:border-[#C4A35A] focus:outline-none" />
                </div>
                <textarea required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us about your desired dates, group size, and interests..." className="w-full rounded-xl border border-[#D6CDB8] bg-[#F4F1EA]/60 px-4 py-3 text-sm focus:border-[#C4A35A] focus:outline-none" />
                <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] px-7 py-3.5 text-xs font-medium tracking-[0.2em] text-[#E8D5A3] uppercase transition hover:bg-[#C4A35A] hover:text-[#0A0A0A]">
                  <Send className="h-4 w-4" />
                  {loading ? 'Sending...' : 'Send Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function JournalPage() {
  const { data, isLoading } = usePublicBlog();
  const [cat, setCat] = useState('All');
  const posts = (data?.posts && data.posts.length > 0) ? data.posts : FALLBACK_BLOG_POSTS;
  const categories = useMemo(() => ['All', ...Array.from(new Set(posts.map((p) => p.category || 'Journal')))], [posts]);
  const filtered = cat === 'All' ? posts : posts.filter((p) => (p.category || 'Journal') === cat);

  return (
    <div className="wash-paper min-h-screen">
      <PagePhotoHero
        index="01"
        eyebrow="Field Notes & Stories"
        title="The Bhutan Journal"
        subtitle="Dispatches on monastic festivals, high-altitude trails, architectural lodges, and seasonal travel intelligence."
        image="https://res.cloudinary.com/hqxti5zm/image/upload/v1787140694/sacred-himalaya/theme-festivals.jpg"
      />

      <div className="container py-16">
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`rounded-full px-4 py-2 text-xs tracking-[0.14em] uppercase transition ${
                cat === c ? 'bg-[#0A0A0A] text-[#E8D5A3]' : 'border border-[#D6CDB8] bg-[#FFFDF8] text-[#4C463C] hover:border-[#C4A35A]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {isLoading && !data ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-[#E6E0D4]" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post) => (
              <Link key={post.id} to={`/journal/${post.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-[#C4A35A]/25 bg-[#FFFDF8] transition hover:border-[#C4A35A] hover:shadow-lg">
                {post.featured_image_url ? (
                  <img src={optimizeCloudinaryUrl(post.featured_image_url, 800)} alt={post.title} loading="lazy" className="luxury-photo aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105" />
                ) : null}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between text-[10px] tracking-[0.2em] text-[#8A6D2F] uppercase">
                    <span>{post.category || 'Journal'}</span>
                    {post.reading_time ? <span>{post.reading_time} min read</span> : null}
                  </div>
                  <h2 className="mt-2 font-accent text-2xl group-hover:text-[#8A6D2F]">{post.title}</h2>
                  {post.excerpt ? <p className="mt-2 line-clamp-3 text-sm text-[#4C463C]">{post.excerpt}</p> : null}
                  {post.author_name ? (
                    <p className="mt-auto pt-4 text-xs text-[#8A6D2F]">By {post.author_name}</p>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function JournalDetailPage() {
  const { slug = '' } = useParams();
  const { data, isLoading } = usePublicBlogPost(slug);
  const fallbackPost = FALLBACK_BLOG_POSTS.find((p) => p.slug === slug);
  const post = data?.post || fallbackPost;
  if (isLoading && !post) return <div className="wash-paper min-h-screen pt-36 text-center">Loading...</div>;
  if (!post) return <div className="wash-paper min-h-screen pt-36 text-center">Article not found.</div>;

  const rawBody = post.content || post.excerpt || '';
  const renderedHtml = /<[a-z][\s\S]*>/i.test(rawBody) ? rawBody : (marked.parse(rawBody) as string);
  const related = FALLBACK_BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <article className="wash-paper min-h-screen">
      <PagePhotoHero
        index="JOURNAL"
        eyebrow={post.category || 'Field Notes'}
        title={post.title}
        subtitle={post.excerpt || undefined}
        image={post.featured_image_url || 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140694/sacred-himalaya/theme-festivals.jpg'}
      >
        <div className="flex flex-wrap gap-4 text-xs text-[#E8D5A3]">
          {post.author_name ? <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-[#C4A35A]" /> {post.author_name}</span> : null}
          {post.reading_time ? <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-[#C4A35A]" /> {post.reading_time} min read</span> : null}
        </div>
      </PagePhotoHero>
      <div className="container max-w-3xl py-16">
        <Link to="/journal" className="inline-flex items-center gap-2 text-xs tracking-[0.2em] text-[#8A6D2F] uppercase hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> All Journal Stories
        </Link>
        <div
          className="mt-8 space-y-5 text-base leading-relaxed text-[#2C2822] [&_h2]:mt-8 [&_h2]:font-accent [&_h2]:text-3xl [&_h2]:text-[#0A0A0A] [&_h3]:mt-6 [&_h3]:font-accent [&_h3]:text-2xl [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2"
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      </div>

      <section className="wash-dusk border-t border-[#C4A35A]/25 py-16">
        <div className="container">
          <h2 className="font-accent text-3xl">More from the Bhutan Journal</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((r) => (
              <Link key={r.id} to={`/journal/${r.slug}`} className="group overflow-hidden rounded-2xl border border-[#C4A35A]/25 bg-[#FFFDF8]">
                {r.featured_image_url ? <img src={r.featured_image_url} alt={r.title} className="luxury-photo aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105" /> : null}
                <div className="p-5">
                  <p className="text-[10px] tracking-[0.2em] text-[#8A6D2F] uppercase">{r.category}</p>
                  <h3 className="mt-1 font-accent text-xl group-hover:text-[#8A6D2F]">{r.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}

export function BhutanGuidePage() {
  return (
    <div className="wash-paper min-h-screen">
      <PagePhotoHero
        index="01"
        eyebrow="Essential Travel Intelligence"
        title="Entering the Kingdom of Bhutan"
        subtitle="From Sustainable Development Fee clearances to Drukair flight connections into Paro (PBH), here is everything required for seamless entry."
        image="https://res.cloudinary.com/hqxti5zm/image/upload/v1787140704/sacred-himalaya/place-taktsang.jpg"
      />

      <div className="container max-w-5xl py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Visas & SDF ($100/night)',
              body: 'All international guests require a pre-approved Bhutan e-Visa ($40 one-time) and the USD 100 per night Sustainable Development Fee. Sacred Kingdom Travel processes both directly.',
              img: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140710/sacred-himalaya/place-punakha.jpg',
            },
            {
              icon: Plane,
              title: 'Paro Aviation (PBH)',
              body: 'Drukair and Bhutan Airlines connect Paro with Bangkok, Singapore, New Delhi, Kolkata, Kathmandu, and Dubai. We issue official airline tickets alongside your land dossier.',
              img: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140687/sacred-himalaya/hero-1.jpg',
            },
            {
              icon: Sun,
              title: 'Seasons & Altitude',
              body: 'Valleys sit between 1,200m (Punakha) and 3,000m (Phobjikha). Spring and Autumn offer crisp skies; Winter brings quiet luxury and Black-necked Cranes.',
              img: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140707/sacred-himalaya/place-phobjikha.jpg',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="overflow-hidden rounded-2xl border border-[#C4A35A]/30 bg-[#FFFDF8]">
                <img src={card.img} alt={card.title} className="luxury-photo aspect-[16/10] w-full object-cover" />
                <div className="p-6">
                  <Icon className="h-5 w-5 text-[#8A6D2F]" />
                  <h2 className="mt-3 font-accent text-2xl">{card.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#4C463C]">{card.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <BhutanSeasonMatrix />
      <FlightGatewaysSection />
      <ConciergeProcessSection />
    </div>
  );
}

const FULL_FAQS = [
  { q: 'How far in advance should I book a Bhutan journey?', a: 'For Spring (Paro Tshechu) and Autumn (Thimphu Tshechu) or luxury lodges like Amankora and Six Senses, we recommend 4–8 months ahead. Off-peak private departures can be arranged in as little as 2 weeks.' },
  { q: 'What is included in a Sacred Kingdom private package?', a: 'Your Bhutan e-Visa, daily SDF, private SUV with dedicated driver, licensed English-speaking guide, curated hotel/lodge stays, all meals, and monument/dzong entry permits.' },
  { q: 'Can you arrange helicopter transfers inside Bhutan?', a: 'Yes. Private helicopter charters between Paro, Punakha, Gangtey, Bumthang, and Laya can be integrated into any bespoke itinerary.' },
  { q: 'What is the refund policy if travel dates change?', a: 'Bhutan’s Department of Tourism refunds SDF for cancelled or shortened stays, and our team assists with Drukair date changes and lodge rescheduling.' },
];

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="wash-paper min-h-screen">
      <PagePhotoHero
        index="01"
        eyebrow="Travel Concierge FAQ"
        title="Frequently Asked Questions"
        subtitle="Clarity on Bhutan visas, Sustainable Development Fees, private aviation, and seasonal timing."
        image="https://res.cloudinary.com/hqxti5zm/image/upload/v1787140696/sacred-himalaya/theme-relaxation.jpg"
      />
      <div className="container max-w-3xl py-16">
        <div className="space-y-3">
          {FULL_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="rounded-2xl border border-[#C4A35A]/30 bg-[#FFFDF8]">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between p-6 text-left"
                >
                  <span className="font-accent text-2xl font-medium">{item.q}</span>
                  <ChevronDown className={`h-4 w-4 text-[#8A6D2F] transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen ? (
                  <p className="px-6 pb-6 text-sm leading-relaxed text-[#4C463C]">{item.a}</p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function LegalPage({ title }: { title: string }) {
  return (
    <div className="wash-paper min-h-screen">
      <PagePhotoHero
        index="LEGAL"
        eyebrow="Sacred Kingdom Travel"
        title={title}
        subtitle="Licensed operations and transparent terms in accordance with the Department of Tourism, Royal Government of Bhutan."
        image="https://res.cloudinary.com/hqxti5zm/image/upload/v1787140706/sacred-himalaya/place-dochula.jpg"
      />
      <div className="container max-w-3xl py-16">
        <p className="text-sm leading-relaxed text-[#4C463C]">
          Sacred Kingdom Travel operates in full compliance with the Department of Tourism of the Royal Government of Bhutan. For full terms, SDF refund rules, and privacy inquiries, contact info@sacredkingdom.travel.
        </p>
      </div>
    </div>
  );
}
