import {
  CosmeticCategory,
  CosmeticProduct,
  LehengaItem,
  MakeupCategory,
  MakeupPackage,
  Testimonial,
} from '../types';

export const TIME_SLOTS = [
  '07:00 AM',
  '09:30 AM',
  '12:00 PM',
  '02:30 PM',
  '05:00 PM',
  '07:30 PM',
];

export const MAKEUP_CATEGORIES: MakeupCategory[] = [
  'Bridal Makeup',
  'HD Bridal Makeup',
  'Airbrush Makeup',
  'Engagement Makeup',
  'Party Makeup',
  'Reception Makeup',
  'Haldi Makeup',
  'Mehndi Makeup',
];

export const MAKEUP_PACKAGES: MakeupPackage[] = [
  {
    id: 'mkp-bridal-classic',
    name: 'Royal Signature Bridal Makeup',
    category: 'Bridal Makeup',
    description:
      'Timeless velvet-matte bridal artistry sculpted to last through pheras and portraits with rich editorial pigments and luminous depth.',
    price: 18500,
    duration: '3.5 hrs',
    includedServices: [
      'Pre-bridal collagen skin prep & hydration',
      'Signature bridal base & custom eye sculpting',
      'Traditional hair styling with floral bun setting',
      'Double dupatta & bridal jewelry draping',
      'Premium mink faux eyelashes & lens application',
      'Complimentary mini touch-up lip & blot kit',
    ],
    visualPalette: 'crimson',
    featured: true,
    venueSupport: 'Studio & Venue',
  },
  {
    id: 'mkp-hd-bridal',
    name: 'Maharani HD Bridal Makeup',
    category: 'HD Bridal Makeup',
    description:
      'Camera-calibrated high-definition luxury finish crafted with micro-diffused luxury formulas for zero flashback under 4K cinema lenses.',
    price: 24000,
    duration: '4 hrs',
    includedServices: [
      'Luxury 24K gold serum & pore-blurring skin prep',
      'Ultra-HD waterproof & sweat-resistant base',
      '3D dimensional smokey or rose-gold bridal eyes',
      'Couture hairstyling with extensions setting',
      'Complete lehenga, veil & kundan jewelry pinning',
      'Mink lashes, nail polish change & touch-up kit',
    ],
    visualPalette: 'rose',
    featured: true,
    venueSupport: 'Studio & Venue',
  },
  {
    id: 'mkp-airbrush',
    name: 'Imperial Silicone Airbrush Bridal',
    category: 'Airbrush Makeup',
    description:
      'Featherlight micro-mist silicone airbrush finish delivering 18-hour breathable perfection that moves seamlessly with natural skin.',
    price: 30000,
    duration: '4.5 hrs',
    includedServices: [
      'Cryo-sculpting facial massage & glass-skin prep',
      'Temptu silicone airbrush foundation & blush mist',
      'Custom waterproof bridal eye & lip artistry',
      'Master stylist hair design & real flower gajra',
      'Full royal bridal draping & jewelry styling',
      'Luxury touch-up pouch with blotting papers',
    ],
    visualPalette: 'champagne',
    featured: true,
    venueSupport: 'Studio & Venue',
  },
  {
    id: 'mkp-engagement',
    name: 'Rose Couture Engagement Glam',
    category: 'Engagement Makeup',
    description:
      'Soft-focus luminous glamour featuring rose-quartz eyelids, sculpted cheekbones, and romantic waves tailored for ring ceremonies.',
    price: 12500,
    duration: '2.5 hrs',
    includedServices: [
      'Dewy radiance skin priming & illumination',
      'Soft HD base with rose-petal blush layering',
      'Shimmer halo eye makeup & fluttery lashes',
      'Hollywood waves or textured low chignon',
      'Gown or lehenga dupatta pinning',
    ],
    visualPalette: 'blush',
    featured: false,
    venueSupport: 'Studio & Venue',
  },
  {
    id: 'mkp-reception',
    name: 'Noir & Gold Reception Luxe',
    category: 'Reception Makeup',
    description:
      'High-impact evening sophistication with velvet kohl definition, champagne highlighter, and statement red or berry lips for evening lights.',
    price: 16500,
    duration: '3 hrs',
    includedServices: [
      'Evening light-reactive HD luminous base',
      'Sculpted contour & metallic champagne spotlight eyes',
      'Sleek modern bun or voluminous retro waves',
      'Evening saree, gown, or lehenga draping',
      '3D faux lashes & long-wear lip lock',
    ],
    visualPalette: 'gold',
    featured: false,
    venueSupport: 'Studio & Venue',
  },
  {
    id: 'mkp-party',
    name: 'Velvet Evening Party Makeup',
    category: 'Party Makeup',
    description:
      'Effortless red-carpet polish designed for bridesmaids, family celebrations, and cocktail evenings with a fresh skin-like finish.',
    price: 5500,
    duration: '1.5 hrs',
    includedServices: [
      'Hydrating primer & long-wear satin base',
      'Custom eye look (soft glam or classic liner)',
      'Blowout styling, soft curls, or sleek pony',
      'Standard lashes & outfit pinning',
    ],
    visualPalette: 'onyx',
    featured: false,
    venueSupport: 'Studio Only',
  },
  {
    id: 'mkp-haldi',
    name: 'Sunlit Haldi Dewy Glow',
    category: 'Haldi Makeup',
    description:
      'Water-resistant, breathable sunlit glow formulated to stay radiant through playful turmeric rituals and daytime outdoor photography.',
    price: 8500,
    duration: '2 hrs',
    includedServices: [
      'SPF-safe waterproof radiant skin prep',
      'Transfer-resistant golden-hour dewy base',
      'Warm terracotta-gold eyes & glossy peach lip',
      'Boho floral braid or fresh baby’s-breath waves',
      'Floral jewelry & lightweight dupatta draping',
    ],
    visualPalette: 'marigold',
    featured: false,
    venueSupport: 'Studio & Venue',
  },
  {
    id: 'mkp-mehndi',
    name: 'Botanical Mehndi Chic Glam',
    category: 'Mehndi Makeup',
    description:
      'Fresh, vibrant daytime beauty pairing emerald-bronze shimmer accents with flushed cheeks and playful braided hair artistry.',
    price: 9000,
    duration: '2 hrs',
    includedServices: [
      'Oil-control breathable botanical skin prep',
      'Fresh-skin HD coverage & sunlit bronzer',
      'Jewel-toned or soft kohl eye definition',
      'Intricate braided or half-up festive hairstyle',
      'Hands-free outfit pinning before mehndi application',
    ],
    visualPalette: 'emerald',
    featured: false,
    venueSupport: 'Studio & Venue',
  },
];

export const LEHENGAS: LehengaItem[] = [
  {
    id: 'lhg-padmavati-crimson',
    name: 'Noor-e-Mahal Crimson Zardozi Lehenga',
    category: 'Bridal',
    description:
      'Heirloom hand-embroidered raw silk velvet lehenga crafted over 480 artisan hours with antique dabka, marodi, and regal floral motifs across 16 kalis.',
    fabric: 'Pure Micro Velvet & Silk Organza',
    embroidery: 'Antique Gold Zardozi, Dabka & Resham',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    colors: [
      { name: 'Royal Crimson', hex: '#881337', accentHex: '#D4AF37' },
      { name: 'Deep Maroon', hex: '#581224', accentHex: '#E5C573' },
      { name: 'Vermilion Red', hex: '#991B1B', accentHex: '#D4AF37' },
    ],
    rentalPrice: 14500,
    extraDayPrice: 2800,
    purchasePrice: 92000,
    securityDeposit: 5000,
    availabilityStatus: 'Available',
    gallery: [
      { id: 'v1', label: 'Full Silhouette', view: 'full' },
      { id: 'v2', label: 'Zardozi Detail', view: 'embroidery' },
      { id: 'v3', label: 'Double Dupatta', view: 'dupatta' },
    ],
    featured: true,
  },
  {
    id: 'lhg-gulab-royal-pink',
    name: 'Gulab Mahal Royal Pink Silk Lehenga',
    category: 'Bridal',
    description:
      'Signature Queens Makeover royal rose-pink raw silk lehenga finished with delicate gold zari scalloped borders, hand-cut glass mirrors, and a sheer tissue veil.',
    fabric: 'Mulberry Raw Silk & Gold Tissue',
    embroidery: 'Hand-Cut Mirror, Gota Patti & Gold Zari',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Royal Pink', hex: '#BE185D', accentHex: '#E2C070' },
      { name: 'Dusty Rose', hex: '#9D4663', accentHex: '#E8D5AE' },
      { name: 'Fuchsia Rani', hex: '#A21CAF', accentHex: '#D4AF37' },
    ],
    rentalPrice: 12000,
    extraDayPrice: 2400,
    purchasePrice: 78000,
    securityDeposit: 4500,
    availabilityStatus: 'Available',
    gallery: [
      { id: 'v1', label: 'Full Silhouette', view: 'full' },
      { id: 'v2', label: 'Mirror & Zari', view: 'embroidery' },
      { id: 'v3', label: 'Tissue Veil', view: 'dupatta' },
    ],
    featured: true,
  },
  {
    id: 'lhg-chandni-ivory',
    name: 'Chandni Ivory & Champagne Couture',
    category: 'Reception',
    description:
      'Luminous alabaster ivory silk lehenga layered with hand-sewn champagne sequins, ivory pearl tassels, and an architectural corset choli for modern receptions.',
    fabric: 'Italian Silk Satin & Sheer Organza',
    embroidery: 'Champagne Sequins, Pearls & Cutdana',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Champagne Ivory', hex: '#D6C7B2', accentHex: '#B88A32' },
      { name: 'Blush Pearl', hex: '#E6C6CE', accentHex: '#B88A32' },
    ],
    rentalPrice: 11500,
    extraDayPrice: 2200,
    purchasePrice: 72000,
    securityDeposit: 4000,
    availabilityStatus: 'Available',
    gallery: [
      { id: 'v1', label: 'Full Silhouette', view: 'full' },
      { id: 'v2', label: 'Pearl & Cutdana', view: 'embroidery' },
      { id: 'v3', label: 'Organza Trail', view: 'dupatta' },
    ],
    featured: true,
  },
  {
    id: 'lhg-shahi-blush',
    name: 'Ruhani Blush Organza Engagement Set',
    category: 'Engagement',
    description:
      'Featherweight hand-painted pastel blush lehenga featuring 3D silk floral appliques and delicate rose-gold beadwork for effortless evening twirls.',
    fabric: 'Pure Silk Organza & Soft Net',
    embroidery: '3D Floral Applique & Rose-Gold Beads',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Petal Blush', hex: '#D47B96', accentHex: '#D4AF37' },
      { name: 'Mauve Silk', hex: '#8B5E73', accentHex: '#E5C573' },
    ],
    rentalPrice: 8900,
    extraDayPrice: 1800,
    purchasePrice: 54000,
    securityDeposit: 3000,
    availabilityStatus: 'Available',
    gallery: [
      { id: 'v1', label: 'Full Silhouette', view: 'full' },
      { id: 'v2', label: 'Floral Applique', view: 'embroidery' },
      { id: 'v3', label: 'Sheer Cape Drape', view: 'dupatta' },
    ],
    featured: false,
  },
  {
    id: 'lhg-zoya-noir',
    name: 'Zoya Onyx Velvet Reception Ensemble',
    category: 'Reception',
    description:
      'Dramatic obsidian black silk velvet paired with burnished antique gold kasab embroidery for unforgettable sangeet and cocktail evenings.',
    fabric: 'Silk Velvet & Shimmer Georgette',
    embroidery: 'Burnished Kasab & Metallic Sequins',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Onyx Black', hex: '#1C1917', accentHex: '#D4AF37' },
      { name: 'Midnight Wine', hex: '#3B1024', accentHex: '#D4AF37' },
    ],
    rentalPrice: 10500,
    extraDayPrice: 2000,
    purchasePrice: 64000,
    securityDeposit: 3500,
    availabilityStatus: 'Limited Dates',
    gallery: [
      { id: 'v1', label: 'Full Silhouette', view: 'full' },
      { id: 'v2', label: 'Kasab Weave', view: 'embroidery' },
      { id: 'v3', label: 'Gold Border Veil', view: 'dupatta' },
    ],
    featured: false,
  },
  {
    id: 'lhg-kesar-haldi',
    name: 'Kesar Marigold Gota Patti Lehenga',
    category: 'Haldi & Mehndi',
    description:
      'Radiant saffron-marigold Chanderi silk set accented with handcrafted Rajasthani gota patti and vibrant royal pink border piping.',
    fabric: 'Handloom Chanderi Silk',
    embroidery: 'Rajasthani Gota Patti & Mirror Tassels',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Marigold Gold', hex: '#CA8A04', accentHex: '#BE185D' },
      { name: 'Emerald Mehndi', hex: '#166534', accentHex: '#D4AF37' },
    ],
    rentalPrice: 6500,
    extraDayPrice: 1400,
    purchasePrice: 38000,
    securityDeposit: 2500,
    availabilityStatus: 'Available',
    gallery: [
      { id: 'v1', label: 'Full Silhouette', view: 'full' },
      { id: 'v2', label: 'Gota Patti Motif', view: 'embroidery' },
      { id: 'v3', label: 'Bandhani Dupatta', view: 'dupatta' },
    ],
    featured: false,
  },
];

export const COSMETIC_CATEGORIES: CosmeticCategory[] = [
  'Makeup',
  'Lipsticks',
  'Foundation',
  'Kajal & Eyeliner',
  'Skincare',
  'Face Wash',
  'Moisturizers',
  'Beauty Accessories',
];

export const COSMETIC_PRODUCTS: CosmeticProduct[] = [
  {
    id: 'prd-velvet-lip-royal',
    name: 'Royal Velvet Matte Lipstick — Rani Rose',
    brand: 'Queens Atelier',
    category: 'Lipsticks',
    description:
      'One-stroke rich royal pink pigment infused with rosehip butter and vitamin E for 12-hour plush comfort without feathering.',
    price: 1150,
    mrp: 1450,
    rating: 4.9,
    reviewCount: 318,
    volume: '4.2 g',
    shadeOrNote: '04 Rani Rose',
    visualType: 'lipstick',
    accentHex: '#BE185D',
    bestSeller: true,
    inStock: true,
  },
  {
    id: 'prd-velvet-lip-crimson',
    name: 'Sovereign Satin Bullet — Bridal Sindoor',
    brand: 'Velvet Noir',
    category: 'Lipsticks',
    description:
      'Iconic true bridal crimson formulated for rich photography depth with hydrating squalane and transfer-resistant wear.',
    price: 1290,
    mrp: 1650,
    rating: 4.8,
    reviewCount: 246,
    volume: '4.0 g',
    shadeOrNote: '01 Bridal Crimson',
    visualType: 'lipstick',
    accentHex: '#991B1B',
    bestSeller: true,
    inStock: true,
  },
  {
    id: 'prd-hd-silk-foundation',
    name: 'Lumiere HD Silk Serum Foundation',
    brand: 'Lumiere Bridal',
    category: 'Foundation',
    description:
      'Buildable medium-to-full HD coverage that mimics second-skin radiance, zero white cast in flash photography, 16-hour wear.',
    price: 2250,
    mrp: 2800,
    rating: 4.9,
    reviewCount: 412,
    volume: '30 ml',
    shadeOrNote: 'Warm Honey 230',
    visualType: 'foundation',
    accentHex: '#C59B43',
    bestSeller: true,
    inStock: true,
  },
  {
    id: 'prd-airmatte-foundation',
    name: 'Cloud-Matte Longwear Bridal Foundation',
    brand: 'Queens Atelier',
    category: 'Foundation',
    description:
      'Humidity-proof velvety matte liquid foundation enriched with niacinamide to keep T-zones smooth across long wedding celebrations.',
    price: 1890,
    mrp: 2350,
    rating: 4.7,
    reviewCount: 164,
    volume: '30 ml',
    shadeOrNote: 'Golden Ivory 140',
    visualType: 'foundation',
    accentHex: '#B88A32',
    bestSeller: false,
    inStock: true,
  },
  {
    id: 'prd-kohl-kajal',
    name: 'Obsidian Intense 24H Kohl Kajal',
    brand: 'Velvet Noir',
    category: 'Kajal & Eyeliner',
    description:
      'Waterproof, smudge-proof carbon black kohl infused with sweet almond oil for effortless waterline glide and bridal tightlining.',
    price: 690,
    mrp: 890,
    rating: 4.8,
    reviewCount: 529,
    volume: '0.35 g',
    shadeOrNote: 'Jet Onyx Black',
    visualType: 'kajal',
    accentHex: '#18181B',
    bestSeller: true,
    inStock: true,
  },
  {
    id: 'prd-gold-liner',
    name: 'Precision Wing Waterproof Liquid Liner',
    brand: 'Velvet Noir',
    category: 'Kajal & Eyeliner',
    description:
      'Ultra-fine 0.1mm calligraphic felt tip delivering deep matte-black wings that never crack, flake, or bleed.',
    price: 780,
    mrp: 999,
    rating: 4.7,
    reviewCount: 192,
    volume: '1.2 ml',
    shadeOrNote: 'Matte Noir',
    visualType: 'kajal',
    accentHex: '#27272A',
    bestSeller: false,
    inStock: true,
  },
  {
    id: 'prd-rose-palette',
    name: 'Maharani 12-Shade Rose & Gold Eye Palette',
    brand: 'Queens Atelier',
    category: 'Makeup',
    description:
      'Curated editorial harmonies of buttery mattes, antique gold foils, and rose-quartz shimmers designed for bridal and festive eyes.',
    price: 2490,
    mrp: 3200,
    rating: 4.9,
    reviewCount: 287,
    volume: '18 g',
    shadeOrNote: '12 Royal Shades',
    visualType: 'palette',
    accentHex: '#BE185D',
    bestSeller: true,
    inStock: true,
  },
  {
    id: 'prd-setting-mist',
    name: 'Glass-Veil 16H Makeup Fixing Mist',
    brand: 'Lumiere Bridal',
    category: 'Makeup',
    description:
      'Micro-fine rosewater and hyaluronic setting mist that melts powder seamlessly and locks bridal glam through heat and tears.',
    price: 1350,
    mrp: 1690,
    rating: 4.8,
    reviewCount: 204,
    volume: '100 ml',
    shadeOrNote: 'Rose Dew Finish',
    visualType: 'serum',
    accentHex: '#DB2777',
    bestSeller: false,
    inStock: true,
  },
  {
    id: 'prd-saffron-serum',
    name: '24K Saffron & Rose Bridal Radiance Serum',
    brand: 'Aurelia Botanics',
    category: 'Skincare',
    description:
      'Concentrated Kashmiri saffron extract, 5% niacinamide, and Damascus rose oil for pre-bridal luminosity and glass-skin clarity.',
    price: 2150,
    mrp: 2750,
    rating: 4.9,
    reviewCount: 374,
    volume: '30 ml',
    shadeOrNote: 'All Skin Types',
    visualType: 'serum',
    accentHex: '#B88A32',
    bestSeller: true,
    inStock: true,
  },
  {
    id: 'prd-peptides-elixir',
    name: 'Overnight Rose Quartz Repair Oil',
    brand: 'Aurelia Botanics',
    category: 'Skincare',
    description:
      'Cold-pressed botanical night elixir with bakuchiol and squalane that restores barrier bounce before major celebrations.',
    price: 1850,
    mrp: 2290,
    rating: 4.7,
    reviewCount: 145,
    volume: '30 ml',
    shadeOrNote: 'Dry & Normal Skin',
    visualType: 'serum',
    accentHex: '#BE185D',
    bestSeller: false,
    inStock: true,
  },
  {
    id: 'prd-rose-cleanser',
    name: 'Damascus Rose & Honey Silk Face Wash',
    brand: 'Kaya Royale',
    category: 'Face Wash',
    description:
      'Sulfate-free pH-balanced gel cleanser that melts away long-wear sunscreen and makeup while leaving skin petal-soft.',
    price: 680,
    mrp: 850,
    rating: 4.8,
    reviewCount: 298,
    volume: '120 ml',
    shadeOrNote: 'Gentle Daily',
    visualType: 'facewash',
    accentHex: '#BE185D',
    bestSeller: false,
    inStock: true,
  },
  {
    id: 'prd-ceramide-cream',
    name: 'Cloud Ceramide & Pearl Dew Moisturizer',
    brand: 'Kaya Royale',
    category: 'Moisturizers',
    description:
      'Whipped triple-ceramide barrier cream that creates a plump, silky canvas underneath HD or airbrush makeup.',
    price: 1490,
    mrp: 1890,
    rating: 4.8,
    reviewCount: 231,
    volume: '50 ml',
    shadeOrNote: 'Non-Comedogenic',
    visualType: 'moisturizer',
    accentHex: '#C59B43',
    bestSeller: false,
    inStock: true,
  },
  {
    id: 'prd-brush-atelier',
    name: 'Queens 10-Piece Gold Ferrule Brush Set',
    brand: 'Queens Atelier',
    category: 'Beauty Accessories',
    description:
      'Pro-artist vegan cashmere-soft bristles with weighted onyx handles and brushed gold ferrules in a structured velvet travel roll.',
    price: 2650,
    mrp: 3500,
    rating: 4.9,
    reviewCount: 189,
    volume: '10 Brushes + Roll',
    shadeOrNote: 'Cruelty-Free Pro',
    visualType: 'brushes',
    accentHex: '#B88A32',
    bestSeller: false,
    inStock: true,
  },
  {
    id: 'prd-velvet-sponge',
    name: 'Micro-Velvet Flawless Blender Duo',
    brand: 'Lumiere Bridal',
    category: 'Beauty Accessories',
    description:
      'Ultra-plush latex-free blending sponges engineered to bounce liquid foundation and cream blush with minimal product absorption.',
    price: 590,
    mrp: 750,
    rating: 4.7,
    reviewCount: 215,
    volume: 'Set of 2',
    shadeOrNote: 'Royal Blush & Onyx',
    visualType: 'brushes',
    accentHex: '#BE185D',
    bestSeller: false,
    inStock: true,
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't-1',
    name: 'Ananya Deshmukh',
    event: 'Winter Wedding Bride',
    city: 'Mumbai',
    service: 'Maharani HD Bridal Makeup & Crimson Lehenga',
    quote:
      'My HD bridal base stayed luminous for 14 hours straight through outdoor pheras and flash portraits, and the crimson zardozi lehenga arrived steamed and tailored to my exact measurements.',
    rating: 5,
  },
  {
    id: 't-2',
    name: 'Meera Rajagopal',
    event: 'Engagement & Reception',
    city: 'Bengaluru',
    service: 'Imperial Airbrush Bridal Makeup',
    quote:
      'I was nervous about heavy makeup on sensitive skin, yet the silicone airbrush felt completely weightless. Reserving my 7:00 AM slot online took two minutes with instant confirmation.',
    rating: 5,
  },
  {
    id: 't-3',
    name: 'Kavya Malhotra',
    event: 'Sangeet & Bridal Trousseau',
    city: 'New Delhi',
    service: 'Gulab Mahal Pink Lehenga Rental & Cosmetics',
    quote:
      'Renting the Gulab Mahal lehenga saved over sixty thousand rupees without compromising couture craftsmanship. I also stocked my vanity with their Rani Rose lipstick and Saffron Serum.',
    rating: 5,
  },
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getTomorrowISO(offsetDays = 1): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
}

export function addDaysISO(dateISO: string, days: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateISO: string): string {
  if (!dateISO) return '';
  const [y, m, d] = dateISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
