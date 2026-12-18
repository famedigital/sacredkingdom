import { createAdminClient } from './supabase.js';

export const DEFAULT_COMPANY_NAME = 'Sacred Kingdom Travel';
export const DEFAULT_COMPANY_TAGLINE = 'Experience Bhutan like never before';

const LEGACY_COMPANY_NAMES = new Set(
  [
    'Wangchuk Tours & Treks',
    'Wangchuks Tours & Treks',
    'Wangchuk Tours',
    'Wangchuks Tours',
    'Wangchuk Tours and Treks',
    'Wangchuks Tours and Treks',
    'Sacred Himalaya Travel',
    'Sacred Himalaya',
  ].map((s) => s.toLowerCase())
);

export function normalizeCompanyName(value?: string | null): string {
  const raw = String(value || '').trim();
  if (!raw) return DEFAULT_COMPANY_NAME;
  if (/wangchuk/i.test(raw) || LEGACY_COMPANY_NAMES.has(raw.toLowerCase())) {
    return DEFAULT_COMPANY_NAME;
  }
  return raw;
}

export async function getBrandInfo() {
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('site_settings')
      .select('key, value')
      .in('key', ['company_name', 'company_tagline', 'company_email', 'company_phone', 'company_whatsapp', 'company_address', 'logo_url', 'appearance']);

    const map = new Map((data || []).map((row) => [row.key, row.value]));
    return {
      name: normalizeCompanyName(map.get('company_name') as string | undefined),
      tagline: String(map.get('company_tagline') || DEFAULT_COMPANY_TAGLINE),
      email: String(map.get('company_email') || 'info@sacredkingdom.travel'),
      phone: String(map.get('company_phone') || '+975 17 00 00 00'),
      whatsapp: String(map.get('company_whatsapp') || ''),
      address: String(map.get('company_address') || 'Thimphu, Kingdom of Bhutan'),
      logoUrl: String(map.get('logo_url') || '/brand/logo-3d-quiet-luxury.png'),
      appearance: (map.get('appearance') as Record<string, string> | undefined) || {
        palette: 'gold-sanctuary',
        layout: 'magazine',
      },
    };
  } catch {
    return {
      name: DEFAULT_COMPANY_NAME,
      tagline: DEFAULT_COMPANY_TAGLINE,
      email: 'info@sacredkingdom.travel',
      phone: '+975 17 00 00 00',
      whatsapp: '',
      address: 'Thimphu, Kingdom of Bhutan',
      logoUrl: '/brand/logo-3d-quiet-luxury.png',
      appearance: { palette: 'gold-sanctuary', layout: 'magazine' },
    };
  }
}
