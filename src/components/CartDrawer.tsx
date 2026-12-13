import { Link } from 'react-router-dom';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, Sparkles } from 'lucide-react';
import { formatPrice } from '../lib/api';
import { useStore } from '../context/StoreContext';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDiscount,
    deliveryFee,
    cartTotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  if (!cartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-[80]">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col animate-modal-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAAA00]/25 bg-[#DDE3E8]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#3A0F34]" />
            <h2 className="font-serif text-lg font-bold text-[#3A0F34]">
              Your Gift Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="p-2 rounded-full hover:bg-white text-[#252525] transition-colors"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#DDE3E8] border border-[#EAAA00]/35 flex items-center justify-center text-[#3A0F34]">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div>
                <p className="font-serif text-lg font-semibold text-[#252525]">
                  Your gift bag is empty
                </p>
                <p className="text-xs text-[#252525]/60 mt-1">
                  Explore our customized photo frames and keepsake hampers.
                </p>
              </div>
              <Link
                to="/shop"
                onClick={() => setCartDrawerOpen(false)}
                className="px-6 py-2.5 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-xs font-semibold hover:bg-[#260822] transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex gap-3.5 p-3.5 rounded-2xl border border-[#EAAA00]/25 bg-white shadow-xs"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setCartDrawerOpen(false)}
                  className="w-20 h-20 rounded-xl overflow-hidden bg-[#DDE3E8] shrink-0"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setCartDrawerOpen(false)}
                      className="font-serif font-semibold text-sm text-[#252525] hover:text-[#3A0F34] line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-[#252525]/45 hover:text-rose-600 transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Customization summary */}
                  <div className="mt-1 space-y-0.5 text-[11px] text-[#252525]/70">
                    {(item.customization.size || item.customization.color) && (
                      <p>
                        {[item.customization.size, item.customization.color]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    )}
                    {item.customization.customName && (
                      <p className="inline-flex items-center gap-1 text-[#3A0F34] font-medium">
                        <Sparkles className="w-3 h-3 text-[#EAAA00]" />
                        Name: {item.customization.customName}
                      </p>
                    )}
                    {item.customization.photoUrl && (
                      <p className="text-emerald-700 font-medium">Custom photo attached</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-full border border-[#EAAA00]/35">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 text-[#252525] hover:text-[#3A0F34]"
                        aria-label="Decrease"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 text-[#252525] hover:text-[#3A0F34]"
                        aria-label="Increase"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <p className="text-sm font-bold text-[#3A0F34]">
                      {formatPrice(item.discountedPrice * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-[#EAAA00]/25 bg-[#DDE3E8] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#252525]/75">
                <span>Subtotal</span>
                <span>{formatPrice(cartSubtotal)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>You Save</span>
                  <span>-{formatPrice(cartDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#252525]/75">
                <span>Delivery</span>
                <span>{deliveryFee === 0 ? 'Complimentary' : formatPrice(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#3A0F34] pt-2 border-t border-[#EAAA00]/25">
                <span>Total</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="text-center py-2.5 rounded-full border border-[#3A0F34] text-[#3A0F34] text-xs font-semibold hover:bg-white transition-colors"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={() => setCartDrawerOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-xs font-semibold hover:bg-[#260822] transition-colors shadow-sm"
              >
                Checkout <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
