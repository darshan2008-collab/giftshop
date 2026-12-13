import type { Category, Product } from '../types';

export const FALLBACK_CATEGORIES: Category[] = [
  {
    id: 1,
    name: 'Customized Photo Frames',
    slug: 'customized-photo-frames',
    description:
      'Handcrafted heirloom wooden and metallic frames tailored to your cherished photographs.',
    image_url: '/images/frame-classic-gold.jpg',
    sort_order: 1,
    product_count: 2,
  },
  {
    id: 2,
    name: 'Birthday Frames',
    slug: 'birthday-frames',
    description:
      'Radiant keepsake frames designed to celebrate milestone birthdays in timeless style.',
    image_url: '/images/frame-birthday-acrylic.jpg',
    sort_order: 2,
    product_count: 2,
  },
  {
    id: 3,
    name: 'Anniversary Frames',
    slug: 'anniversary-frames',
    description:
      'Illuminated and engraved anniversary keepsakes honoring years of togetherness.',
    image_url: '/images/gift-anniversary-keepsake.jpg',
    sort_order: 3,
    product_count: 1,
  },
  {
    id: 4,
    name: 'Couple Frames',
    slug: 'couple-frames',
    description: 'Romantic bespoke frames and curated duos celebrating love stories.',
    image_url: '/images/gift-couple-hamper.jpg',
    sort_order: 4,
    product_count: 1,
  },
  {
    id: 5,
    name: 'Family Frames',
    slug: 'family-frames',
    description:
      'Warm gallery-style walnut and cream-matted frames made for family portraits.',
    image_url: '/images/frame-collage-family.jpg',
    sort_order: 5,
    product_count: 1,
  },
  {
    id: 6,
    name: 'Collage Frames',
    slug: 'collage-frames',
    description:
      'Multi-window layouts and polaroid stands capturing an entire chapter of memories.',
    image_url: '/images/frame-polaroid-memory.jpg',
    sort_order: 6,
    product_count: 1,
  },
  {
    id: 7,
    name: 'Love Gifts',
    slug: 'love-gifts',
    description:
      'Warm glowing photo lamps and heartfelt keepsakes crafted for someone unforgettable.',
    image_url: '/images/gift-love-lamp.jpg',
    sort_order: 7,
    product_count: 1,
  },
  {
    id: 8,
    name: 'Personalized Gifts',
    slug: 'personalized-gifts',
    description: 'Custom engraved plaques, etched acrylics, and monogrammed treasures.',
    image_url: '/images/gift-engraved-plaque.jpg',
    sort_order: 8,
    product_count: 1,
  },
  {
    id: 9,
    name: 'Premium Gifts',
    slug: 'premium-gifts',
    description:
      'Signature velvet-lined gift boxes with artisanal framing and silk ribbon presentation.',
    image_url: '/images/gift-premium-box.jpg',
    sort_order: 9,
    product_count: 1,
  },
  {
    id: 10,
    name: 'Special Occasion Gifts',
    slug: 'special-occasion-gifts',
    description:
      'Curated celebration trunks for weddings, housewarmings, and festive milestones.',
    image_url: '/images/gift-occasion-hamper.jpg',
    sort_order: 10,
    product_count: 1,
  },
];

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    categoryId: 1,
    categoryName: 'Customized Photo Frames',
    categorySlug: 'customized-photo-frames',
    name: 'Champagne Crest Walnut Frame',
    slug: 'champagne-crest-walnut-frame',
    description:
      'A signature DM CREATIONS heirloom frame combining solid seasoned walnut wood with a brushed champagne-gold inner bevel. Printed on archival matte cotton paper with custom brass-plate engraving.',
    materialDetails:
      'Seasoned Walnut Wood, Brushed Brass Trim, Anti-Glare Museum Acrylic, Archival 310gsm Print',
    deliveryInfo:
      'Crafted to order in 2–3 business days. Insured gift-boxed delivery across India in 4–6 days.',
    originalPrice: 1899,
    discountedPrice: 1399,
    discountPercent: 26,
    badge: 'Bestseller',
    isFeatured: true,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: false,
    availableSizes: ['6 x 8 in', '8 x 12 in', '12 x 16 in'],
    availableColors: ['Champagne Gold & Walnut', 'Deep Aubergine Trim', 'Classic Espresso'],
    images: [
      '/images/frame-classic-gold.jpg',
      '/images/gift-premium-box.jpg',
      '/images/about-craftsmanship.jpg',
    ],
    stock: 42,
    salesCount: 184,
    ratingAvg: 5,
    reviewCount: 2,
  },
  {
    id: 2,
    categoryId: 3,
    categoryName: 'Anniversary Frames',
    categorySlug: 'anniversary-frames',
    name: 'Lumiere LED Rose Shadow Box',
    slug: 'lumiere-led-rose-shadow-box',
    description:
      'Handcrafted deep-profile shadow box frame featuring preserved ivory botanical roses, warm ambient LED backlighting, and a custom-engraved anniversary plaque inside a velvet-touch keepsake sleeve.',
    materialDetails:
      'Hardwood Frame, Preserved Ivory Florals, Warm 2700K USB-C LED Strip, Laser-Etched Plaque',
    deliveryInfo: 'Ships in signature gift wrapping within 3 business days.',
    originalPrice: 2999,
    discountedPrice: 2299,
    discountPercent: 23,
    badge: 'Bestseller',
    isFeatured: true,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: true,
    availableSizes: ['8 x 10 in', '10 x 12 in'],
    availableColors: ['Aubergine & Marigold', 'Ivory & Walnut'],
    images: ['/images/gift-anniversary-keepsake.jpg', '/images/frame-classic-gold.jpg'],
    stock: 28,
    salesCount: 146,
    ratingAvg: 5,
    reviewCount: 1,
  },
  {
    id: 3,
    categoryId: 2,
    categoryName: 'Birthday Frames',
    categorySlug: 'birthday-frames',
    name: 'Crystal Bevel Brass Desk Block',
    slug: 'crystal-bevel-brass-desk-block',
    description:
      'Optical-grade beveled acrylic block seated on a weighted brushed brass pedestal. Ideal for milestone birthdays, desk keepsakes, and crisp gallery-quality color portraits.',
    materialDetails:
      '18mm Optical Clear Acrylic, Solid Brushed Brass Stand, UV-Cured HD Print',
    deliveryInfo: 'Dispatched within 48 hours in a cushioned presentation box.',
    originalPrice: 1599,
    discountedPrice: 1149,
    discountPercent: 28,
    badge: 'Trending',
    isFeatured: true,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: false,
    availableSizes: ['5 x 7 in', '6 x 8 in', '8 x 10 in'],
    availableColors: ['Champagne Brass', 'Rose Gold Base', 'Matte Obsidian'],
    images: ['/images/frame-birthday-acrylic.jpg', '/images/gift-engraved-plaque.jpg'],
    stock: 55,
    salesCount: 129,
    ratingAvg: 4.5,
    reviewCount: 1,
  },
  {
    id: 4,
    categoryId: 4,
    categoryName: 'Couple Frames',
    categorySlug: 'couple-frames',
    name: 'The Atelier Couple Keepsake Hamper',
    slug: 'atelier-couple-keepsake-hamper',
    description:
      'A curated luxury gift suite featuring a gold-rimmed custom couple frame, hand-poured vanilla-amber soy candle, monogrammed ceramic mug, and satin gift box.',
    materialDetails:
      'Gilded Metal Frame, 200g Natural Soy Candle, Fine Bone Ceramic Mug, Satin Ribbon Box',
    deliveryInfo: 'Complimentary gift card included. Ships safely cushioned in 3–5 days.',
    originalPrice: 3499,
    discountedPrice: 2799,
    discountPercent: 20,
    badge: 'Special Offer',
    isFeatured: true,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: true,
    availableSizes: ['Standard Hamper', 'Grand Deluxe Hamper'],
    availableColors: ['Ice Silver & Aubergine', 'Champagne & Ivory'],
    images: ['/images/gift-couple-hamper.jpg', '/images/gift-premium-box.jpg'],
    stock: 19,
    salesCount: 98,
    ratingAvg: 5,
    reviewCount: 1,
  },
  {
    id: 5,
    categoryId: 5,
    categoryName: 'Family Frames',
    categorySlug: 'family-frames',
    name: 'Heirloom Multi-Portrait Family Gallery',
    slug: 'heirloom-multi-portrait-family-gallery',
    description:
      'Balanced multi-opening gallery collage crafted in matte walnut wood with acid-free cream bevel matting. Designed to unite generations on a living room wall or mantle.',
    materialDetails:
      'Solid Walnut Moulding, Acid-Free Cream Matboard, Shatterproof Acrylic Glass',
    deliveryInfo:
      'Ready-to-hang hardware included. Ships in reinforced protective packaging.',
    originalPrice: 2799,
    discountedPrice: 2149,
    discountPercent: 23,
    badge: 'Bestseller',
    isFeatured: true,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: false,
    availableSizes: ['4-Photo (14 x 18 in)', '6-Photo (18 x 24 in)'],
    availableColors: ['Matte Walnut', 'Warm Oak', 'Ivory Cream'],
    images: ['/images/frame-collage-family.jpg', '/images/about-craftsmanship.jpg'],
    stock: 31,
    salesCount: 112,
    ratingAvg: 5,
    reviewCount: 0,
  },
  {
    id: 6,
    categoryId: 7,
    categoryName: 'Love Gifts',
    categorySlug: 'love-gifts',
    name: 'Warm Glow Etched Photo Night Lamp',
    slug: 'warm-glow-etched-photo-night-lamp',
    description:
      'Precision laser-engraved optical acrylic plate mounted on a sculpted walnut LED base. Illuminates your favorite portrait and love note with a gentle bedside glow.',
    materialDetails:
      'Cast Acrylic Plate, Oiled Walnut LED Base, Dimmable Warm Light Cable',
    deliveryInfo:
      'Custom engraved and tested before dispatch. Arrives in 4–5 business days.',
    originalPrice: 1999,
    discountedPrice: 1499,
    discountPercent: 25,
    badge: 'Trending',
    isFeatured: true,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: true,
    availableSizes: ['7 x 9 in', '9 x 11 in'],
    availableColors: ['Warm Walnut', 'Champagne Gold Base'],
    images: ['/images/gift-love-lamp.jpg', '/images/frame-birthday-acrylic.jpg'],
    stock: 36,
    salesCount: 162,
    ratingAvg: 5,
    reviewCount: 0,
  },
  {
    id: 7,
    categoryId: 6,
    categoryName: 'Collage Frames',
    categorySlug: 'collage-frames',
    name: 'Botanical Mini-Print Memory Stand',
    slug: 'botanical-mini-print-memory-stand',
    description:
      'Tabletop solid timber display rail with miniature brass clips, curated fine-art mini prints of your photos, and dried floral accent — effortless to refresh anytime.',
    materialDetails: 'Beechwood Base, Solid Brass Clips, 6 Archival Matte Mini Prints',
    deliveryInfo: 'Delivered in a flat gift sleeve within 3–4 business days.',
    originalPrice: 1299,
    discountedPrice: 899,
    discountPercent: 31,
    badge: 'New Arrival',
    isFeatured: true,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: false,
    requireCustomMessage: true,
    availableSizes: ['6-Print Set', '10-Print Set'],
    availableColors: ['Natural Beech', 'Walnut Stain'],
    images: ['/images/frame-polaroid-memory.jpg', '/images/frame-collage-family.jpg'],
    stock: 60,
    salesCount: 74,
    ratingAvg: 5,
    reviewCount: 0,
  },
  {
    id: 8,
    categoryId: 9,
    categoryName: 'Premium Gifts',
    categorySlug: 'premium-gifts',
    name: 'Royal Aubergine Silk Keepsake Suite',
    slug: 'royal-burgundy-silk-keepsake-suite',
    description:
      'Our flagship luxury gifting trunk wrapped in deep aubergine textured linen with marigold foil trim, holding a custom leatherette photo album and framed keepsake portrait.',
    materialDetails:
      'Textured Bookcloth Trunk, Vegan Leatherette Album, Gold Foil Monogramming',
    deliveryInfo: 'White-glove gift wrapping included. Dispatched within 3 business days.',
    originalPrice: 4499,
    discountedPrice: 3699,
    discountPercent: 18,
    badge: 'New Arrival',
    isFeatured: true,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: true,
    availableSizes: ['Classic Suite', 'Signature Heirloom Suite'],
    availableColors: ['Deep Aubergine & Marigold', 'Ice Silver & Gold'],
    images: ['/images/gift-premium-box.jpg', '/images/gift-occasion-hamper.jpg'],
    stock: 15,
    salesCount: 68,
    ratingAvg: 5,
    reviewCount: 0,
  },
  {
    id: 9,
    categoryId: 8,
    categoryName: 'Personalized Gifts',
    categorySlug: 'personalized-gifts',
    name: 'Brushed Brass & Rosewood Plaque',
    slug: 'brushed-brass-rosewood-plaque',
    description:
      'An executive-grade commemorative plaque pairing dark rosewood with a full-color ceramic-coated brass plate and custom dedication inscription.',
    materialDetails: 'Indian Rosewood Stand, Brushed Brass Plate, Velvet Easel Back',
    deliveryInfo: 'Precision engraved in 2 days. Safe gift packaging included.',
    originalPrice: 1799,
    discountedPrice: 1349,
    discountPercent: 25,
    badge: 'Special Offer',
    isFeatured: false,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: true,
    availableSizes: ['6 x 8 in', '8 x 10 in'],
    availableColors: ['Rosewood & Brass', 'Walnut & Champagne'],
    images: ['/images/gift-engraved-plaque.jpg', '/images/frame-classic-gold.jpg'],
    stock: 34,
    salesCount: 85,
    ratingAvg: 5,
    reviewCount: 0,
  },
  {
    id: 10,
    categoryId: 10,
    categoryName: 'Special Occasion Gifts',
    categorySlug: 'special-occasion-gifts',
    name: 'Grand Celebration Leatherette Trunk',
    slug: 'grand-celebration-leatherette-trunk',
    description:
      'Designed for weddings, housewarmings, and milestone celebrations — a keepsake trunk with brass clasps containing a framed portrait and artisan treats.',
    materialDetails: 'Leatherette Trunk, Brass Hardware, Custom Framed Print',
    deliveryInfo: 'Delivered across India in 4–6 business days with custom gift note.',
    originalPrice: 4999,
    discountedPrice: 3999,
    discountPercent: 20,
    badge: 'Special Offer',
    isFeatured: false,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: true,
    availableSizes: ['Standard Trunk', 'Grand Celebration Trunk'],
    availableColors: ['Ice Silver & Brass', 'Aubergine & Brass'],
    images: ['/images/gift-occasion-hamper.jpg', '/images/gift-couple-hamper.jpg'],
    stock: 12,
    salesCount: 54,
    ratingAvg: 5,
    reviewCount: 0,
  },
  {
    id: 11,
    categoryId: 2,
    categoryName: 'Birthday Frames',
    categorySlug: 'birthday-frames',
    name: 'Golden Milestone Portrait Frame',
    slug: 'golden-milestone-portrait-frame',
    description:
      'Minimalist marigold-gold metal frame with double ivory matboard and custom birthday date foil stamping at the lower border.',
    materialDetails: 'Anodized Aluminum Alloy, Double Mat, Archival Satin Print',
    deliveryInfo: 'Ships within 48 hours in gift-ready presentation box.',
    originalPrice: 1499,
    discountedPrice: 1099,
    discountPercent: 27,
    badge: 'New Arrival',
    isFeatured: false,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: false,
    availableSizes: ['6 x 8 in', '8 x 10 in', '10 x 14 in'],
    availableColors: ['Marigold Gold', 'Brushed Rose', 'Classic Black'],
    images: ['/images/frame-classic-gold.jpg', '/images/frame-birthday-acrylic.jpg'],
    stock: 48,
    salesCount: 63,
    ratingAvg: 5,
    reviewCount: 0,
  },
  {
    id: 12,
    categoryId: 1,
    categoryName: 'Customized Photo Frames',
    categorySlug: 'customized-photo-frames',
    name: 'Atelier Dual-Mat Archival Frame',
    slug: 'atelier-dual-mat-archival-frame',
    description:
      'Gallery-grade deep rebate wooden frame featuring our signature museum matboard and handwritten-style personalized caption below your photograph.',
    materialDetails: 'Solid Ash Wood, Museum Grade Matboard, UV-Filtering Glazing',
    deliveryInfo: 'Hand-assembled in 2–3 days. Insured courier delivery.',
    originalPrice: 2199,
    discountedPrice: 1699,
    discountPercent: 23,
    badge: null,
    isFeatured: false,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: true,
    availableSizes: ['8 x 10 in', '12 x 15 in'],
    availableColors: ['Deep Walnut', 'Ivory Ash', 'Aubergine Lacquer'],
    images: ['/images/about-craftsmanship.jpg', '/images/frame-classic-gold.jpg'],
    stock: 25,
    salesCount: 41,
    ratingAvg: 5,
    reviewCount: 0,
  },
];

export function resolveFallbackCatalogGet(url: string): unknown | null {
  const [pathname, query = ''] = url.split('?');
  const params = new URLSearchParams(query);

  if (pathname === '/api/categories') {
    return { categories: FALLBACK_CATEGORIES };
  }

  if (pathname === '/api/products') {
    let list = [...FALLBACK_PRODUCTS];

    const category = params.get('category');
    if (category) {
      list = list.filter((p) => p.categorySlug === category);
    }

    const featured = params.get('featured');
    if (featured === 'true' || featured === '1') {
      list = list.filter((p) => p.isFeatured);
    }

    const q = params.get('q')?.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
      );
    }

    const minPrice = Number(params.get('minPrice'));
    if (!Number.isNaN(minPrice) && minPrice > 0) {
      list = list.filter((p) => p.discountedPrice >= minPrice);
    }

    const maxPrice = Number(params.get('maxPrice'));
    if (!Number.isNaN(maxPrice) && maxPrice > 0) {
      list = list.filter((p) => p.discountedPrice <= maxPrice);
    }

    const sort = params.get('sort');
    if (sort === 'price_asc') {
      list.sort((a, b) => a.discountedPrice - b.discountedPrice);
    } else if (sort === 'price_desc') {
      list.sort((a, b) => b.discountedPrice - a.discountedPrice);
    } else if (sort === 'best_selling') {
      list.sort((a, b) => b.salesCount - a.salesCount);
    } else if (sort === 'newest') {
      list.sort((a, b) => b.id - a.id);
    }

    const total = list.length;
    const limit = Number(params.get('limit')) || total || 12;
    const page = Math.max(1, Number(params.get('page')) || 1);
    const start = (page - 1) * limit;
    const paged = list.slice(start, start + limit);

    return { products: paged, total };
  }

  if (pathname.startsWith('/api/products/') && !pathname.endsWith('/can-review')) {
    const slug = decodeURIComponent(pathname.replace('/api/products/', ''));
    const product =
      FALLBACK_PRODUCTS.find((p) => p.slug === slug || String(p.id) === slug) ?? null;
    if (!product) return null;
    const related = FALLBACK_PRODUCTS.filter(
      (p) => p.id !== product.id && p.categorySlug === product.categorySlug
    ).slice(0, 4);
    return { product, reviews: [], related };
  }

  return null;
}
