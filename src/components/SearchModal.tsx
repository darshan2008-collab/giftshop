import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { apiFetch, formatPrice } from '../lib/api';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';

export function SearchModal() {
  const { searchOpen, setSearchOpen, categories } = useStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiFetch<{ products: Product[] }>(
          `/api/products?q=${encodeURIComponent(trimmed)}&limit=6`
        );
        setResults(res.products);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  if (!searchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/shop${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={() => setSearchOpen(false)}
      />
      <div className="relative w-full max-w-2xl rounded-3xl bg-white border border-[#EAAA00]/40 shadow-2xl overflow-hidden animate-modal-in">
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 px-5 py-4 border-b border-[#CDD5DC] bg-[#DDE3E8]"
        >
          <Search className="w-5 h-5 text-[#3A0F34] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customized frames, anniversary hampers, love lamps..."
            className="flex-1 bg-transparent text-sm sm:text-base text-[#252525] placeholder:text-[#252525]/45 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-[#3A0F34] hover:underline"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1.5 rounded-full hover:bg-white text-[#252525]"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        <div className="p-5 max-h-[65vh] overflow-y-auto">
          {!query.trim() ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#EAAA00] mb-3">
                Explore Popular Categories
              </p>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/shop?category=${cat.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="px-3.5 py-1.5 rounded-full bg-[#DDE3E8] hover:bg-[#3A0F34] hover:text-[#DDE3E8] text-xs font-medium text-[#252525] border border-[#EAAA00]/30 transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          ) : loading ? (
            <p className="text-sm text-[#252525]/60 py-6 text-center">
              Searching DM CREATIONS collection...
            </p>
          ) : results.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <p className="text-sm font-medium text-[#252525]">
                No gifts found matching &ldquo;{query}&rdquo;.
              </p>
              <Link
                to="/shop"
                onClick={() => setSearchOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3A0F34] hover:underline"
              >
                Browse full collection <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center gap-4 p-2.5 rounded-2xl hover:bg-[#DDE3E8] transition-colors"
                >
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#EAAA00]/20"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[#EAAA00]">
                      {item.categoryName}
                    </p>
                    <p className="font-serif font-semibold text-sm text-[#252525] truncate">
                      {item.name}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[#3A0F34]">
                      {formatPrice(item.discountedPrice)}
                    </p>
                    {item.originalPrice > item.discountedPrice && (
                      <p className="text-[11px] line-through text-[#252525]/45">
                        {formatPrice(item.originalPrice)}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
              <button
                type="button"
                onClick={handleSubmit}
                className="w-full py-2.5 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-xs font-semibold hover:bg-[#260822] transition-colors"
              >
                View all results for &ldquo;{query}&rdquo;
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
