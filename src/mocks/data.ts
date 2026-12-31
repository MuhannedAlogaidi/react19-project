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

/** Sample catalogue for the mock API. */
export const PRODUCTS: readonly MockProduct[] = [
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
