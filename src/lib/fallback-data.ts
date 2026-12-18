import type { BlogPost, Tour } from '@/hooks/usePublicData';

export interface BhutanFestival {
  name: string;
  valley: string;
  season: string;
  dates: string;
  highlight: string;
}

export interface BhutanSanctuary {
  name: string;
  valley: string;
  tier: string;
  description: string;
  image: string;
}

export const BHUTAN_FESTIVALS: BhutanFestival[] = [
  {
    name: 'Punakha Drubchen & Tshechu',
    valley: 'Punakha',
    season: 'Late Winter',
    dates: 'Feb – Mar',
    highlight: 'Dramatic 17th-century militia reenactments beside the emerald Pho Chhu river.',
  },
  {
    name: 'Paro Tshechu',
    valley: 'Paro',
    season: 'Spring',
    dates: 'Mar – Apr',
    highlight: 'Sacred mask dances and the dawn unfurling of the giant silk Thongdrel.',
  },
  {
    name: 'Thimphu Tshechu',
    valley: 'Thimphu',
    season: 'Autumn',
    dates: 'Sep – Oct',
    highlight: 'Bhutan’s grandest capital festival inside Tashichho Dzong’s courtyard.',
  },
  {
    name: 'Jambay Lhakhang Drup',
    valley: 'Bumthang',
    season: 'Autumn',
    dates: 'Oct – Nov',
    highlight: 'Ancient fire-blessing rituals and midnight sacred dances in the spiritual heartland.',
  },
  {
    name: 'Black-Necked Crane Festival',
    valley: 'Phobjikha',
    season: 'Early Winter',
    dates: 'November 11',
    highlight: 'Celebrating the arrival of endangered cranes at Gangtey Monastery.',
  },
];

export const BHUTAN_SANCTUARIES: BhutanSanctuary[] = [
  {
    name: 'Amankora Lodges',
    valley: 'Paro · Thimphu · Punakha · Gangtey · Bumthang',
    tier: 'Ultra-Luxury Circuit',
    description: 'Five minimalist rammed-earth sanctuaries hidden in pine forests and river valleys.',
    image: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140704/sacred-himalaya/place-taktsang.jpg',
  },
  {
    name: 'Six Senses Bhutan',
    valley: 'Thimphu · Punakha · Gangtey · Bumthang · Paro',
    tier: 'Wellness & Architecture',
    description: 'Palace-in-the-sky pavilions, flying farmhouse spas, and panoramic valley decks.',
    image: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140706/sacred-himalaya/place-dochula.jpg',
  },
  {
    name: 'COMO Uma Paro & Punakha',
    valley: 'Paro & Punakha',
    tier: 'Design & Holistic',
    description: 'Intimate hillside villas overlooking Paro valley and the terraced bend of the Mo Chhu.',
    image: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140710/sacred-himalaya/place-punakha.jpg',
  },
  {
    name: 'Pemako & Gangtey Lodge',
    valley: 'Thimphu · Punakha · Phobjikha',
    tier: 'Tented & Heritage',
    description: 'Luxury tented pool villas in Punakha and stone-hearth suites above the crane valley.',
    image: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140707/sacred-himalaya/place-phobjikha.jpg',
  },
];

export const FALLBACK_TOURS: Tour[] = [
  {
    id: 'skt-1',
    title: 'The Thunder Dragon Cultural Odyssey',
    slug: 'thunder-dragon-cultural-odyssey',
    tagline: 'Paro, Thimphu & Punakha in unhurried private luxury with Tiger’s Nest ascent.',
    description: 'An intimate 7-day immersion across western Bhutan’s sacred fortresses, cliffside monasteries, and riverside sanctuaries.',
    long_description: 'Designed for discerning first-time visitors to the Kingdom, this private journey pairs Bhutan’s iconic architectural marvels with quiet local encounters—private butter-lamp blessings, riverside picnics in Punakha, and a paced morning ascent to Taktsang Monastery.',
    hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140697/sacred-himalaya/tour-discover-bhutan.jpg',
    category: 'cultural',
    duration: 7,
    duration_nights: 6,
    price: 4250,
    show_price: true,
    altitude_range: '1,200m – 3,120m',
    difficulty_level: 'Moderate',
    best_season: ['Spring', 'Autumn', 'Winter'],
    highlights: [
      'Private sunrise ascent to Taktsang (Tiger’s Nest) Monastery',
      '108 Chortens at Dochula Pass with Himalayan panorama',
      'Private blessing ceremony at 7th-century Kyichu Lhakhang',
      'Punakha Dzong confluence & suspension bridge walk',
    ],
    included_items: [
      'Bhutan Sustainable Development Fee ($100/night) & Visa',
      '5-star heritage or luxury boutique accommodation',
      'Private late-model SUV with dedicated chauffeur & senior guide',
      'All gourmet meals, mineral water & monastery entrance fees',
    ],
    excluded_items: [
      'International flights into Paro (Drukair / Bhutan Airlines)',
      'Personal travel insurance & gratuities',
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Paro & Transfer to Thimphu', location: 'Paro → Thimphu (2,334m)', description: 'Touch down through Himalayan peaks into Paro. Meet your private guide and drive along the Paro and Wang Chhu rivers to the capital.', meals: 'Lunch, Dinner', accommodation: 'Pemako Thimphu / Boutique Suite' },
      { day: 2, title: 'Thimphu Living Heritage & Buddha Dordenma', location: 'Thimphu (2,334m)', description: 'Morning meditation overlook at Buddha Dordenma, followed by the National Textile Museum, Zorig Chusum craft school, and Tashichho Dzong.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Pemako Thimphu / Boutique Suite' },
      { day: 3, title: 'Dochula Pass (3,100m) to Subtropical Punakha', location: 'Thimphu → Punakha (1,200m)', description: 'Cross the 108 Druk Wangyal chortens at Dochula Pass, descending into warm Punakha valley for a walk through rice fields to Chimi Lhakhang.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'COMO Uma Punakha / Riverside Villa' },
      { day: 4, title: 'Punakha Dzong & Khamsum Yulley Ridge', location: 'Punakha (1,200m)', description: 'Hike to Khamsum Yulley Namgyal Chorten, enjoy a private riverside lunch, and explore the 17th-century Palace of Great Happiness.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'COMO Uma Punakha / Riverside Villa' },
      { day: 5, title: 'Return to Paro & Kyichu Lhakhang', location: 'Punakha → Paro (2,250m)', description: 'Scenic return over Dochula Pass to Paro Valley. Afternoon visit to Ta Dzong National Museum and ancient Kyichu Lhakhang.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Zhiwa Ling Heritage / COMO Uma Paro' },
      { day: 6, title: 'Taktsang (Tiger’s Nest) Monastery Ascent', location: 'Paro (3,120m)', description: 'Early morning guided hike through blue-pine forest to Guru Rinpoche’s cliffside sanctuary, followed by a traditional Bhutanese hot-stone bath.', meals: 'Breakfast, Lunch, Farewell Dinner', accommodation: 'Zhiwa Ling Heritage / COMO Uma Paro' },
      { day: 7, title: 'Departure from Paro International Airport', location: 'Paro (2,250m)', description: 'Private transfer to Paro airport for your onward Himalayan flight.', meals: 'Breakfast', accommodation: 'Departure' },
    ],
  },
  {
    id: 'skt-2',
    title: 'Druk Path High-Ridge & Heritage Immersion',
    slug: 'drukpath-trek-cultural-immersion-8-nights-9-days',
    tagline: 'Alpine lakes, yak pastures, and sacred monasteries linking Paro and Thimphu.',
    description: 'An 9-day luxury-supported ridge trek above 4,000 meters combined with restorative valley sanctuaries.',
    long_description: 'Traverse the historic high-altitude ridge between Paro and Thimphu with full expedition support—heated dining tents, gourmet camp cuisine, and panoramic views of Mount Jomolhari (7,326m).',
    hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140700/sacred-himalaya/tour-himalayan-trekking.jpg',
    category: 'trekking',
    duration: 9,
    duration_nights: 8,
    price: 5400,
    show_price: true,
    altitude_range: '2,250m – 4,210m',
    difficulty_level: 'Challenging',
    best_season: ['Spring', 'Autumn'],
    highlights: [
      'Camp beside glacial Jimilang Tsho & Simkotra lakes',
      'Clear-day views of Mt. Jomolhari & Gangkar Puensum',
      'Full private horseman, chef & alpine camp crew',
    ],
    itinerary: [
      { day: 1, title: 'Paro Arrival & Acclimatization Walk', location: 'Paro (2,250m)', description: 'Arrive in Paro and settle into your heritage lodge with a gentle afternoon valley walk.' },
      { day: 2, title: 'Paro to Jele Dzong', location: '3,480m', description: 'Begin the ridge ascent through apple orchards and pine forests to Jele Dzong.' },
      { day: 3, title: 'Jele Dzong to Jangchulakha', location: '3,770m', description: 'Walk along rhododendron ridges with sweeping views of the snow-capped Himalayas.' },
      { day: 4, title: 'Jangchulakha to Jimilang Tsho', location: '3,870m', description: 'Cross high pastures to camp beside the sacred trout-filled glacial lake.' },
    ],
  },
  {
    id: 'skt-3',
    title: 'Bumthang & Gangtey Spiritual Heartland',
    slug: 'bumthang-gangtey-spiritual-heartland',
    tagline: 'Journey deep into central Bhutan’s 7th-century temples and glacial crane valley.',
    description: 'A 10-day connoisseur’s expedition from Paro to Phobjikha and the four valleys of Bumthang.',
    long_description: 'Travel beyond the western valleys across Pele La and Yotong La passes into Bumthang—the cradle of Bhutanese Buddhism—with optional domestic flight return from Jakar to Paro.',
    hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140698/sacred-himalaya/tour-spiritual-journey.jpg',
    category: 'luxury',
    duration: 10,
    duration_nights: 9,
    price: 6850,
    show_price: true,
    altitude_range: '1,200m – 3,420m',
    difficulty_level: 'Easy to Moderate',
    best_season: ['Spring', 'Autumn', 'Winter'],
    highlights: [
      'Domestic flight option from Bumthang to Paro',
      'Gangtey Lodge & Black-necked Crane sanctuary',
      'Private visit to Kurjey Lhakhang & Mebar Tsho',
    ],
    itinerary: [
      { day: 1, title: 'Paro Arrival & Thimphu Drive', location: 'Thimphu', description: 'Welcome in Paro and scenic transfer to Thimphu.' },
      { day: 2, title: 'Cross Dochula to Punakha', location: 'Punakha', description: 'Explore Punakha Dzong and riverside suspension bridges.' },
      { day: 3, title: 'Ascend to Phobjikha Glacial Valley', location: 'Gangtey (3,000m)', description: 'Arrive in the serene winter home of the Black-necked Cranes.' },
    ],
  },
  {
    id: 'skt-4',
    title: 'Bhutan Cultural Splendors & Royal Heritage',
    slug: 'bhutan-cultural-splendors',
    tagline: 'Monastic fortresses, Dochula’s 108 chortens, and private artisan studio visits.',
    description: 'An 8-day architectural and culinary journey through western and central Bhutan.',
    hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140701/sacred-himalaya/tour-cultural-splendors.jpg',
    category: 'cultural',
    duration: 8,
    duration_nights: 7,
    price: 4650,
    show_price: true,
    altitude_range: '1,200m – 3,120m',
    difficulty_level: 'Easy to Moderate',
    best_season: ['Spring', 'Autumn'],
    highlights: ['Private textile & thangka masterclass', 'Dochula Pass sunrise', 'Punakha farmhouse dining'],
  },
  {
    id: 'skt-5',
    title: 'Paro & Thimphu Tshechu Festival Extravaganza',
    slug: 'bhutan-festival-tour-20262',
    tagline: 'VIP courtyard access to Bhutan’s sacred mask dances and dawn Thongdrel unfurling.',
    description: 'Timed to Bhutan’s grandest seasonal Tshechus with boutique heritage stays.',
    hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140702/sacred-himalaya/tour-festival-extravaganza.jpg',
    category: 'festival',
    duration: 8,
    duration_nights: 7,
    price: 4950,
    show_price: true,
    altitude_range: '1,200m – 3,120m',
    difficulty_level: 'Easy',
    best_season: ['Spring', 'Autumn'],
    highlights: ['Full-day Paro or Thimphu Tshechu access', 'Traditional Kira & Gho dressing', 'Taktsang Monastery hike'],
  },
  {
    id: 'skt-6',
    title: 'Nature’s Paradise & Black-Necked Crane Sanctuary',
    slug: 'natures-paradise-bhutan',
    tagline: 'Glacial valleys, subtropical riverine forests, and Royal Manas foothills.',
    description: 'A 9-day ecological & birding expedition across Bhutan’s carbon-negative wilderness.',
    hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140699/sacred-himalaya/tour-natures-paradise.jpg',
    category: 'cultural',
    duration: 9,
    duration_nights: 8,
    price: 5100,
    show_price: true,
    altitude_range: '200m – 3,100m',
    difficulty_level: 'Moderate',
    best_season: ['Winter', 'Spring'],
    highlights: ['Phobjikha Crane Observation Center', 'Pele La high-pass wildlife', 'Botanical forest walks'],
  },
  {
    id: 'skt-7',
    title: 'Himalayan Wellness & Hot-Stone Sanctuary Retreat',
    slug: 'bhutan-wellness-retreat',
    tagline: 'Restorative Sowa Rigpa therapies, forest meditation, and Aman / Six Senses spas.',
    description: 'A 6-day slow-luxury wellness reset across Paro and Punakha.',
    hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140703/sacred-himalaya/tour-wellness-retreat.jpg',
    category: 'luxury',
    duration: 6,
    duration_nights: 5,
    price: 5900,
    show_price: true,
    altitude_range: '1,200m – 3,120m',
    difficulty_level: 'Easy',
    best_season: ['Year-round'],
    highlights: ['Traditional Menchu hot-stone baths', 'Private monk-led breathwork', 'Organic farm-to-table cuisine'],
  },
];

export const FALLBACK_TESTIMONIALS = [
  {
    id: 't1',
    name: 'Dr. Eleanor Vance & Julian Vance',
    location: 'Zurich, Switzerland',
    rating: 5,
    text: 'Sacred Kingdom Travel choreographed every detail—from our private monastery blessing in Paro to our riverside suite in Punakha. Truly unforgettable.',
  },
  {
    id: 't2',
    name: 'Marcus Sterling',
    location: 'London, United Kingdom',
    rating: 5,
    text: 'Kinzang and his team possess access and warmth no international aggregator can match. Our guide made every dzong come alive.',
  },
  {
    id: 't3',
    name: 'Aiko Takahashi',
    location: 'Tokyo, Japan',
    rating: 5,
    text: 'Seamless Drukair ticketing, immaculate SUV, and the most serene 10 days through Bumthang and Gangtey. Quiet luxury at its finest.',
  },
];

export const FALLBACK_BLOG_POSTS: BlogPost[] = [
  {
    id: 'b1',
    title: 'Understanding Bhutan’s Sustainable Development Fee & Visa',
    slug: 'understanding-bhutan-sdf-and-visa',
    category: 'Travel Intelligence',
    excerpt: 'Everything international travelers need to know about the $100/night SDF, e-Visa timelines, and private lodge pairings.',
    featured_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140705/sacred-himalaya/place-buddha.jpg',
    reading_time: 5,
  },
  {
    id: 'b2',
    title: 'A Connoisseur’s Guide to Paro & Thimphu Tshechus',
    slug: 'connoisseur-guide-paro-thimphu-tshechu',
    category: 'Sacred Festivals',
    excerpt: 'When to travel, what to wear, and how to experience sacred mask dances with respectful local insight.',
    featured_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140694/sacred-himalaya/theme-festivals.jpg',
    reading_time: 6,
  },
  {
    id: 'b3',
    title: 'Five-Star Sanctuaries: Comparing Amankora, Six Senses & COMO Uma',
    slug: 'comparing-amankora-six-senses-como-uma',
    category: 'Luxury Stays',
    excerpt: 'How to combine Bhutan’s premier architectural lodges across western and central valleys.',
    featured_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140703/sacred-himalaya/tour-wellness-retreat.jpg',
    reading_time: 7,
  },
];
