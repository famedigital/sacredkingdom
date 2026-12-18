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
      'Clear-day views of Mt. Jomolhari (7,326m) & Gangkar Puensum',
      'Private horseman, alpine chef & heated dining tent crew',
      'Taktsang Monastery & Punakha Dzong heritage finale',
    ],
    included_items: [
      'Bhutan Sustainable Development Fee ($100/night) & Visa',
      'Private luxury expedition camp with heated dining tent & chef',
      '5-star heritage lodges in Paro & Thimphu before/after trek',
      'Licensed trekking leader, pack ponies, horsemen & private SUV',
    ],
    excluded_items: [
      'International flights into Paro (Drukair / Bhutan Airlines)',
      'Personal sleeping bag (available for rent) & travel insurance',
    ],
    itinerary: [
      { day: 1, title: 'Paro Arrival & Acclimatization Walk', location: 'Paro (2,250m)', description: 'Touch down in Paro Valley. Settle into your heritage lodge with an afternoon walk to Rinpung Dzong.', meals: 'Lunch, Dinner', accommodation: 'Zhiwa Ling Heritage, Paro' },
      { day: 2, title: 'Paro to Jele Dzong Ridge', location: '3,480m', description: 'Ascend through apple orchards and blue-pine forest to camp beneath the ancient Jele Dzong.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Luxury Alpine Camp' },
      { day: 3, title: 'Jele Dzong to Jangchulakha', location: '3,770m', description: 'Traverse rhododendron ridges with sweeping panoramas of Mount Jomolhari.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Luxury Alpine Camp' },
      { day: 4, title: 'Jangchulakha to Jimilang Tsho', location: '3,870m', description: 'Cross high yak pastures to camp beside the sacred trout-filled glacial lake.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Luxury Alpine Camp' },
      { day: 5, title: 'Jimilang Tsho to Simkotra Lake', location: '4,110m', description: 'Walk beneath dwarf rhododendrons past Janetsho Lake to high alpine Simkotra.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Luxury Alpine Camp' },
      { day: 6, title: 'Simkotra to Phajoding & Thimphu Descent', location: 'Thimphu (2,334m)', description: 'Cross Phume La pass (4,210m) and descend past Phajoding Monastery into Thimphu.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Pemako Thimphu' },
      { day: 7, title: 'Thimphu to Punakha via Dochula Pass', location: 'Punakha (1,200m)', description: 'Cross 108 chortens at Dochula Pass into warm Punakha Valley.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'COMO Uma Punakha' },
      { day: 8, title: 'Taktsang (Tiger’s Nest) Monastery Hike', location: 'Paro (3,120m)', description: 'Morning ascent to Tiger’s Nest followed by a restorative traditional hot-stone bath.', meals: 'Breakfast, Lunch, Farewell Dinner', accommodation: 'COMO Uma Paro' },
      { day: 9, title: 'Departure from Paro International Airport', location: 'Paro (2,250m)', description: 'Private transfer to Paro airport for your onward flight.', meals: 'Breakfast', accommodation: 'Departure' },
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
      'Domestic flight option from Bumthang (Jakar) to Paro',
      'Gangtey Lodge & Black-necked Crane sanctuary',
      'Private visit to 7th-century Jambay & Kurjey Lhakhangs',
      'Mebar Tsho (Burning Lake) & Trongsa Dzong',
    ],
    included_items: [
      'Bhutan Sustainable Development Fee ($100/night) & Visa',
      '5-star luxury lodges (Gangtey Lodge, Six Senses / Amankora / Heritage)',
      'Private SUV, senior cultural scholar guide & all meals',
      'All domestic permits and monastery entry fees',
    ],
    excluded_items: [
      'International flights into Paro (PBH)',
      'Optional domestic flight Jakar–Paro (quoted at airline tariff)',
    ],
    itinerary: [
      { day: 1, title: 'Paro Arrival & Thimphu Drive', location: 'Thimphu (2,334m)', description: 'Welcome in Paro and scenic river-valley transfer to the capital.', meals: 'Lunch, Dinner', accommodation: 'Six Senses / Pemako Thimphu' },
      { day: 2, title: 'Thimphu Monasteries & Craft Heritage', location: 'Thimphu (2,334m)', description: 'Buddha Dordenma, Textile Museum, and private audience at Tashichho Dzong.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Six Senses / Pemako Thimphu' },
      { day: 3, title: 'Dochula Pass to Punakha Valley', location: 'Punakha (1,200m)', description: 'Cross Dochula’s 108 chortens into subtropical Punakha.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'COMO Uma Punakha' },
      { day: 4, title: 'Ascend to Phobjikha Glacial Valley', location: 'Gangtey (3,000m)', description: 'Arrive in the serene winter sanctuary of the Black-necked Cranes.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Gangtey Lodge' },
      { day: 5, title: 'Gangtey Nature Trail & Trongsa Fortress', location: 'Trongsa (2,200m)', description: 'Walk the pine-fringed crane marsh and cross Pele La Pass to Trongsa Dzong.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Willing Resort / Heritage Suite' },
      { day: 6, title: 'Cross Yotong La into Bumthang Heartland', location: 'Bumthang (2,800m)', description: 'Enter Bhutan’s spiritual cradle across Chhumey yathra weaving villages.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Amankora Bumthang / Swiss Guest House' },
      { day: 7, title: 'Sacred Temples of Jakar & Mebar Tsho', location: 'Bumthang (2,800m)', description: 'Explore 7th-century Jambay Lhakhang, Kurjey Lhakhang, and the Burning Lake.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Amankora Bumthang / Swiss Guest House' },
      { day: 8, title: 'Tang Valley & Ogyen Choling Manor', location: 'Bumthang (2,900m)', description: 'Private visit to ancestral Ogyen Choling noble manor and museum.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Amankora Bumthang / Swiss Guest House' },
      { day: 9, title: 'Fly Bumthang to Paro & Tiger’s Nest View', location: 'Paro (2,250m)', description: 'Short scenic flight back to Paro Valley for farewell dinner and hot-stone bath.', meals: 'Breakfast, Lunch, Farewell Dinner', accommodation: 'Zhiwa Ling Heritage, Paro' },
      { day: 10, title: 'Departure from Paro International Airport', location: 'Paro (2,250m)', description: 'Private airport transfer for onward flight.', meals: 'Breakfast', accommodation: 'Departure' },
    ],
  },
  {
    id: 'skt-4',
    title: 'Bhutan Cultural Splendors & Royal Heritage',
    slug: 'bhutan-cultural-splendors',
    tagline: 'Monastic fortresses, Dochula’s 108 chortens, and private artisan studio visits.',
    description: 'An 8-day architectural and culinary journey through western and central Bhutan.',
    long_description: 'Curated for architecture, textile, and culinary connoisseurs—combining Punakha’s 17th-century dzongs, Thimphu’s royal craft ateliers, and Paro’s sacred cliffside temples.',
    hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140701/sacred-himalaya/tour-cultural-splendors.jpg',
    category: 'cultural',
    duration: 8,
    duration_nights: 7,
    price: 4650,
    show_price: true,
    altitude_range: '1,200m – 3,120m',
    difficulty_level: 'Easy to Moderate',
    best_season: ['Spring', 'Autumn'],
    highlights: ['Private textile & thangka masterclass', 'Dochula Pass sunrise', 'Punakha farmhouse dining', 'Taktsang Monastery hike'],
    included_items: ['Bhutan SDF ($100/night) & e-Visa', 'Luxury boutique hotels', 'Private SUV, chauffeur & cultural guide', 'All meals & entry permits'],
    excluded_items: ['International flights to Paro', 'Travel insurance & gratuities'],
    itinerary: [
      { day: 1, title: 'Paro Arrival & Thimphu Drive', location: 'Thimphu', description: 'Meet your guide at Paro Airport and transfer to Thimphu.', meals: 'Lunch, Dinner', accommodation: 'Boutique Heritage Hotel' },
      { day: 2, title: 'Royal Textile Academy & Thangka Atelier', location: 'Thimphu', description: 'Private studio visits with Bhutan’s master weavers and painters.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Boutique Heritage Hotel' },
      { day: 3, title: 'Dochula Sunrise & Punakha Dzong', location: 'Punakha', description: 'Cross Dochula Pass and explore the Palace of Great Happiness.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Riverside Sanctuary' },
      { day: 4, title: 'Punakha Farmhouse & Chimi Lhakhang', location: 'Punakha', description: 'Walk through terraced paddies for a private traditional lunch.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Riverside Sanctuary' },
      { day: 5, title: 'Wangdue & Return to Paro', location: 'Paro', description: 'Cross back over Dochula Pass into Paro Valley.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Paro Heritage Lodge' },
      { day: 6, title: 'Haa Valley Day Excursion via Chele La', location: 'Haa (3,988m)', description: 'Drive Bhutan’s highest motorable pass into untouched Haa Valley.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Paro Heritage Lodge' },
      { day: 7, title: 'Taktsang (Tiger’s Nest) Ascent', location: 'Paro (3,120m)', description: 'Guided morning hike to Tiger’s Nest and farewell dinner.', meals: 'Breakfast, Lunch, Farewell Dinner', accommodation: 'Paro Heritage Lodge' },
      { day: 8, title: 'Departure from Paro', location: 'Paro', description: 'Private transfer to Paro International Airport.', meals: 'Breakfast', accommodation: 'Departure' },
    ],
  },
  {
    id: 'skt-5',
    title: 'Paro & Thimphu Tshechu Festival Extravaganza',
    slug: 'bhutan-festival-tour-20262',
    tagline: 'VIP courtyard access to Bhutan’s sacred mask dances and dawn Thongdrel unfurling.',
    description: 'Timed to Bhutan’s grandest seasonal Tshechus with boutique heritage stays.',
    long_description: 'Experience the spiritual electricity of Bhutan’s sacred Tshechu festivals—witnessing centuries-old Cham mask dances inside Rinpung Dzong or Tashichho Dzong alongside traditional Bhutanese hospitality.',
    hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140702/sacred-himalaya/tour-festival-extravaganza.jpg',
    category: 'festival',
    duration: 8,
    duration_nights: 7,
    price: 4950,
    show_price: true,
    altitude_range: '1,200m – 3,120m',
    difficulty_level: 'Easy',
    best_season: ['Spring', 'Autumn'],
    highlights: ['Full-day Paro or Thimphu Tshechu access', 'Traditional Kira & Gho dressing', 'Taktsang Monastery hike', 'Punakha Dzong'],
    included_items: ['Bhutan SDF ($100/night) & e-Visa', 'Reserved festival-season rooms', 'Private SUV & festival specialist guide', 'All meals & permits'],
    excluded_items: ['International flights to Paro', 'Personal expenses & insurance'],
    itinerary: [
      { day: 1, title: 'Arrival in Paro & Festival Briefing', location: 'Paro', description: 'Touch down in Paro and prepare for the festival.', meals: 'Lunch, Dinner', accommodation: 'Paro Heritage Lodge' },
      { day: 2, title: 'Tshechu Opening Ceremonies', location: 'Paro / Thimphu', description: 'Full day witnessing sacred Cham mask dances in the dzong courtyard.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Heritage Hotel' },
      { day: 3, title: 'Dawn Thongdrel Unfurling & Blessings', location: 'Paro / Thimphu', description: 'Pre-dawn viewing of the giant silk Thongdrel tapestry.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Heritage Hotel' },
      { day: 4, title: 'Dochula Pass to Punakha', location: 'Punakha', description: 'Scenic drive across Dochula’s 108 chortens.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Punakha Riverside Lodge' },
      { day: 5, title: 'Punakha Dzong & Khamsum Yulley', location: 'Punakha', description: 'Morning ridge walk and riverside picnic.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Punakha Riverside Lodge' },
      { day: 6, title: 'Return to Paro & National Museum', location: 'Paro', description: 'Visit Ta Dzong and 7th-century Kyichu Lhakhang.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Paro Heritage Lodge' },
      { day: 7, title: 'Taktsang (Tiger’s Nest) Monastery', location: 'Paro (3,120m)', description: 'Morning pilgrimage to Tiger’s Nest.', meals: 'Breakfast, Lunch, Farewell Dinner', accommodation: 'Paro Heritage Lodge' },
      { day: 8, title: 'Departure from Paro', location: 'Paro', description: 'Private airport transfer.', meals: 'Breakfast', accommodation: 'Departure' },
    ],
  },
  {
    id: 'skt-6',
    title: 'Nature’s Paradise & Black-Necked Crane Sanctuary',
    slug: 'natures-paradise-bhutan',
    tagline: 'Glacial valleys, subtropical riverine forests, and Royal Manas foothills.',
    description: 'A 9-day ecological & birding expedition across Bhutan’s carbon-negative wilderness.',
    long_description: 'Designed for nature lovers, photographers, and birders—exploring Bhutan’s protected biological corridors from Phobjikha’s crane marshes to Jigme Dorji and Royal Manas habitats.',
    hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140699/sacred-himalaya/tour-natures-paradise.jpg',
    category: 'cultural',
    duration: 9,
    duration_nights: 8,
    price: 5100,
    show_price: true,
    altitude_range: '200m – 3,100m',
    difficulty_level: 'Moderate',
    best_season: ['Winter', 'Spring'],
    highlights: ['Phobjikha Crane Observation Center', 'Pele La high-pass wildlife', 'Botanical forest walks', 'Punakha river habitats'],
    included_items: ['Bhutan SDF ($100/night) & e-Visa', 'Eco-luxury lodges & nature guides', 'Private 4x4 SUV & all meals', 'National park permits'],
    excluded_items: ['International flights to Paro', 'Optics/camera gear & insurance'],
    itinerary: [
      { day: 1, title: 'Paro Arrival & Riverbirding', location: 'Paro', description: 'Arrive in Paro and spot Ibisbill along the Pa Chhu.', meals: 'Lunch, Dinner', accommodation: 'Paro Lodge' },
      { day: 2, title: 'Chele La Alpine Flora & Pheasants', location: 'Paro (3,988m)', description: 'Dawn drive to Chele La for Himalayan Monal and Blood Pheasant.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Paro Lodge' },
      { day: 3, title: 'Thimphu Botanical Gardens & Motithang', location: 'Thimphu', description: 'Visit Takin Reserve and Royal Botanical Park at Lamperi.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Thimphu Suite' },
      { day: 4, title: 'Punakha Subtropical Valley', location: 'Punakha', description: 'Descend to Mo Chhu river for White-bellied Heron habitat.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Punakha Lodge' },
      { day: 5, title: 'Phobjikha Glacial Valley', location: 'Gangtey (3,000m)', description: 'Arrive in the Black-necked Crane winter sanctuary.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Gangtey Lodge' },
      { day: 6, title: 'Crane Marsh Trail & Monastery', location: 'Gangtey', description: 'Full-day nature walk and crane observation hides.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Gangtey Lodge' },
      { day: 7, title: 'Return to Paro via Dochula', location: 'Paro', description: 'Scenic cross-country return to Paro.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'Paro Lodge' },
      { day: 8, title: 'Taktsang Forest Trail', location: 'Paro (3,120m)', description: 'Hike to Tiger’s Nest through old-growth pine.', meals: 'Breakfast, Lunch, Farewell Dinner', accommodation: 'Paro Lodge' },
      { day: 9, title: 'Departure from Paro', location: 'Paro', description: 'Private airport transfer.', meals: 'Breakfast', accommodation: 'Departure' },
    ],
  },
  {
    id: 'skt-7',
    title: 'Himalayan Wellness & Hot-Stone Sanctuary Retreat',
    slug: 'bhutan-wellness-retreat',
    tagline: 'Restorative Sowa Rigpa therapies, forest meditation, and Aman / Six Senses spas.',
    description: 'A 6-day slow-luxury wellness reset across Paro and Punakha.',
    long_description: 'An unhurried restorative journey combining Bhutanese Sowa Rigpa traditional medicine, river-stone menchu baths, private monk-led mindfulness, and organic farm-to-table dining.',
    hero_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140703/sacred-himalaya/tour-wellness-retreat.jpg',
    category: 'luxury',
    duration: 6,
    duration_nights: 5,
    price: 5900,
    show_price: true,
    altitude_range: '1,200m – 3,120m',
    difficulty_level: 'Easy',
    best_season: ['Year-round'],
    highlights: ['Traditional Menchu hot-stone baths', 'Private monk-led breathwork', 'Organic farm-to-table cuisine', '5-star spa suites'],
    included_items: ['Bhutan SDF ($100/night) & e-Visa', '5-star wellness suites', 'Two curated spa/hot-stone rituals', 'Private SUV & wellness host'],
    excluded_items: ['International flights to Paro', 'Additional private spa treatments'],
    itinerary: [
      { day: 1, title: 'Paro Arrival & Forest Arrival Ritual', location: 'Paro', description: 'Touch down in Paro and unwind with herbal tea and sound healing.', meals: 'Lunch, Dinner', accommodation: 'COMO Uma / Amankora Paro' },
      { day: 2, title: 'Dochula Meditation & Punakha Descent', location: 'Punakha', description: 'Morning breathwork at Dochula Pass followed by riverside check-in.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'COMO Uma / Six Senses Punakha' },
      { day: 3, title: 'Sowa Rigpa Consultation & Hot-Stone Bath', location: 'Punakha', description: 'Traditional wellness consultation and mineral river-stone bath.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'COMO Uma / Six Senses Punakha' },
      { day: 4, title: 'Return to Paro & Butter-Lamp Blessing', location: 'Paro', description: 'Private blessing at Kyichu Lhakhang and sunset yoga.', meals: 'Breakfast, Lunch, Dinner', accommodation: 'COMO Uma / Amankora Paro' },
      { day: 5, title: 'Mindful Ascent to Tiger’s Nest', location: 'Paro (3,120m)', description: 'Paced morning hike to Taktsang with restorative spa finale.', meals: 'Breakfast, Lunch, Farewell Dinner', accommodation: 'COMO Uma / Amankora Paro' },
      { day: 6, title: 'Departure from Paro', location: 'Paro', description: 'Private airport transfer.', meals: 'Breakfast', accommodation: 'Departure' },
    ],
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
    title: 'The Ultimate Guide to Visiting Tiger’s Nest Monastery',
    slug: 'ultimate-guide-tigers-nest-monastery',
    category: 'Travel Guide',
    author_name: 'Kinzang Coth',
    reading_time: 7,
    published_at: '2026-03-15',
    excerpt: 'Perched at 3,120 meters on a sheer granite cliff, Taktsang Palphug Monastery is Bhutan’s most sacred pilgrimage—here is how to ascend in quiet comfort.',
    featured_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140704/sacred-himalaya/place-taktsang.jpg',
    content: `## History & Sacred Legend

Perched on a cliff face at **3,120 meters** above Paro Valley, Taktsang Palphug Monastery—known worldwide as Tiger’s Nest—dates back to the 8th century when Guru Rinpoche flew to this meditation cave on the back of a tigress.

## Preparing for Your Ascent

- **Best Time to Visit:** Spring (March–May) and Autumn (September–November) offer crystal skies and comfortable morning temperatures.
- **What to Bring:** Sturdy trail shoes, breathable layers, water, and modest attire (shoulders and knees covered inside temples).
- **The Hike:** Allow 2–3 hours ascending through blue-pine forest with a tea stop at the mid-way viewpoint overlooking the cliffside shrines.

## Sacred Etiquette

Cameras and phones are stored before entering the inner sanctuaries. Remove shoes at temple thresholds, maintain quiet reverence, and allow your Sacred Kingdom guide to arrange a private butter-lamp offering.`,
  },
  {
    id: 'b2',
    title: 'Bhutan in Spring: Rhododendrons & Sacred Tshechus',
    slug: 'bhutan-spring-season-guide',
    category: 'Seasonal',
    author_name: 'Tshering Dorji',
    reading_time: 6,
    published_at: '2026-02-20',
    excerpt: 'When Himalayan valleys burst into crimson rhododendrons and Paro Tshechu unfurls its giant silk Thongdrel.',
    featured_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140707/sacred-himalaya/place-phobjikha.jpg',
    content: `## A Kingdom in Bloom

From March to May, Bhutan’s high passes—including **Dochula (3,100m)** and **Chele La (3,988m)**—explode with wild rhododendrons, magnolias, and Himalayan orchids.

## Spring Festival Highlights

- **Punakha Drubchen & Tshechu:** Dramatic 17th-century militia reenactments beside the emerald Pho Chhu river.
- **Paro Tshechu:** Five days of sacred mask dances culminating in the dawn unfurling of the giant silk Thongdrel.

## Recommended Spring Routes

Pair Paro, Thimphu, and Punakha with the Druk Path ridge trek or an overnight in Phobjikha before the Black-necked Cranes migrate north.`,
  },
  {
    id: 'b3',
    title: 'Understanding Gross National Happiness & High-Value Tourism',
    slug: 'understanding-gross-national-happiness-bhutan',
    category: 'Culture',
    author_name: 'Kinzang Coth',
    reading_time: 6,
    published_at: '2026-01-10',
    excerpt: 'Explore Bhutan’s constitutional philosophy that prioritizes wellbeing, 70% forest cover, and cultural preservation over mass tourism.',
    featured_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140705/sacred-himalaya/place-buddha.jpg',
    content: `## The Four Pillars of GNH

Articulated by the Fourth Druk Gyalpo in the 1970s, Gross National Happiness guides every policy in Bhutan across four pillars: sustainable socio-economic development, environmental conservation, cultural preservation, and good governance.

## Why Bhutan Remains Carbon-Negative

Bhutan’s constitution mandates at least 60% forest cover for all time—currently exceeding **70%**. The Sustainable Development Fee ($100/night) directly funds free healthcare, education, and carbon-negative conservation.`,
  },
  {
    id: 'b4',
    title: 'A Connoisseur’s Guide to Bhutanese Cuisine',
    slug: 'beginners-guide-bhutanese-cuisine',
    category: 'Food & Culture',
    author_name: 'Sonam Choden',
    reading_time: 5,
    published_at: '2025-12-05',
    excerpt: 'From fiery Ema Datshi and nutty Paro red rice to warm Suja butter tea and farmhouse dining.',
    featured_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140706/sacred-himalaya/place-dochula.jpg',
    content: `## Ema Datshi & Red Rice

Bhutan’s national dish pairs fresh green or dried red chilies with artisanal farmhouse cheese (*datshi*), served alongside nutty Paro valley red rice.

## Must-Try Specialties

- **Momos:** Hand-folded Tibetan-Bhutanese dumplings stuffed with cheese, greens, or spiced beef.
- **Kewa Datshi:** Comforting potato and cheese stew—ideal for milder palates.
- **Suja & Ara:** Traditional salted butter tea and warm artisanal grain spirit offered at village welcomes.`,
  },
  {
    id: 'b5',
    title: 'Understanding Bhutan’s Sustainable Development Fee & Visa',
    slug: 'understanding-bhutan-sdf-and-visa',
    category: 'Travel Intelligence',
    author_name: 'Kinzang Coth',
    reading_time: 5,
    published_at: '2026-04-02',
    excerpt: 'Everything international travelers need to know about the $100/night SDF, e-Visa timelines, and private lodge pairings.',
    featured_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140710/sacred-himalaya/place-punakha.jpg',
    content: `## How the SDF & Visa Work

Every international visitor contributes **USD 100 per night** toward Bhutan’s Sustainable Development Fee alongside a one-time **USD 40 e-Visa fee**. Sacred Kingdom Travel processes all clearances directly with the Department of Tourism once your itinerary and passport copy are confirmed.

## Drukair & Bhutan Airlines

Flights into Paro (PBH) operate from Bangkok, Singapore, New Delhi, Kathmandu, and Dubai. We coordinate your aviation tickets alongside your visa so arrival is effortless.`,
  },
  {
    id: 'b6',
    title: 'A Connoisseur’s Guide to Paro & Thimphu Tshechus',
    slug: 'connoisseur-guide-paro-thimphu-tshechu',
    category: 'Sacred Festivals',
    author_name: 'Tshering Dorji',
    reading_time: 6,
    published_at: '2026-05-14',
    excerpt: 'When to travel, what to wear, and how to experience sacred mask dances with respectful local insight.',
    featured_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140694/sacred-himalaya/theme-festivals.jpg',
    content: `## Why Tshechus Matter

Tshechus are living 17th-century spiritual dramas performed by monks and lay communities inside fortress courtyards. Attending a Tshechu is believed to bestow blessings and cleanse negative karma.

## Booking Windows

Because Bhutan’s flagship lodges and Drukair seats sell out 6–9 months ahead for Paro (Spring) and Thimphu (Autumn) Tshechus, early reservation is essential.`,
  },
  {
    id: 'b7',
    title: 'Five-Star Sanctuaries: Comparing Amankora, Six Senses & COMO Uma',
    slug: 'comparing-amankora-six-senses-como-uma',
    category: 'Luxury Stays',
    author_name: 'Kinzang Coth',
    reading_time: 7,
    published_at: '2026-06-18',
    excerpt: 'How to combine Bhutan’s premier architectural lodges across western and central valleys.',
    featured_image_url: 'https://res.cloudinary.com/hqxti5zm/image/upload/v1787140703/sacred-himalaya/tour-wellness-retreat.jpg',
    content: `## Amankora vs. Six Senses vs. COMO Uma

Bhutan offers one of Asia’s most extraordinary collections of multi-valley luxury circuits. **Amankora** excels in serene rammed-earth minimalism; **Six Senses Bhutan** offers dramatic sky-palace architecture and holistic wellness; **COMO Uma** pairs intimate villas with award-winning cuisine.

## Tailored Circuits

Our directors frequently blend properties—pairing Six Senses Thimphu with COMO Uma Punakha and Gangtey Lodge—to match each valley’s distinct character.`,
  },
];
