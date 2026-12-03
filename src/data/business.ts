export interface MenuItem {
  id: string;
  name: string;
  balkanSubtitle: string;
  category: 'Signature Grill' | 'Sides & Relishes' | 'Drinks & Coffee' | 'Share Packs';
  priceCents: number;
  description: string;
  badges: string[];
  dietary: ('Vegetarian' | 'Spicy' | 'House-Made' | '18+ Dine-in')[];
  customizable: boolean;
  prepWeight: number;
  image?: string;
}

export interface Addon {
  id: string;
  name: string;
  priceCents: number;
}

export interface TradingHour {
  dayIndex: number; // 0 = Sun, 1 = Mon ... 6 = Sat
  dayName: string;
  shortName: string;
  openHour: number | null;
  openMin: number;
  closeHour: number | null;
  closeMin: number;
  label: string;
}

export interface CateringTier {
  id: number;
  name: string;
  tagline: string;
  pricePerPersonCents: number;
  includes: string[];
}

export interface ReviewItem {
  author: string;
  source: string;
  rating: number;
  quote: string;
}

export const BUSINESS = {
  name: 'The Ćevapi Project',
  founder: 'Goran Kapetanovic',
  tagline: "Melbourne's Bosnian Charcoal Grill & Wood-Fired Somun House",
  address: '15 Dhanga Djeembana Walk, Melbourne VIC 3000',
  precinct: 'Queen Victoria Market · Melbourne CBD',
  plusCode: '5XR5+RG Melbourne, Victoria',
  email: 'cevapi@thecevapiproject.com.au',
  instagramHandle: '@thecevapiproject',
  instagramUrl: 'https://www.instagram.com/thecevapiproject',
  uberEatsUrl: 'https://www.ubereats.com/au/store/the-cevapi-project/search?q=The%20Cevapi%20Project',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=15+Dhanga+Djeembana+Walk+Melbourne+VIC+3000',
  rating: 4.7,
  reviewCount: 454,
  priceBand: 'A$20–40 per person',
  lat: -37.8079,
  lng: 144.9567,
} as const;

export const TRADING_HOURS: TradingHour[] = [
  { dayIndex: 1, dayName: 'Monday', shortName: 'Mon', openHour: null, openMin: 0, closeHour: null, closeMin: 0, label: 'Closed' },
  { dayIndex: 2, dayName: 'Tuesday', shortName: 'Tue', openHour: 7, openMin: 0, closeHour: 16, closeMin: 0, label: '7:00 AM – 4:00 PM' },
  { dayIndex: 3, dayName: 'Wednesday', shortName: 'Wed', openHour: null, openMin: 0, closeHour: null, closeMin: 0, label: 'Closed' },
  { dayIndex: 4, dayName: 'Thursday', shortName: 'Thu', openHour: 7, openMin: 0, closeHour: 16, closeMin: 0, label: '7:00 AM – 4:00 PM' },
  { dayIndex: 5, dayName: 'Friday', shortName: 'Fri', openHour: 7, openMin: 0, closeHour: 16, closeMin: 0, label: '7:00 AM – 4:00 PM' },
  { dayIndex: 6, dayName: 'Saturday', shortName: 'Sat', openHour: 7, openMin: 0, closeHour: 20, closeMin: 0, label: '7:00 AM – 8:00 PM' },
  { dayIndex: 0, dayName: 'Sunday', shortName: 'Sun', openHour: 10, openMin: 0, closeHour: 16, closeMin: 0, label: '10:00 AM – 4:00 PM' },
];

export const MENU_ADDONS: Addon[] = [
  { id: 'extra-kajmak', name: 'Extra House Kajmak', priceCents: 350 },
  { id: 'extra-ajvar', name: 'Extra Smoked Ajvar', priceCents: 250 },
  { id: 'charred-chilli', name: 'Charred Green Chilli', priceCents: 150 },
  { id: 'extra-onions', name: 'Extra Crisp White Onion', priceCents: 0 },
  { id: 'soaked-somun', name: 'Somun Soaked in Secret Juice', priceCents: 0 },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'origigi',
    name: 'Origigi',
    balkanSubtitle: '10-Piece Sarajevo Ćevapi',
    category: 'Signature Grill',
    priceCents: 2800,
    description:
      'Ten hand-rolled skinless Balkan beef sausages kissed by hardwood charcoal, tucked inside blistered wood-fired somun bread with raw white onions and velvety cultured kajmak.',
    badges: ['Signature', 'Bestseller'],
    dietary: ['House-Made'],
    customizable: true,
    prepWeight: 1,
    image: 'images/hero-cevapi-real.jpg',
  },
  {
    id: 'chimbi',
    name: 'Chimbi',
    balkanSubtitle: 'Clay-Pot Baked Beef & Eggs',
    category: 'Signature Grill',
    priceCents: 2880,
    description:
      'Goran’s soulful clay-pot classic: spiced minced beef simmered in a terracotta pot with house capsicum ajvar and finished with two glossy poached organic eggs and torn warm somun.',
    badges: ['Chef Special'],
    dietary: ['House-Made'],
    customizable: true,
    prepWeight: 1,
    image: 'images/chimbi-real.jpg',
  },
  {
    id: 'the-boys',
    name: 'The Boys',
    balkanSubtitle: 'Smoked Beef Sausages & Somun',
    category: 'Signature Grill',
    priceCents: 2520,
    description:
      'Four coarse-cut house-made Balkan beef sausages seared over white-hot coals, folded into warm puffed artisan somun with sweet diced onions and grill juice.',
    badges: ['Charcoal Grill'],
    dietary: ['House-Made'],
    customizable: true,
    prepWeight: 1,
    image: 'images/berkel-somun-real.jpg',
  },
  {
    id: 'hottie-pljeskavica',
    name: 'Hottie Pljeskavica',
    balkanSubtitle: 'Stuffed Balkan Chilli Patty',
    category: 'Signature Grill',
    priceCents: 2750,
    description:
      'Char-crusted spiced Balkan beef patty stuffed with melted house-made white cheese and crushed paprika heat inside steamed wood-fired lepinja.',
    badges: ['Spicy', 'Crowd Favourite'],
    dietary: ['Spicy', 'House-Made'],
    customizable: true,
    prepWeight: 1,
  },
  {
    id: 'mother-in-law',
    name: 'Mother in Law',
    balkanSubtitle: 'Cured Smoked Beef & House Cheese',
    category: 'Signature Grill',
    priceCents: 2400,
    description:
      'Paper-thin Balkan cured smoked beef (suho meso style) layered generously with cultured house cheese inside blistered charcoal-warmed lepinja flatbread.',
    badges: ['Deli Craft'],
    dietary: ['House-Made'],
    customizable: true,
    prepWeight: 1,
    image: 'images/suho-meso-real.jpg',
  },
  {
    id: 'red-pogaccia',
    name: 'Red Pogaccia',
    balkanSubtitle: 'Morning Egg, Cheese & Secret Juice',
    category: 'Signature Grill',
    priceCents: 2400,
    description:
      'Queen Vic Market morning ritual: soft organic egg, fresh cultured house cheese, house hoopla sauce and secret roast meat reduction inside pillowy wood-fired somun.',
    badges: ['Vegetarian', 'Morning Favourite'],
    dietary: ['Vegetarian', 'House-Made'],
    customizable: true,
    prepWeight: 1,
  },
  {
    id: 'incident-combo',
    name: 'Incident Combo Pack',
    balkanSubtitle: 'Feast Box for Two + Sides & Relishes',
    category: 'Share Packs',
    priceCents: 5400,
    description:
      'Full table spread built to share: double serving of charcoal-grilled ćevapi inside two steaming wood-fired somun flatbreads, triple-cooked chips, house kajmak and roasted ajvar.',
    badges: ['Best Value', 'Share Box'],
    dietary: ['House-Made'],
    customizable: true,
    prepWeight: 2,
    image: 'images/feast-spread-real.jpg',
  },
  {
    id: 'burek-buraz',
    name: 'Burek Buraz (Spiral Tray)',
    balkanSubtitle: 'Beef, Potato or Cheese & Spinach · Pre-Order',
    category: 'Share Packs',
    priceCents: 2200,
    description:
      'Hand-stretched golden spiral burek baked crisp in round steel pans—choose minced beef, potato, cheese, or cheese & spinach. Artisan stuff, no fakes.',
    badges: ['Artisan Pastry', 'Pre-Order'],
    dietary: ['House-Made'],
    customizable: false,
    prepWeight: 2,
    image: 'images/burek-real.jpg',
  },
  {
    id: 'roasted-peppers',
    name: 'Roasted Peppers with Garlic',
    balkanSubtitle: 'Pečene Paprike u Bijelom Luku',
    category: 'Sides & Relishes',
    priceCents: 1680,
    description:
      'Sweet red bullhorn capsicums blistered whole over hardwood charcoal, hand-peeled and marinated in cold-pressed olive oil, sea salt and crushed garlic.',
    badges: ['Charred', 'Plant Based'],
    dietary: ['Vegetarian', 'House-Made'],
    customizable: false,
    prepWeight: 1,
  },
  {
    id: 'cabbage-salad',
    name: 'Kupus Salad',
    balkanSubtitle: 'Balkan Crisp Dressed Cabbage',
    category: 'Sides & Relishes',
    priceCents: 1440,
    description:
      'Shaved sweet white cabbage massaged to order with crisp vinaigrette, cracked black pepper and herb oil—essential bright contrast alongside hot charcoal ćevapi.',
    badges: ['Fresh'],
    dietary: ['Vegetarian'],
    customizable: false,
    prepWeight: 0,
  },
  {
    id: 'chips',
    name: 'Laneway Chips',
    balkanSubtitle: 'Crisp Golden Fries & Balkan Seasoning',
    category: 'Sides & Relishes',
    priceCents: 1200,
    description:
      'Double-cooked skin-on potato chips tossed hot with paprika sea salt.',
    badges: ['Crispy'],
    dietary: ['Vegetarian'],
    customizable: false,
    prepWeight: 1,
  },
  {
    id: 'kajmak-side',
    name: 'Kajmak by Origigi (Gold Tub)',
    balkanSubtitle: 'Melbourne Born · Pure Craft Clotted Cream',
    category: 'Sides & Relishes',
    priceCents: 960,
    description:
      'Our signature slow-cultured clotted cream tub—if you’ve never milked the cow, keep your spoon out of the kajmak. Available in 225g & 900g take-home tubs.',
    badges: ['Kajmak by Origigi'],
    dietary: ['Vegetarian', 'House-Made'],
    customizable: false,
    prepWeight: 0,
    image: 'images/kajmak-gold-real.jpg',
  },
  {
    id: 'ajvar-side',
    name: 'Goran’s Handmade Ajvar & Urnebes',
    balkanSubtitle: 'Fire-Roasted Capsicum Relish & Crushed Chilli',
    category: 'Sides & Relishes',
    priceCents: 600,
    description:
      'Slow-cooked ruby pepper & charred aubergine condiment crushed chunky in small batches with roasted chilli flakes.',
    badges: ['House Recipe'],
    dietary: ['Vegetarian', 'House-Made'],
    customizable: false,
    prepWeight: 0,
    image: 'images/ajvar-kajmak-real.jpg',
  },
  {
    id: 'ustipci-honey',
    name: 'Origigi Uštipci w/ Kajmak & Honey',
    balkanSubtitle: 'Crisp Balkan Dough Puffs · Sweet & Savoury',
    category: 'Sides & Relishes',
    priceCents: 1600,
    description:
      'Hot golden fried Balkan dough pillows topped with a generous scoop of Kajmak by Origigi and warm Victorian blossom honey.',
    badges: ['Market Favourite'],
    dietary: ['Vegetarian', 'House-Made'],
    customizable: false,
    prepWeight: 1,
    image: 'images/ustipci-real.jpg',
  },
  {
    id: 'plum-knedle',
    name: 'House Plum Knedle',
    balkanSubtitle: 'Traditional Warm Balkan Fruit Dumplings',
    category: 'Sides & Relishes',
    priceCents: 1400,
    description:
      'Soft potato-dough dumplings filled with ruby stewed plum jam, rolled in toasted buttered breadcrumbs and dusted with snow sugar.',
    badges: ['Sweet Classic'],
    dietary: ['Vegetarian', 'House-Made'],
    customizable: false,
    prepWeight: 1,
    image: 'images/knedle-real.jpg',
  },
  {
    id: 'house-cheese',
    name: 'Fresh Cultured White Cheese',
    balkanSubtitle: 'Mladi Sir Pot',
    category: 'Sides & Relishes',
    priceCents: 600,
    description:
      'Delicate salted house-made white Balkan curd cheese.',
    badges: [],
    dietary: ['Vegetarian', 'House-Made'],
    customizable: false,
    prepWeight: 0,
  },
  {
    id: 'bosnian-coffee',
    name: 'Traditional Bosnian Coffee',
    balkanSubtitle: 'Brewed in Copper Džezva + Rahat Lokum',
    category: 'Drinks & Coffee',
    priceCents: 650,
    description:
      'Unfiltered dark-roasted coffee simmered slow in a hammered copper džezva with thick crema, served alongside a cube of rose Turkish delight.',
    badges: ['Ritual'],
    dietary: ['Vegetarian'],
    customizable: false,
    prepWeight: 1,
  },
  {
    id: 'liquid-yogurt',
    name: 'Balkan Liquid Yogurt',
    balkanSubtitle: 'Chilled Salted Ayran / Jogurt',
    category: 'Drinks & Coffee',
    priceCents: 650,
    description:
      'Crisp chilled cultured pouring yogurt—the authentic Balkan partner to charcoal ćevapi and burek-style flatbreads.',
    badges: ['Classic Pairing'],
    dietary: ['Vegetarian'],
    customizable: false,
    prepWeight: 0,
  },
  {
    id: 'cockta-soda',
    name: 'Cockta Herbal Craft Soda',
    balkanSubtitle: 'Iconic 11-Herb Rosehip Ex-Yu Soda',
    category: 'Drinks & Coffee',
    priceCents: 600,
    description:
      'Caffeine-free caramelised rosehip and lemon botanical soda served ice-cold in a glass bottle.',
    badges: ['Balkan Import'],
    dietary: ['Vegetarian'],
    customizable: false,
    prepWeight: 0,
  },
  {
    id: 'bosnian-rakija',
    name: 'Aged Bosnian Rakija',
    balkanSubtitle: 'Šljivovica / Loza · Responsible Dine-In Only (18+)',
    category: 'Drinks & Coffee',
    priceCents: 1400,
    description:
      'Small-batch orchard plum or grape brandy poured neat at table temperature. Available exclusively for 18+ dine-in guests on Dhanga Djeembana Walk.',
    badges: ['18+ Dine-in'],
    dietary: ['18+ Dine-in'],
    customizable: false,
    prepWeight: 0,
  },
];

export const CATERING_TIERS: CateringTier[] = [
  {
    id: 0,
    name: 'Laneway Express',
    tagline: 'Office lunches, studio shoots & Queen Vic crew drops',
    pricePerPersonCents: 2900,
    includes: [
      '8 charcoal beef ćevapi per person in hot wood-fired somun',
      'House cultured kajmak + chunky roasted ajvar',
      'Crisp white onions & napkins',
    ],
  },
  {
    id: 1,
    name: 'Queen Vic Grill Feast',
    tagline: 'Mixed Balkan grill platters built for hungry teams',
    pricePerPersonCents: 3900,
    includes: [
      '10 Origigi ćevapi + Hottie Pljeskavica tasting cuts',
      'Wood-fired puffed somun & cured smoked beef platters',
      'Double kajmak, smoked ajvar & blistered garlic peppers',
    ],
  },
  {
    id: 2,
    name: 'Full Sarajevo Banquet',
    tagline: 'Weddings, festivals, late-night VIP spreads & Fićo pop-ups',
    pricePerPersonCents: 5400,
    includes: [
      'Full Origigi ćevapi, Chimbi trays & Pljeskavica station',
      'Fresh Kupus salad, garlic roasted peppers & double chips',
      'Copper džezva coffee finish & dedicated setup styling',
    ],
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    author: 'TimeOut Melbourne',
    source: 'Editorial Pick · Queen Vic Market',
    rating: 5,
    quote:
      'Hand-rolled Bosnian beef ćevapi in puffed, blistered somun that drinks up every drop of smokiness—anchored by that unmissable yellow Fićo in the laneway.',
  },
  {
    author: 'Marco T.',
    source: 'Google Local Guide · 4.7 ★ (454 reviews)',
    rating: 5,
    quote:
      'Straight back to Baščaršija in the middle of Melbourne. The somun texture, the cultured kajmak and Goran’s smokey ajvar are the real deal—zero shortcuts.',
  },
  {
    author: 'Elena S.',
    source: 'Melbourne CBD Regular',
    rating: 5,
    quote:
      'Came for the Origigi, stayed hooked on the Chimbi clay pot and Mother in Law smoked beef. Best weekend grill smell near Queen Victoria Market.',
  },
];
