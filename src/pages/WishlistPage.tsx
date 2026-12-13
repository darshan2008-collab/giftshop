import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { formatPrice } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function WishlistPage() {
  const { user } = useAuth();
  const { wishlist, toggleWishlist, moveWishlistToCart } = useStore();

  return (
    <div className="bg-[#DDE3E8]/40 min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
              Saved For Later
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A0F34] mt-1">
              My Wishlist ({wishlist.length})
            </h1>
          </div>
          {!user && wishlist.length > 0 && (
            <Link
              to="/login?redirect=/wishlist"
              className="text-xs font-semibold text-[#3A0F34] hover:underline"
            >
              Sign in to save your wishlist permanently across devices &rarr;
            </Link>
          )}
        </div>

        {wishlist.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#DDE3E8] border border-[#EAAA00]/35 mx-auto flex items-center justify-center text-[#3A0F34]">
              <Heart className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#252525]">
              Your Wishlist is Empty
            </h2>
            <p className="text-sm text-[#252525]/70 max-w-md mx-auto">
              Tap the heart icon on any frame or personalized gift hamper to curate your favorites.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold"
            >
              Explore Gifts <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {wishlist.map((product) => (
              <div
                key={product.id}
                className="rounded-2xl bg-white border border-[#EAAA00]/25 overflow-hidden shadow-xs flex flex-col"
              >
                <Link
                  to={`/product/${product.slug}`}
                  className="aspect-square bg-[#DDE3E8] overflow-hidden block"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#EAAA00]">
                      {product.categoryName}
                    </p>
                    <Link to={`/product/${product.slug}`}>
                      <h3 className="font-serif font-semibold text-base text-[#252525] hover:text-[#3A0F34] mt-0.5 line-clamp-2">
                        {product.name}
                      </h3>
                    </Link>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-lg font-bold text-[#3A0F34]">
                        {formatPrice(product.discountedPrice)}
                      </span>
                      {product.originalPrice > product.discountedPrice && (
                        <span className="text-xs line-through text-[#252525]/45">
                          {formatPrice(product.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#DDE3E8]">
                    <button
                      type="button"
                      onClick={() => moveWishlistToCart(product)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#3A0F34] hover:bg-[#260822] text-[#DDE3E8] text-xs font-semibold transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className="p-2.5 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
