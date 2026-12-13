import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Upload,
  Star,
  Heart,
  ShoppingBag,
  Sparkles,
  Check,
  ExternalLink,
  Minus,
  Plus,
} from 'lucide-react';
import { apiFetch, formatPrice } from '../lib/api';
import { useStore } from '../context/StoreContext';

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    isInWishlist,
    toggleWishlist,
    showToast,
  } = useStore();

  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [customName, setCustomName] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (quickViewProduct) {
      setActiveImage(0);
      setSize(quickViewProduct.availableSizes[0] || '');
      setColor(quickViewProduct.availableColors[0] || '');
      setCustomName('');
      setCustomMessage('');
      setSpecialInstructions('');
      setPhotoUrl('');
      setQuantity(1);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const wishlisted = isInWishlist(product.id);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('photo', file);
      const res = await apiFetch<{ url: string }>('/api/uploads/customization', {
        method: 'POST',
        body: form,
      });
      setPhotoUrl(res.url);
      showToast('Custom photo uploaded successfully.');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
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
      true
    );
    if (ok) {
      setQuickViewProduct(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={() => setQuickViewProduct(null)}
      />

      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#EAAA00]/35 shadow-2xl animate-modal-in">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          className="sticky top-4 float-right mr-4 mt-4 z-20 w-9 h-9 rounded-full bg-white/95 border border-[#EAAA00]/30 flex items-center justify-center text-[#252525] hover:bg-[#3A0F34] hover:text-white transition-colors shadow-sm"
          aria-label="Close quick view"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 sm:p-8">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="aspect-square rounded-2xl overflow-hidden bg-[#DDE3E8] border border-[#EAAA00]/20">
              <img
                src={product.images[activeImage] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImage === i
                        ? 'border-[#3A0F34] scale-[1.03]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Quick Personalization */}
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#EAAA00] font-medium">
                {product.categoryName}
              </p>
              <h2 className="font-serif text-2xl font-bold text-[#252525] mt-1">
                {product.name}
              </h2>

              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center gap-1 text-[#EAAA00]">
                  <Star className="w-4 h-4 fill-[#EAAA00]" />
                  <span className="text-xs font-semibold text-[#252525]">
                    {product.ratingAvg > 0 ? product.ratingAvg.toFixed(1) : '5.0'}
                  </span>
                </div>
                <span className="text-xs text-[#252525]/60">
                  ({product.reviewCount} reviews)
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold text-[#3A0F34]">
                {formatPrice(product.discountedPrice)}
              </span>
              {product.originalPrice > product.discountedPrice && (
                <>
                  <span className="text-sm line-through text-[#252525]/45">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#DDE3E8] text-[#3A0F34] text-xs font-semibold border border-[#EAAA00]/40">
                    {product.discountPercent}% OFF
                  </span>
                </>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#252525]/80 leading-relaxed">
              {product.description}
            </p>

            {/* Sizes */}
            {product.availableSizes.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                  Frame Size *
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.availableSizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        size === s
                          ? 'bg-[#3A0F34] text-[#DDE3E8] border-[#3A0F34]'
                          : 'bg-white text-[#252525] border-[#EAAA00]/40 hover:border-[#3A0F34]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {product.availableColors.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                  Frame Finish / Color *
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.availableColors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        color === c
                          ? 'bg-[#3A0F34] text-[#DDE3E8] border-[#3A0F34]'
                          : 'bg-white text-[#252525] border-[#EAAA00]/40 hover:border-[#3A0F34]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Customization Fields */}
            {product.isCustomizable && (
              <div className="rounded-2xl bg-[#DDE3E8] border border-[#EAAA00]/35 p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3A0F34]">
                  <Sparkles className="w-4 h-4 text-[#EAAA00]" />
                  Personalize Your Gift
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#252525] mb-1">
                    Upload Photo {product.requirePhotoUpload ? '*' : '(Optional)'}
                  </label>
                  <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-[#EAAA00] bg-white hover:bg-[#DDE3E8] cursor-pointer text-xs font-medium text-[#3A0F34] transition-colors">
                    {photoUrl ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>Photo Attached (Click to Change)</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>{uploading ? 'Uploading...' : 'Choose Portrait / Photo'}</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#252525] mb-1">
                    Custom Name / Title {product.requireCustomName ? '*' : '(Optional)'}
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g., Aarav & Diya • Est. 2024"
                    className="w-full px-3 py-2 rounded-xl border border-[#EAAA00]/40 bg-white text-xs focus:outline-none focus:border-[#3A0F34]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#252525] mb-1">
                    Personalized Message {product.requireCustomMessage ? '*' : '(Optional)'}
                  </label>
                  <textarea
                    rows={2}
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    placeholder="Write your dedication or milestone quote..."
                    className="w-full px-3 py-2 rounded-xl border border-[#EAAA00]/40 bg-white text-xs focus:outline-none focus:border-[#3A0F34]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#252525] mb-1">
                    Special Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="Font preference, gift wrap note..."
                    className="w-full px-3 py-2 rounded-xl border border-[#EAAA00]/40 bg-white text-xs focus:outline-none focus:border-[#3A0F34]"
                  />
                </div>
              </div>
            )}

            {/* Quantity + Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center rounded-full border border-[#EAAA00]/40 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#252525] hover:text-[#3A0F34]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-xs font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="p-2.5 text-[#252525] hover:text-[#3A0F34]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="submit"
                disabled={product.stock <= 0 || uploading}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#3A0F34] hover:bg-[#260822] disabled:bg-neutral-300 text-[#DDE3E8] text-sm font-semibold transition-all shadow-md"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`p-3 rounded-full border transition-colors ${
                  wishlisted
                    ? 'bg-[#3A0F34] text-white border-[#3A0F34]'
                    : 'border-[#EAAA00]/40 text-[#3A0F34] hover:bg-[#DDE3E8]'
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="pt-1 text-right">
              <Link
                to={`/product/${product.slug}`}
                onClick={() => setQuickViewProduct(null)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#3A0F34] hover:underline"
              >
                View Full Product Details &amp; Reviews <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
