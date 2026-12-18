import { Router } from 'express';
import crypto from 'node:crypto';
import multer from 'multer';
import { createAdminClient } from '../lib/supabase.js';
import { Permissions, requireAuth } from '../lib/rbac.js';
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../lib/cloudinary.js';
import { upsertMasterClient } from '../lib/clients.js';
import { isDbUnreachable, localStore } from '../lib/local-store.js';
import { invalidateRamCache } from '../lib/ram-cache.js';

export const adminCmsRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

// --- Upload ---
adminCmsRouter.post('/upload', requireAuth(Permissions.MEDIA_UPLOAD), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file provided' });
    const folder = String(req.body?.folder || 'sacred-himalaya');
    const result = await uploadBufferToCloudinary(req.file.buffer, { folder });

    const supabase = createAdminClient();
    await supabase.from('media_library').upsert(
      {
        public_id: result.public_id,
        url: result.secure_url,
        format: result.format,
        width: result.width,
        height: result.height,
        resource_type: result.resource_type,
        folder,
        uploaded_by: req.user?.id || null,
      },
      { onConflict: 'public_id' }
    );

    return res.json({ success: true, ...result });
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }
});

// --- Tours ---
adminCmsRouter.get('/admin/tours', requireAuth(Permissions.TOUR_READ), async (_req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('tours').select('*').order('created_at', { ascending: false });
  if (error && isDbUnreachable(error)) return res.json({ tours: localStore.tours });
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ tours: data || [] });
});

adminCmsRouter.post('/admin/tours', requireAuth(Permissions.TOUR_CREATE), async (req, res) => {
  const supabase = createAdminClient();
  const payload = { ...req.body, created_by: req.user?.id, updated_by: req.user?.id };
  const { data, error } = await supabase.from('tours').insert(payload).select().single();
  if (error && isDbUnreachable(error)) {
    const item = { id: `skt-${Date.now()}`, ...payload };
    localStore.tours.unshift(item);
    invalidateRamCache('public:');
    return res.status(201).json({ tour: item });
  }
  if (error) return res.status(500).json({ error: error.message });
  invalidateRamCache('public:');
  return res.status(201).json({ tour: data });
});

adminCmsRouter.get('/admin/tours/:id', requireAuth(Permissions.TOUR_READ), async (req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('tours').select('*').eq('id', req.params.id).maybeSingle();
  if (error && isDbUnreachable(error)) {
    const found = localStore.tours.find((t) => t.id === req.params.id);
    return found ? res.json({ tour: found }) : res.status(404).json({ error: 'Tour not found' });
  }
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Tour not found' });
  return res.json({ tour: data });
});

adminCmsRouter.patch('/admin/tours/:id', requireAuth(Permissions.TOUR_EDIT), async (req, res) => {
  const supabase = createAdminClient();
  const payload = { ...req.body, updated_by: req.user?.id, updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from('tours').update(payload).eq('id', req.params.id).select().single();
  if (error && isDbUnreachable(error)) {
    const idx = localStore.tours.findIndex((t) => t.id === req.params.id);
    if (idx >= 0) {
      localStore.tours[idx] = { ...localStore.tours[idx], ...payload };
      invalidateRamCache('public:');
      return res.json({ tour: localStore.tours[idx] });
    }
  }
  if (error) return res.status(500).json({ error: error.message });
  invalidateRamCache('public:');
  return res.json({ tour: data });
});

adminCmsRouter.put('/admin/tours/:id', requireAuth(Permissions.TOUR_EDIT), async (req, res) => {
  const supabase = createAdminClient();
  const payload = { ...req.body, updated_by: req.user?.id, updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from('tours').update(payload).eq('id', req.params.id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ tour: data });
});

adminCmsRouter.delete('/admin/tours/:id', requireAuth(Permissions.TOUR_DELETE), async (req, res) => {
  const supabase = createAdminClient();
  const { error } = await supabase.from('tours').delete().eq('id', req.params.id);
  if (error && isDbUnreachable(error)) {
    localStore.tours = localStore.tours.filter((t) => t.id !== req.params.id);
    return res.json({ success: true });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ success: true });
});

adminCmsRouter.post('/admin/tours/:id/naked-share', requireAuth(Permissions.TOUR_EDIT), async (req, res) => {
  const supabase = createAdminClient();
  const token = crypto.randomBytes(12).toString('hex');
  const { data, error } = await supabase
    .from('tours')
    .update({ naked_share_token: token })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ token, tour: data });
});

adminCmsRouter.post('/admin/tours/:id/clients', requireAuth(Permissions.BOOKING_MANAGE), async (req, res) => {
  const supabase = createAdminClient();
  const { name, email, phone, travel_date, number_of_travelers } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });

  const client = await upsertMasterClient({ name, email, phone, source: 'tour_admin', userId: req.user?.id });
  const bookingNumber = `SKT-${Date.now().toString().slice(-6)}`;
  const { data: booking, error } = await supabase
    .from('bookings')
    .insert({
      booking_number: bookingNumber,
      tour_id: req.params.id,
      client_id: client?.id || null,
      client_name: name,
      client_email: email,
      client_phone: phone || null,
      travel_date: travel_date || null,
      number_of_travelers: Number(number_of_travelers || 2),
      status: 'pending',
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json({ client, booking });
});

// --- Blog ---
adminCmsRouter.get('/admin/blog', requireAuth(Permissions.BLOG_READ), async (_req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('blog_posts').select('*').order('created_at', { ascending: false });
  if (error && isDbUnreachable(error)) return res.json({ posts: localStore.posts });
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ posts: data || [] });
});

adminCmsRouter.post('/admin/blog', requireAuth(Permissions.BLOG_CREATE), async (req, res) => {
  const supabase = createAdminClient();
  const payload = { ...req.body, author_id: req.user?.id };
  const { data, error } = await supabase.from('blog_posts').insert(payload).select().single();
  if (error && isDbUnreachable(error)) {
    const post = { id: `post-${Date.now()}`, ...payload };
    localStore.posts.unshift(post);
    return res.status(201).json({ post });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json({ post: data });
});

adminCmsRouter.patch('/admin/blog/:id', requireAuth(Permissions.BLOG_EDIT), async (req, res) => {
  const supabase = createAdminClient();
  const payload = { ...req.body, updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from('blog_posts').update(payload).eq('id', req.params.id).select().single();
  if (error && isDbUnreachable(error)) {
    const idx = localStore.posts.findIndex((p) => p.id === req.params.id);
    if (idx >= 0) {
      localStore.posts[idx] = { ...localStore.posts[idx], ...payload };
      return res.json({ post: localStore.posts[idx] });
    }
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ post: data });
});

adminCmsRouter.delete('/admin/blog/:id', requireAuth(Permissions.BLOG_DELETE), async (req, res) => {
  const supabase = createAdminClient();
  const { error } = await supabase.from('blog_posts').delete().eq('id', req.params.id);
  if (error && isDbUnreachable(error)) {
    localStore.posts = localStore.posts.filter((p) => p.id !== req.params.id);
    return res.json({ success: true });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ success: true });
});

// --- Hero Slides ---
adminCmsRouter.get('/admin/hero-slides', requireAuth(), async (_req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('hero_slides').select('*').order('slide_order', { ascending: true });
  if (error && isDbUnreachable(error)) return res.json({ slides: localStore.heroSlides });
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ slides: data || [] });
});

adminCmsRouter.post('/admin/hero-slides', requireAuth(Permissions.SETTINGS_EDIT), async (req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('hero_slides').insert(req.body).select().single();
  if (error && isDbUnreachable(error)) {
    const slide = { id: `slide-${Date.now()}`, ...req.body };
    localStore.heroSlides.push(slide);
    return res.status(201).json({ slide });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json({ slide: data });
});

adminCmsRouter.patch('/admin/hero-slides/:id', requireAuth(Permissions.SETTINGS_EDIT), async (req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('hero_slides').update(req.body).eq('id', req.params.id).select().single();
  if (error && isDbUnreachable(error)) {
    const idx = localStore.heroSlides.findIndex((s) => s.id === req.params.id);
    if (idx >= 0) {
      localStore.heroSlides[idx] = { ...localStore.heroSlides[idx], ...req.body };
      return res.json({ slide: localStore.heroSlides[idx] });
    }
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ slide: data });
});

adminCmsRouter.delete('/admin/hero-slides/:id', requireAuth(Permissions.SETTINGS_EDIT), async (req, res) => {
  const supabase = createAdminClient();
  const { error } = await supabase.from('hero_slides').delete().eq('id', req.params.id);
  if (error && isDbUnreachable(error)) {
    localStore.heroSlides = localStore.heroSlides.filter((s) => s.id !== req.params.id);
    return res.json({ success: true });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ success: true });
});

// --- Content Pages & FAQs ---
const localContentPages: Record<string, any> = {};

adminCmsRouter.get('/admin/content', requireAuth(), async (req, res) => {
  const supabase = createAdminClient();
  const type = String(req.query.type || '');
  const query = supabase.from('content_pages').select('*');
  const { data, error } = type ? await query.eq('page_type', type).maybeSingle() : await query;
  if (error && isDbUnreachable(error)) {
    return res.json({ data: type ? localContentPages[type] || null : Object.values(localContentPages) });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ data });
});

adminCmsRouter.post('/admin/content', requireAuth(Permissions.SETTINGS_EDIT), async (req, res) => {
  const supabase = createAdminClient();
  const { page_type, content, metadata, is_active = true } = req.body || {};
  if (!page_type) return res.status(400).json({ error: 'page_type is required' });

  const { data, error } = await supabase
    .from('content_pages')
    .upsert(
      { page_type, content, metadata: metadata || {}, is_active, updated_at: new Date().toISOString() },
      { onConflict: 'page_type' }
    )
    .select()
    .single();
  if (error && isDbUnreachable(error)) {
    localContentPages[page_type] = { page_type, content, metadata: metadata || {}, is_active, updated_at: new Date().toISOString() };
    return res.json({ data: localContentPages[page_type] });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ data });
});

// --- Media Library ---
adminCmsRouter.get('/admin/media', requireAuth(), async (_req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('media_library').select('*').order('created_at', { ascending: false });
  if (error && isDbUnreachable(error)) return res.json({ media: localStore.media });
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ media: data || [] });
});

adminCmsRouter.delete('/admin/media/:id', requireAuth(Permissions.MEDIA_DELETE), async (req, res) => {
  const supabase = createAdminClient();
  const { data: item } = await supabase.from('media_library').select('public_id').eq('id', req.params.id).maybeSingle();
  if (item?.public_id) {
    await deleteFromCloudinary(item.public_id).catch(() => {});
  }
  const { error } = await supabase.from('media_library').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ success: true });
});

adminCmsRouter.post('/admin/media/bulk', requireAuth(Permissions.MEDIA_DELETE), async (req, res) => {
  const { ids = [], action = 'delete' } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids array required' });
  const supabase = createAdminClient();
  if (action === 'delete') {
    const { data: items } = await supabase.from('media_library').select('public_id').in('id', ids);
    for (const item of items || []) {
      if (item.public_id) await deleteFromCloudinary(item.public_id).catch(() => {});
    }
    await supabase.from('media_library').delete().in('id', ids);
  }
  return res.json({ success: true, count: ids.length });
});

// --- Tour Categories ---
adminCmsRouter.get('/admin/tour-categories', requireAuth(), async (_req, res) => {
  const supabase = createAdminClient();
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'tour_categories').maybeSingle();
  return res.json({ categories: Array.isArray(data?.value) ? data.value : [] });
});

adminCmsRouter.post('/admin/tour-categories', requireAuth(Permissions.SETTINGS_EDIT), async (req, res) => {
  const supabase = createAdminClient();
  const { categories } = req.body || {};
  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: 'tour_categories', value: categories || [], category: 'tours', is_public: true }, { onConflict: 'key' });
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ success: true, categories });
});
