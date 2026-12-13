import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingBag,
  Zap,
  Upload,
  Check,
  ZoomIn,
  X,
  Truck,
  ShieldCheck,
  Sparkles,
  Minus,
  Plus,
  ChevronRight,
} from 'lucide-react';
import { apiFetch, formatDate, formatPrice } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import type { Product, Review } from '../types';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, isInWishlist, toggleWishlist, showToast } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50, active: false });

  // Customization State
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [customName, setCustomName] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Review Eligibility & Form
  const [canReview, setCanReview] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    apiFetch<{ product: Product; reviews: Review[]; relatedProducts: Product[] }>(
      `/api/products/${slug}`
    )
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setReviews(res.reviews);
        setRelated(res.relatedProducts);
        setActiveImage(0);
        setSize(res.product.availableSizes[0] || '');
        setColor(res.product.availableColors[0] || '');
        setCustomName('');
        setCustomMessage('');
        setSpecialInstructions('');
        setPhotoUrl('');
        setFieldErrors({});
        setQuantity(1);

        apiFetch<{ eligible: boolean; alreadyReviewed: boolean }>(
          `/api/products/${res.product.id}/can-review`
        )
          .then((elig) => {
            if (!active) return;
            setCanReview(elig.eligible);
            setAlreadyReviewed(elig.alreadyReviewed);
          })
          .catch(() => undefined);
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, user]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const form = new FormData();
      form.append('photo', file);
      const res = await apiFetch<{ url: string }>('/api/uploads/customization', {
        method: 'POST',
        body: form,
      });
      setPhotoUrl(res.url);
      setFieldErrors((prev) => ({ ...prev, photoUrl: '' }));
      showToast('Your photo has been attached to this gift.');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const validateFields = (): boolean => {
    if (!product) return false;
    const errs: Record<string, string> = {};
    if (product.isCustomizable) {
      if (product.availableSizes.length > 0 && !size) {
        errs.size = 'Please select a frame size.';
      }
      if (product.availableColors.length > 0 && !color) {
        errs.color = 'Please select a frame color/finish.';
      }
      if (product.requirePhotoUpload && !photoUrl) {
        errs.photoUrl = 'Please upload your photograph for personalization.';
      }
      if (product.requireCustomName && !customName.trim()) {
        errs.customName = 'Please enter the custom name or title.';
      }
      if (product.requireCustomMessage && !customMessage.trim()) {
        errs.customMessage = 'Please add your personalized message.';
      }
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      showToast('Please complete all required customization fields.', 'error');
      return false;
    }
    return true;
  };

  const handleAddToCart = async (goCheckout = false) => {
    if (!product || !validateFields()) return;
    const ok = await addToCart(
      product,
      quantity,
      {
        size,
        color,
        customName,
        customMessage,
        photoUrl,
        specialInstructions,
      },
      !goCheckout
    );
    if (ok && goCheckout) {
      navigate('/checkout');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    try {
      const res = await apiFetch<{ review: Review }>(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      setReviews((prev) => [res.review, ...prev]);
      setCanReview(false);
      setAlreadyReviewed(true);
      setReviewComment('');
      showToast('Thank you! Your verified customer review is now live.');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-square rounded-3xl bg-[#DDE3E8]" />
          <div className="space-y-4">
            <div className="h-5 w-32 rounded bg-[#CDD5DC]" />
            <div className="h-10 w-3/4 rounded bg-[#CDD5DC]" />
            <div className="h-8 w-40 rounded bg-[#CDD5DC]" />
            <div className="h-32 w-full rounded-2xl bg-[#DDE3E8]" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#3A0F34]">Product Not Found</h1>
        <p className="text-sm text-[#252525]/70">
          The creation you are looking for may have moved or been updated.
        </p>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const wishlisted = isInWishlist(product.id);

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-[#252525]/60 mb-8 flex-wrap">
          <Link to="/" className="hover:text-[#3A0F34]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to={`/shop?category=${product.categorySlug}`} className="hover:text-[#3A0F34]">
            {product.categoryName}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#3A0F34] font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
          {/* LEFT: Image Gallery with Hover Zoom + Lightbox */}
          <div className="space-y-4 lg:sticky lg:top-28">
            <div
              className="relative aspect-square rounded-3xl overflow-hidden bg-[#DDE3E8] border border-[#EAAA00]/30 shadow-sm cursor-zoom-in group"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                setZoomPos({ x, y, active: true });
              }}
              onMouseLeave={() => setZoomPos((p) => ({ ...p, active: false }))}
              onClick={() => setZoomOpen(true)}
            >
              <img
                src={product.images[activeImage] || product.images[0]}
                alt={product.name}
                style={
                  zoomPos.active
                    ? {
                        transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                        transform: 'scale(1.65)',
                      }
                    : undefined
                }
                className="w-full h-full object-cover transition-transform duration-200"
              />
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 text-[#3A0F34] text-xs font-medium shadow-md">
                <ZoomIn className="w-3.5 h-3.5" />
                Hover or Click to Zoom
              </span>
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all ${
                      activeImage === i
                        ? 'border-[#3A0F34] shadow-md'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Details + Customization */}
          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs uppercase tracking-[0.2em] text-[#EAAA00] font-semibold">
                  {product.categoryName}
                </span>
                {product.badge && (
                  <span className="px-3 py-0.5 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-[11px] font-semibold">
                    {product.badge}
                  </span>
                )}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525] leading-tight">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center text-[#EAAA00]">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= Math.round(product.ratingAvg || 5)
                          ? 'fill-[#EAAA00]'
                          : 'text-[#EAAA00]/30'
                      }`}
                    />
                  ))}
                </div>
                <a href="#reviews" className="text-xs text-[#3A0F34] font-medium hover:underline">
                  {product.ratingAvg > 0 ? product.ratingAvg.toFixed(1) : 'New'} &bull;{' '}
                  {reviews.length} Customer {reviews.length === 1 ? 'Review' : 'Reviews'}
                </a>
                <span className="text-xs text-emerald-700 font-medium">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-3 pb-5 border-b border-[#CDD5DC]">
              <span className="text-3xl font-bold text-[#3A0F34]">
                {formatPrice(product.discountedPrice)}
              </span>
              {product.originalPrice > product.discountedPrice && (
                <>
                  <span className="text-base line-through text-[#252525]/45">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#DDE3E8] text-[#3A0F34] text-xs font-semibold border border-[#EAAA00]/45">
                    Save {product.discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-[#252525]/80 leading-relaxed">{product.description}</p>

            {/* Size Selection */}
            {product.availableSizes.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#252525]">
                    Select Frame Size *
                  </label>
                  {fieldErrors.size && (
                    <span className="text-xs text-rose-600">{fieldErrors.size}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.availableSizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setSize(s);
                        setFieldErrors((p) => ({ ...p, size: '' }));
                      }}
                      className={`px-4 py-2 rounded-full text-xs font-medium border transition-all ${
                        size === s
                          ? 'bg-[#3A0F34] text-[#DDE3E8] border-[#3A0F34] shadow-sm'
                          : 'bg-white text-[#252525] border-[#EAAA00]/45 hover:border-[#3A0F34]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Selection */}
            {product.availableColors.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#252525]">
                    Select Frame Color / Finish *
                  </label>
                  {fieldErrors.color && (
                    <span className="text-xs text-rose-600">{fieldErrors.color}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.availableColors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setColor(c);
                        setFieldErrors((p) => ({ ...p, color: '' }));
                      }}
                      className={`px-4 py-2 rounded-full text-xs font-medium border transition-all ${
                        color === c
                          ? 'bg-[#3A0F34] text-[#DDE3E8] border-[#3A0F34] shadow-sm'
                          : 'bg-white text-[#252525] border-[#EAAA00]/45 hover:border-[#3A0F34]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Customization Card */}
            {product.isCustomizable && (
              <div className="rounded-3xl bg-[#DDE3E8] border border-[#EAAA00]/40 p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-serif font-bold text-[#3A0F34]">
                  <Sparkles className="w-4 h-4 text-[#EAAA00]" />
                  Customize Your Keepsake
                </div>

                {/* Upload Photo */}
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                    Upload Customer Photo {product.requirePhotoUpload ? '*' : '(Optional)'}
                  </label>
                  <div className="flex items-center gap-4">
                    <label
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-dashed bg-white hover:bg-[#DDE3E8] cursor-pointer text-xs font-medium text-[#3A0F34] transition-colors ${
                        fieldErrors.photoUrl ? 'border-rose-500' : 'border-[#EAAA00]'
                      }`}
                    >
                      {photoUrl ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span>Photo Uploaded — Click to Replace</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          <span>
                            {uploadingPhoto
                              ? 'Uploading high-res photo...'
                              : 'Upload JPG, PNG, or WebP (max 8MB)'}
                          </span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {photoUrl && (
                      <img
                        src={photoUrl}
                        alt="Uploaded custom preview"
                        className="w-14 h-14 rounded-xl object-cover border border-[#EAAA00]"
                      />
                    )}
                  </div>
                  {fieldErrors.photoUrl && (
                    <p className="text-xs text-rose-600 mt-1">{fieldErrors.photoUrl}</p>
                  )}
                </div>

                {/* Custom Name */}
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                    Enter Custom Name / Engraving Title{' '}
                    {product.requireCustomName ? '*' : '(Optional)'}
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => {
                      setCustomName(e.target.value);
                      setFieldErrors((p) => ({ ...p, customName: '' }));
                    }}
                    placeholder="e.g., Rohan & Meera • 14 Feb 2026"
                    className={`w-full px-4 py-2.5 rounded-xl border bg-white text-sm focus:outline-none focus:border-[#3A0F34] ${
                      fieldErrors.customName ? 'border-rose-500' : 'border-[#EAAA00]/45'
                    }`}
                  />
                  {fieldErrors.customName && (
                    <p className="text-xs text-rose-600 mt-1">{fieldErrors.customName}</p>
                  )}
                </div>

                {/* Personalized Message */}
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                    Add Personalized Message{' '}
                    {product.requireCustomMessage ? '*' : '(Optional)'}
                  </label>
                  <textarea
                    rows={3}
                    value={customMessage}
                    onChange={(e) => {
                      setCustomMessage(e.target.value);
                      setFieldErrors((p) => ({ ...p, customMessage: '' }));
                    }}
                    placeholder="Write a heartfelt note or milestone dedication..."
                    className={`w-full px-4 py-2.5 rounded-xl border bg-white text-sm focus:outline-none focus:border-[#3A0F34] ${
                      fieldErrors.customMessage ? 'border-rose-500' : 'border-[#EAAA00]/45'
                    }`}
                  />
                  {fieldErrors.customMessage && (
                    <p className="text-xs text-rose-600 mt-1">{fieldErrors.customMessage}</p>
                  )}
                </div>

                {/* Special Instructions */}
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                    Special Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="e.g., Black & white photo filter, serif font, gift note card..."
                    className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 bg-white text-sm focus:outline-none focus:border-[#3A0F34]"
                  />
                </div>
              </div>
            )}

            {/* Quantity & CTA Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-[#EAAA00]/50 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 text-[#252525] hover:text-[#3A0F34]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="p-3 text-[#252525] hover:text-[#3A0F34]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0 || uploadingPhoto}
                  onClick={() => handleAddToCart(false)}
                  className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#3A0F34] hover:bg-[#260822] disabled:bg-neutral-300 text-[#DDE3E8] text-sm font-semibold shadow-md transition-all"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`p-3.5 rounded-full border transition-colors ${
                    wishlisted
                      ? 'bg-[#3A0F34] text-white border-[#3A0F34]'
                      : 'border-[#EAAA00]/50 text-[#3A0F34] hover:bg-[#DDE3E8]'
                  }`}
                  aria-label="Add to wishlist"
                >
                  <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0 || uploadingPhoto}
                onClick={() => handleAddToCart(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#EAAA00] hover:bg-[#F5C438] disabled:bg-neutral-200 text-[#252525] text-sm font-bold shadow-sm transition-all"
              >
                <Zap className="w-4 h-4" />
                Buy Now — Express Checkout
              </button>
            </div>

            {/* Materials & Delivery */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#CDD5DC]">
              <div className="rounded-2xl bg-[#DDE3E8]/70 p-4 border border-[#EAAA00]/25">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#3A0F34] mb-1">
                  <ShieldCheck className="w-4 h-4 text-[#EAAA00]" />
                  Material &amp; Craftsmanship
                </div>
                <p className="text-xs text-[#252525]/75 leading-relaxed">
                  {product.materialDetails || 'Handcrafted hardwood, brass trim, archival print.'}
                </p>
              </div>

              <div className="rounded-2xl bg-[#DDE3E8]/70 p-4 border border-[#EAAA00]/25">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#3A0F34] mb-1">
                  <Truck className="w-4 h-4 text-[#EAAA00]" />
                  Delivery Information
                </div>
                <p className="text-xs text-[#252525]/75 leading-relaxed">
                  {product.deliveryInfo || 'Carefully packaged and shipped in 3–5 business days.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CUSTOMER REVIEWS SECTION */}
        <section id="reviews" className="mt-16 pt-12 border-t border-[#EAAA00]/25">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#EAAA00] font-semibold">
                Verified Impressions
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3A0F34]">
                Customer Reviews
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-4xl font-bold text-[#252525]">
                  {product.ratingAvg > 0 ? product.ratingAvg.toFixed(1) : '5.0'}
                </span>
                <div>
                  <div className="flex text-[#EAAA00]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= Math.round(product.ratingAvg || 5)
                            ? 'fill-[#EAAA00]'
                            : 'text-[#EAAA00]/30'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[#252525]/60 mt-0.5">
                    Based on {reviews.length} verified {reviews.length === 1 ? 'review' : 'reviews'}
                  </p>
                </div>
              </div>

              {/* Verified Customer Review Form */}
              <div className="rounded-2xl bg-[#DDE3E8] border border-[#EAAA00]/30 p-5 space-y-3">
                {canReview ? (
                  <form onSubmit={handleReviewSubmit} className="space-y-3">
                    <h3 className="font-serif font-semibold text-base text-[#3A0F34]">
                      Write Your Verified Review
                    </h3>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setReviewRating(s)}
                          className="p-1"
                          aria-label={`${s} stars`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              s <= reviewRating
                                ? 'fill-[#EAAA00] text-[#EAAA00]'
                                : 'text-[#EAAA00]/30'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share how your gift turned out..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAAA00]/45 bg-white text-xs focus:outline-none focus:border-[#3A0F34]"
                    />
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="w-full py-2.5 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-xs font-semibold hover:bg-[#260822]"
                    >
                      {submittingReview ? 'Publishing...' : 'Submit Review'}
                    </button>
                  </form>
                ) : alreadyReviewed ? (
                  <p className="text-xs text-[#3A0F34] font-medium">
                    Thank you! You have already submitted a verified review for this product.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#3A0F34]">
                      Verified Buyers Only
                    </p>
                    <p className="text-xs text-[#252525]/70 leading-relaxed">
                      Only verified customers who have purchased this gift can submit a review.
                      {!user && (
                        <>
                          {' '}
                          <Link to="/login" className="text-[#3A0F34] font-semibold underline">
                            Sign in
                          </Link>{' '}
                          to check your purchase eligibility.
                        </>
                      )}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Review List */}
            <div className="lg:col-span-2 space-y-4">
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-[#EAAA00]/25 p-8 text-center text-sm text-[#252525]/60">
                  No reviews yet. Be the first verified customer to share your experience!
                </div>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-[#EAAA00]/25 bg-white p-5 space-y-2.5 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2.5">
                        <span className="font-serif font-semibold text-sm text-[#252525]">
                          {rev.customer_name}
                        </span>
                        {rev.verified_purchase === 1 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200">
                            <Check className="w-3 h-3" /> Verified Customer
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#252525]/50">
                        {formatDate(rev.created_at)}
                      </span>
                    </div>

                    <div className="flex text-[#EAAA00]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating ? 'fill-[#EAAA00]' : 'text-[#EAAA00]/25'
                          }`}
                        />
                      ))}
                    </div>

                    <p className="text-xs sm:text-sm text-[#252525]/80 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#EAAA00]/25">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3A0F34] mb-6">
              You May Also Adore
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white text-[#252525]"
            aria-label="Close zoom"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={product.images[activeImage] || product.images[0]}
            alt={product.name}
            className="max-w-full max-h-[88vh] rounded-2xl object-contain animate-modal-in"
          />
        </div>
      )}
    </div>
  );
}
