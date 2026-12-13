import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { Router } from 'express';
import { db, uploadsDir } from '../db.ts';
import { requireAuth } from '../auth.ts';
import { getStoreSettingsMap, isPaymentGatewayConfigured } from './catalogRoutes.ts';

const router = Router();

const customizationStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(uploadsDir, 'customizations'));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `custom-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const uploadCustomization = multer({
  storage: customizationStorage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP images are supported.'));
    }
  },
});

export interface CustomizationInput {
  size?: string;
  color?: string;
  customName?: string;
  customMessage?: string;
  photoUrl?: string;
  specialInstructions?: string;
}

function normalizeCustomization(raw: unknown): CustomizationInput {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  return {
    size: typeof obj.size === 'string' ? obj.size.trim() : '',
    color: typeof obj.color === 'string' ? obj.color.trim() : '',
    customName: typeof obj.customName === 'string' ? obj.customName.trim() : '',
    customMessage: typeof obj.customMessage === 'string' ? obj.customMessage.trim() : '',
    photoUrl: typeof obj.photoUrl === 'string' ? obj.photoUrl.trim() : '',
    specialInstructions:
      typeof obj.specialInstructions === 'string' ? obj.specialInstructions.trim() : '',
  };
}

function validateProductCustomization(
  product: {
    name: string;
    is_customizable: number;
    require_photo_upload: number;
    require_custom_name: number;
    require_custom_message: number;
    available_sizes_json: string;
    available_colors_json: string;
  },
  custom: CustomizationInput
): string | null {
  if (!product.is_customizable) return null;
  const sizes = JSON.parse(product.available_sizes_json) as string[];
  const colors = JSON.parse(product.available_colors_json) as string[];
  if (sizes.length > 0 && !custom.size) {
    return `Please select a frame size for "${product.name}".`;
  }
  if (colors.length > 0 && !custom.color) {
    return `Please select a frame color/finish for "${product.name}".`;
  }
  if (product.require_photo_upload && !custom.photoUrl) {
    return `Please upload your custom photo for "${product.name}".`;
  }
  if (product.require_custom_name && !custom.customName) {
    return `Please enter the custom name/title for "${product.name}".`;
  }
  if (product.require_custom_message && !custom.customMessage) {
    return `Please add a personalized message for "${product.name}".`;
  }
  return null;
}

router.post('/uploads/customization', (req, res) => {
  uploadCustomization.single('photo')(req, res, (err) => {
    if (err) {
      res.status(400).json({ error: err.message || 'Image upload failed.' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided.' });
      return;
    }
    res.status(201).json({ url: `/uploads/customizations/${req.file.filename}` });
  });
});

function fetchUserCart(userId: number) {
  const rows = db
    .prepare(
      `SELECT ci.id, ci.product_id, ci.quantity, ci.customization_json,
              p.name, p.slug, p.original_price, p.discounted_price, p.images_json, p.stock
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ?
       ORDER BY ci.id DESC`
    )
    .all(userId) as Array<{
    id: number;
    product_id: number;
    quantity: number;
    customization_json: string;
    name: string;
    slug: string;
    original_price: number;
    discounted_price: number;
    images_json: string;
    stock: number;
  }>;

  return rows.map((r) => {
    const images = JSON.parse(r.images_json) as string[];
    return {
      id: String(r.id),
      dbId: r.id,
      productId: r.product_id,
      name: r.name,
      slug: r.slug,
      image: images[0] || '/images/frame-classic-gold.jpg',
      originalPrice: r.original_price,
      discountedPrice: r.discounted_price,
      quantity: r.quantity,
      stock: r.stock,
      customization: JSON.parse(r.customization_json) as CustomizationInput,
    };
  });
}

router.get('/cart', requireAuth, (req, res) => {
  res.json({ items: fetchUserCart(req.user!.id) });
});

router.post('/cart', requireAuth, (req, res) => {
  const productId = Number(req.body?.productId);
  const quantity = Math.max(1, Number(req.body?.quantity ?? 1) || 1);
  const customization = normalizeCustomization(req.body?.customization);

  const product = db
    .prepare(`SELECT * FROM products WHERE id = ?`)
    .get(productId) as
    | {
        id: number;
        name: string;
        stock: number;
        is_customizable: number;
        require_photo_upload: number;
        require_custom_name: number;
        require_custom_message: number;
        available_sizes_json: string;
        available_colors_json: string;
      }
    | undefined;

  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  if (product.stock < quantity) {
    res.status(400).json({ error: 'Requested quantity exceeds available stock.' });
    return;
  }

  const validationError = validateProductCustomization(product, customization);
  if (validationError) {
    res.status(400).json({ error: validationError });
    return;
  }

  const customJson = JSON.stringify(customization);
  const existing = db
    .prepare(
      `SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND customization_json = ?`
    )
    .get(req.user!.id, productId, customJson) as { id: number; quantity: number } | undefined;

  if (existing) {
    const nextQty = Math.min(product.stock, existing.quantity + quantity);
    db.prepare(`UPDATE cart_items SET quantity = ? WHERE id = ?`).run(nextQty, existing.id);
  } else {
    db.prepare(
      `INSERT INTO cart_items (user_id, product_id, quantity, customization_json) VALUES (?, ?, ?, ?)`
    ).run(req.user!.id, productId, quantity, customJson);
  }

  res.status(201).json({ items: fetchUserCart(req.user!.id) });
});

router.post('/cart/sync', requireAuth, (req, res) => {
  const guestItems = Array.isArray(req.body?.items) ? req.body.items : [];
  for (const item of guestItems) {
    const productId = Number(item?.productId);
    const quantity = Math.max(1, Number(item?.quantity ?? 1) || 1);
    const customization = normalizeCustomization(item?.customization);
    const product = db
      .prepare(`SELECT id, stock FROM products WHERE id = ?`)
      .get(productId) as { id: number; stock: number } | undefined;
    if (!product || product.stock < 1) continue;
    const customJson = JSON.stringify(customization);
    const existing = db
      .prepare(
        `SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND customization_json = ?`
      )
      .get(req.user!.id, productId, customJson) as { id: number; quantity: number } | undefined;
    if (existing) {
      db.prepare(`UPDATE cart_items SET quantity = ? WHERE id = ?`).run(
        Math.min(product.stock, existing.quantity + quantity),
        existing.id
      );
    } else {
      db.prepare(
        `INSERT INTO cart_items (user_id, product_id, quantity, customization_json) VALUES (?, ?, ?, ?)`
      ).run(req.user!.id, productId, Math.min(product.stock, quantity), customJson);
    }
  }
  res.json({ items: fetchUserCart(req.user!.id) });
});

router.patch('/cart/:id', requireAuth, (req, res) => {
  const cartId = Number(req.params.id);
  const quantity = Math.max(1, Number(req.body?.quantity ?? 1) || 1);
  const row = db
    .prepare(
      `SELECT ci.id, p.stock FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.id = ? AND ci.user_id = ?`
    )
    .get(cartId, req.user!.id) as { id: number; stock: number } | undefined;

  if (!row) {
    res.status(404).json({ error: 'Cart item not found.' });
    return;
  }

  db.prepare(`UPDATE cart_items SET quantity = ? WHERE id = ?`).run(
    Math.min(row.stock, quantity),
    cartId
  );
  res.json({ items: fetchUserCart(req.user!.id) });
});

router.delete('/cart/:id', requireAuth, (req, res) => {
  db.prepare(`DELETE FROM cart_items WHERE id = ? AND user_id = ?`).run(
    Number(req.params.id),
    req.user!.id
  );
  res.json({ items: fetchUserCart(req.user!.id) });
});

// Wishlist
function fetchWishlist(userId: number) {
  const rows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM wishlist_items w
       JOIN products p ON p.id = w.product_id
       JOIN categories c ON c.id = p.category_id
       WHERE w.user_id = ?
       ORDER BY w.id DESC`
    )
    .all(userId) as Array<Record<string, unknown>>;

  return rows.map((row) => {
    const orig = Number(row.original_price);
    const disc = Number(row.discounted_price);
    return {
      id: Number(row.id),
      categoryId: Number(row.category_id),
      categoryName: String(row.category_name),
      categorySlug: String(row.category_slug),
      name: String(row.name),
      slug: String(row.slug),
      description: String(row.description),
      originalPrice: orig,
      discountedPrice: disc,
      discountPercent: orig > disc && orig > 0 ? Math.round(((orig - disc) / orig) * 100) : 0,
      badge: row.badge ? String(row.badge) : null,
      availableSizes: JSON.parse(String(row.available_sizes_json)) as string[],
      availableColors: JSON.parse(String(row.available_colors_json)) as string[],
      images: JSON.parse(String(row.images_json)) as string[],
      stock: Number(row.stock),
      ratingAvg: Number(row.rating_avg),
      reviewCount: Number(row.review_count),
      isCustomizable: Boolean(row.is_customizable),
      requirePhotoUpload: Boolean(row.require_photo_upload),
      requireCustomName: Boolean(row.require_custom_name),
      requireCustomMessage: Boolean(row.require_custom_message),
    };
  });
}

router.get('/wishlist', requireAuth, (req, res) => {
  res.json({ items: fetchWishlist(req.user!.id) });
});

router.post('/wishlist', requireAuth, (req, res) => {
  const productId = Number(req.body?.productId);
  const exists = db.prepare(`SELECT id FROM products WHERE id = ?`).get(productId);
  if (!exists) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  db.prepare(`INSERT OR IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)`).run(
    req.user!.id,
    productId
  );
  res.status(201).json({ items: fetchWishlist(req.user!.id) });
});

router.delete('/wishlist/:productId', requireAuth, (req, res) => {
  db.prepare(`DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?`).run(
    req.user!.id,
    Number(req.params.productId)
  );
  res.json({ items: fetchWishlist(req.user!.id) });
});

router.post('/wishlist/:productId/move-to-cart', requireAuth, (req, res) => {
  const productId = Number(req.params.productId);
  const product = db
    .prepare(`SELECT * FROM products WHERE id = ?`)
    .get(productId) as
    | {
        id: number;
        stock: number;
        available_sizes_json: string;
        available_colors_json: string;
      }
    | undefined;

  if (!product || product.stock < 1) {
    res.status(400).json({ error: 'This product is currently unavailable.' });
    return;
  }

  const sizes = JSON.parse(product.available_sizes_json) as string[];
  const colors = JSON.parse(product.available_colors_json) as string[];
  const customization: CustomizationInput = {
    size: sizes[0] || '',
    color: colors[0] || '',
    customName: '',
    customMessage: '',
    photoUrl: '',
    specialInstructions: '',
  };

  db.prepare(
    `INSERT INTO cart_items (user_id, product_id, quantity, customization_json) VALUES (?, ?, 1, ?)`
  ).run(req.user!.id, productId, JSON.stringify(customization));

  db.prepare(`DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?`).run(
    req.user!.id,
    productId
  );

  res.json({
    wishlist: fetchWishlist(req.user!.id),
    cart: fetchUserCart(req.user!.id),
  });
});

// Orders & Checkout
router.post('/orders', (req, res) => {
  const customerName = String(req.body?.customerName ?? '').trim();
  const customerEmail = String(req.body?.customerEmail ?? '').trim();
  const customerMobile = String(req.body?.customerMobile ?? '').trim();
  const deliveryAddress = String(req.body?.deliveryAddress ?? '').trim();
  const city = String(req.body?.city ?? '').trim();
  const state = String(req.body?.state ?? '').trim();
  const pincode = String(req.body?.pincode ?? '').trim();
  const paymentMethod = String(req.body?.paymentMethod ?? '').trim();
  const upiReference = String(req.body?.upiReference ?? '').trim();
  const saveAddress = Boolean(req.body?.saveAddress);
  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

  if (
    customerName.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) ||
    !/^\d{10}$/.test(customerMobile.replace(/\D/g, '').slice(-10)) ||
    deliveryAddress.length < 5 ||
    !city ||
    !state ||
    !/^\d{6}$/.test(pincode)
  ) {
    res.status(400).json({
      error:
        'Please provide a valid full name, email, 10-digit mobile number, full delivery address, city, state, and 6-digit pincode.',
    });
    return;
  }

  if (!['UPI', 'COD', 'ONLINE_GATEWAY'].includes(paymentMethod)) {
    res.status(400).json({ error: 'Please select a valid payment option.' });
    return;
  }

  if (paymentMethod === 'ONLINE_GATEWAY' && !isPaymentGatewayConfigured()) {
    res.status(503).json({
      error:
        'Online Payment Gateway is not active because merchant credentials and backend verification are not configured. Please use UPI or Cash on Delivery.',
    });
    return;
  }

  if (rawItems.length === 0) {
    res.status(400).json({ error: 'Your cart is empty.' });
    return;
  }

  const settings = getStoreSettingsMap();
  const freeThreshold = Number(settings.free_shipping_threshold || 1499);
  const baseDeliveryFee = Number(settings.default_delivery_fee || 99);

  interface VerifiedItem {
    productId: number;
    productName: string;
    productImage: string;
    unitOriginalPrice: number;
    unitDiscountedPrice: number;
    quantity: number;
    customization: CustomizationInput;
  }

  const verifiedItems: VerifiedItem[] = [];
  let originalSubtotal = 0;
  let discountedSubtotal = 0;

  for (const raw of rawItems) {
    const productId = Number(raw?.productId);
    const quantity = Math.max(1, Number(raw?.quantity ?? 1) || 1);
    const customization = normalizeCustomization(raw?.customization);

    const product = db
      .prepare(`SELECT * FROM products WHERE id = ?`)
      .get(productId) as
      | {
          id: number;
          name: string;
          original_price: number;
          discounted_price: number;
          images_json: string;
          stock: number;
          is_customizable: number;
          require_photo_upload: number;
          require_custom_name: number;
          require_custom_message: number;
          available_sizes_json: string;
          available_colors_json: string;
        }
      | undefined;

    if (!product) {
      res.status(400).json({ error: 'One or more products in your cart no longer exist.' });
      return;
    }
    if (product.stock < quantity) {
      res.status(400).json({ error: `Insufficient stock for "${product.name}".` });
      return;
    }

    const customErr = validateProductCustomization(product, customization);
    if (customErr) {
      res.status(400).json({ error: customErr });
      return;
    }

    const images = JSON.parse(product.images_json) as string[];
    originalSubtotal += product.original_price * quantity;
    discountedSubtotal += product.discounted_price * quantity;

    verifiedItems.push({
      productId: product.id,
      productName: product.name,
      productImage: images[0] || '/images/frame-classic-gold.jpg',
      unitOriginalPrice: product.original_price,
      unitDiscountedPrice: product.discounted_price,
      quantity,
      customization,
    });
  }

  const discountTotal = Math.max(0, Math.round((originalSubtotal - discountedSubtotal) * 100) / 100);
  const deliveryFee = discountedSubtotal >= freeThreshold ? 0 : baseDeliveryFee;
  const finalAmount = Math.round((discountedSubtotal + deliveryFee) * 100) / 100;

  const orderNumber = `DM-${new Date().getFullYear()}-${crypto.randomInt(100000, 999999)}`;
  const paymentStatus =
    paymentMethod === 'UPI' ? (upiReference ? 'Awaiting Verification' : 'Pending') : 'Pending';

  let createdOrderId = 0;

  db.exec('BEGIN IMMEDIATE');
  try {
    const info = db
      .prepare(
        `INSERT INTO orders (
          order_number, user_id, customer_name, customer_email, customer_mobile,
          delivery_address, city, state, pincode, payment_method, payment_status,
          order_status, subtotal, discount_total, delivery_fee, final_amount, upi_reference, tracking_note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?, ?, ?)`
      )
      .run(
        orderNumber,
        req.user?.id ?? null,
        customerName,
        customerEmail,
        customerMobile,
        deliveryAddress,
        city,
        state,
        pincode,
        paymentMethod,
        paymentStatus,
        originalSubtotal,
        discountTotal,
        deliveryFee,
        finalAmount,
        upiReference,
        'Order placed and awaiting atelier confirmation.'
      );

    createdOrderId = Number(info.lastInsertRowid);

    const insertItem = db.prepare(
      `INSERT INTO order_items (
        order_id, product_id, product_name, product_image,
        unit_original_price, unit_discounted_price, quantity, customization_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const updateStock = db.prepare(
      `UPDATE products SET stock = stock - ?, sales_count = sales_count + ?, updated_at = datetime('now') WHERE id = ?`
    );

    for (const item of verifiedItems) {
      insertItem.run(
        createdOrderId,
        item.productId,
        item.productName,
        item.productImage,
        item.unitOriginalPrice,
        item.unitDiscountedPrice,
        item.quantity,
        JSON.stringify(item.customization)
      );
      updateStock.run(item.quantity, item.quantity, item.productId);
    }

    if (req.user) {
      db.prepare(`DELETE FROM cart_items WHERE user_id = ?`).run(req.user.id);
      if (saveAddress) {
        db.prepare(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`).run(req.user.id);
        db.prepare(
          `INSERT INTO addresses (user_id, full_name, email, mobile_number, address_line, city, state, pincode, is_default)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
        ).run(req.user.id, customerName, customerEmail, customerMobile, deliveryAddress, city, state, pincode);
      }
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const order = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(createdOrderId);
  const items = db
    .prepare(`SELECT * FROM order_items WHERE order_id = ?`)
    .all(createdOrderId)
    .map((i: Record<string, unknown>) => ({
      ...i,
      customization: JSON.parse(String(i.customization_json || '{}')),
    }));

  res.status(201).json({ order, items });
});

router.get('/orders', requireAuth, (req, res) => {
  const orders = db
    .prepare(`SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC`)
    .all(req.user!.id) as Array<Record<string, unknown>>;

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

router.get('/orders/:orderNumber', requireAuth, (req, res) => {
  const order = db
    .prepare(`SELECT * FROM orders WHERE order_number = ? AND user_id = ?`)
    .get(String(req.params.orderNumber), req.user!.id) as Record<string, unknown> | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const items = db
    .prepare(`SELECT * FROM order_items WHERE order_id = ?`)
    .all(Number(order.id))
    .map((i: Record<string, unknown>) => ({
      ...i,
      customization: JSON.parse(String(i.customization_json || '{}')),
    }));

  res.json({ order, items });
});

router.post('/orders/:orderNumber/cancel', requireAuth, (req, res) => {
  const order = db
    .prepare(`SELECT * FROM orders WHERE order_number = ? AND user_id = ?`)
    .get(String(req.params.orderNumber), req.user!.id) as
    | { id: number; order_status: string }
    | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  if (!['Pending', 'Confirmed'].includes(order.order_status)) {
    res.status(400).json({
      error: `Orders in "${order.order_status}" stage cannot be cancelled online. Please contact customer support.`,
    });
    return;
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(
      `UPDATE orders SET order_status = 'Cancelled', tracking_note = 'Cancelled by customer.', updated_at = datetime('now') WHERE id = ?`
    ).run(order.id);

    const items = db
      .prepare(`SELECT product_id, quantity FROM order_items WHERE order_id = ?`)
      .all(order.id) as Array<{ product_id: number | null; quantity: number }>;

    const restoreStmt = db.prepare(
      `UPDATE products SET stock = stock + ?, sales_count = MAX(0, sales_count - ?) WHERE id = ?`
    );
    for (const item of items) {
      if (item.product_id) {
        restoreStmt.run(item.quantity, item.quantity, item.product_id);
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const updated = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(order.id);
  res.json({ order: updated });
});

export default router;
