export type Occasion = 'wedding' | 'owambe' | 'church' | 'corporate' | 'casual' | 'festive';

export type SizeSystem = 'UK' | 'US' | 'Nigerian';

export type CategoryId =
  | 'all'
  | 'summer'
  | 'autumn'
  | 'winter'
  | 'evening'
  | 'casual'
  | 'ANKARA'
  | 'ASO_OKE'
  | 'AGBADA'
  | 'KAFTAN'
  | 'DASHIKI'
  | 'ADIRE'
  | 'BUBA_IRO'
  | 'ISI_AGU'
  | 'SENATOR'
  | 'HEADWRAP'
  | 'MODERN_AFRO';

export interface CatalogProduct {
  id: number;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  oldPrice: number;
  rating: number;
  reviews: number;
  orders: number;
  badge: string;
  sizes: string[];
  colors: string[];
  image: string;
  desc: string;
  tags?: string[];
  culturalOrigin?: string;
  occasion?: Occasion;
  fabricNote?: string;
  careNote?: string;
  customTailoring?: boolean;
  sizeSystem?: SizeSystem;
}

export interface CategoryOption {
  id: CategoryId;
  label: string;
  icon: string;
  group: 'seasonal' | 'heritage';
}

export const CATEGORIES: CategoryOption[] = [
  { id: 'all', label: 'All', icon: '🦋', group: 'seasonal' },
  { id: 'summer', label: 'Summer Breeze', icon: '☀️', group: 'seasonal' },
  { id: 'autumn', label: 'Autumn Whisper', icon: '🍂', group: 'seasonal' },
  { id: 'winter', label: 'Winter Elegance', icon: '❄️', group: 'seasonal' },
  { id: 'evening', label: 'Evening Glow', icon: '🌙', group: 'seasonal' },
  { id: 'casual', label: 'Casual Wing', icon: '🕊️', group: 'seasonal' },
  { id: 'ANKARA', label: 'Ankara & Wax Print', icon: '🧡', group: 'heritage' },
  { id: 'ASO_OKE', label: 'Aso-Oke', icon: '👑', group: 'heritage' },
  { id: 'AGBADA', label: 'Agbada & Babariga', icon: '🧥', group: 'heritage' },
  { id: 'KAFTAN', label: 'Kaftan & Boubou', icon: '🌙', group: 'heritage' },
  { id: 'DASHIKI', label: 'Dashiki & Native Shirts', icon: '🎨', group: 'heritage' },
  { id: 'ADIRE', label: 'Adire Tie-Dye', icon: '💙', group: 'heritage' },
  { id: 'BUBA_IRO', label: 'Buba & Iro', icon: '🌺', group: 'heritage' },
  { id: 'ISI_AGU', label: 'Isi-Agu', icon: '🦁', group: 'heritage' },
  { id: 'SENATOR', label: 'Senator & Native-Casual', icon: '🪡', group: 'heritage' },
  { id: 'HEADWRAP', label: 'Gele & Headwear', icon: '🎀', group: 'heritage' },
  { id: 'MODERN_AFRO', label: 'Modern Afro-Fusion', icon: '✨', group: 'heritage' },
];

export const OCCASIONS: { id: Occasion; label: string }[] = [
  { id: 'wedding', label: 'Wedding' },
  { id: 'owambe', label: 'Owambe / Party' },
  { id: 'church', label: 'Church / Service' },
  { id: 'corporate', label: 'Corporate / Office' },
  { id: 'casual', label: 'Casual / Everyday' },
  { id: 'festive', label: 'Festive / Cultural' },
];

export const CULTURES: string[] = [
  'Yoruba',
  'Igbo',
  'Hausa/Fulani',
  'Edo',
  'Pan-Nigerian',
  'Afro-fusion',
];

export const FABRICS: string[] = [
  'Ankara / wax print',
  'Aso-oke',
  'Adire / indigo cotton',
  'Handwoven cotton',
  'Silk',
  'Linen',
  'Velvet',
  'Chiffon',
  'Satin',
  'Lace',
];

export const SIZE_CHARTS: Record<SizeSystem, Array<{ size: string; bust: string; waist: string; hip: string }>> = {
  UK: [
    { size: 'XS (6)', bust: '31 in / 79 cm', waist: '24 in / 61 cm', hip: '34 in / 86 cm' },
    { size: 'S (8)', bust: '33 in / 84 cm', waist: '26 in / 66 cm', hip: '36 in / 91 cm' },
    { size: 'M (10-12)', bust: '36 in / 91 cm', waist: '29 in / 74 cm', hip: '39 in / 99 cm' },
    { size: 'L (14)', bust: '39 in / 99 cm', waist: '32 in / 81 cm', hip: '42 in / 107 cm' },
    { size: 'XL (16)', bust: '42 in / 107 cm', waist: '35 in / 89 cm', hip: '45 in / 114 cm' },
    { size: 'XXL (18)', bust: '45 in / 114 cm', waist: '38 in / 97 cm', hip: '48 in / 122 cm' },
  ],
  US: [
    { size: 'XS (2)', bust: '32 in / 81 cm', waist: '25 in / 64 cm', hip: '35 in / 89 cm' },
    { size: 'S (4-6)', bust: '34 in / 86 cm', waist: '27 in / 69 cm', hip: '37 in / 94 cm' },
    { size: 'M (8-10)', bust: '37 in / 94 cm', waist: '30 in / 76 cm', hip: '40 in / 102 cm' },
    { size: 'L (12-14)', bust: '40 in / 102 cm', waist: '33 in / 84 cm', hip: '43 in / 109 cm' },
    { size: 'XL (16)', bust: '43 in / 109 cm', waist: '36 in / 91 cm', hip: '46 in / 117 cm' },
    { size: 'XXL (18)', bust: '46 in / 117 cm', waist: '39 in / 99 cm', hip: '49 in / 124 cm' },
  ],
  Nigerian: [
    { size: 'S (36)', bust: '34 in / 86 cm', waist: '28 in / 71 cm', hip: '38 in / 97 cm' },
    { size: 'M (38-40)', bust: '38 in / 97 cm', waist: '32 in / 81 cm', hip: '42 in / 107 cm' },
    { size: 'L (42)', bust: '42 in / 107 cm', waist: '36 in / 91 cm', hip: '46 in / 117 cm' },
    { size: 'XL (44)', bust: '46 in / 117 cm', waist: '40 in / 102 cm', hip: '50 in / 127 cm' },
    { size: 'XXL (46)', bust: '50 in / 127 cm', waist: '44 in / 112 cm', hip: '54 in / 137 cm' },
  ],
};

export const PRODUCTS: CatalogProduct[] = [
  {
    id: 1, name: "Butterfly Silk Maxi Dress", category: "summer",
    price: 28500, oldPrice: 42000, rating: 4.8, reviews: 312, orders: 1240,
    badge: "⚡ Flash Deal", sizes: ["XS","S","M","L","XL"],
    colors: ["#6c63ff","#48c6ef","#ff6b9d"],
    image: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=600&q=80",
    desc: "Flowing silk maxi inspired by butterfly wings. Light, elegant, free-spirited.",
    tags: ["bestseller","new"],
  },
  {
    id: 2, name: "Velvet Cocoon Coat", category: "winter",
    price: 54900, oldPrice: 78000, rating: 4.9, reviews: 198, orders: 876,
    badge: "🔥 Hot Pick", sizes: ["S","M","L","XL","XXL"],
    colors: ["#2d1b69","#1a1a2e","#8b4513"],
    image: "https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=600&q=80",
    desc: "Luxurious velvet cocoon wrap — warmth meets sculptural elegance.",
    tags: ["trending"],
  },
  {
    id: 3, name: "Ethereal Chiffon Blouse", category: "casual",
    price: 12800, oldPrice: 19500, rating: 4.7, reviews: 445, orders: 2300,
    badge: "💜 Fan Fave", sizes: ["XS","S","M","L"],
    colors: ["#f0e6ff","#ffd6e7","#e6f3ff"],
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80",
    desc: "Dreamy chiffon with flutter sleeves. Effortlessly feminine.",
    tags: ["bestseller"],
  },
  {
    id: 4, name: "Aurora Gradient Jumpsuit", category: "evening",
    price: 37200, oldPrice: 52000, rating: 4.6, reviews: 156, orders: 634,
    badge: "✨ New Arrival", sizes: ["XS","S","M","L","XL"],
    colors: ["#6c63ff","#ff6b9d","#ffd700"],
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=600&q=80",
    desc: "Iridescent gradient jumpsuit that shifts like a northern light.",
    tags: ["new"],
  },
  {
    id: 5, name: "Russet Wrap Midi Skirt", category: "autumn",
    price: 16400, oldPrice: 24000, rating: 4.8, reviews: 289, orders: 1100,
    badge: "🍂 Season Pick", sizes: ["XS","S","M","L","XL"],
    colors: ["#8b4513","#d2691e","#a0522d"],
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
    desc: "Earthy tones with a flattering wrap silhouette for golden days.",
    tags: ["trending"],
  },
  {
    id: 6, name: "Crystal Pleat Gown", category: "evening",
    price: 68000, oldPrice: 95000, rating: 5.0, reviews: 87, orders: 320,
    badge: "👑 Luxury", sizes: ["XS","S","M","L"],
    colors: ["#e8d5f5","#b8a9c9","#d4af37"],
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80",
    desc: "Floor-length crystal-pleated gown. The room will remember you.",
    tags: ["new","bestseller"],
  },
  {
    id: 7, name: "Linen Breeze Co-ord Set", category: "summer",
    price: 22100, oldPrice: 31000, rating: 4.5, reviews: 367, orders: 1580,
    badge: "☀️ Summer Sale", sizes: ["S","M","L","XL"],
    colors: ["#f5f5dc","#e6ddd0","#87ceeb"],
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80",
    desc: "Breathable linen co-ord for effortless summer dressing.",
    tags: ["trending"],
  },
  {
    id: 8, name: "Midnight Satin Blazer", category: "casual",
    price: 41500, oldPrice: 60000, rating: 4.7, reviews: 203, orders: 890,
    badge: "🌙 Night Mode", sizes: ["XS","S","M","L","XL","XXL"],
    colors: ["#0a0a1a","#1a1a3e","#2d2d5e"],
    image: "https://images.unsplash.com/photo-1594938298603-c8148c4b7ed1?auto=format&fit=crop&w=600&q=80",
    desc: "Power satin blazer for day-to-night transitions.",
    tags: ["new"],
  },
  {
    id: 9,
    name: "Lagos Bloom Ankara Midi Dress",
    category: "ANKARA",
    price: 28500,
    oldPrice: 38000,
    rating: 4.8,
    reviews: 164,
    orders: 720,
    badge: "🌿 Ankara Favorite",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["#f97316", "#16a34a", "#1d4ed8"],
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=80",
    desc: "A tailored midi dress in vibrant wax-print cotton, designed for easy movement and everyday confidence. The structured bodice and flared skirt celebrate contemporary Nigerian style.",
    tags: ["new", "bestseller"],
    culturalOrigin: "Pan-Nigerian",
    occasion: "casual",
    fabricNote: "Ankara / wax print cotton",
    careNote: "Hand wash cold or gentle machine cycle; hang dry; warm iron inside out.",
    customTailoring: true,
    sizeSystem: "Nigerian",
  },
  {
    id: 10,
    name: "Ife Gold Aso-Oke Iro & Buba Set",
    category: "ASO_OKE",
    price: 125000,
    oldPrice: 165000,
    rating: 4.9,
    reviews: 92,
    orders: 410,
    badge: "👑 Bridal Pick",
    sizes: ["38", "40", "42", "44", "46"],
    colors: ["#d4af37", "#7c2d12", "#f5f5dc"],
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80",
    desc: "A handwoven aso-oke ensemble with a graceful wrapper and fitted blouse, crafted for milestone celebrations. The textured weave reflects Yoruba weaving heritage with a refined, modern finish.",
    tags: ["trending"],
    culturalOrigin: "Yoruba",
    occasion: "wedding",
    fabricNote: "Aso-oke (handwoven cotton blend with metallic thread)",
    careNote: "Dry clean recommended; store folded in a breathable garment bag.",
    customTailoring: true,
    sizeSystem: "Nigerian",
  },
  {
    id: 11,
    name: "Kano Regent Agbada Three-Piece",
    category: "AGBADA",
    price: 145000,
    oldPrice: 190000,
    rating: 4.9,
    reviews: 118,
    orders: 530,
    badge: "🧥 Regal Fit",
    sizes: ["40", "42", "44", "46", "48"],
    colors: ["#1e3a8a", "#0f172a", "#78350f"],
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80",
    desc: "A three-piece agbada set with wide-sleeve outer robe, long shirt, and trousers. Cut for a dignified silhouette, it is suited to ceremonies and formal gatherings across Northern and Southern Nigeria.",
    tags: ["bestseller"],
    culturalOrigin: "Hausa/Fulani",
    occasion: "festive",
    fabricNote: "Handwoven cotton with satin lining accents",
    careNote: "Dry clean preferred; steam to release creases; hang on a wide hanger.",
    customTailoring: true,
    sizeSystem: "Nigerian",
  },
  {
    id: 12,
    name: "Borno Breeze Kaftan",
    category: "KAFTAN",
    price: 52000,
    oldPrice: 68000,
    rating: 4.7,
    reviews: 143,
    orders: 860,
    badge: "🌙 Easy Elegance",
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["#f8fafc", "#d6d3d1", "#0ea5e9"],
    image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=80",
    desc: "A relaxed kaftan with clean panel detailing and a comfortable drape. Designed for warm weather and long days, it offers polished ease for prayers, gatherings, or weekend outings.",
    tags: ["trending"],
    culturalOrigin: "Hausa/Fulani",
    occasion: "church",
    fabricNote: "Breathable cotton-blend kaftan fabric",
    careNote: "Machine wash cold; tumble dry low or hang dry; press with medium heat.",
    customTailoring: true,
    sizeSystem: "Nigerian",
  },
  {
    id: 13,
    name: "Heritage Dashiki Tunic",
    category: "DASHIKI",
    price: 24000,
    oldPrice: 32000,
    rating: 4.6,
    reviews: 210,
    orders: 1340,
    badge: "🎨 Culture Classic",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["#7c3aed", "#f59e0b", "#0f766e"],
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80",
    desc: "A vibrant dashiki tunic with a relaxed cut and detailed neckline embroidery. A comfortable statement piece that pairs easily with trousers or jeans for casual and festive moments.",
    tags: ["bestseller"],
    culturalOrigin: "Pan-Nigerian",
    occasion: "casual",
    fabricNote: "Soft cotton dashiki print",
    careNote: "Wash inside out in cold water; do not bleach; iron on reverse.",
    customTailoring: false,
    sizeSystem: "US",
  },
  {
    id: 14,
    name: "Abeokuta Indigo Adire Wrap Dress",
    category: "ADIRE",
    price: 34500,
    oldPrice: 46000,
    rating: 4.8,
    reviews: 131,
    orders: 690,
    badge: "💙 Artisan Made",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["#1e3a8a", "#e0f2fe", "#172554"],
    image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=600&q=80",
    desc: "A wrap dress in hand-dyed adire cotton, featuring indigo patterns created with traditional resist-dye techniques from Abeokuta. Each piece carries subtle variations that mark its handmade character.",
    tags: ["new"],
    culturalOrigin: "Yoruba",
    occasion: "casual",
    fabricNote: "Adire / indigo-dyed cotton",
    careNote: "Wash separately in cold water with mild soap; air dry away from direct sun.",
    customTailoring: true,
    sizeSystem: "UK",
  },
  {
    id: 15,
    name: "Ibadan Lace Buba & Iro",
    category: "BUBA_IRO",
    price: 98000,
    oldPrice: 130000,
    rating: 4.9,
    reviews: 76,
    orders: 340,
    badge: "🌺 Owambe Ready",
    sizes: ["38", "40", "42", "44", "46"],
    colors: ["#be185d", "#fbcfe8", "#7f1d1d"],
    image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=600&q=80",
    desc: "A classic buba blouse and iro wrapper set in delicate lace, finished with a neat neckline and comfortable fit. A graceful choice for weddings, church services, and family celebrations.",
    tags: ["bestseller"],
    culturalOrigin: "Yoruba",
    occasion: "owambe",
    fabricNote: "Lace over soft cotton lining",
    careNote: "Dry clean recommended to preserve lace detail; store on a padded hanger.",
    customTailoring: true,
    sizeSystem: "Nigerian",
  },
  {
    id: 16,
    name: "Enugu Lion Isi-Agu Shirt",
    category: "ISI_AGU",
    price: 45000,
    oldPrice: 60000,
    rating: 4.8,
    reviews: 109,
    orders: 580,
    badge: "🦁 Heritage Pride",
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["#991b1b", "#111827", "#d97706"],
    image: "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=600&q=80",
    desc: "A tailored Isi-Agu shirt featuring the iconic lion motif, traditionally worn by Igbo men for ceremonies and cultural gatherings. Cut for a smart, comfortable fit with a refined collar.",
    tags: ["trending"],
    culturalOrigin: "Igbo",
    occasion: "festive",
    fabricNote: "Velvet-textured Isi-Agu fabric with woven motif",
    careNote: "Dry clean or gentle hand wash; do not wring; steam press only.",
    customTailoring: true,
    sizeSystem: "Nigerian",
  },
  {
    id: 17,
    name: "Abuja Modern Senator Set",
    category: "SENATOR",
    price: 68000,
    oldPrice: 90000,
    rating: 4.7,
    reviews: 155,
    orders: 910,
    badge: "🪡 Sharp Cut",
    sizes: ["40", "42", "44", "46", "48"],
    colors: ["#111827", "#1e40af", "#6b7280"],
    image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=600&q=80",
    desc: "A minimalist senator suit with a clean top and matching trousers, finished with precise tailoring. A versatile native-casual look that works for office, meetings, and evening events.",
    tags: ["new", "bestseller"],
    culturalOrigin: "Pan-Nigerian",
    occasion: "corporate",
    fabricNote: "Premium cashmere-blend suiting fabric",
    careNote: "Dry clean recommended; hang after wear; light steam to refresh.",
    customTailoring: true,
    sizeSystem: "Nigerian",
  },
  {
    id: 18,
    name: "Oyo Sculpted Aso-Oke Gele",
    category: "HEADWRAP",
    price: 18000,
    oldPrice: 25000,
    rating: 4.8,
    reviews: 204,
    orders: 1500,
    badge: "🎀 Statement Piece",
    sizes: ["One Size"],
    colors: ["#d4af37", "#dc2626", "#7c3aed"],
    image: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=600&q=80",
    desc: "A structured aso-oke gele designed to hold elegant shapes for special occasions. Lightweight yet firm, it completes traditional outfits with a confident, polished finish.",
    tags: ["bestseller"],
    culturalOrigin: "Yoruba",
    occasion: "wedding",
    fabricNote: "Aso-oke (stiff handwoven fabric)",
    careNote: "Spot clean only; store flat or loosely rolled to preserve structure.",
    customTailoring: false,
    sizeSystem: "Nigerian",
  },
  {
    id: 19,
    name: "Eko Ankara Patchwork Blazer",
    category: "MODERN_AFRO",
    price: 56000,
    oldPrice: 75000,
    rating: 4.7,
    reviews: 88,
    orders: 420,
    badge: "✨ Afro-Fusion",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["#ea580c", "#0f172a", "#facc15"],
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80",
    desc: "A structured blazer with Ankara patchwork accents on a clean silhouette. It bridges contemporary tailoring and Nigerian print craft, ideal for creative workplaces and smart-casual events.",
    tags: ["new", "trending"],
    culturalOrigin: "Afro-fusion",
    occasion: "corporate",
    fabricNote: "Ankara / wax print panels with cotton-twill base",
    careNote: "Dry clean recommended; do not bleach; iron on low heat.",
    customTailoring: true,
    sizeSystem: "UK",
  },
  {
    id: 20,
    name: "Benin Coral Adire Kaftan Dress",
    category: "MODERN_AFRO",
    price: 49500,
    oldPrice: 65000,
    rating: 4.8,
    reviews: 97,
    orders: 510,
    badge: "🌊 Limited Edit",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["#fb7185", "#1e3a8a", "#fef3c7"],
    image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=600&q=80",
    desc: "A flowing kaftan dress that pairs adire-inspired indigo motifs with coral-toned detailing. The relaxed silhouette offers a modern, feminine take on Nigerian textile artistry.",
    tags: ["new"],
    culturalOrigin: "Edo",
    occasion: "festive",
    fabricNote: "Adire / indigo cotton with silk-blend trim",
    careNote: "Hand wash cold separately; hang to dry; cool iron on reverse.",
    customTailoring: true,
    sizeSystem: "US",
  },
];

export const FLASH_DEALS: CatalogProduct[] = PRODUCTS.filter((_, i) => i < 4);

export const generateRef = (): string => {
  const bytes = new Uint8Array(4);
  globalThis.crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `LP-${hex.slice(0, 4)}-${hex.slice(4)}`;
};

export const formatPrice = (p: number): string => `₦${Number(p).toLocaleString()}`;
