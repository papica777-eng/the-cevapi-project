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

export interface ReviewItem {
  author: string;
  source: string;
  rating: number;
  quote: string;
}

export interface NostalgiaSlab {
  id: string;
  year: string;
  code: string;
  motif: string;
  title: string;
  copy: string;
  theme: 'burgundy' | 'magma' | 'gold' | 'cream' | 'ink';
}

export interface CraftBoardItem {
  id: string;
  category: 'Charcoal Grill' | 'Sides & Relishes' | 'Drinks & Rituals';
  name: string;
  balkanSubtitle: string;
  ingredients: string;
  allergens: string[];
  priceDisplay: string;
}

export interface RetailProduct {
  id: string;
  name: string;
  subtitle: string;
  priceCents: number;
  packSize: string;
  status: 'Pre-Order · Jan Drop' | 'In Stock' | 'Wholesale Available';
  description: string;
  ingredients: string;
  theme: 'burgundy' | 'magma' | 'gold' | 'cream' | 'ink';
  badgeCode: string;
  isLogoTee?: boolean;
  category: 'Pantry & Grill' | 'Merch';
}

export interface WholesalePack {
  id: string;
  name: string;
  packFormat: string;
  unitCaseCents: number;
  minCases: number;
  leadTime: string;
  notes: string;
}

export const BUSINESS = {
  name: 'The Ćevapi Project',
  founder: 'Goran Kapetanovic',
  tagline: '1970s–80s Yugoslavian Nostalgia, Plastic Shine & Wholesale Pantry · Melbourne',
  address: '15 Dhanga Djeembana Walk, Melbourne VIC 3000',
  precinct: 'Queen Victoria Market · Melbourne CBD',
  plusCode: '5XR5+RG Melbourne, Victoria',
  email: 'cevapi@thecevapiproject.com.au',
  instagramHandle: '@thecevapiproject',
  instagramUrl: 'https://www.instagram.com/thecevapiproject',
  tiktokUrl: 'https://www.tiktok.com/@thecevapiproject',
  timeoutUrl: 'https://www.timeout.com/melbourne/restaurants/the-cevapi-project',
  origigiUrl: 'https://www.origigi.com.au',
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

export const NOSTALGIA_SLABS: NostalgiaSlab[] = [
  {
    id: 'k67-slab',
    year: '1967',
    code: 'LJUBLJANA MODULAR',
    motif: 'K67',
    title: 'Red Fiberglass Kiosk',
    copy: 'Saša Mächtig’s glossy molded shell served hot street craft out the hatch. Pure colour, zero pretence.',
    theme: 'magma',
  },
  {
    id: 'origigi-tetra-slab',
    year: '1978',
    code: '0.25L · 3.2%',
    motif: 'ORIGIGI',
    title: 'Pyramid Tetra Pak Jogurt',
    copy: 'Triangular cardboard geometry torn open cold beside wood-fired somun every dawn.',
    theme: 'burgundy',
  },
  {
    id: 'jugoplastika-slab',
    year: '1974',
    code: 'SPLIT · PLASTIC',
    motif: '1974',
    title: 'Jugoplastika Colour Pop',
    copy: 'Glossy molded terrace plastic in fiery orange, deep wine and sunny marigold built to outlast decades.',
    theme: 'magma',
  },
  {
    id: 'cockta-slab',
    year: '1953',
    code: '11 HERBS',
    motif: 'COCKTA',
    title: 'Adriatic Amber Soda',
    copy: 'Rosehip, caramelised lemon and summer sunshine poured straight from thick glass bottles.',
    theme: 'gold',
  },
  {
    id: 'iskra-slab',
    year: '1976',
    code: 'ISKRA ETA 80',
    motif: 'DŽEZVA',
    title: 'No Apps. Call For Coffee.',
    copy: 'Mustard rotary dials and copper-pot coffee—walk up to the counter instead of tapping a screen.',
    theme: 'cream',
  },
  {
    id: 'fico-slab',
    year: '1964',
    code: 'QUEEN VIC LANEWAY',
    motif: 'FIĆO 750',
    title: 'By The Ochre Zastava',
    copy: 'Parked permanently on Dhanga Djeembana Walk—Sarajevo charcoal ritual exported to Melbourne.',
    theme: 'ink',
  },
];

export const CRAFT_BOARD: CraftBoardItem[] = [
  {
    id: 'origigi',
    category: 'Charcoal Grill',
    name: 'Origigi',
    balkanSubtitle: '10-Piece Sarajevo Ćevapi',
    ingredients: 'Coarse-ground prime Victorian & Wagyu beef sausages over live hardwood embers, steamed wood-fired somun, raw white onion, cultured kajmak.',
    allergens: ['Gluten', 'Dairy', 'Allium'],
    priceDisplay: 'A$28',
  },
  {
    id: 'chimbi',
    category: 'Charcoal Grill',
    name: 'Chimbi',
    balkanSubtitle: 'Clay-Pot Baked Beef & Eggs',
    ingredients: 'Slow-simmered spiced minced beef in handmade terracotta pot, fire-roasted red capsicum ajvar, two organic poached eggs, torn warm somun.',
    allergens: ['Gluten', 'Egg', 'Allium'],
    priceDisplay: 'A$29',
  },
  {
    id: 'the-boys',
    category: 'Charcoal Grill',
    name: 'The Boys',
    balkanSubtitle: 'Smoked Beef Sausages',
    ingredients: 'Four house-smoked coarse beef sausages seared over white-hot coals, puffed artisan somun dipped in grill reduction, diced white onions.',
    allergens: ['Gluten', 'Allium'],
    priceDisplay: 'A$25',
  },
  {
    id: 'hottie-pljeskavica',
    category: 'Charcoal Grill',
    name: 'Hottie Pljeskavica',
    balkanSubtitle: 'Stuffed Chilli Beef Patty',
    ingredients: 'Char-crusted spiced Balkan beef patty stuffed with melted house white cheese and crushed smoked paprika inside steamed wood-fired lepinja.',
    allergens: ['Gluten', 'Dairy', 'Allium'],
    priceDisplay: 'A$27.50',
  },
  {
    id: 'mother-in-law',
    category: 'Charcoal Grill',
    name: 'Mother in Law',
    balkanSubtitle: 'Suho Meso & House Cheese',
    ingredients: 'Paper-thin smoked cured beef (Visoko suho meso craft) layered with cultured white Balkan curd cheese inside warm blistered lepinja.',
    allergens: ['Gluten', 'Dairy'],
    priceDisplay: 'A$24',
  },
  {
    id: 'red-pogaccia',
    category: 'Charcoal Grill',
    name: 'Red Pogaccia',
    balkanSubtitle: 'Market Morning Ritual',
    ingredients: 'Soft organic egg, fresh cultured white cheese, house smoky capsicum relish and warm roast reduction inside pillowy wood-fired somun.',
    allergens: ['Gluten', 'Dairy', 'Egg'],
    priceDisplay: 'A$24',
  },
  {
    id: 'burek-buraz',
    category: 'Sides & Relishes',
    name: 'Spiral Burek Buraz',
    balkanSubtitle: 'Hand-Stretched Filo Tray',
    ingredients: 'Paper-thin pastry rolled daily and baked crisp in steel round pans—seasonal rotation of minced beef, potato, or white cheese & spinach.',
    allergens: ['Gluten', 'Dairy'],
    priceDisplay: 'A$22',
  },
  {
    id: 'roasted-peppers',
    category: 'Sides & Relishes',
    name: 'Pečene Paprike',
    balkanSubtitle: 'Charred Bullhorn Peppers',
    ingredients: 'Whole sweet red bullhorn capsicums blistered directly on hardwood coals, hand-peeled and dressed in cold-pressed olive oil, sea salt & garlic.',
    allergens: ['Allium'],
    priceDisplay: 'A$17',
  },
  {
    id: 'ustipci-honey',
    category: 'Sides & Relishes',
    name: 'Origigi Uštipci',
    balkanSubtitle: 'Fried Dough Puffs & Kajmak',
    ingredients: 'Hot golden blistered dough pillows paired with cultured clotted kajmak and raw Victorian blossom honey.',
    allergens: ['Gluten', 'Dairy', 'Egg'],
    priceDisplay: 'A$16',
  },
  {
    id: 'plum-knedle',
    category: 'Sides & Relishes',
    name: 'Plum Knedle',
    balkanSubtitle: 'Warm Fruit Dumplings',
    ingredients: 'Soft potato dough stuffed with dark stewed plums, rolled in browned butter breadcrumbs and cinnamon snow sugar.',
    allergens: ['Gluten', 'Dairy', 'Egg'],
    priceDisplay: 'A$14',
  },
  {
    id: 'bosnian-coffee',
    category: 'Drinks & Rituals',
    name: 'Copper Džezva Coffee',
    balkanSubtitle: 'Traditional Unfiltered Brew',
    ingredients: 'Dark-roasted fine-ground beans simmered slow in hammered copper džezva with thick crema and rose rahat lokum.',
    allergens: ['May contain traces of nuts (Lokum)'],
    priceDisplay: 'A$6.50',
  },
  {
    id: 'cockta-jogurt',
    category: 'Drinks & Rituals',
    name: 'Cockta & Liquid Jogurt',
    balkanSubtitle: 'Ex-Yu Icons',
    ingredients: 'Chilled 11-herb caramelised rosehip glass-bottle soda or cold salted Balkan pouring ayran/jogurt.',
    allergens: ['Dairy (Jogurt only)'],
    priceDisplay: 'A$6.50',
  },
  {
    id: 'bosnian-rakija',
    category: 'Drinks & Rituals',
    name: 'Aged Bosnian Rakija',
    balkanSubtitle: 'Šljivovica / Loza',
    ingredients: 'Small-batch orchard plum or grape distillate poured neat at ambient temperature for seated terrace service.',
    allergens: ['18+ Dine-in'],
    priceDisplay: 'A$14',
  },
];

export const RETAIL_PRODUCTS: RetailProduct[] = [
  {
    id: 'origigi-kajmak',
    name: 'Origigi Cultured Kajmak',
    subtitle: '250g Retail Tub · Melbourne Born',
    priceCents: 1400,
    packSize: '250g sealed tub',
    status: 'Pre-Order · Jan Drop',
    description: 'Rich, velvety, salted cultured clotted cream crafted in-house from grass-fed Victorian milk.',
    ingredients: 'Pasteurised Victorian cream, sea salt, live lactic cultures.',
    theme: 'gold',
    badgeCode: 'KAJMAK 250G',
    category: 'Pantry & Grill',
  },
  {
    id: 'smoked-ajvar',
    name: 'Smoked Red Pepper Ajvar',
    subtitle: '350g Small-Batch Glass Jar',
    priceCents: 1350,
    packSize: '350g glass jar',
    status: 'Pre-Order · Jan Drop',
    description: 'Sweet red bullhorn capsicums roasted over Victorian hardwood embers, folded with eggplant and cold-pressed oil.',
    ingredients: 'Charred red capsicum, eggplant, sunflower oil, garlic, sea salt.',
    theme: 'magma',
    badgeCode: 'AJVAR 350G',
    category: 'Pantry & Grill',
  },
  {
    id: 'home-cevapi-pack',
    name: 'Home Grill Ćevapi Pack',
    subtitle: '20pc Raw Beef Ćevapi + 2 Somun',
    priceCents: 3600,
    packSize: '1.1kg chilled box',
    status: 'Pre-Order · Jan Drop',
    description: 'Goran’s 24-hour rested coarse beef mix hand-rolled for backyard charcoal, paired with two wood-fired somun flatbreads.',
    ingredients: 'Victorian & Wagyu beef, mineral water, garlic infusion, black pepper, wheat flour somun.',
    theme: 'burgundy',
    badgeCode: '20PC + SOMUN',
    category: 'Pantry & Grill',
  },
  {
    id: 'suho-meso-pack',
    name: 'Suho Meso Smoked Beef',
    subtitle: '200g Cured & Thinly Sliced',
    priceCents: 2400,
    packSize: '200g vacuum pack',
    status: 'Wholesale Available',
    description: 'Traditional Bosnian cold-smoked dried beef cured over beechwood smoke for grazing boards and sandwiches.',
    ingredients: 'Grass-fed beef topside, rock salt, natural beechwood smoke.',
    theme: 'cream',
    badgeCode: 'SUHO MESO',
    category: 'Pantry & Grill',
  },
  {
    id: 'balkan-yogurt-pack',
    name: 'Origigi Tetra & Kajmak Duo',
    subtitle: '500ml Pouring Jogurt + 900g Kajmak',
    priceCents: 2850,
    packSize: 'Family Fridge Kit',
    status: 'Pre-Order · Jan Drop',
    description: 'Cultured salted Balkan drinking yogurt alongside our hero family-size Kajmak tub—built for serious kitchens.',
    ingredients: 'Full-cream Victorian milk, grass-fed cream, live cultures, sea salt.',
    theme: 'burgundy',
    badgeCode: 'FRIDGE DUO',
    category: 'Pantry & Grill',
  },
  {
    id: 'buraz-tee',
    name: 'thecevapiproject Tee',
    subtitle: '280gsm Black Tee · Yellow Outline Print',
    priceCents: 5500,
    packSize: 'Sizes S – XXL',
    status: 'In Stock',
    description: 'Heavyweight matte-black combed cotton stamped across the chest with our one-word yellow tubular logo.',
    ingredients: '100% Australian 280gsm combed cotton · Matte Black / #F7C948.',
    theme: 'ink',
    badgeCode: 'EDITION 01',
    isLogoTee: true,
    category: 'Merch',
  },
];

export const WHOLESALE_PACKS: WholesalePack[] = [
  {
    id: 'kajmak-case',
    name: 'Origigi Kajmak Retail Case',
    packFormat: '12 × 250g sealed tubs',
    unitCaseCents: 11400,
    minCases: 2,
    leadTime: 'Weekly chilled Melbourne van delivery (launching Jan)',
    notes: 'Ideal for independent grocers, Euro delis, butchers & specialty fridges.',
  },
  {
    id: 'ajvar-case',
    name: 'Hardwood-Roasted Ajvar Case',
    packFormat: '12 × 350g glass jars',
    unitCaseCents: 10800,
    minCases: 2,
    leadTime: 'Ambient pantry dispatch Australia-wide',
    notes: '12-month shelf-stable small-batch capsicum relish.',
  },
  {
    id: 'cevapi-carton',
    name: 'Raw Sarajevo Ćevapi Carton',
    packFormat: '10kg bulk catering/butcher carton',
    unitCaseCents: 22000,
    minCases: 1,
    leadTime: 'Cold-chain hospitality & butcher supply',
    notes: 'Hand-rolled to consistent weight for pubs, festivals & foodservice grills.',
  },
  {
    id: 'somun-crate',
    name: 'Wood-Fired Somun Crate',
    packFormat: '40 × traditional blistered somun',
    unitCaseCents: 9600,
    minCases: 2,
    leadTime: 'Baked fresh morning of dispatch (VIC Metro)',
    notes: 'Diamond-scored flatbread engineered to absorb steam & charcoal jus.',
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
