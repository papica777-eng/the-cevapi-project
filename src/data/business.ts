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

export interface HeroSlide {
  id: string;
  type: 'video' | 'image';
  src: string;
  poster?: string;
  width: number;
  height: number;
  alt: string;
  kicker: string;
  caption: string;
  accent: string;
}

export interface NostalgiaCard {
  id: string;
  year: string;
  tag: string;
  title: string;
  copy: string;
  image: string;
  width: number;
  height: number;
  orientation?: 'portrait' | 'landscape';
  alt: string;
  accent: 'magma' | 'cockta' | 'cobalt' | 'cream' | 'ink';
  span?: 'wide' | 'tall' | 'standard';
}

export interface CraftStoryPhoto {
  id: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  tag: string;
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
  image: string;
  width: number;
  height: number;
  alt: string;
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
  tagline: '1970s–80s Balkan Nostalgia, Charcoal Craft & Wholesale Pantry · Melbourne',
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

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-nostalgia-kinetic',
    type: 'video',
    src: 'media/hero-nostalgia-kinetic.mp4',
    poster: 'images/heritage-terrace.webp',
    width: 1280,
    height: 720,
    alt: 'Kinetic 1970s Yugoslavian nostalgia reel with K67 kiosks, amber soda bottles and pyramid yogurt cartons',
    kicker: '01 / VINTAGE KINETIC REEL',
    caption: 'K67 kiosks, amber Cockta bottles & 1970s Balkan street theatre.',
    accent: '#ee4b2b',
  },
  {
    id: 'slide-grill-reel',
    type: 'video',
    src: 'media/hero-cevapi-loop.mp4',
    poster: 'images/hero-cevapi-real.webp',
    width: 640,
    height: 1136,
    alt: 'Hardwood charcoal grill firing Sarajevo beef ćevapi and steamed somun at Queen Victoria Market',
    kicker: '02 / CHARCOAL & STEAM',
    caption: 'Live Victorian hardwood coals on Dhanga Djeembana Walk.',
    accent: '#f7c948',
  },
  {
    id: 'slide-chimbi',
    type: 'image',
    src: 'images/chimbi-real.webp',
    width: 1440,
    height: 1440,
    alt: 'Terracotta clay-pot Chimbi baked beef, house roasted ajvar and poached eggs',
    kicker: '03 / CLAY-POT CHIMBI',
    caption: 'Simmered in terracotta with charred red capsicum ajvar.',
    accent: '#ff9f1c',
  },
  {
    id: 'slide-burek',
    type: 'image',
    src: 'images/burek-real.webp',
    width: 1290,
    height: 1720,
    alt: 'Hand-stretched spiral burek baked crisp in traditional steel round pans',
    kicker: '04 / HAND-STRETCHED PASTRY',
    caption: 'Crisp spiral trays straight off the dawn bake.',
    accent: '#2448e8',
  },
  {
    id: 'slide-boys',
    type: 'image',
    src: 'images/the-boys-real.webp',
    width: 1440,
    height: 1440,
    alt: 'Coarse-cut smoked Balkan beef sausages seared over charcoal inside puffed somun',
    kicker: '05 / SMOKEHOUSE SESSIONS',
    caption: 'Coarse-cut beef sausages rested 24 hours before hitting the grate.',
    accent: '#ee4b2b',
  },
  {
    id: 'slide-kajmak-reel',
    type: 'video',
    src: 'media/reel-kajmak-loop.mp4',
    poster: 'images/ustipci-real.webp',
    width: 1440,
    height: 1440,
    alt: 'House-cultured golden kajmak by Origigi served thick and velvety',
    kicker: '06 / ORIGIGI KAJMAK',
    caption: 'Pure cultured dairy craft launching retail in January.',
    accent: '#f7c948',
  },
];

export const NOSTALGIA_CARDS: NostalgiaCard[] = [
  {
    id: 'k67-kiosk',
    year: '1967',
    tag: 'SAŠA MÄCHTIG · MODULAR ICON',
    title: 'K67 Red Fiberglass Kiosk',
    copy: 'Designed in Ljubljana in 1967, the modular K67 street shell shaped everyday Balkan pavement life—hot food out the hatch, zero pretension. Bringing one to Melbourne is our ultimate street-craft obsession.',
    image: 'images/nostalgia-k67-kiosk.webp',
    width: 896,
    height: 1200,
    alt: 'Vermilion red 1967 Yugoslavian K67 modular fiberglass street kiosk on sunlit cobblestones',
    accent: 'magma',
    span: 'tall',
  },
  {
    id: 'cockta-poster',
    year: '1953 / 1974',
    tag: '11 HERBS & ROSEHIP',
    title: 'Cockta Adriatic Summer',
    copy: 'Caffeine-free rosehip, lemon and alpine herbs chilled in thick amber glass bottles. The exact taste of Adriatic piers, plastic parasols and late-afternoon card games.',
    image: 'images/nostalgia-cockta-poster.webp',
    width: 896,
    height: 1200,
    alt: 'Retro yellow risograph screenprint summer poster featuring a coastal figure holding an amber herbal soda bottle',
    accent: 'cockta',
    span: 'standard',
  },
  {
    id: 'jugoplastika-chairs',
    year: '1974',
    tag: 'SPLIT · MOLDED PLASTIC',
    title: 'Jugoplastika Terrace Chairs',
    copy: 'Sun-bleached yellow and vermilion red Jugoplastika molded chairs stacked along the cobblestones—built for espresso, cold drinks and long summer evening debates.',
    image: 'images/nostalgia-jugoplastika-chairs.webp',
    width: 1408,
    height: 768,
    orientation: 'landscape',
    alt: 'Stack of vintage yellow and red Yugoslavian Jugoplastika outdoor terrace chairs on sunlit Balkan cobblestones',
    accent: 'cobalt',
    span: 'standard',
  },
  {
    id: 'tetrapak-yogurt',
    year: '1978',
    tag: 'TRIANGLE CARTON RITUAL',
    title: 'Pyramid Tetra Pak Jogurt',
    copy: 'Forget plastic cups. Tear the corner off a cold red-and-blue P.K. Beograd pyramid carton beside blistered, steaming somun—the non-negotiable morning pairing across every corner bakery.',
    image: 'images/nostalgia-tetrapak-yogurt.webp',
    width: 1408,
    height: 768,
    orientation: 'landscape',
    alt: 'Classic 1970s Yugoslavian triangular pyramid Tetra Pak jogurt carton beside warm blistered somun flatbread and glass soda bottle on a sunlit cafe table',
    accent: 'cream',
    span: 'standard',
  },
  {
    id: 'toy-dart-gun',
    year: '1983',
    tag: 'PLAYGROUND POP-ART',
    title: 'Shoot The Next Ćevapi',
    copy: 'Molded cherry-red plastic pistol and three suction darts straight out of an 80s kiosk window—no algorithmic gimmicks, just pure childhood theatre before the charcoal fires up.',
    image: 'images/nostalgia-toy-gun.webp',
    width: 896,
    height: 1200,
    orientation: 'portrait',
    alt: 'Overhead pop-art still life of a vintage bright red plastic toy dart pistol with three blue-and-yellow suction darts',
    accent: 'ink',
    span: 'standard',
  },
  {
    id: 'rotary-phone',
    year: '1976',
    tag: 'ISKRA ETA 80 · NO APPS',
    title: 'Call For Coffee — Ring Us Up',
    copy: 'Ochre-yellow Yugoslavian ISKRA ETA 80 rotary dial beside Dnevnik and chilled herbal soda. No QR menus or push notifications—just walk up to the counter and wait for copper-pot coffee.',
    image: 'images/nostalgia-rotary-phone.webp',
    width: 1408,
    height: 768,
    orientation: 'landscape',
    alt: 'Mustard-yellow 1970s Yugoslavian ISKRA ETA 80 rotary dial telephone beside a chilled soda glass and Dnevnik newspaper on a wooden cafe sill',
    accent: 'cockta',
    span: 'standard',
  },
  {
    id: 'zastava-fico',
    year: '1964 / NOW',
    tag: 'QUEEN VIC LANDMARK',
    title: 'The Yellow Zastava 750 Fićo',
    copy: 'Ochre-yellow Yugoslavian steel parked permanently on Dhanga Djeembana Walk—marking the laneway where Sarajevo charcoal craft meets Melbourne morning coffee.',
    image: 'images/fico-real-hood.webp',
    width: 1440,
    height: 1920,
    alt: 'Iconic ochre yellow vintage Zastava 750 Fićo parked outside The Ćevapi Project in Melbourne',
    accent: 'magma',
    span: 'wide',
  },
];

export const CRAFT_STORY_PHOTOS: CraftStoryPhoto[] = [
  {
    id: 'goran-smokehouse',
    image: 'images/goran-smokehouse-real.webp',
    width: 1288,
    height: 1288,
    alt: 'Founder Goran Kapetanovic inspecting cured smoked beef inside the Visoko smokehouse',
    caption: 'Goran Kapetanovic · Smokehouse curing lineage',
    tag: 'FOUNDER & CRAFT',
  },
  {
    id: 'goran-tv',
    image: 'images/goran-tv-real.webp',
    width: 1290,
    height: 1358,
    alt: 'Goran Kapetanovic and crew live at The Ćevapi Project Queen Victoria Market',
    caption: 'Queen Victoria Market grill crew',
    tag: 'MELBOURNE CBD',
  },
  {
    id: 'berkel-somun',
    image: 'images/berkel-somun-real.webp',
    width: 1440,
    height: 1800,
    alt: 'Vintage Berkel scale balancing wood-fired somun flatbreads and smoked Balkan meats',
    caption: 'Hand-steamed artisan somun & vintage Berkel',
    tag: 'ZERO FROZEN DOUGH',
  },
  {
    id: 'laneway-crowd',
    image: 'images/laneway-crowd-real.webp',
    width: 1290,
    height: 2294,
    alt: 'Weekend crowd gathering along Dhanga Djeembana Walk beside The Ćevapi Project',
    caption: 'Saturday service on Dhanga Djeembana Walk',
    tag: 'WALK-IN LANEWAY',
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
    image: 'images/kajmak-gold-real.webp',
    width: 1648,
    height: 2105,
    alt: 'Origigi Gold Pure Craft Melbourne Born cultured kajmak tub',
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
    image: 'images/ajvar-kajmak-real.webp',
    width: 1440,
    height: 1920,
    alt: 'Fire-roasted red pepper ajvar served alongside cultured kajmak and crushed chilli',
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
    image: 'images/feast-spread-real.webp',
    width: 1178,
    height: 2096,
    alt: 'Charcoal beef ćevapi home grill pack spread with blistered somun and onions',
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
    image: 'images/suho-meso-real.webp',
    width: 1440,
    height: 1920,
    alt: 'Thinly sliced Balkan cured smoked suho meso beef and cultured white cheese',
    category: 'Pantry & Grill',
  },
  {
    id: 'balkan-yogurt-pack',
    name: 'Origigi Pantry Duo',
    subtitle: '500ml Pouring Jogurt + 900g Kajmak',
    priceCents: 2850,
    packSize: 'Family Fridge Kit',
    status: 'Pre-Order · Jan Drop',
    description: 'Cultured salted Balkan drinking yogurt alongside our hero family-size Kajmak tub—built for serious kitchens.',
    ingredients: 'Full-cream Victorian milk, grass-fed cream, live cultures, sea salt.',
    image: 'images/kajmak-stack-real.webp',
    width: 1440,
    height: 1577,
    alt: 'Stacked 900g and 225g Origigi cultured kajmak tubs ready for Melbourne retail drop',
    category: 'Pantry & Grill',
  },
  {
    id: 'buraz-tee',
    name: '"Buraz" Heavyweight Drop',
    subtitle: '280gsm Combed Cotton Hoodie / Tee',
    priceCents: 5500,
    packSize: 'Sizes S – XXL',
    status: 'In Stock',
    description: 'Heavyweight charcoal-black cotton streetwear screenprinted in Melbourne with the bold 1964 Ćevapi Buraz emblem.',
    ingredients: '100% heavyweight Australian combed cotton, discharge screenprint.',
    image: 'images/merch-buraz-real.webp',
    width: 1440,
    height: 1491,
    alt: 'Black ČEVAPI Buraz streetwear apparel drop from The Ćevapi Project Melbourne',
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
