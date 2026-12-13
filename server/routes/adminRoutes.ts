import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { Router } from 'express';
import { db, uploadsDir } from '../db.ts';
import { requireAdmin } from '../auth.ts';
import { serializeProduct } from './catalogRoutes.ts';

const router = Router();
router.use(requireAdmin);

const productImageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(uploadsDir, 'products'));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `prod-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const uploadProductImage = multer({
  storage: productImageStorage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP images are supported.'));
    }
  },
});

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

router.get('/analytics', (_req, res) => {
  const orderStats = db
    .prepare(
      `SELECT
        COUNT(*) AS total_orders,
        COALESCE(SUM(CASE WHEN order_status != 'Cancelled' THEN final_amount ELSE 0 END), 0) AS total_revenue,
        COUNT(CASE WHEN order_status = 'Pending' THEN 1 END) AS pending_orders
       FROM orders`
    )
    .get() as { total_orders: number; total_revenue: number; pending_orders: number };

  const customerStats = db
    .prepare(`SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'`)
    .get() as { total_customers: number };

  const bestSelling = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ORDER BY p.sales_count DESC, p.id DESC
       LIMIT 5`
    )
    .all() as unknown as Array<Parameters<typeof serializeProduct>[0]>;

  const recentOrders = db
    .prepare(`SELECT * FROM orders ORDER BY id DESC LIMIT 8`)
    .all();

  res.json({
    totalOrders: orderStats.total_orders,
    totalRevenue: Math.round(orderStats.total_revenue * 100) / 100,
    pendingOrders: orderStats.pending_orders,
    totalCustomers: customerStats.total_customers,
    bestSellingProducts: bestSelling.map(serializeProduct),
    recentOrders,
  });
});

router.post('/uploads/product', (req, res) => {
  uploadProductImage.single('image')(req, res, (err) => {
    if (err) {
      res.status(400).json({ error: err.message || 'Upload failed.' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided.' });
      return;
    }
    res.status(201).json({ url: `/uploads/products/${req.file.filename}` });
  });
});

// Product Management
router.get('/products', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ORDER BY p.id DESC`
    )
    .all() as unknown as Array<Parameters<typeof serializeProduct>[0]>;
  res.json({ products: rows.map(serializeProduct) });
});

router.post('/products', (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const categoryId = Number(req.body?.categoryId);
  const description = String(req.body?.description ?? '').trim();
  const materialDetails = String(req.body?.materialDetails ?? '').trim();
  const deliveryInfo = String(req.body?.deliveryInfo ?? '').trim();
  const originalPrice = Number(req.body?.originalPrice);
  const discountedPrice = Number(req.body?.discountedPrice);
  const badge = req.body?.badge ? String(req.body.badge).trim() : null;
  const isFeatured = req.body?.isFeatured ? 1 : 0;
  const isCustomizable = req.body?.isCustomizable !== false ? 1 : 0;
  const requirePhotoUpload = req.body?.requirePhotoUpload ? 1 : 0;
  const requireCustomName = req.body?.requireCustomName ? 1 : 0;
  const requireCustomMessage = req.body?.requireCustomMessage ? 1 : 0;
  const stock = Math.max(0, Number(req.body?.stock ?? 0) || 0);
  const availableSizes = Array.isArray(req.body?.availableSizes) ? req.body.availableSizes : [];
  const availableColors = Array.isArray(req.body?.availableColors) ? req.body.availableColors : [];
  const images = Array.isArray(req.body?.images) && req.body.images.length > 0
    ? req.body.images
    : ['/images/frame-classic-gold.jpg'];

  if (!name || !categoryId || !description || Number.isNaN(originalPrice) || Number.isNaN(discountedPrice)) {
    res.status(400).json({ error: 'Name, category, description, and valid prices are required.' });
    return;
  }

  let slug = slugify(name);
  const dup = db.prepare(`SELECT id FROM products WHERE slug = ?`).get(slug);
  if (dup) {
    slug = `${slug}-${crypto.randomBytes(2).toString('hex')}`;
  }

  const info = db
    .prepare(
      `INSERT INTO products (
        category_id, name, slug, description, material_details, delivery_info,
        original_price, discounted_price, badge, is_featured, is_customizable,
        require_photo_upload, require_custom_name, require_custom_message,
        available_sizes_json, available_colors_json, images_json, stock
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      categoryId,
      name,
      slug,
      description,
      materialDetails,
      deliveryInfo,
      originalPrice,
      discountedPrice,
      badge,
      isFeatured,
      isCustomizable,
      requirePhotoUpload,
      requireCustomName,
      requireCustomMessage,
      JSON.stringify(availableSizes),
      JSON.stringify(availableColors),
      JSON.stringify(images),
      stock
    );

  const created = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
    )
    .get(Number(info.lastInsertRowid)) as unknown as Parameters<typeof serializeProduct>[0];

  res.status(201).json({ product: serializeProduct(created) });
});

router.put('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT id FROM products WHERE id = ?`).get(id);
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const name = String(req.body?.name ?? '').trim();
  const categoryId = Number(req.body?.categoryId);
  const description = String(req.body?.description ?? '').trim();
  const materialDetails = String(req.body?.materialDetails ?? '').trim();
  const deliveryInfo = String(req.body?.deliveryInfo ?? '').trim();
  const originalPrice = Number(req.body?.originalPrice);
  const discountedPrice = Number(req.body?.discountedPrice);
  const badge = req.body?.badge ? String(req.body.badge).trim() : null;
  const isFeatured = req.body?.isFeatured ? 1 : 0;
  const isCustomizable = req.body?.isCustomizable !== false ? 1 : 0;
  const requirePhotoUpload = req.body?.requirePhotoUpload ? 1 : 0;
  const requireCustomName = req.body?.requireCustomName ? 1 : 0;
  const requireCustomMessage = req.body?.requireCustomMessage ? 1 : 0;
  const stock = Math.max(0, Number(req.body?.stock ?? 0) || 0);
  const availableSizes = Array.isArray(req.body?.availableSizes) ? req.body.availableSizes : [];
  const availableColors = Array.isArray(req.body?.availableColors) ? req.body.availableColors : [];
  const images = Array.isArray(req.body?.images) && req.body.images.length > 0
    ? req.body.images
    : ['/images/frame-classic-gold.jpg'];

  if (!name || !categoryId || !description || Number.isNaN(originalPrice) || Number.isNaN(discountedPrice)) {
    res.status(400).json({ error: 'All required product fields must be valid.' });
    return;
  }

  db.prepare(
    `UPDATE products SET
      category_id = ?, name = ?, description = ?, material_details = ?, delivery_info = ?,
      original_price = ?, discounted_price = ?, badge = ?, is_featured = ?, is_customizable = ?,
      require_photo_upload = ?, require_custom_name = ?, require_custom_message = ?,
      available_sizes_json = ?, available_colors_json = ?, images_json = ?, stock = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    categoryId,
    name,
    description,
    materialDetails,
    deliveryInfo,
    originalPrice,
    discountedPrice,
    badge,
    isFeatured,
    isCustomizable,
    requirePhotoUpload,
    requireCustomName,
    requireCustomMessage,
    JSON.stringify(availableSizes),
    JSON.stringify(availableColors),
    JSON.stringify(images),
    stock,
    id
  );

  const updated = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
    )
    .get(id) as unknown as Parameters<typeof serializeProduct>[0];

  res.json({ product: serializeProduct(updated) });
});

router.delete('/products/:id', (req, res) => {
  db.prepare(`DELETE FROM products WHERE id = ?`).run(Number(req.params.id));
  res.json({ ok: true });
});

// Category Management
router.get('/categories', (_req, res) => {
  const categories = db
    .prepare(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all();
  res.json({ categories });
});

router.post('/categories', (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const description = String(req.body?.description ?? '').trim();
  const imageUrl = String(req.body?.image_url ?? '/images/frame-classic-gold.jpg').trim();
  const sortOrder = Number(req.body?.sort_order ?? 10) || 10;

  if (!name) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }

  let slug = slugify(name);
  if (db.prepare(`SELECT id FROM categories WHERE slug = ?`).get(slug)) {
    slug = `${slug}-${crypto.randomBytes(2).toString('hex')}`;
  }

  const info = db
    .prepare(
      `INSERT INTO categories (name, slug, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?)`
    )
    .run(name, slug, description, imageUrl, sortOrder);

  const category = db.prepare(`SELECT * FROM categories WHERE id = ?`).get(Number(info.lastInsertRowid));
  res.status(201).json({ category });
});

router.put('/categories/:id', (req, res) => {
  const id = Number(req.params.id);
  const name = String(req.body?.name ?? '').trim();
  const description = String(req.body?.description ?? '').trim();
  const imageUrl = String(req.body?.image_url ?? '').trim();
  const sortOrder = Number(req.body?.sort_order ?? 0) || 0;

  if (!name || !imageUrl) {
    res.status(400).json({ error: 'Category name and image are required.' });
    return;
  }

  db.prepare(
    `UPDATE categories SET name = ?, description = ?, image_url = ?, sort_order = ? WHERE id = ?`
  ).run(name, description, imageUrl, sortOrder, id);

  const category = db.prepare(`SELECT * FROM categories WHERE id = ?`).get(id);
  res.json({ category });
});

router.delete('/categories/:id', (req, res) => {
  const id = Number(req.params.id);
  const count = db.prepare(`SELECT COUNT(*) AS cnt FROM products WHERE category_id = ?`).get(id) as {
    cnt: number;
  };
  if (count.cnt > 0) {
    res.status(400).json({
      error: 'Cannot delete a category that still has products. Reassign or remove its products first.',
    });
    return;
  }
  db.prepare(`DELETE FROM categories WHERE id = ?`).run(id);
  res.json({ ok: true });
});

// Order Management
router.get('/orders', (_req, res) => {
  const orders = db.prepare(`SELECT * FROM orders ORDER BY id DESC`).all() as Array<
    Record<string, unknown>
  >;
  const itemsStmt = db.prepare(`SELECT * FROM order_items WHERE order_id = ?`);
  const enriched = orders.map((o) => ({
    ...o,
    items: itemsStmt.all(Number(o.id)).map((i: Record<string, unknown>) => ({
      ...i,
      customization: JSON.parse(String(i.customization_json || '{}')),
    })),
  }));
  res.json({ orders: enriched });
});

router.patch('/orders/:id', (req, res) => {
  const id = Number(req.params.id);
  const orderStatus = String(req.body?.orderStatus ?? '').trim();
  const paymentStatus = String(req.body?.paymentStatus ?? '').trim();
  const trackingNote = String(req.body?.trackingNote ?? '').trim();

  const validOrderStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  const validPaymentStatuses = ['Pending', 'Awaiting Verification', 'Paid', 'Refunded', 'Failed'];

  if (orderStatus && !validOrderStatuses.includes(orderStatus)) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }
  if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
    res.status(400).json({ error: 'Invalid payment status.' });
    return;
  }

  const current = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(id) as
    | { order_status: string; payment_status: string; tracking_note: string }
    | undefined;
  if (!current) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  db.prepare(
    `UPDATE orders SET order_status = ?, payment_status = ?, tracking_note = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(
    orderStatus || current.order_status,
    paymentStatus || current.payment_status,
    trackingNote !== undefined ? trackingNote : current.tracking_note,
    id
  );

  const updated = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(id);
  res.json({ order: updated });
});

// Customers
router.get('/customers', (_req, res) => {
  const customers = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.created_at,
              COUNT(o.id) AS order_count,
              COALESCE(SUM(CASE WHEN o.order_status != 'Cancelled' THEN o.final_amount ELSE 0 END), 0) AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.role = 'customer'
       GROUP BY u.id
       ORDER BY u.id DESC`
    )
    .all();
  res.json({ customers });
});

router.get('/customers/:id/orders', (req, res) => {
  const orders = db
    .prepare(`SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC`)
    .all(Number(req.params.id));
  res.json({ orders });
});

// Contact Inquiries
router.get('/inquiries', (_req, res) => {
  const inquiries = db.prepare(`SELECT * FROM contact_inquiries ORDER BY id DESC`).all();
  res.json({ inquiries });
});

router.patch('/inquiries/:id', (req, res) => {
  const status = String(req.body?.status ?? '');
  if (!['New', 'In Progress', 'Resolved'].includes(status)) {
    res.status(400).json({ error: 'Invalid inquiry status.' });
    return;
  }
  db.prepare(`UPDATE contact_inquiries SET status = ? WHERE id = ?`).run(
    status,
    Number(req.params.id)
  );
  res.json({ ok: true });
});

// Store Settings
router.get('/settings', (_req, res) => {
  const rows = db.prepare(`SELECT key, value FROM store_settings`).all() as Array<{
    key: string;
    value: string;
  }>;
  const settings: Record<string, string> = {};
  for (const r of rows) settings[r.key] = r.value;
  res.json({ settings });
});

router.put('/settings', (req, res) => {
  const allowedKeys = [
    'business_email',
    'whatsapp_number',
    'instagram_url',
    'business_address',
    'business_hours',
    'upi_id',
    'free_shipping_threshold',
    'default_delivery_fee',
  ];
  const upsert = db.prepare(
    `INSERT INTO store_settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  );
  for (const key of allowedKeys) {
    if (key in (req.body || {})) {
      upsert.run(key, String(req.body[key] ?? '').trim());
    }
  }
  res.json({ ok: true });
});

export default router;
