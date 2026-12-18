export const DEFAULT_COMPANY_NAME = 'Sacred Kingdom Travel';
export const DEFAULT_COMPANY_TAGLINE = 'Private Journeys Across the Thunder Dragon Kingdom';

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

export interface ValleyDestination {
  slug: string;
  name: string;
  dzongkha: string;
  altitude: string;
  altitudeMeters: number;
  coords: string;
  season: string;
  summary: string;
  highlights: string[];
  image: string;
}

export const BHUTAN_VALLEYS: ValleyDestination[] = [
  {
    slug: 'paro',
    name: 'Paro Valley',
    dzongkha: 'སྤ་རོ་',
    altitude: '2,250 m',
    altitudeMeters: 2250,
    coords: '27.4287° N · 89.4164° E',
    season: 'Mar–May & Sep–Nov',
    summary: 'Home to the sacred Tiger’s Nest cliffside monastery, emerald rice terraces, and Bhutan’s international gateway.',
    highlights: ['Taktsang Monastery (3,120m)', 'Rinpung Dzong', 'Chele La Pass (3,988m)', 'Kyichu Lhakhang'],
    image: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140704/sacred-himalaya/place-taktsang.jpg',
  },
  {
    slug: 'thimphu',
    name: 'Thimphu',
    dzongkha: 'ཐིམ་ཕུ་',
    altitude: '2,334 m',
    altitudeMeters: 2334,
    coords: '27.4728° N · 89.6393° E',
    season: 'Year-round',
    summary: 'The world’s only capital without traffic lights—where living monastic craft meets quiet Himalayan modernity.',
    highlights: ['Tashichho Dzong', 'Buddha Dordenma', 'National Textile Museum', 'Dochula Pass (3,100m)'],
    image: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140705/sacred-himalaya/place-buddha.jpg',
  },
  {
    slug: 'punakha',
    name: 'Punakha Valley',
    dzongkha: 'སྤུ་ན་ཁ་',
    altitude: '1,200 m',
    altitudeMeters: 1200,
    coords: '27.5921° N · 89.8774° E',
    season: 'Oct–Apr',
    summary: 'Subtropical confluence of the Pho Chhu and Mo Chhu rivers, crowned by Bhutan’s most majestic fortress.',
    highlights: ['Punakha Dzong', 'Chimi Lhakhang', 'Khamsum Yulley Namgyal Chorten', 'Suspension Bridge'],
    image: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140710/sacred-himalaya/place-punakha.jpg',
  },
  {
    slug: 'bumthang',
    name: 'Bumthang',
    dzongkha: 'བུམ་ཐང་',
    altitude: '2,800 m',
    altitudeMeters: 2800,
    coords: '27.5494° N · 90.7574° E',
    season: 'Apr–Jun & Sep–Nov',
    summary: 'The spiritual heartland of Bhutan across four high valleys, dotted with 7th-century temples and buckwheat fields.',
    highlights: ['Jakar Dzong', 'Jambay Lhakhang', 'Kurjey Lhakhang', 'Mebar Tsho (Burning Lake)'],
    image: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140698/sacred-himalaya/tour-spiritual-journey.jpg',
  },
  {
    slug: 'haa',
    name: 'Haa Valley',
    dzongkha: 'ཧཱ་',
    altitude: '2,670 m',
    altitudeMeters: 2670,
    coords: '27.3875° N · 89.2807° E',
    season: 'Apr–Oct',
    summary: 'Untouched alpine sanctuary beneath the Meri Puensum peaks, rich in ancestral Lhakhangs and yak-herder trails.',
    highlights: ['Lhakhang Karpo & Nagpo', 'Chele La Ridge Walk', 'Yangthong Eco Trails', 'Homestead Dining'],
    image: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140708/sacred-himalaya/place-haa.jpg',
  },
  {
    slug: 'phobjikha',
    name: 'Phobjikha & Gangtey',
    dzongkha: 'ཕོབ་སྦྱིས་ཁ་',
    altitude: '3,000 m',
    altitudeMeters: 3000,
    coords: '27.4667° N · 90.1833° E',
    season: 'Oct–Feb (Cranes)',
    summary: 'A glacial U-shaped bowl of golden marshland where endangered Black-necked Cranes winter beneath Gangtey Goenpa.',
    highlights: ['Gangtey Monastery', 'Black-necked Crane Center', 'Gangtey Nature Trail', 'Black Mountain Foothills'],
    image: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140707/sacred-himalaya/place-phobjikha.jpg',
  },
];
