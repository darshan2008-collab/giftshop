import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  Star,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/Skeletons';
import type { Product } from '../types';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const minDiscount = searchParams.get('minDiscount') || '';
  const newArrivals = searchParams.get('newArrivals') === 'true';
  const badge = searchParams.get('badge') || '';
  const sort = searchParams.get('sort') || 'best_selling';
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const [searchDraft, setSearchDraft] = useState(q);

  useEffect(() => {
    setSearchDraft(q);
  }, [q]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const qs = new URLSearchParams();
    if (q) qs.set('q', q);
    if (category) qs.set('category', category);
    if (minPrice) qs.set('minPrice', minPrice);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (minRating) qs.set('minRating', minRating);
    if (minDiscount) qs.set('minDiscount', minDiscount);
    if (newArrivals) qs.set('newArrivals', 'true');
    if (badge) qs.set('badge', badge);
    if (sort) qs.set('sort', sort);
    qs.set('page', String(page));
    qs.set('limit', '8');

    apiFetch<{ products: Product[]; total: number; totalPages: number }>(
      `/api/products?${qs.toString()}`
    )
      .then((res) => {
        if (!active) return;
        setProducts(res.products);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category, minPrice, maxPrice, minRating, minDiscount, newArrivals, badge, sort, page]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value && value.trim()) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchDraft('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('q', searchDraft);
  };

  const activeCategoryName = categories.find((c) => c.slug === category)?.name;

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg font-bold text-[#3A0F34]">Refine Gifts</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#3A0F34] hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Categories */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#EAAA00]">
          Categories
        </p>
        <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => updateParam('category', null)}
            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              !category
                ? 'bg-[#3A0F34] text-[#DDE3E8]'
                : 'text-[#252525] hover:bg-[#DDE3E8]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${
                category === cat.slug
                  ? 'bg-[#3A0F34] text-[#DDE3E8]'
                  : 'text-[#252525] hover:bg-[#DDE3E8]'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className="text-[10px] opacity-70">{cat.product_count ?? ''}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5 pt-4 border-t border-[#CDD5DC]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#EAAA00]">
          Price Range (₹)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            placeholder="Min ₹"
            className="w-full px-3 py-2 rounded-xl border border-[#EAAA00]/40 bg-white text-xs focus:outline-none focus:border-[#3A0F34]"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            placeholder="Max ₹"
            className="w-full px-3 py-2 rounded-xl border border-[#EAAA00]/40 bg-white text-xs focus:outline-none focus:border-[#3A0F34]"
          />
        </div>
      </div>

      {/* Popularity & Badges */}
      <div className="space-y-2 pt-4 border-t border-[#CDD5DC]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#EAAA00]">
          Popularity &amp; Releases
        </p>
        <label className="flex items-center gap-2.5 text-xs text-[#252525] cursor-pointer py-1">
          <input
            type="checkbox"
            checked={newArrivals}
            onChange={(e) => updateParam('newArrivals', e.target.checked ? 'true' : null)}
            className="accent-[#3A0F34] rounded"
          />
          New Arrivals Only
        </label>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {['Bestseller', 'Trending', 'Special Offer'].map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => updateParam('badge', badge === b ? null : b)}
              className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                badge === b
                  ? 'bg-[#3A0F34] text-[#DDE3E8] border-[#3A0F34]'
                  : 'bg-[#DDE3E8] text-[#252525] border-[#EAAA00]/35 hover:border-[#3A0F34]'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Ratings */}
      <div className="space-y-2 pt-4 border-t border-[#CDD5DC]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#EAAA00]">
          Customer Rating
        </p>
        <div className="space-y-1.5">
          {[
            { label: '4.5 ★ & above', value: '4.5' },
            { label: '4.0 ★ & above', value: '4' },
          ].map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() =>
                updateParam('minRating', minRating === r.value ? null : r.value)
              }
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                minRating === r.value
                  ? 'bg-[#3A0F34] text-[#DDE3E8] border-[#3A0F34]'
                  : 'bg-white text-[#252525] border-[#EAAA00]/30 hover:bg-[#DDE3E8]'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-[#EAAA00] text-[#EAAA00]" />
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Discount Percentage */}
      <div className="space-y-2 pt-4 border-t border-[#CDD5DC]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#EAAA00]">
          Minimum Discount
        </p>
        <div className="flex flex-wrap gap-1.5">
          {['15', '20', '25'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => updateParam('minDiscount', minDiscount === d ? null : d)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                minDiscount === d
                  ? 'bg-[#3A0F34] text-[#DDE3E8] border-[#3A0F34]'
                  : 'bg-white text-[#252525] border-[#EAAA00]/35 hover:bg-[#DDE3E8]'
              }`}
            >
              {d}%+ OFF
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white min-h-screen">
      {/* Header Banner */}
      <div className="bg-[#DDE3E8] border-b border-[#EAAA00]/25 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
            DM CREATIONS Storefront
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A0F34] mt-1">
            {activeCategoryName || 'Shop Personalized Gifts & Frames'}
          </h1>
          <p className="text-xs sm:text-sm text-[#252525]/70 mt-2 max-w-2xl">
            Search, filter, and customize every keepsake with your cherished photos and dedications.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Search + Sort Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#CDD5DC]">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#3A0F34] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Search by gift name, category, or keyword..."
              className="w-full pl-11 pr-20 py-2.5 rounded-full border border-[#EAAA00]/45 bg-[#DDE3E8]/50 text-xs sm:text-sm focus:outline-none focus:border-[#3A0F34] focus:bg-white"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-xs font-medium hover:bg-[#260822]"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#3A0F34] text-xs font-semibold text-[#3A0F34]"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>

            <span className="text-xs text-[#252525]/65">
              Showing <strong className="text-[#3A0F34]">{products.length}</strong> of{' '}
              <strong className="text-[#3A0F34]">{total}</strong> gifts
            </span>

            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort products"
              className="px-4 py-2 rounded-full border border-[#EAAA00]/45 bg-white text-xs font-medium text-[#252525] focus:outline-none focus:border-[#3A0F34]"
            >
              <option value="best_selling">Sort: Best Selling</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest First</option>
              <option value="top_rated">Top Rated</option>
            </select>
          </div>
        </div>

        <div className="flex gap-8 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0 rounded-3xl border border-[#EAAA00]/25 bg-white p-5 shadow-xs sticky top-28">
            {filterPanel}
          </aside>

          {/* Product Grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-3xl border border-[#EAAA00]/30 bg-[#DDE3E8]/60 p-12 text-center space-y-4">
                <h2 className="font-serif text-2xl font-bold text-[#3A0F34]">
                  No Matching Gifts Found
                </h2>
                <p className="text-sm text-[#252525]/70 max-w-md mx-auto">
                  Try clearing one of your active filters or searching with a broader term.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-6 py-2.5 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-xs font-semibold hover:bg-[#260822]"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => updateParam('page', String(page - 1))}
                      className="p-2 rounded-full border border-[#EAAA00]/40 disabled:opacity-40 hover:bg-[#DDE3E8]"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-4 h-4 text-[#3A0F34]" />
                    </button>

                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const p = idx + 1;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => updateParam('page', String(p))}
                          className={`w-9 h-9 rounded-full text-xs font-semibold transition-colors ${
                            page === p
                              ? 'bg-[#3A0F34] text-[#DDE3E8]'
                              : 'border border-[#EAAA00]/40 text-[#252525] hover:bg-[#DDE3E8]'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => updateParam('page', String(page + 1))}
                      className="p-2 rounded-full border border-[#EAAA00]/40 disabled:opacity-40 hover:bg-[#DDE3E8]"
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-4 h-4 text-[#3A0F34]" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside className="fixed left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-2xl p-5 overflow-y-auto animate-modal-in">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#CDD5DC]">
              <span className="font-serif font-bold text-lg text-[#3A0F34]">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-full hover:bg-[#DDE3E8]"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full mt-6 py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-xs font-semibold"
            >
              Show {total} Gifts
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
