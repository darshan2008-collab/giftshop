import { db, recomputeProductRating } from './db.ts';
import { hashPassword } from './auth.ts';

export function runSeed(): void {
  const defaultSettings: Array<[string, string]> = [
    ['business_email', ''],
    ['whatsapp_number', ''],
    ['instagram_url', ''],
    ['business_address', ''],
    ['business_hours', ''],
    ['upi_id', ''],
    ['free_shipping_threshold', '1499'],
    ['default_delivery_fee', '99'],
  ];

  const insertSetting = db.prepare(
    `INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)`
  );
  for (const [k, v] of defaultSettings) {
    insertSetting.run(k, v);
  }

  // Optional environment-configured administrator account (never hardcoded)
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  if (adminEmail && adminPassword && adminPassword.length >= 8) {
    const existingAdmin = db.prepare(`SELECT id FROM users WHERE email = ?`).get(adminEmail);
    if (!existingAdmin) {
      db.prepare(
        `INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, 'admin', '')`
      ).run('Store Administrator', adminEmail, hashPassword(adminPassword));
    }
  }

  const categoryCount = db.prepare(`SELECT COUNT(*) AS cnt FROM categories`).get() as {
    cnt: number;
  };
  if (categoryCount.cnt > 0) {
    return;
  }

  const categories = [
    {
      name: 'Customized Photo Frames',
      slug: 'customized-photo-frames',
      description: 'Handcrafted heirloom wooden and metallic frames tailored to your cherished photographs.',
      image_url: '/images/frame-classic-gold.jpg',
      sort_order: 1,
    },
    {
      name: 'Birthday Frames',
      slug: 'birthday-frames',
      description: 'Radiant keepsake frames designed to celebrate milestone birthdays in timeless style.',
      image_url: '/images/frame-birthday-acrylic.jpg',
      sort_order: 2,
    },
    {
      name: 'Anniversary Frames',
      slug: 'anniversary-frames',
      description: 'Illuminated and engraved anniversary keepsakes honoring years of togetherness.',
      image_url: '/images/gift-anniversary-keepsake.jpg',
      sort_order: 3,
    },
    {
      name: 'Couple Frames',
      slug: 'couple-frames',
      description: 'Romantic bespoke frames and curated duos celebrating love stories.',
      image_url: '/images/gift-couple-hamper.jpg',
      sort_order: 4,
    },
    {
      name: 'Family Frames',
      slug: 'family-frames',
      description: 'Warm gallery-style walnut and cream-matted frames made for family portraits.',
      image_url: '/images/frame-collage-family.jpg',
      sort_order: 5,
    },
    {
      name: 'Collage Frames',
      slug: 'collage-frames',
      description: 'Multi-window layouts and polaroid stands capturing an entire chapter of memories.',
      image_url: '/images/frame-polaroid-memory.jpg',
      sort_order: 6,
    },
    {
      name: 'Love Gifts',
      slug: 'love-gifts',
      description: 'Warm glowing photo lamps and heartfelt keepsakes crafted for someone unforgettable.',
      image_url: '/images/gift-love-lamp.jpg',
      sort_order: 7,
    },
    {
      name: 'Personalized Gifts',
      slug: 'personalized-gifts',
      description: 'Custom engraved plaques, etched acrylics, and monogrammed treasures.',
      image_url: '/images/gift-engraved-plaque.jpg',
      sort_order: 8,
    },
    {
      name: 'Premium Gifts',
      slug: 'premium-gifts',
      description: 'Signature velvet-lined gift boxes with artisanal framing and silk ribbon presentation.',
      image_url: '/images/gift-premium-box.jpg',
      sort_order: 9,
    },
    {
      name: 'Special Occasion Gifts',
      slug: 'special-occasion-gifts',
      description: 'Curated celebration trunks for weddings, housewarmings, and festive milestones.',
      image_url: '/images/gift-occasion-hamper.jpg',
      sort_order: 10,
    },
  ];

  const insertCat = db.prepare(
    `INSERT INTO categories (name, slug, description, image_url, sort_order)
     VALUES (?, ?, ?, ?, ?)`
  );
  const catIdBySlug = new Map<string, number>();
  for (const cat of categories) {
    const info = insertCat.run(cat.name, cat.slug, cat.description, cat.image_url, cat.sort_order);
    catIdBySlug.set(cat.slug, Number(info.lastInsertRowid));
  }

  const products = [
    {
      category_slug: 'customized-photo-frames',
      name: 'Champagne Crest Walnut Frame',
      slug: 'champagne-crest-walnut-frame',
      description:
        'A signature DM CREATIONS heirloom frame combining solid seasoned walnut wood with a brushed champagne-gold inner bevel. Printed on archival matte cotton paper with custom brass-plate engraving.',
      material_details: 'Seasoned Walnut Wood, Brushed Brass Trim, Anti-Glare Museum Acrylic, Archival 310gsm Print',
      delivery_info: 'Crafted to order in 2–3 business days. Insured gift-boxed delivery across India in 4–6 days.',
      original_price: 1899,
      discounted_price: 1399,
      badge: 'Bestseller',
      is_featured: 1,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 1,
      require_custom_message: 0,
      available_sizes: ['6 x 8 in', '8 x 12 in', '12 x 16 in'],
      available_colors: ['Champagne Gold & Walnut', 'Deep Burgundy Trim', 'Classic Espresso'],
      images: ['/images/frame-classic-gold.jpg', '/images/gift-premium-box.jpg', '/images/about-craftsmanship.jpg'],
      stock: 42,
      sales_count: 184,
    },
    {
      category_slug: 'anniversary-frames',
      name: 'Lumiere LED Rose Shadow Box',
      slug: 'lumiere-led-rose-shadow-box',
      description:
        'Handcrafted deep-profile shadow box frame featuring preserved ivory botanical roses, warm ambient LED backlighting, and a custom-engraved anniversary plaque inside a velvet-touch keepsake sleeve.',
      material_details: 'Hardwood Frame, Preserved Ivory Florals, Warm 2700K USB-C LED Strip, Laser-Etched Plaque',
      delivery_info: 'Ships in signature burgundy gift wrapping within 3 business days.',
      original_price: 2999,
      discounted_price: 2299,
      badge: 'Bestseller',
      is_featured: 1,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 1,
      require_custom_message: 1,
      available_sizes: ['8 x 10 in', '10 x 12 in'],
      available_colors: ['Burgundy & Gold', 'Ivory & Walnut'],
      images: ['/images/gift-anniversary-keepsake.jpg', '/images/frame-classic-gold.jpg'],
      stock: 28,
      sales_count: 146,
    },
    {
      category_slug: 'birthday-frames',
      name: 'Crystal Bevel Brass Desk Block',
      slug: 'crystal-bevel-brass-desk-block',
      description:
        'Optical-grade beveled acrylic block seated on a weighted brushed brass pedestal. Ideal for milestone birthdays, desk keepsakes, and crisp gallery-quality color portraits.',
      material_details: '18mm Optical Clear Acrylic, Solid Brushed Brass Stand, UV-Cured HD Print',
      delivery_info: 'Dispatched within 48 hours in a cushioned cream presentation box.',
      original_price: 1599,
      discounted_price: 1149,
      badge: 'Trending',
      is_featured: 1,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 1,
      require_custom_message: 0,
      available_sizes: ['5 x 7 in', '6 x 8 in', '8 x 10 in'],
      available_colors: ['Champagne Brass', 'Rose Gold Base', 'Matte Obsidian'],
      images: ['/images/frame-birthday-acrylic.jpg', '/images/gift-engraved-plaque.jpg'],
      stock: 55,
      sales_count: 129,
    },
    {
      category_slug: 'couple-frames',
      name: 'The Atelier Couple Keepsake Hamper',
      slug: 'atelier-couple-keepsake-hamper',
      description:
        'A curated luxury gift suite featuring a gold-rimmed custom couple frame, hand-poured vanilla-amber soy candle, monogrammed ceramic mug, and satin deep-burgundy gift box.',
      material_details: 'Gilded Metal Frame, 200g Natural Soy Candle, Fine Bone Ceramic Mug, Satin Ribbon Box',
      delivery_info: 'Complimentary gift card included. Ships safely cushioned in 3–5 days.',
      original_price: 3499,
      discounted_price: 2799,
      badge: 'Special Offer',
      is_featured: 1,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 1,
      require_custom_message: 1,
      available_sizes: ['Standard Hamper', 'Grand Deluxe Hamper'],
      available_colors: ['Cream & Burgundy', 'Champagne & Ivory'],
      images: ['/images/gift-couple-hamper.jpg', '/images/gift-premium-box.jpg'],
      stock: 19,
      sales_count: 98,
    },
    {
      category_slug: 'family-frames',
      name: 'Heirloom Multi-Portrait Family Gallery',
      slug: 'heirloom-multi-portrait-family-gallery',
      description:
        'Balanced multi-opening gallery collage crafted in matte walnut wood with acid-free cream bevel matting. Designed to unite generations on a living room wall or mantle.',
      material_details: 'Solid Walnut Moulding, Acid-Free Cream Matboard, Shatterproof Acrylic Glass',
      delivery_info: 'Ready-to-hang hardware included. Ships in reinforced protective packaging.',
      original_price: 2799,
      discounted_price: 2149,
      badge: 'Bestseller',
      is_featured: 1,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 1,
      require_custom_message: 0,
      available_sizes: ['4-Photo (14 x 18 in)', '6-Photo (18 x 24 in)'],
      available_colors: ['Matte Walnut', 'Warm Oak', 'Ivory Cream'],
      images: ['/images/frame-collage-family.jpg', '/images/about-craftsmanship.jpg'],
      stock: 31,
      sales_count: 112,
    },
    {
      category_slug: 'love-gifts',
      name: 'Warm Glow Etched Photo Night Lamp',
      slug: 'warm-glow-etched-photo-night-lamp',
      description:
        'Precision laser-engraved optical acrylic plate mounted on a sculpted walnut LED base. Illuminates your favorite portrait and love note with a gentle bedside glow.',
      material_details: 'Cast Acrylic Plate, Oiled Walnut LED Base, Dimmable Warm Light Cable',
      delivery_info: 'Custom engraved and tested before dispatch. Arrives in 4–5 business days.',
      original_price: 1999,
      discounted_price: 1499,
      badge: 'Trending',
      is_featured: 1,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 1,
      require_custom_message: 1,
      available_sizes: ['7 x 9 in', '9 x 11 in'],
      available_colors: ['Warm Walnut', 'Champagne Gold Base'],
      images: ['/images/gift-love-lamp.jpg', '/images/frame-birthday-acrylic.jpg'],
      stock: 36,
      sales_count: 162,
    },
    {
      category_slug: 'collage-frames',
      name: 'Botanical Mini-Print Memory Stand',
      slug: 'botanical-mini-print-memory-stand',
      description:
        'Tabletop solid timber display rail with miniature brass clips, curated fine-art mini prints of your photos, and dried floral accent — effortless to refresh anytime.',
      material_details: 'Beechwood Base, Solid Brass Clips, 6 Archival Matte Mini Prints',
      delivery_info: 'Delivered in a flat gift sleeve within 3–4 business days.',
      original_price: 1299,
      discounted_price: 899,
      badge: 'New Arrival',
      is_featured: 1,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 0,
      require_custom_message: 1,
      available_sizes: ['6-Print Set', '10-Print Set'],
      available_colors: ['Natural Beech', 'Walnut Stain'],
      images: ['/images/frame-polaroid-memory.jpg', '/images/frame-collage-family.jpg'],
      stock: 60,
      sales_count: 74,
    },
    {
      category_slug: 'premium-gifts',
      name: 'Royal Burgundy Silk Keepsake Suite',
      slug: 'royal-burgundy-silk-keepsake-suite',
      description:
        'Our flagship luxury gifting trunk wrapped in deep burgundy textured linen with champagne gold foil trim, holding a custom leatherette photo album and framed keepsake portrait.',
      material_details: 'Textured Bookcloth Trunk, Vegan Leatherette Album, Gold Foil Monogramming',
      delivery_info: 'White-glove gift wrapping included. Dispatched within 3 business days.',
      original_price: 4499,
      discounted_price: 3699,
      badge: 'New Arrival',
      is_featured: 1,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 1,
      require_custom_message: 1,
      available_sizes: ['Classic Suite', 'Signature Heirloom Suite'],
      available_colors: ['Deep Burgundy & Gold', 'Cream Silk & Gold'],
      images: ['/images/gift-premium-box.jpg', '/images/gift-occasion-hamper.jpg'],
      stock: 15,
      sales_count: 68,
    },
    {
      category_slug: 'personalized-gifts',
      name: 'Brushed Brass & Rosewood Plaque',
      slug: 'brushed-brass-rosewood-plaque',
      description:
        'An executive-grade commemorative plaque pairing dark rosewood with a full-color ceramic-coated brass plate and custom dedication inscription.',
      material_details: 'Indian Rosewood Stand, Brushed Brass Plate, Velvet Easel Back',
      delivery_info: 'Precision engraved in 2 days. Safe gift packaging included.',
      original_price: 1799,
      discounted_price: 1349,
      badge: 'Special Offer',
      is_featured: 0,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 1,
      require_custom_message: 1,
      available_sizes: ['6 x 8 in', '8 x 10 in'],
      available_colors: ['Rosewood & Brass', 'Walnut & Champagne'],
      images: ['/images/gift-engraved-plaque.jpg', '/images/frame-classic-gold.jpg'],
      stock: 34,
      sales_count: 85,
    },
    {
      category_slug: 'special-occasion-gifts',
      name: 'Grand Celebration Leatherette Trunk',
      slug: 'grand-celebration-leatherette-trunk',
      description:
        'Designed for weddings, housewarmings, and milestone celebrations — a cream leatherette keepsake trunk with brass clasps containing a framed portrait and artisan treats.',
      material_details: 'Cream Leatherette Trunk, Brass Hardware, Custom Framed Print',
      delivery_info: 'Delivered across India in 4–6 business days with custom gift note.',
      original_price: 4999,
      discounted_price: 3999,
      badge: 'Special Offer',
      is_featured: 0,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 1,
      require_custom_message: 1,
      available_sizes: ['Standard Trunk', 'Grand Celebration Trunk'],
      available_colors: ['Cream & Brass', 'Burgundy & Brass'],
      images: ['/images/gift-occasion-hamper.jpg', '/images/gift-couple-hamper.jpg'],
      stock: 12,
      sales_count: 54,
    },
    {
      category_slug: 'birthday-frames',
      name: 'Golden Milestone Portrait Frame',
      slug: 'golden-milestone-portrait-frame',
      description:
        'Minimalist champagne-gold metal frame with double ivory matboard and custom birthday date foil stamping at the lower border.',
      material_details: 'Anodized Aluminum Alloy, Double Cream Mat, Archival Satin Print',
      delivery_info: 'Ships within 48 hours in gift-ready presentation box.',
      original_price: 1499,
      discounted_price: 1099,
      badge: 'New Arrival',
      is_featured: 0,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 1,
      require_custom_message: 0,
      available_sizes: ['6 x 8 in', '8 x 10 in', '10 x 14 in'],
      available_colors: ['Champagne Gold', 'Brushed Rose', 'Classic Black'],
      images: ['/images/frame-classic-gold.jpg', '/images/frame-birthday-acrylic.jpg'],
      stock: 48,
      sales_count: 63,
    },
    {
      category_slug: 'customized-photo-frames',
      name: 'Atelier Dual-Mat Archival Frame',
      slug: 'atelier-dual-mat-archival-frame',
      description:
        'Gallery-grade deep rebate wooden frame featuring our signature cream museum matboard and handwritten-style personalized caption below your photograph.',
      material_details: 'Solid Ash Wood, Museum Grade Matboard, UV-Filtering Glazing',
      delivery_info: 'Hand-assembled in 2–3 days. Insured courier delivery.',
      original_price: 2199,
      discounted_price: 1699,
      badge: null,
      is_featured: 0,
      is_customizable: 1,
      require_photo_upload: 1,
      require_custom_name: 1,
      require_custom_message: 1,
      available_sizes: ['8 x 10 in', '12 x 15 in'],
      available_colors: ['Deep Walnut', 'Ivory Ash', 'Burgundy Lacquer'],
      images: ['/images/about-craftsmanship.jpg', '/images/frame-classic-gold.jpg'],
      stock: 25,
      sales_count: 41,
    },
  ];

  const insertProduct = db.prepare(`
    INSERT INTO products (
      category_id, name, slug, description, material_details, delivery_info,
      original_price, discounted_price, badge, is_featured, is_customizable,
      require_photo_upload, require_custom_name, require_custom_message,
      available_sizes_json, available_colors_json, images_json, stock, sales_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const productIds: number[] = [];
  for (const p of products) {
    const catId = catIdBySlug.get(p.category_slug)!;
    const info = insertProduct.run(
      catId,
      p.name,
      p.slug,
      p.description,
      p.material_details,
      p.delivery_info,
      p.original_price,
      p.discounted_price,
      p.badge,
      p.is_featured,
      p.is_customizable,
      p.require_photo_upload,
      p.require_custom_name,
      p.require_custom_message,
      JSON.stringify(p.available_sizes),
      JSON.stringify(p.available_colors),
      JSON.stringify(p.images),
      p.stock,
      p.sales_count
    );
    productIds.push(Number(info.lastInsertRowid));
  }

  // Seed realistic initial verified customer showcase reviews
  const sampleReviews = [
    {
      idx: 0,
      name: 'Ananya Sharma',
      rating: 5,
      comment:
        'The walnut finish and champagne gold border feel genuinely heirloom-grade. My parents were speechless when they opened it for their 25th anniversary.',
      date: '2026-11-18 11:20:00',
    },
    {
      idx: 0,
      name: 'Rohan Malhotra',
      rating: 5,
      comment:
        'Print clarity is crisp and the gift box presentation saved me from needing extra wrapping. Worth every rupee.',
      date: '2026-11-29 16:45:00',
    },
    {
      idx: 1,
      name: 'Meera Nair',
      rating: 5,
      comment:
        'The warm LED backlight around the preserved ivory roses looks breathtaking in the evening. Truly thoughtful craftsmanship.',
      date: '2026-11-22 19:10:00',
    },
    {
      idx: 2,
      name: 'Vikram Patel',
      rating: 4,
      comment:
        'Crystal clear acrylic block with a heavy brass base that feels super premium on a study desk.',
      date: '2026-12-01 10:05:00',
    },
    {
      idx: 3,
      name: 'Sneha Kapoor',
      rating: 5,
      comment:
        'Ordered the Couple Keepsake Hamper for my sister’s engagement. Every single item inside smelled and looked luxurious.',
      date: '2026-11-26 14:30:00',
    },
    {
      idx: 4,
      name: 'Arjun Deshmukh',
      rating: 5,
      comment:
        'The cream bevel matboard makes our family portraits look like an art gallery piece. Zero glare even near windows.',
      date: '2026-11-14 09:50:00',
    },
    {
      idx: 5,
      name: 'Kavya Reddy',
      rating: 5,
      comment:
        'Such a romantic bedside gift! The laser etching captured our photo details cleanly and the warm light is very soothing.',
      date: '2026-12-03 20:15:00',
    },
    {
      idx: 6,
      name: 'Devika Joshi',
      rating: 5,
      comment:
        'Love how easy it is to swap mini prints on the beechwood stand. Looks gorgeous on our bookshelf.',
      date: '2026-12-05 13:40:00',
    },
    {
      idx: 7,
      name: 'Siddharth Verma',
      rating: 5,
      comment:
        'The burgundy silk keepsake trunk is pure luxury. Unboxing alone felt like an occasion.',
      date: '2026-12-06 18:00:00',
    },
  ];

  const insertReview = db.prepare(`
    INSERT INTO reviews (product_id, user_id, order_id, customer_name, rating, comment, verified_purchase, created_at)
    VALUES (?, NULL, NULL, ?, ?, ?, 1, ?)
  `);

  for (const r of sampleReviews) {
    const pid = productIds[r.idx];
    if (pid) {
      insertReview.run(pid, r.name, r.rating, r.comment, r.date);
    }
  }

  for (const pid of productIds) {
    recomputeProductRating(pid);
  }
}
