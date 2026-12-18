import { Router } from 'express';
import crypto from 'node:crypto';
import { createAdminClient } from '../lib/supabase.js';
import { Permissions, requireAuth } from '../lib/rbac.js';
import { getOpsResource, OPS_RESOURCES } from '../lib/ops-registry.js';
import { upsertMasterClient } from '../lib/clients.js';
import { hashPassword } from '../lib/jwt.js';
import { isDbUnreachable, localStore } from '../lib/local-store.js';

export const adminCrmOpsRouter = Router();

// --- Dashboard Stats ---
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildDashboardPayload(
  tourList: any[],
  bookingList: any[],
  inquiryList: any[],
  postCount: number,
  clientCount: number,
  expenseList: any[]
) {
  const validBookings = bookingList.filter((b) => b.status !== 'cancelled');
  const totalRevenue = validBookings.reduce((sum, b) => sum + Number(b.total_amount || 0), 0);
  const totalGuests = validBookings.reduce((sum, b) => sum + Number(b.number_of_travelers || 0), 0);
  const totalExpenses = expenseList.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const netMarginPct = totalRevenue > 0 ? Math.round(((totalRevenue - totalExpenses) / totalRevenue) * 100) : 0;

  const monthlyMap = MONTH_NAMES.map((month) => ({ month, revenue: 0, guests: 0 }));
  for (const b of validBookings) {
    if (!b.travel_date) continue;
    const m = new Date(b.travel_date).getMonth();
    if (!Number.isNaN(m) && monthlyMap[m]) {
      monthlyMap[m].revenue += Number(b.total_amount || 0);
      monthlyMap[m].guests += Number(b.number_of_travelers || 0);
    }
  }

  return {
    totalTours: tourList.length,
    activeTours: tourList.filter((t) => t.is_active).length,
    totalBookings: bookingList.length,
    pendingBookings: bookingList.filter((b) => b.status === 'pending').length,
    confirmedBookings: bookingList.filter((b) => b.status === 'confirmed').length,
    totalInquiries: inquiryList.length,
    newInquiries: inquiryList.filter((i) => i.status === 'new').length,
    totalPosts: postCount,
    totalClients: clientCount,
    totalRevenue,
    totalGuests,
    totalExpenses,
    netMarginPct,
    avgBookingValue: validBookings.length > 0 ? Math.round(totalRevenue / validBookings.length) : 0,
    monthlySeries: monthlyMap,
    upcomingArrivals: bookingList.slice(0, 6),
  };
}

adminCrmOpsRouter.get('/admin/dashboard/stats', requireAuth(), async (_req, res) => {
  try {
    const supabase = createAdminClient();
    const [tours, bookings, inquiries, posts, clients, expenses] = await Promise.all([
      supabase.from('tours').select('id, is_active, is_featured', { count: 'exact' }),
      supabase.from('bookings').select('id, booking_number, client_id, client_name, number_of_travelers, travel_date, status, total_amount, tours(title)', { count: 'exact' }),
      supabase.from('inquiries').select('id, status, created_at', { count: 'exact' }),
      supabase.from('blog_posts').select('id, is_published', { count: 'exact' }),
      supabase.from('clients').select('id', { count: 'exact' }),
      supabase.from('ops_expenses').select('amount'),
    ]);

    if (tours.error && isDbUnreachable(tours.error)) {
      return res.json(
        buildDashboardPayload(
          localStore.tours,
          localStore.bookings,
          localStore.inquiries,
          localStore.posts.length,
          localStore.clients.length,
          localStore.rosters.expenses || []
        )
      );
    }

    return res.json(
      buildDashboardPayload(
        tours.data || [],
        bookings.data || [],
        inquiries.data || [],
        posts.count || 0,
        clients.count || 0,
        expenses.data || []
      )
    );
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }
});

adminCrmOpsRouter.get('/admin/alerts', requireAuth(), async (_req, res) => {
  const supabase = createAdminClient();
  const [bRes, iRes] = await Promise.all([
    supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('inquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
  ]);
  if (bRes.error && isDbUnreachable(bRes.error)) {
    return res.json({
      pendingBookings: localStore.bookings.filter((b) => b.status === 'pending').length,
      newInquiries: localStore.inquiries.filter((i) => i.status === 'new').length,
    });
  }
  return res.json({
    pendingBookings: bRes.count || 0,
    newInquiries: iRes.count || 0,
  });
});

// --- Bookings ---
adminCrmOpsRouter.get('/admin/bookings', requireAuth(Permissions.BOOKING_READ), async (_req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('bookings')
    .select('*, tours(id, title, slug)')
    .order('created_at', { ascending: false });
  if (error && isDbUnreachable(error)) return res.json({ bookings: localStore.bookings });
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ bookings: data || [] });
});

adminCrmOpsRouter.post('/admin/bookings', requireAuth(Permissions.BOOKING_MANAGE), async (req, res) => {
  const supabase = createAdminClient();
  const body = req.body || {};
  const bookingNumber = body.booking_number || `SKT-${Date.now().toString().slice(-4)}`;
  const client = await upsertMasterClient({
    name: body.client_name,
    email: body.client_email,
    phone: body.client_phone,
    source: 'admin_booking',
    userId: req.user?.id,
  });
  const { data, error } = await supabase
    .from('bookings')
    .insert({ ...body, booking_number: bookingNumber, client_id: client?.id || body.client_id || null })
    .select()
    .single();
  if (error && isDbUnreachable(error)) {
    const clientId = `c-${Date.now()}`;
    const tourObj = localStore.tours.find((t) => t.id === body.tour_id) || null;
    const booking = { id: `b-${Date.now()}`, ...body, booking_number: bookingNumber, client_id: clientId, tours: tourObj };
    localStore.bookings.unshift(booking);
    localStore.clients.unshift({ id: clientId, name: body.client_name, email: body.client_email, phone: body.client_phone || null, source: 'admin', bookings: [booking] });
    return res.status(201).json({ booking });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json({ booking: data });
});

adminCrmOpsRouter.patch('/admin/bookings/:id', requireAuth(Permissions.BOOKING_MANAGE), async (req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('bookings')
    .update({ ...req.body, updated_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error && isDbUnreachable(error)) {
    const idx = localStore.bookings.findIndex((b) => b.id === req.params.id);
    if (idx >= 0) {
      localStore.bookings[idx] = { ...localStore.bookings[idx], ...req.body };
      return res.json({ booking: localStore.bookings[idx] });
    }
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ booking: data });
});

adminCrmOpsRouter.get('/admin/bookings/:id/operations', requireAuth(Permissions.OPERATIONS_READ), async (req, res) => {
  const supabase = createAdminClient();
  const [opsRes, flightsRes, paymentsRes, expensesRes, docsRes, sharesRes] = await Promise.all([
    supabase.from('booking_operations').select('*').eq('booking_id', req.params.id).maybeSingle(),
    supabase.from('ops_flights').select('*').eq('booking_id', req.params.id),
    supabase.from('ops_payments').select('*').eq('booking_id', req.params.id),
    supabase.from('ops_expenses').select('*').eq('booking_id', req.params.id),
    supabase.from('booking_documents').select('*').eq('booking_id', req.params.id),
    supabase.from('booking_share_links').select('*').eq('booking_id', req.params.id),
  ]);
  if (opsRes.error && isDbUnreachable(opsRes.error)) {
    const bid = String(req.params.id);
    return res.json({
      operations: localStore.bookingOps[bid] || null,
      flights: (localStore.rosters.flights || []).filter((f) => f.booking_id === bid),
      payments: (localStore.rosters.payments || []).filter((p) => p.booking_id === bid),
      expenses: (localStore.rosters.expenses || []).filter((e) => e.booking_id === bid),
      documents: [],
      shareLinks: Object.values(localStore.shareLinks).filter((s) => s.booking_id === bid),
    });
  }
  return res.json({
    operations: opsRes.data || null,
    flights: flightsRes.data || [],
    payments: paymentsRes.data || [],
    expenses: expensesRes.data || [],
    documents: docsRes.data || [],
    shareLinks: sharesRes.data || [],
  });
});

adminCrmOpsRouter.put('/admin/bookings/:id/operations', requireAuth(Permissions.OPERATIONS_MANAGE), async (req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('booking_operations')
    .upsert({ booking_id: req.params.id, ...req.body, updated_at: new Date().toISOString() }, { onConflict: 'booking_id' })
    .select()
    .single();
  if (error && isDbUnreachable(error)) {
    const bid = String(req.params.id);
    localStore.bookingOps[bid] = { ...(localStore.bookingOps[bid] || {}), ...req.body };
    return res.json({ operations: localStore.bookingOps[bid] });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ operations: data });
});

adminCrmOpsRouter.post('/admin/bookings/:id/share-links', requireAuth(Permissions.OPERATIONS_MANAGE), async (req, res) => {
  const supabase = createAdminClient();
  const token = crypto.randomBytes(16).toString('hex');
  const { data, error } = await supabase
    .from('booking_share_links')
    .insert({ booking_id: req.params.id, token, is_active: true, created_by: req.user?.id })
    .select()
    .single();
  if (error && isDbUnreachable(error)) {
    const shareLink = { booking_id: String(req.params.id), token, is_active: true };
    localStore.shareLinks[token] = shareLink;
    return res.status(201).json({ shareLink });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json({ shareLink: data });
});

// --- Inquiries ---
adminCrmOpsRouter.get('/admin/inquiries', requireAuth(Permissions.INQUIRY_READ), async (_req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('inquiries').select('*').order('created_at', { ascending: false });
  if (error && isDbUnreachable(error)) return res.json({ inquiries: localStore.inquiries });
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ inquiries: data || [] });
});

adminCrmOpsRouter.patch('/admin/inquiries/:id', requireAuth(Permissions.INQUIRY_MANAGE), async (req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('inquiries')
    .update({ ...req.body, updated_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error && isDbUnreachable(error)) {
    const idx = localStore.inquiries.findIndex((i) => i.id === req.params.id);
    if (idx >= 0) {
      localStore.inquiries[idx] = { ...localStore.inquiries[idx], ...req.body };
      return res.json({ inquiry: localStore.inquiries[idx] });
    }
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ inquiry: data });
});

adminCrmOpsRouter.post('/admin/inquiries/:id/convert', requireAuth(Permissions.BOOKING_MANAGE), async (req, res) => {
  const inq = localStore.inquiries.find((i) => i.id === req.params.id);
  const name = req.body?.name || inq?.name || 'Guest';
  const email = req.body?.email || inq?.email || 'guest@example.com';
  const phone = req.body?.phone || inq?.phone || null;
  const bookingNumber = `SKT-${Date.now().toString().slice(-4)}`;
  const clientId = `c-${Date.now()}`;
  const booking = {
    id: `b-${Date.now()}`,
    booking_number: bookingNumber,
    client_id: clientId,
    client_name: name,
    client_email: email,
    client_phone: phone,
    number_of_travelers: Number(req.body?.travelers || 2),
    total_amount: Number(req.body?.total_amount || 12000),
    status: 'pending',
    tours: localStore.tours[0] || null,
  };
  localStore.bookings.unshift(booking);
  localStore.clients.unshift({ id: clientId, name, email, phone, source: 'inquiry', bookings: [booking] });
  if (inq) inq.status = 'responded';
  return res.status(201).json({ booking, clientId });
});

// --- Customers / Master Clients ---
adminCrmOpsRouter.get('/admin/customers', requireAuth(), async (_req, res) => {
  const supabase = createAdminClient();
  const { data: clients, error } = await supabase
    .from('clients')
    .select('*, bookings(id, booking_number, status, travel_date, tour_id, tours(title))')
    .order('updated_at', { ascending: false });

  if (!error) {
    return res.json({ customers: clients || [] });
  }
  if (isDbUnreachable(error)) {
    return res.json({ customers: localStore.clients });
  }
  // Fallback if clients table is missing
  const { data: bookings } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
  return res.json({ customers: bookings || [] });
});

adminCrmOpsRouter.post('/admin/customers', requireAuth(), async (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.email) return res.status(400).json({ error: 'Name and valid email are required' });
  const client = await upsertMasterClient({
    name: body.name,
    email: body.email,
    phone: body.phone,
    country: body.country,
    nationality: body.nationality,
    notes: body.notes,
    source: 'admin_ops',
    userId: req.user?.id,
  });
  if (!client) {
    const localClient = {
      id: `client-${Date.now()}`,
      name: body.name,
      email: body.email,
      phone: body.phone || null,
      source: 'admin_ops',
      bookings: [],
    };
    localStore.clients.unshift(localClient);
    return res.status(201).json({ customer: localClient, booking: null });
  }

  let booking = null;
  if (body.tour_id) {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('bookings')
      .insert({
        booking_number: `SKT-${Date.now().toString().slice(-6)}`,
        tour_id: body.tour_id,
        client_id: client.id,
        client_name: client.name,
        client_email: client.email,
        client_phone: client.phone,
        travel_date: body.travel_date || null,
        status: 'pending',
      })
      .select()
      .single();
    booking = data;
  }
  return res.status(201).json({ customer: client, booking });
});

adminCrmOpsRouter.get('/admin/customers/:id', requireAuth(), async (req, res) => {
  const supabase = createAdminClient();
  const { data: client, error } = await supabase
    .from('clients')
    .select('*, bookings(*, tours(id, title, slug))')
    .eq('id', req.params.id)
    .maybeSingle();
  if (error && isDbUnreachable(error)) {
    const found = localStore.clients.find((c) => c.id === req.params.id);
    return found ? res.json({ customer: found }) : res.status(404).json({ error: 'Client not found' });
  }
  if (error) return res.status(500).json({ error: error.message });
  if (!client) return res.status(404).json({ error: 'Client not found' });
  return res.json({ customer: client });
});

// --- Operations Rosters CRUD ---
adminCrmOpsRouter.get('/admin/operations/resources', requireAuth(), (_req, res) => {
  return res.json({ resources: OPS_RESOURCES });
});

adminCrmOpsRouter.get('/admin/operations/:resource', requireAuth(Permissions.OPERATIONS_READ), async (req, res) => {
  const resource = getOpsResource(String(req.params.resource));
  if (!resource) return res.status(404).json({ error: 'Unknown operations resource' });
  const supabase = createAdminClient();
  const { data, error } = await supabase.from(resource.table).select('*').order('created_at', { ascending: false });
  if (error && isDbUnreachable(error)) {
    return res.json({ items: localStore.rosters[resource.id] || [], resource });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ items: data || [], resource });
});

adminCrmOpsRouter.post('/admin/operations/:resource', requireAuth(Permissions.OPERATIONS_MANAGE), async (req, res) => {
  const resource = getOpsResource(String(req.params.resource));
  if (!resource) return res.status(404).json({ error: 'Unknown operations resource' });
  const supabase = createAdminClient();
  const { data, error } = await supabase.from(resource.table).insert(req.body).select().single();
  if (error && isDbUnreachable(error)) {
    const item = { id: `${resource.id}-${Date.now()}`, ...req.body };
    localStore.rosters[resource.id] = [item, ...(localStore.rosters[resource.id] || [])];
    return res.status(201).json({ item });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json({ item: data });
});

adminCrmOpsRouter.patch('/admin/operations/:resource/:id', requireAuth(Permissions.OPERATIONS_MANAGE), async (req, res) => {
  const resource = getOpsResource(String(req.params.resource));
  if (!resource) return res.status(404).json({ error: 'Unknown operations resource' });
  const supabase = createAdminClient();
  const { data, error } = await supabase.from(resource.table).update(req.body).eq('id', req.params.id).select().single();
  if (error && isDbUnreachable(error)) {
    const arr = localStore.rosters[resource.id] || [];
    const idx = arr.findIndex((x) => x.id === req.params.id);
    if (idx >= 0) {
      arr[idx] = { ...arr[idx], ...req.body };
      return res.json({ item: arr[idx] });
    }
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ item: data });
});

adminCrmOpsRouter.delete('/admin/operations/:resource/:id', requireAuth(Permissions.OPERATIONS_MANAGE), async (req, res) => {
  const resource = getOpsResource(String(req.params.resource));
  if (!resource) return res.status(404).json({ error: 'Unknown operations resource' });
  const supabase = createAdminClient();
  const { error } = await supabase.from(resource.table).delete().eq('id', req.params.id);
  if (error && isDbUnreachable(error)) {
    localStore.rosters[resource.id] = (localStore.rosters[resource.id] || []).filter((x) => x.id !== req.params.id);
    return res.json({ success: true });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ success: true });
});

// --- Finance P&L & Receivables ---
adminCrmOpsRouter.get('/admin/finance/summary', requireAuth(), async (_req, res) => {
  try {
    const supabase = createAdminClient();
    const [bRes, pRes, eRes] = await Promise.all([
      supabase.from('bookings').select('*').order('travel_date', { ascending: false }),
      supabase.from('ops_payments').select('*'),
      supabase.from('ops_expenses').select('*'),
    ]);

    const bookings = (bRes.error && isDbUnreachable(bRes.error)) ? localStore.bookings : (bRes.data || []);
    const payments = (pRes.error && isDbUnreachable(pRes.error)) ? (localStore.rosters.payments || []) : (pRes.data || []);
    const expenses = (eRes.error && isDbUnreachable(eRes.error)) ? (localStore.rosters.expenses || []) : (eRes.data || []);

    const validBookings = bookings.filter((b) => b.status !== 'cancelled');
    const totalGross = validBookings.reduce((s, b) => s + Number(b.total_amount || 0), 0);
    const totalCollected = payments.filter((p) => p.status !== 'refunded').reduce((s, p) => s + Number(p.amount || 0), 0);
    const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const accountsReceivable = Math.max(0, totalGross - totalCollected);
    const netProfit = totalGross - totalExpenses;

    const expenseByCategory: Record<string, number> = {};
    for (const e of expenses) {
      const cat = String(e.category || 'misc').toLowerCase();
      expenseByCategory[cat] = (expenseByCategory[cat] || 0) + Number(e.amount || 0);
    }

    const bookingLedgers = validBookings.map((b) => {
      const gross = Number(b.total_amount || 0);
      const paid = payments.filter((p) => p.booking_id === b.id && p.status !== 'refunded').reduce((s, p) => s + Number(p.amount || 0), 0);
      const exp = expenses.filter((e) => e.booking_id === b.id).reduce((s, e) => s + Number(e.amount || 0), 0);
      const balance = Math.max(0, gross - paid);
      const margin = gross > 0 ? Math.round(((gross - exp) / gross) * 100) : 0;
      return {
        id: b.id,
        booking_number: b.booking_number,
        client_id: b.client_id,
        client_name: b.client_name,
        travel_date: b.travel_date,
        travelers: b.number_of_travelers || 2,
        status: b.status,
        gross,
        paid,
        balance,
        expenses: exp,
        marginPct: margin,
      };
    });

    return res.json({
      totalGross,
      totalCollected,
      accountsReceivable,
      totalExpenses,
      netProfit,
      netMarginPct: totalGross > 0 ? Math.round((netProfit / totalGross) * 100) : 0,
      expenseByCategory,
      bookingLedgers,
    });
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }
});

// --- Settings & Users ---
const localSettings: Record<string, any> = {
  company_name: 'Sacred Kingdom Travel',
  company_tagline: 'Experience Bhutan like never before',
  company_email: 'info@sacredkingdom.travel',
  company_phone: '+975 17 00 00 00',
  company_address: 'Thimphu, Kingdom of Bhutan',
};

adminCrmOpsRouter.get('/admin/settings', requireAuth(Permissions.SETTINGS_READ), async (_req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('site_settings').select('*');
  if (error && isDbUnreachable(error)) {
    return res.json({ settings: Object.entries(localSettings).map(([key, value]) => ({ key, value })) });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ settings: data || [] });
});

adminCrmOpsRouter.post('/admin/settings', requireAuth(Permissions.SETTINGS_EDIT), async (req, res) => {
  const supabase = createAdminClient();
  const entries = Array.isArray(req.body?.entries) ? req.body.entries : [req.body];
  const { error } = await supabase.from('site_settings').upsert(entries, { onConflict: 'key' });
  if (error && isDbUnreachable(error)) {
    for (const item of entries) {
      if (item?.key) localSettings[item.key] = item.value;
    }
    return res.json({ success: true });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ success: true });
});

adminCrmOpsRouter.get('/admin/users', requireAuth(Permissions.USER_READ), async (_req, res) => {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('admin_users')
    .select('id, email, name, role, permissions, is_active, last_login, created_at')
    .order('created_at', { ascending: false });
  if (error && isDbUnreachable(error)) {
    return res.json({
      users: localStore.users.map(({ password_hash: _pw, ...rest }) => rest),
    });
  }
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ users: data || [] });
});

adminCrmOpsRouter.post('/admin/users', requireAuth(Permissions.USER_MANAGE), async (req, res) => {
  const { email, name, password, role = 'editor', permissions = [] } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const password_hash = await hashPassword(password);
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('admin_users')
    .insert({ email: email.toLowerCase(), name, password_hash, role, permissions, is_active: true })
    .select('id, email, name, role, permissions, is_active, created_at')
    .single();
  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json({ user: data });
});

adminCrmOpsRouter.get('/diagnostics/database', requireAuth(), async (_req, res) => {
  const supabase = createAdminClient();
  const tables = ['tours', 'blog_posts', 'hero_slides', 'bookings', 'inquiries', 'clients', 'site_settings', 'media_library'];
  const status: Record<string, string> = {};
  for (const t of tables) {
    const { error } = await supabase.from(t).select('id').limit(1);
    status[t] = error ? `error: ${error.message}` : 'ok';
  }
  return res.json({ tables: status });
});
