import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CategoryCardSkeleton } from '../components/Skeletons';

export function CategoriesPage() {
  const { categories } = useStore();

  return (
    <div className="bg-[#DDE3E8]/45 min-h-screen py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
            DM CREATIONS Collections
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#3A0F34]">
            Explore Gift Categories
          </h1>
          <p className="text-sm sm:text-base text-[#252525]/75">
            Discover customized photo frames, illuminated keepsakes, and curated hampers
            tailored for every milestone and celebration.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.length === 0
            ? Array.from({ length: 10 }).map((_, i) => <CategoryCardSkeleton key={i} />)
            : categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.slug}`}
                  className="group rounded-3xl border border-[#EAAA00]/30 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
                >
                  <div className="aspect-[16/11] overflow-hidden bg-[#DDE3E8]">
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-serif text-xl font-bold text-[#252525] group-hover:text-[#3A0F34] transition-colors">
                          {cat.name}
                        </h2>
                        {typeof cat.product_count === 'number' && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#DDE3E8] text-[11px] font-medium text-[#3A0F34] border border-[#EAAA00]/30">
                            {cat.product_count} {cat.product_count === 1 ? 'item' : 'items'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-[#252525]/70 mt-2 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3A0F34]">
                      Explore Collection
                      <ArrowRight className="w-4 h-4 text-[#EAAA00] group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
        </div>
      </div>
    </div>
  );
}
