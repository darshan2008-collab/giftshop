import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../lib/api';
import { useAuth } from './AuthContext';
import type { CartItem, Category, CustomizationDetails, Product } from '../types';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  categories: Category[];
  cart: CartItem[];
  wishlist: Product[];
  cartCount: number;
  cartSubtotal: number;
  cartOriginalSubtotal: number;
  cartDiscount: number;
  deliveryFee: number;
  cartTotal: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  cartBounce: boolean;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  addToCart: (
    product: Product,
    quantity?: number,
    customization?: CustomizationDetails,
    openDrawer?: boolean
  ) => Promise<boolean>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCartAfterOrder: () => void;
  isInWishlist: (productId: number) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;
  moveWishlistToCart: (product: Product) => Promise<void>;
  refreshCategories: () => Promise<void>;
}

const GUEST_CART_KEY = 'dm_creations_guest_cart';
const GUEST_WISHLIST_KEY = 'dm_creations_guest_wishlist';

const StoreContext = createContext<StoreContextValue | null>(null);

function readGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: CartItem[]) {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

function readGuestWishlist(): Product[] {
  try {
    const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
    return raw ? (JSON.parse(raw) as Product[]) : [];
  } catch {
    return [];
  }
}

function writeGuestWishlist(items: Product[]) {
  try {
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user, storeInfo } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() => readGuestCart());
  const [wishlist, setWishlist] = useState<Product[]>(() => readGuestWishlist());
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [cartBounce, setCartBounce] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshCategories = useCallback(async () => {
    try {
      const res = await apiFetch<{ categories: Category[] }>('/api/categories');
      setCategories(res.categories);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshCategories();
  }, [refreshCategories]);

  // Sync guest cart & wishlist to database when user signs in
  useEffect(() => {
    let cancelled = false;
    async function syncUserStore() {
      if (!user) {
        setCart(readGuestCart());
        setWishlist(readGuestWishlist());
        return;
      }

      try {
        const guestCart = readGuestCart();
        if (guestCart.length > 0) {
          const synced = await apiFetch<{ items: CartItem[] }>('/api/cart/sync', {
            method: 'POST',
            body: JSON.stringify({
              items: guestCart.map((i) => ({
                productId: i.productId,
                quantity: i.quantity,
                customization: i.customization,
              })),
            }),
          });
          localStorage.removeItem(GUEST_CART_KEY);
          if (!cancelled) setCart(synced.items);
        } else {
          const cartRes = await apiFetch<{ items: CartItem[] }>('/api/cart');
          if (!cancelled) setCart(cartRes.items);
        }

        const guestWishlist = readGuestWishlist();
        if (guestWishlist.length > 0) {
          for (const prod of guestWishlist) {
            await apiFetch('/api/wishlist', {
              method: 'POST',
              body: JSON.stringify({ productId: prod.id }),
            }).catch(() => undefined);
          }
          localStorage.removeItem(GUEST_WISHLIST_KEY);
        }
        const wishRes = await apiFetch<{ items: Product[] }>('/api/wishlist');
        if (!cancelled) setWishlist(wishRes.items);
      } catch {
        // ignore transient errors
      }
    }
    syncUserStore();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const triggerCartBounce = () => {
    setCartBounce(true);
    setTimeout(() => setCartBounce(false), 500);
  };

  const addToCart = async (
    product: Product,
    quantity = 1,
    customization: CustomizationDetails = {},
    openDrawer = true
  ): Promise<boolean> => {
    if (product.stock < 1) {
      showToast('This item is currently out of stock.', 'error');
      return false;
    }

    const normalized: CustomizationDetails = {
      size: customization.size ?? product.availableSizes[0] ?? '',
      color: customization.color ?? product.availableColors[0] ?? '',
      customName: customization.customName?.trim() ?? '',
      customMessage: customization.customMessage?.trim() ?? '',
      photoUrl: customization.photoUrl ?? '',
      specialInstructions: customization.specialInstructions?.trim() ?? '',
    };

    if (user) {
      try {
        const res = await apiFetch<{ items: CartItem[] }>('/api/cart', {
          method: 'POST',
          body: JSON.stringify({
            productId: product.id,
            quantity,
            customization: normalized,
          }),
        });
        setCart(res.items);
        triggerCartBounce();
        showToast(`Added "${product.name}" to your shopping bag.`);
        if (openDrawer) setCartDrawerOpen(true);
        return true;
      } catch (err) {
        showToast((err as Error).message, 'error');
        return false;
      }
    } else {
      // Guest validation mirroring server checks
      if (product.isCustomizable) {
        if (product.availableSizes.length > 0 && !normalized.size) {
          showToast('Please choose a frame size.', 'error');
          return false;
        }
        if (product.availableColors.length > 0 && !normalized.color) {
          showToast('Please choose a frame finish/color.', 'error');
          return false;
        }
        if (product.requirePhotoUpload && !normalized.photoUrl) {
          showToast('Please upload your custom photo.', 'error');
          return false;
        }
        if (product.requireCustomName && !normalized.customName) {
          showToast('Please enter a custom name or title.', 'error');
          return false;
        }
        if (product.requireCustomMessage && !normalized.customMessage) {
          showToast('Please enter your personalized message.', 'error');
          return false;
        }
      }

      const key = JSON.stringify(normalized);
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && JSON.stringify(i.customization) === key
        );
        let next: CartItem[];
        if (idx >= 0) {
          next = prev.map((item, i) =>
            i === idx
              ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
              : item
          );
        } else {
          next = [
            {
              id: `guest-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              productId: product.id,
              name: product.name,
              slug: product.slug,
              image: product.images[0] || '/images/frame-classic-gold.jpg',
              originalPrice: product.originalPrice,
              discountedPrice: product.discountedPrice,
              quantity,
              stock: product.stock,
              customization: normalized,
            },
            ...prev,
          ];
        }
        writeGuestCart(next);
        return next;
      });
      triggerCartBounce();
      showToast(`Added "${product.name}" to your shopping bag.`);
      if (openDrawer) setCartDrawerOpen(true);
      return true;
    }
  };

  const updateCartQuantity = async (itemId: string, quantity: number) => {
    const safeQty = Math.max(1, quantity);
    if (user) {
      try {
        const res = await apiFetch<{ items: CartItem[] }>(`/api/cart/${itemId}`, {
          method: 'PATCH',
          body: JSON.stringify({ quantity: safeQty }),
        });
        setCart(res.items);
      } catch (err) {
        showToast((err as Error).message, 'error');
      }
    } else {
      setCart((prev) => {
        const next = prev.map((i) =>
          i.id === itemId ? { ...i, quantity: Math.min(i.stock, safeQty) } : i
        );
        writeGuestCart(next);
        return next;
      });
    }
  };

  const removeFromCart = async (itemId: string) => {
    if (user) {
      try {
        const res = await apiFetch<{ items: CartItem[] }>(`/api/cart/${itemId}`, {
          method: 'DELETE',
        });
        setCart(res.items);
        showToast('Item removed from bag.', 'info');
      } catch (err) {
        showToast((err as Error).message, 'error');
      }
    } else {
      setCart((prev) => {
        const next = prev.filter((i) => i.id !== itemId);
        writeGuestCart(next);
        return next;
      });
      showToast('Item removed from bag.', 'info');
    }
  };

  const clearCartAfterOrder = () => {
    setCart([]);
    localStorage.removeItem(GUEST_CART_KEY);
  };

  const isInWishlist = useCallback(
    (productId: number) => wishlist.some((w) => w.id === productId),
    [wishlist]
  );

  const toggleWishlist = async (product: Product) => {
    const exists = isInWishlist(product.id);
    if (user) {
      try {
        if (exists) {
          const res = await apiFetch<{ items: Product[] }>(`/api/wishlist/${product.id}`, {
            method: 'DELETE',
          });
          setWishlist(res.items);
          showToast('Removed from your wishlist.', 'info');
        } else {
          const res = await apiFetch<{ items: Product[] }>('/api/wishlist', {
            method: 'POST',
            body: JSON.stringify({ productId: product.id }),
          });
          setWishlist(res.items);
          showToast(`Saved "${product.name}" to your wishlist.`);
        }
      } catch (err) {
        showToast((err as Error).message, 'error');
      }
    } else {
      setWishlist((prev) => {
        const next = exists
          ? prev.filter((p) => p.id !== product.id)
          : [product, ...prev];
        writeGuestWishlist(next);
        return next;
      });
      showToast(
        exists
          ? 'Removed from wishlist.'
          : `Saved "${product.name}" to wishlist. Sign in anytime to sync.`
      );
    }
  };

  const moveWishlistToCart = async (product: Product) => {
    if (product.isCustomizable && (product.requirePhotoUpload || product.requireCustomName || product.requireCustomMessage)) {
      setQuickViewProduct(product);
      showToast('Please personalize your gift details before adding to bag.', 'info');
      return;
    }

    if (user) {
      try {
        const res = await apiFetch<{ wishlist: Product[]; cart: CartItem[] }>(
          `/api/wishlist/${product.id}/move-to-cart`,
          { method: 'POST' }
        );
        setWishlist(res.wishlist);
        setCart(res.cart);
        triggerCartBounce();
        showToast(`Moved "${product.name}" to your shopping bag.`);
        setCartDrawerOpen(true);
      } catch (err) {
        showToast((err as Error).message, 'error');
      }
    } else {
      const ok = await addToCart(product, 1, {}, true);
      if (ok) {
        setWishlist((prev) => {
          const next = prev.filter((p) => p.id !== product.id);
          writeGuestWishlist(next);
          return next;
        });
      }
    }
  };

  const totals = useMemo(() => {
    const count = cart.reduce((acc, item) => acc + item.quantity, 0);
    const originalSub = cart.reduce((acc, item) => acc + item.originalPrice * item.quantity, 0);
    const discountedSub = cart.reduce(
      (acc, item) => acc + item.discountedPrice * item.quantity,
      0
    );
    const discount = Math.max(0, originalSub - discountedSub);
    const delivery =
      discountedSub === 0
        ? 0
        : discountedSub >= storeInfo.freeShippingThreshold
          ? 0
          : storeInfo.defaultDeliveryFee;
    return {
      count,
      originalSub,
      discountedSub,
      discount,
      delivery,
      total: discountedSub + delivery,
    };
  }, [cart, storeInfo.defaultDeliveryFee, storeInfo.freeShippingThreshold]);

  return (
    <StoreContext.Provider
      value={{
        categories,
        cart,
        wishlist,
        cartCount: totals.count,
        cartSubtotal: totals.discountedSub,
        cartOriginalSubtotal: totals.originalSub,
        cartDiscount: totals.discount,
        deliveryFee: totals.delivery,
        cartTotal: totals.total,
        cartDrawerOpen,
        setCartDrawerOpen,
        searchOpen,
        setSearchOpen,
        quickViewProduct,
        setQuickViewProduct,
        cartBounce,
        toasts,
        showToast,
        dismissToast,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCartAfterOrder,
        isInWishlist,
        toggleWishlist,
        moveWishlistToCart,
        refreshCategories,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
