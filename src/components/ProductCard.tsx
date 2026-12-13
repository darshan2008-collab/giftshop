import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag, Star, Sparkles } from 'lucide-react';
import { formatPrice } from '../lib/api';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const { isInWishlist, toggleWishlist, setQuickViewProduct, addToCart } = useStore();
  const [heartPop, setHeartPop] = useState(false);
  const wishlisted = isInWishlist(product.id);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHeartPop(true);
    setTimeout(() => setHeartPop(false), 400);
    toggleWishlist(product);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // If product requires photo upload or custom text, open Quick Personalize Modal so required fields are validated smoothly
    if (
      product.isCustomizable &&
      (product.requirePhotoUpload || product.requireCustomName || product.requireCustomMessage)
    ) {
      setQuickViewProduct(product);
      return;
    }
    await addToCart(product, 1, {
      size: product.availableSizes[0] || '',
      color: product.availableColors[0] || '',
    });
  };

  const badgeColors: Record<string, string> = {
    Bestseller: 'bg-[#3A0F34] text-[#DDE3E8]',
    'New Arrival': 'bg-[#EAAA00] text-[#252525]',
    Trending: 'bg-[#252525] text-[#DDE3E8]',
    'Special Offer': 'bg-amber-100 text-[#3A0F34] border border-[#EAAA00]/40',
  };

  return (
    <div className="group rounded-2xl border border-[#EAAA00]/25 bg-white overflow-hidden shadow-[0_4px_20px_-6px_rgba(58,15,52,0.08)] hover:shadow-[0_22px_45px_-15px_rgba(58,15,52,0.22)] hover:border-[#EAAA00]/65 hover:-translate-y-1.5 transition-all duration-300 flex flex-col">
      {/* Image Container */}
      <Link
        to={`/product/${product.slug}`}
        className="relative aspect-square overflow-hidden bg-[#DDE3E8] block"
      >
        <img
          src={product.images[0] || '/images/frame-classic-gold.jpg'}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />

        {/* Secondary Image Crossfade on Hover */}
        {product.images[1] && (
          <img
            src={product.images[1]}
            alt={`${product.name} alternate view`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
        )}

        {/* Subtle Luxury Vignette on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#3A0F34]/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Top Left Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.badge && (
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-wide shadow-sm ${
                badgeColors[product.badge] || 'bg-[#3A0F34] text-[#DDE3E8]'
              }`}
            >
              {product.badge}
            </span>
          )}
          {product.discountPercent > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/95 text-[#3A0F34] border border-[#EAAA00]/35 shadow-xs">
              {product.discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Top Right Action Icons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
          <button
            type="button"
            onClick={handleWishlist}
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md backdrop-blur-sm transition-all ${
              wishlisted
                ? 'bg-[#3A0F34] text-[#DDE3E8]'
                : 'bg-white/90 text-[#252525] hover:bg-[#3A0F34] hover:text-[#DDE3E8]'
            } ${heartPop ? 'animate-heart-pop' : ''}`}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleQuickView}
            className="w-9 h-9 rounded-full bg-white/90 text-[#252525] hover:bg-[#3A0F34] hover:text-[#DDE3E8] flex items-center justify-center shadow-md backdrop-blur-sm transition-all"
            aria-label="Quick view product"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full bg-[#252525] text-white text-xs font-semibold">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Card Body */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#EAAA00] font-medium truncate">
              {product.categoryName}
            </span>
            {product.isCustomizable && (
              <span className="inline-flex items-center gap-1 text-[10px] text-[#3A0F34] font-medium shrink-0">
                <Sparkles className="w-3 h-3 text-[#EAAA00]" />
                Custom
              </span>
            )}
          </div>

          <Link to={`/product/${product.slug}`}>
            <h3 className="font-serif font-semibold text-sm sm:text-base text-[#252525] group-hover:text-[#3A0F34] transition-colors line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Star Rating */}
          <div className="flex items-center gap-1.5 mt-1.5">
            <div className="flex items-center text-[#EAAA00]">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3.5 h-3.5 ${
                    star <= Math.round(product.ratingAvg || 5)
                      ? 'fill-[#EAAA00] text-[#EAAA00]'
                      : 'text-[#EAAA00]/30'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] text-[#252525]/65">
              {product.ratingAvg > 0 ? product.ratingAvg.toFixed(1) : 'New'}{' '}
              {product.reviewCount > 0 && `(${product.reviewCount})`}
            </span>
          </div>
        </div>

        {/* Price + Action Row */}
        <div className="pt-2 border-t border-[#DDE3E8] space-y-2.5">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-base sm:text-lg font-bold text-[#3A0F34]">
              {formatPrice(product.discountedPrice)}
            </span>
            {product.originalPrice > product.discountedPrice && (
              <span className="text-xs text-[#252525]/45 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
              className="btn-luxury-shimmer flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-gradient-to-r from-[#3A0F34] to-[#52184A] hover:from-[#260822] hover:to-[#3A0F34] disabled:from-neutral-300 disabled:to-neutral-300 text-[#DDE3E8] text-xs font-medium shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{product.isCustomizable ? 'Personalize & Add' : 'Add to Cart'}</span>
            </button>

            <button
              type="button"
              onClick={handleQuickView}
              className="hidden sm:inline-flex items-center justify-center px-3 py-2 rounded-full border border-[#EAAA00]/50 text-[#3A0F34] hover:bg-[#DDE3E8] text-xs font-medium transition-colors"
            >
              Quick View
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
