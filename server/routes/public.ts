import { Router } from 'express';
import { createAdminClient } from '../lib/supabase.js';
import { getBrandInfo, normalizeCompanyName } from '../lib/brand.js';
import { upsertMasterClient } from '../lib/clients.js';
import { sendMail } from '../lib/email.js';
import { isDbUnreachable, localStore } from '../lib/local-store.js';
import { getRamCache, setRamCache } from '../lib/ram-cache.js';

export const publicRouter = Router();

publicRouter.get('/health', async (_req, res) => {
  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from('tours').select('id').limit(1);
    return res.json({
      ok: !error,
      service: 'sacred-kingdom-2027-api',
      database: error ? error.message : 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: (err as Error).message });
  }
});

publicRouter.get('/brand', async (_req, res) => {
  const brand = await getBrandInfo();
  return res.json(brand);
});

publicRouter.get('/public/home', async (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
  const cached = getRamCache<Record<string, unknown>>('public:home');
  if (cached) return res.json(cached);

  try {
    const supabase = createAdminClient();
    const [slidesRes, toursRes, testimonialsRes, blogRes, contentRes, brand] = await Promise.all([
      supabase
        .from('hero_slides')
        .select('*')
        .eq('is_active', true)
        .order('slide_order', { ascending: true }),
      supabase
        .from('tours')
        .select('*')
        .eq('is_active', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(9),
      supabase
        .from('testimonials')
        .select('*')
        .eq('is_featured', true)
        .order('created_at', { ascending: false })
        .limit(6),
      supabase
        .from('blog_posts')
        .select('id, title, slug, excerpt, featured_image_url, category, published_at, created_at, reading_time, author_name')
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(4),
      supabase
        .from('content_pages')
        .select('page_type, content')
        .in('page_type', ['home', 'about', 'contact', 'faq']),
      getBrandInfo(),
    ]);

    if (toursRes.error && isDbUnreachable(toursRes.error)) {
      const fallbackHome = {
        brand,
        heroSlides: localStore.heroSlides,
        featuredTours: localStore.tours,
        testimonials: [],
        journalPosts: localStore.posts,
        content: {},
      };
      return res.json(setRamCache('public:home', fallbackHome));
    }

    const contentMap: Record<string, unknown> = {};
    for (const row of contentRes.data || []) {
      contentMap[row.page_type] = row.content;
    }

    return res.json(
      setRamCache('public:home', {
        brand,
        heroSlides: slidesRes.data || [],
        featuredTours: toursRes.data || [],
        testimonials: testimonialsRes.data || [],
        journalPosts: blogRes.data || [],
        content: contentMap,
      })
    );
  } catch (err) {
    console.error('[public/home]', err);
    return res.status(500).json({ error: 'Failed to load homepage data' });
  }
});

publicRouter.get('/public/tours', async (req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
  const category = String(req.query.category || '').trim();
  const search = String(req.query.q || '').trim().toLowerCase();
  const cacheKey = `public:tours:${category || 'all'}:${search}`;
  const cached = getRamCache<{ tours: unknown[] }>(cacheKey);
  if (cached) return res.json(cached);

  try {
    const supabase = createAdminClient();

    let query = supabase
      .from('tours')
      .select('*')
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false });

    if (category && category !== 'all') {
      query = query.ilike('category', `%${category}%`);
    }

    const { data, error } = await query;
    if (error && isDbUnreachable(error)) {
      let tours = localStore.tours.filter((t) => t.is_active !== false);
      if (category && category !== 'all') {
        tours = tours.filter((t) => String(t.category || '').toLowerCase().includes(category.toLowerCase()));
      }
      if (search) {
        tours = tours.filter((t) => t.title?.toLowerCase().includes(search) || t.tagline?.toLowerCase().includes(search));
      }
      return res.json(setRamCache(cacheKey, { tours }));
    }
    if (error) return res.status(500).json({ error: error.message });

    let tours = data || [];
    if (search) {
      tours = tours.filter(
        (t) =>
          t.title?.toLowerCase().includes(search) ||
          t.tagline?.toLowerCase().includes(search) ||
          t.description?.toLowerCase().includes(search) ||
          t.category?.toLowerCase().includes(search)
      );
    }
    return res.json(setRamCache(cacheKey, { tours }));
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }
});

publicRouter.get('/public/tours/:slug', async (req, res) => {
  try {
    const supabase = createAdminClient();
    const { data: tour, error } = await supabase
      .from('tours')
      .select('*')
      .eq('slug', req.params.slug)
      .maybeSingle();

    if (error && isDbUnreachable(error)) {
      const localTour = localStore.tours.find((t) => t.slug === req.params.slug);
      if (!localTour) return res.status(404).json({ error: 'Tour not found' });
      const localRelated = localStore.tours.filter((t) => t.id !== localTour.id).slice(0, 3);
      return res.json({ tour: localTour, related: localRelated });
    }
    if (error) return res.status(500).json({ error: error.message });
    if (!tour) return res.status(404).json({ error: 'Tour not found' });

    const { data: related } = await supabase
      .from('tours')
      .select('id, title, slug, tagline, hero_image_url, thumbnail_url, duration, duration_nights, price, show_price, category')
      .eq('is_active', true)
      .neq('id', tour.id)
      .limit(3);

    return res.json({ tour, related: related || [] });
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }
});

publicRouter.get('/public/blog', async (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
  const cached = getRamCache<{ posts: unknown[] }>('public:blog');
  if (cached) return res.json(cached);

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('is_published', true)
      .order('published_at', { ascending: false });

    if (error && isDbUnreachable(error)) return res.json(setRamCache('public:blog', { posts: localStore.posts }));
    if (error) return res.status(500).json({ error: error.message });
    return res.json(setRamCache('public:blog', { posts: (data && data.length > 0) ? data : localStore.posts }));
  } catch (err) {
    return res.json(setRamCache('public:blog', { posts: localStore.posts }));
  }
});

publicRouter.get('/public/blog/:slug', async (req, res) => {
  try {
    const supabase = createAdminClient();
    const { data: post, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('slug', req.params.slug)
      .maybeSingle();

    if (error && isDbUnreachable(error)) {
      const local = localStore.posts.find((p) => p.slug === req.params.slug);
      return local ? res.json({ post: local }) : res.status(404).json({ error: 'Post not found' });
    }
    if (error) return res.status(500).json({ error: error.message });
    if (!post) {
      const local = localStore.posts.find((p) => p.slug === req.params.slug);
      return local ? res.json({ post: local }) : res.status(404).json({ error: 'Post not found' });
    }
    return res.json({ post });
  } catch {
    const local = localStore.posts.find((p) => p.slug === req.params.slug);
    return local ? res.json({ post: local }) : res.status(404).json({ error: 'Post not found' });
  }
});

publicRouter.get('/content', async (req, res) => {
  try {
    const pageType = String(req.query.type || '').trim();
    if (!pageType) return res.status(400).json({ error: 'Page type is required' });

    const supabase = createAdminClient();
    const { data } = await supabase
      .from('content_pages')
      .select('content, metadata')
      .eq('page_type', pageType)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    return res.json({
      content: data?.content || null,
      metadata: data?.metadata || {},
    });
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }
});

publicRouter.get('/tour-categories', async (_req, res) => {
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'tour_categories')
      .maybeSingle();
    return res.json({ categories: Array.isArray(data?.value) ? data.value : [] });
  } catch {
    return res.json({ categories: [] });
  }
});

publicRouter.get('/social', async (_req, res) => {
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'social_links')
      .maybeSingle();
    return res.json({ social: data?.value || {} });
  } catch {
    return res.json({ social: {} });
  }
});

publicRouter.post('/booking-request', async (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.client_name || body.name || '').trim();
    const email = String(body.client_email || body.email || '').trim().toLowerCase();
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const supabase = createAdminClient();
    const masterClient = await upsertMasterClient({
      name,
      email,
      phone: body.client_phone || body.phone || null,
      country: body.country || null,
      source: 'website',
    });

    const bookingNumber = `SKT-${Date.now().toString().slice(-6)}`;
    const { data: booking, error } = await supabase
      .from('bookings')
      .insert({
        booking_number: bookingNumber,
        tour_id: body.tour_id || null,
        client_id: masterClient?.id || null,
        client_name: name,
        client_email: email,
        client_phone: body.client_phone || body.phone || null,
        number_of_travelers: Number(body.number_of_travelers || body.travelers || 2),
        travel_date: body.travel_date || null,
        custom_requests: body.custom_requests || body.message || null,
        status: 'pending',
      })
      .select()
      .single();

    if (error && isDbUnreachable(error)) {
      const clientId = `c-${Date.now()}`;
      const localBooking = {
        id: `b-${Date.now()}`,
        booking_number: bookingNumber,
        client_id: clientId,
        client_name: name,
        client_email: email,
        client_phone: body.client_phone || body.phone || null,
        number_of_travelers: Number(body.number_of_travelers || body.travelers || 2),
        travel_date: body.travel_date || null,
        custom_requests: body.custom_requests || body.message || null,
        status: 'pending',
        total_amount: Number(body.number_of_travelers || 2) * 4250,
      };
      localStore.bookings.unshift(localBooking);
      localStore.clients.unshift({ id: clientId, name, email, phone: localBooking.client_phone, source: 'website', bookings: [localBooking] });
      return res.status(201).json({ success: true, booking: localBooking });
    }
    if (error) return res.status(500).json({ error: error.message });

    const brand = await getBrandInfo();
    await sendMail({
      to: email,
      subject: `${normalizeCompanyName(brand.name)} — Journey Request Received (${bookingNumber})`,
      html: `<p>Dear ${name},</p><p>Thank you for your journey request (Ref: <strong>${bookingNumber}</strong>). Our Bhutan travel specialists will respond within 24 hours.</p>`,
    }).catch(() => {});

    return res.status(201).json({ success: true, booking });
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }
});

publicRouter.post('/contact', async (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const message = String(body.message || '').trim();
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }

    const supabase = createAdminClient();
    await upsertMasterClient({ name, email, phone: body.phone || null, source: 'inquiry' });

    const { data: inquiry, error } = await supabase
      .from('inquiries')
      .insert({
        name,
        email,
        phone: body.phone || null,
        subject: body.subject || 'Website Inquiry',
        message,
        status: 'new',
        priority: 'normal',
      })
      .select()
      .single();

    if (error && isDbUnreachable(error)) {
      const localInq = {
        id: `inq-${Date.now()}`,
        name,
        email,
        phone: body.phone || null,
        subject: body.subject || 'Website Inquiry',
        message,
        status: 'new',
        priority: 'normal',
        created_at: new Date().toISOString(),
      };
      localStore.inquiries.unshift(localInq);
      return res.status(201).json({ success: true, inquiry: localInq });
    }
    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json({ success: true, inquiry });
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }
});

publicRouter.get('/share/itinerary/:token', async (req, res) => {
  try {
    const supabase = createAdminClient();
    const { data: share, error } = await supabase
      .from('booking_share_links')
      .select('*, bookings(*, tours(*))')
      .eq('token', req.params.token)
      .eq('is_active', true)
      .maybeSingle();

    if (error && isDbUnreachable(error)) {
      const s = localStore.shareLinks[req.params.token];
      if (!s) return res.status(404).json({ error: 'Shared itinerary not found' });
      const b = localStore.bookings.find((bk) => bk.id === s.booking_id);
      const t = b?.tour_id ? localStore.tours.find((tr) => tr.id === b.tour_id) : localStore.tours[0];
      return res.json({ share: { ...s, bookings: { ...b, tours: t } } });
    }
    if (error || !share) return res.status(404).json({ error: 'Shared itinerary not found' });
    return res.json({ share });
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }
});

publicRouter.get('/share/tour/:token', async (req, res) => {
  try {
    const supabase = createAdminClient();
    const { data: tour, error } = await supabase
      .from('tours')
      .select('*')
      .or(`naked_share_token.eq.${req.params.token},slug.eq.${req.params.token}`)
      .maybeSingle();

    if (error && isDbUnreachable(error)) {
      const localTour = localStore.tours.find((t) => t.naked_share_token === req.params.token || t.slug === req.params.token);
      return localTour ? res.json({ tour: localTour }) : res.status(404).json({ error: 'Shared tour not found' });
    }
    if (error || !tour) return res.status(404).json({ error: 'Shared tour not found' });
    return res.json({ tour });
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }
});
