import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Sparkles, ArrowLeft } from 'lucide-react';
import { formatPrice } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function CartPage() {
  const { storeInfo } = useAuth();
  const {
    cart,
    cartCount,
    cartOriginalSubtotal,
    cartSubtotal,
    cartDiscount,
    deliveryFee,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  const remainingForFreeShipping = Math.max(0, storeInfo.freeShippingThreshold - cartSubtotal);

  return (
    <div className="bg-[#DDE3E8]/40 min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
            Your Curated Selection
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A0F34] mt-1">
            Shopping Cart ({cartCount})
          </h1>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-12 text-center space-y-5 shadow-xs">
            <div className="w-16 h-16 rounded-full bg-[#DDE3E8] border border-[#EAAA00]/40 mx-auto flex items-center justify-center text-[#3A0F34]">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#252525]">
              Your Shopping Cart is Empty
            </h2>
            <p className="text-sm text-[#252525]/70 max-w-md mx-auto">
              Start crafting a personalized photo frame or luxury keepsake gift for your loved ones.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold hover:bg-[#260822]"
            >
              Continue Shopping <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {remainingForFreeShipping > 0 ? (
                <div className="rounded-2xl bg-white border border-[#EAAA00]/35 px-5 py-3 text-xs text-[#3A0F34] font-medium">
                  Add{' '}
                  <span className="font-bold">{formatPrice(remainingForFreeShipping)}</span>{' '}
                  more to unlock complimentary delivery!
                </div>
              ) : (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-3 text-xs text-emerald-800 font-medium">
                  You&apos;ve unlocked complimentary insured gift delivery!
                </div>
              )}

              {cart.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl bg-white border border-[#EAAA00]/25 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 shadow-xs"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    className="w-full sm:w-28 h-44 sm:h-28 rounded-2xl overflow-hidden bg-[#DDE3E8] shrink-0"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          to={`/product/${item.slug}`}
                          className="font-serif text-lg font-bold text-[#252525] hover:text-[#3A0F34]"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-[#252525]/45 hover:text-rose-600 p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Customization Details */}
                      <div className="mt-2 rounded-xl bg-[#DDE3E8]/80 border border-[#EAAA00]/25 p-3 space-y-1 text-xs text-[#252525]/80">
                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                          {item.customization.size && (
                            <span>
                              <strong>Size:</strong> {item.customization.size}
                            </span>
                          )}
                          {item.customization.color && (
                            <span>
                              <strong>Finish:</strong> {item.customization.color}
                            </span>
                          )}
                        </div>
                        {item.customization.customName && (
                          <p className="flex items-center gap-1 text-[#3A0F34] font-medium">
                            <Sparkles className="w-3.5 h-3.5 text-[#EAAA00]" />
                            Custom Name: {item.customization.customName}
                          </p>
                        )}
                        {item.customization.customMessage && (
                          <p>
                            <strong>Message:</strong> &ldquo;{item.customization.customMessage}&rdquo;
                          </p>
                        )}
                        {item.customization.specialInstructions && (
                          <p>
                            <strong>Instructions:</strong> {item.customization.specialInstructions}
                          </p>
                        )}
                        {item.customization.photoUrl && (
                          <div className="flex items-center gap-2 pt-1">
                            <img
                              src={item.customization.photoUrl}
                              alt="Uploaded custom portrait"
                              className="w-9 h-9 rounded-lg object-cover border border-[#EAAA00]"
                            />
                            <span className="text-emerald-700 font-medium">
                              Custom photo attached
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="inline-flex items-center rounded-full border border-[#EAAA00]/45 bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          className="p-2 text-[#252525] hover:text-[#3A0F34]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          className="p-2 text-[#252525] hover:text-[#3A0F34]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-bold text-[#3A0F34]">
                          {formatPrice(item.discountedPrice * item.quantity)}
                        </p>
                        {item.originalPrice > item.discountedPrice && (
                          <p className="text-xs line-through text-[#252525]/45">
                            {formatPrice(item.originalPrice * item.quantity)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <Link
                to="/shop"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#3A0F34] hover:underline pt-2"
              >
                <ArrowLeft className="w-4 h-4" /> Continue Shopping
              </Link>
            </div>

            {/* Order Summary Card */}
            <aside className="rounded-3xl bg-white border border-[#EAAA00]/35 p-6 shadow-sm space-y-5 sticky top-28">
              <h2 className="font-serif text-xl font-bold text-[#3A0F34]">Order Summary</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-[#252525]/75">
                  <span>Original Total</span>
                  <span>{formatPrice(cartOriginalSubtotal)}</span>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Discount Savings</span>
                    <span>-{formatPrice(cartDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#252525]/75">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#252525]">{formatPrice(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-[#252525]/75">
                  <span>Delivery Charge</span>
                  <span>{deliveryFee === 0 ? 'FREE' : formatPrice(deliveryFee)}</span>
                </div>
                <div className="pt-3 border-t border-[#CDD5DC] flex justify-between text-base font-bold text-[#3A0F34]">
                  <span>Final Total</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#3A0F34] hover:bg-[#260822] text-[#DDE3E8] text-sm font-semibold shadow-md transition-all"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
