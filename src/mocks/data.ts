/** Demo account for the mock API (also shown on the login page in mock mode). */
export const DEMO_USER = {
  id: 'u_1',
  email: 'demo@example.com',
  name: 'Demo User',
} as const;

export const DEMO_PASSWORD = 'password123';

export interface MockProduct {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  description: string;
  color: string;
  stock: number;
}

/** The hand-written part of the sample catalogue. */
const FEATURED_PRODUCTS: readonly MockProduct[] = [
  {
    id: 'p_desk-lamp',
    name: 'Arc desk lamp',
    category: 'Desk',
    priceCents: 4900,
    description: 'Warm, dimmable LED lamp with a weighted base and a long reach arm.',
    color: '#f2c14e',
    stock: 12,
  },
  {
    id: 'p_notebook',
    name: 'Dot grid notebook',
    category: 'Desk',
    priceCents: 1400,
    description: 'A5, 160 numbered pages, lay-flat binding and a soft linen cover.',
    color: '#5b8def',
    stock: 40,
  },
  {
    id: 'p_stand',
    name: 'Aluminium laptop stand',
    category: 'Desk',
    priceCents: 3900,
    description: 'Raises the screen to eye level and folds flat for travel.',
    color: '#9aa3b2',
    stock: 3,
  },
  {
    id: 'p_headphones',
    name: 'Studio headphones',
    category: 'Audio',
    priceCents: 12900,
    description: 'Closed-back, 40 mm drivers, detachable cable and soft ear pads.',
    color: '#2d3142',
    stock: 8,
  },
  {
    id: 'p_speaker',
    name: 'Pocket speaker',
    category: 'Audio',
    priceCents: 5900,
    description: 'Water-resistant Bluetooth speaker with 12 hours of play time.',
    color: '#ef6f6c',
    stock: 0,
  },
  {
    id: 'p_backpack',
    name: 'Commuter backpack',
    category: 'Bags',
    priceCents: 8900,
    description: '20 litres, padded 16-inch laptop sleeve and a weatherproof shell.',
    color: '#3f7d58',
    stock: 15,
  },
  {
    id: 'p_tote',
    name: 'Canvas tote',
    category: 'Bags',
    priceCents: 2400,
    description: 'Heavy cotton canvas with an inside zip pocket.',
    color: '#d9b38c',
    stock: 25,
  },
  {
    id: 'p_mug',
    name: 'Stoneware mug',
    category: 'Home',
    priceCents: 1800,
    description: 'Hand-glazed, 350 ml, safe in the dishwasher and microwave.',
    color: '#7a6ff0',
    stock: 30,
  },
];

/** Finishes used to make a larger catalogue (V2 shows paging over many items). */
const FINISHES = [
  { name: 'Sand', color: '#c8a97e' },
  { name: 'Slate', color: '#5d6b7a' },
  { name: 'Forest', color: '#2f6b4f' },
  { name: 'Coral', color: '#e5735f' },
  { name: 'Ink', color: '#27304a' },
  { name: 'Cloud', color: '#9fb4c7' },
  { name: 'Rust', color: '#a4502f' },
  { name: 'Sky', color: '#4a90d9' },
  { name: 'Moss', color: '#7b8b3e' },
  { name: 'Plum', color: '#7d3c6b' },
] as const;

const BASES = [
  {
    slug: 'organiser',
    name: 'Desk organiser',
    category: 'Desk',
    priceCents: 2200,
    description: 'Five trays for pens, cards and cables.',
  },
  {
    slug: 'pad',
    name: 'Felt desk pad',
    category: 'Desk',
    priceCents: 3200,
    description: 'Wool felt, 80 by 30 cm, with a non-slip base.',
  },
  {
    slug: 'planner',
    name: 'Weekly planner',
    category: 'Desk',
    priceCents: 1600,
    description: 'Undated, 60 weeks, lay-flat binding.',
  },
  {
    slug: 'pen',
    name: 'Brass pen',
    category: 'Desk',
    priceCents: 2800,
    description: 'Solid brass body that takes standard refills.',
  },
  {
    slug: 'tray',
    name: 'Cable tray',
    category: 'Desk',
    priceCents: 2600,
    description: 'Clamps under the desk and hides power strips.',
  },
  {
    slug: 'clock',
    name: 'Alarm clock',
    category: 'Desk',
    priceCents: 3400,
    description: 'Silent sweep hands and a soft light.',
  },
  {
    slug: 'earbuds',
    name: 'Wireless earbuds',
    category: 'Audio',
    priceCents: 7900,
    description: 'Six hours of play and a pocket case.',
  },
  {
    slug: 'radio',
    name: 'Kitchen radio',
    category: 'Audio',
    priceCents: 6900,
    description: 'FM and DAB with two presets and a big dial.',
  },
  {
    slug: 'turntable',
    name: 'Compact turntable',
    category: 'Audio',
    priceCents: 18900,
    description: 'Belt drive, two speeds and a built-in preamp.',
  },
  {
    slug: 'cable',
    name: 'Braided audio cable',
    category: 'Audio',
    priceCents: 1200,
    description: '3.5 mm, 1.5 metres, gold plated ends.',
  },
  {
    slug: 'stand',
    name: 'Headphone stand',
    category: 'Audio',
    priceCents: 2900,
    description: 'Weighted base with a soft top rail.',
  },
  {
    slug: 'soundbar',
    name: 'Mini soundbar',
    category: 'Audio',
    priceCents: 9900,
    description: 'USB powered, sized for a desk monitor.',
  },
  {
    slug: 'sling',
    name: 'Sling bag',
    category: 'Bags',
    priceCents: 3900,
    description: 'Four litres, worn across the body.',
  },
  {
    slug: 'duffel',
    name: 'Weekend duffel',
    category: 'Bags',
    priceCents: 11900,
    description: '35 litres with a shoe pocket.',
  },
  {
    slug: 'sleeve',
    name: 'Laptop sleeve',
    category: 'Bags',
    priceCents: 3500,
    description: 'Padded, for 13 to 14-inch laptops.',
  },
  {
    slug: 'pouch',
    name: 'Tech pouch',
    category: 'Bags',
    priceCents: 2400,
    description: 'Elastic loops for cables and chargers.',
  },
  {
    slug: 'roll',
    name: 'Roll-top pack',
    category: 'Bags',
    priceCents: 9400,
    description: '22 litres, waterproof roll closure.',
  },
  {
    slug: 'wallet',
    name: 'Card wallet',
    category: 'Bags',
    priceCents: 1900,
    description: 'Holds six cards and folded notes.',
  },
  {
    slug: 'vase',
    name: 'Bud vase',
    category: 'Home',
    priceCents: 1500,
    description: 'Glazed stoneware, 12 cm tall.',
  },
  {
    slug: 'throw',
    name: 'Cotton throw',
    category: 'Home',
    priceCents: 5400,
    description: '130 by 170 cm, woven and washable.',
  },
  {
    slug: 'candle',
    name: 'Soy candle',
    category: 'Home',
    priceCents: 2100,
    description: 'Forty hours, in a reusable tin.',
  },
  {
    slug: 'bowl',
    name: 'Serving bowl',
    category: 'Home',
    priceCents: 3600,
    description: '24 cm, safe in the dishwasher.',
  },
  {
    slug: 'towel',
    name: 'Linen tea towel',
    category: 'Home',
    priceCents: 1300,
    description: 'Stonewashed linen, set of two.',
  },
  {
    slug: 'cushion',
    name: 'Wool cushion',
    category: 'Home',
    priceCents: 4400,
    description: '45 cm square with a feather insert.',
  },
] as const;

/** 240 made-up variants: every base in every finish, with stock that varies (some sold out). */
const VARIANTS: MockProduct[] = BASES.flatMap((base, b) =>
  FINISHES.map((finish, f) => {
    const n = b * FINISHES.length + f;
    return {
      id: `p_${base.slug}-${finish.name.toLowerCase()}`,
      name: `${base.name}, ${finish.name}`,
      category: base.category,
      priceCents: base.priceCents + f * 100,
      description: base.description,
      color: finish.color,
      stock: (n * 7) % 23,
    };
  }),
);

/** Sample catalogue for the mock API: 8 hand-written items first, then 240 variants. */
export const PRODUCTS: readonly MockProduct[] = [...FEATURED_PRODUCTS, ...VARIANTS];
