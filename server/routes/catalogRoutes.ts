import { Router } from 'express';
import { db, recomputeProductRating } from '../db.ts';
import { requireAuth } from '../auth.ts';

const router = Router();

interface ProductRow {
  id: number;
  category_id: number;
  category_name: string;
  category_slug: string;
  name: string;
  slug: string;
  description: string;
  material_details: string;
  delivery_info: string;
  original_price: number;
  discounted_price: number;
  badge: string | null;
  is_featured: number;
  is_customizable: number;
  require_photo_upload: number;
  require_custom_name: number;
  require_custom_message: number;
  available_sizes_json: string;
  available_colors_json: string;
  images_json: string;
  stock: number;
  sales_count: number;
  rating_avg: number;
  review_count: number;
  created_at: string;
  updated_at: string;
}

export function serializeProduct(row: ProductRow) {
  const discountPercent =
    row.original_price > row.discounted_price && row.original_price > 0
      ? Math.round(((row.original_price - row.discounted_price) / row.original_price) * 100)
      : 0;
  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category_name,
    categorySlug: row.category_slug,
    name: row.name,
    slug: row.slug,
    description: row.description,
    materialDetails: row.material_details,
    deliveryInfo: row.delivery_info,
    originalPrice: row.original_price,
    discountedPrice: row.discounted_price,
    discountPercent,
    badge: row.badge,
    isFeatured: Boolean(row.is_featured),
    isCustomizable: Boolean(row.is_customizable),
    requirePhotoUpload: Boolean(row.require_photo_upload),
    requireCustomName: Boolean(row.require_custom_name),
    requireCustomMessage: Boolean(row.require_custom_message),
    availableSizes: JSON.parse(row.available_sizes_json) as string[],
    availableColors: JSON.parse(row.available_colors_json) as string[],
    images: JSON.parse(row.images_json) as string[],
    stock: row.stock,
    salesCount: row.sales_count,
    ratingAvg: row.rating_avg,
    reviewCount: row.review_count,
    createdAt: row.created_at,
  };
}

export function getStoreSettingsMap(): Record<string, string> {
  const rows = db.prepare(`SELECT key, value FROM store_settings`).all() as Array<{
    key: string;
    value: string;
  }>;
  const map: Record<string, string> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

export function isPaymentGatewayConfigured(): boolean {
  return Boolean(
    process.env.PAYMENT_GATEWAY_PROVIDER?.trim() &&
      process.env.PAYMENT_GATEWAY_KEY_ID?.trim() &&
      process.env.PAYMENT_GATEWAY_KEY_SECRET?.trim()
  );
}

router.get('/store-info', (_req, res) => {
  const settings = getStoreSettingsMap();
  res.json({
    businessEmail: settings.business_email || '',
    whatsappNumber: settings.whatsapp_number || '',
    instagramUrl: settings.instagram_url || '',
    businessAddress: settings.business_address || '',
    businessHours: settings.business_hours || '',
    upiId: settings.upi_id || '',
    freeShippingThreshold: Number(settings.free_shipping_threshold || 1499),
    defaultDeliveryFee: Number(settings.default_delivery_fee || 99),
    paymentGatewayConfigured: isPaymentGatewayConfigured(),
    paymentGatewayProvider: isPaymentGatewayConfigured()
      ? process.env.PAYMENT_GATEWAY_PROVIDER
      : null,
  });
});

router.get('/categories', (_req, res) => {
  const categories = db
    .prepare(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all();
  res.json({ categories });
});

router.get('/products', (req, res) => {
  const q = String(req.query.q ?? '').trim();
  const category = String(req.query.category ?? '').trim();
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;
  const minRating = req.query.minRating ? Number(req.query.minRating) : null;
  const minDiscount = req.query.minDiscount ? Number(req.query.minDiscount) : null;
  const newArrivals = req.query.newArrivals === 'true';
  const featured = req.query.featured === 'true';
  const badge = String(req.query.badge ?? '').trim();
  const sort = String(req.query.sort ?? 'best_selling');
  const page = Math.max(1, Number(req.query.page ?? 1) || 1);
  const limit = Math.min(48, Math.max(1, Number(req.query.limit ?? 12) || 12));

  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (q) {
    const like = `%${q}%`;
    conditions.push(`(p.name LIKE ? OR p.description LIKE ? OR p.material_details LIKE ? OR c.name LIKE ?)`);
    params.push(like, like, like, like);
  }
  if (category) {
    conditions.push(`c.slug = ?`);
    params.push(category);
  }
  if (minPrice !== null && !Number.isNaN(minPrice)) {
    conditions.push(`p.discounted_price >= ?`);
    params.push(minPrice);
  }
  if (maxPrice !== null && !Number.isNaN(maxPrice)) {
    conditions.push(`p.discounted_price <= ?`);
    params.push(maxPrice);
  }
  if (minRating !== null && !Number.isNaN(minRating)) {
    conditions.push(`p.rating_avg >= ?`);
    params.push(minRating);
  }
  if (minDiscount !== null && !Number.isNaN(minDiscount) && minDiscount > 0) {
    conditions.push(
      `p.original_price > 0 AND ((p.original_price - p.discounted_price) * 100.0 / p.original_price) >= ?`
    );
    params.push(minDiscount);
  }
  if (newArrivals) {
    conditions.push(`p.badge = 'New Arrival'`);
  }
  if (featured) {
    conditions.push(`p.is_featured = 1`);
  }
  if (badge) {
    conditions.push(`p.badge = ?`);
    params.push(badge);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  let orderBy = `p.sales_count DESC, p.id DESC`;
  switch (sort) {
    case 'price_asc':
      orderBy = `p.discounted_price ASC, p.id DESC`;
      break;
    case 'price_desc':
      orderBy = `p.discounted_price DESC, p.id DESC`;
      break;
    case 'newest':
      orderBy = `p.created_at DESC, p.id DESC`;
      break;
    case 'top_rated':
      orderBy = `p.rating_avg DESC, p.review_count DESC, p.id DESC`;
      break;
    case 'best_selling':
    default:
      orderBy = `p.sales_count DESC, p.is_featured DESC, p.id DESC`;
      break;
  }

  const countRow = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM products p JOIN categories c ON c.id = p.category_id ${whereClause}`
    )
    .get(...params) as { cnt: number };

  const total = countRow.cnt;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const offset = (page - 1) * limit;

  const rows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as unknown as ProductRow[];

  res.json({
    products: rows.map(serializeProduct),
    total,
    page,
    totalPages,
  });
});

router.get('/products/:slugOrId', (req, res) => {
  const param = req.params.slugOrId;
  const isNumeric = /^\d+$/.test(param);
  const row = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE ${isNumeric ? 'p.id = ?' : 'p.slug = ?'}`
    )
    .get(isNumeric ? Number(param) : param) as ProductRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const reviews = db
    .prepare(
      `SELECT id, customer_name, rating, comment, verified_purchase, created_at
       FROM reviews
       WHERE product_id = ?
       ORDER BY created_at DESC, id DESC`
    )
    .all(row.id);

  const relatedRows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.id != ? AND p.category_id = ?
       ORDER BY p.sales_count DESC
       LIMIT 4`
    )
    .all(row.id, row.category_id) as unknown as ProductRow[];

  res.json({
    product: serializeProduct(row),
    reviews,
    relatedProducts: relatedRows.map(serializeProduct),
  });
});

function findVerifiedPurchaseOrder(userId: number, productId: number): number | null {
  const row = db
    .prepare(
      `SELECT o.id
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       WHERE o.user_id = ? AND oi.product_id = ? AND o.order_status != 'Cancelled'
       ORDER BY o.id DESC
       LIMIT 1`
    )
    .get(userId, productId) as { id: number } | undefined;
  return row ? row.id : null;
}

router.get('/products/:id/can-review', (req, res) => {
  if (!req.user) {
    res.json({ eligible: false, alreadyReviewed: false, reason: 'auth_required' });
    return;
  }
  const productId = Number(req.params.id);
  const existing = db
    .prepare(`SELECT id FROM reviews WHERE product_id = ? AND user_id = ?`)
    .get(productId, req.user.id);
  if (existing) {
    res.json({ eligible: false, alreadyReviewed: true, reason: 'already_reviewed' });
    return;
  }
  const orderId = findVerifiedPurchaseOrder(req.user.id, productId);
  res.json({
    eligible: orderId !== null,
    alreadyReviewed: false,
    reason: orderId !== null ? 'verified' : 'purchase_required',
  });
});

router.post('/products/:id/reviews', requireAuth, (req, res) => {
  const productId = Number(req.params.id);
  const rating = Number(req.body?.rating);
  const comment = String(req.body?.comment ?? '').trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
    return;
  }
  if (comment.length < 5) {
    res.status(400).json({ error: 'Please write at least 5 characters for your review.' });
    return;
  }

  const product = db.prepare(`SELECT id FROM products WHERE id = ?`).get(productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const orderId = findVerifiedPurchaseOrder(req.user!.id, productId);
  if (!orderId) {
    res.status(403).json({
      error: 'Only verified customers who have purchased this product can submit a review.',
    });
    return;
  }

  const duplicate = db
    .prepare(`SELECT id FROM reviews WHERE product_id = ? AND user_id = ?`)
    .get(productId, req.user!.id);
  if (duplicate) {
    res.status(409).json({ error: 'You have already reviewed this product.' });
    return;
  }

  const info = db
    .prepare(
      `INSERT INTO reviews (product_id, user_id, order_id, customer_name, rating, comment, verified_purchase)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    )
    .run(productId, req.user!.id, orderId, req.user!.name, rating, comment);

  recomputeProductRating(productId);

  const review = db
    .prepare(
      `SELECT id, customer_name, rating, comment, verified_purchase, created_at
       FROM reviews WHERE id = ?`
    )
    .get(Number(info.lastInsertRowid));

  res.status(201).json({ review });
});

router.post('/contact', (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim();
  const phone = String(req.body?.phone ?? '').trim();
  const subject = String(req.body?.subject ?? '').trim();
  const message = String(req.body?.message ?? '').trim();

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || message.length < 5) {
    res.status(400).json({ error: 'Please fill in your name, valid email, subject, and message.' });
    return;
  }

  const info = db
    .prepare(
      `INSERT INTO contact_inquiries (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)`
    )
    .run(name, email, phone, subject, message);

  res.status(201).json({
    id: Number(info.lastInsertRowid),
    message: 'Thank you for reaching out! Your message has been received by DM CREATIONS.',
  });
});

export default router;
