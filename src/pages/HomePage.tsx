import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Award,
  Gift,
  ShieldCheck,
  Star,
  HeartHandshake,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ScrollReveal } from '../components/ScrollReveal';
import { CategoryCardSkeleton, ProductCardSkeleton } from '../components/Skeletons';
import type { Product } from '../types';

export function HomePage() {
  const { categories } = useStore();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ products: Product[] }>('/api/products?featured=true&limit=8')
      .then((res) => {
        if (active) setFeatured(res.products);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#3A0F34] text-[#DDE3E8]">
        <div className="absolute inset-0">
          <img
            src="/images/hero-banner.jpg"
            alt="DM CREATIONS luxury personalized photo frames and gift boxes"
            className="w-full h-full object-cover object-center opacity-45 scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#3A0F34] via-[#3A0F34]/85 to-[#3A0F34]/40" />
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#EAAA00]/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 left-1/3 w-80 h-80 rounded-full bg-[#EAAA00]/10 blur-3xl pointer-events-none" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-2xl space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#EAAA00]/60 backdrop-blur-md text-xs uppercase tracking-[0.2em] text-[#F5C438] shadow-[0_0_25px_rgba(234,170,0,0.18)]">
              <Sparkles className="w-3.5 h-3.5 text-[#EAAA00]" />
              DM CREATIONS Atelier
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-[#DDE3E8]">
              Make Every Memory{' '}
              <span className="italic font-semibold text-[#EAAA00]">A Beautiful Gift</span>
            </h1>

            <p className="text-base sm:text-lg text-[#DDE3E8]/85 leading-relaxed max-w-xl font-light">
              Turn your precious moments into unforgettable personalized gifts and heirloom photo
              frames crafted around your story.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/shop"
                className="btn-luxury-shimmer inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#EAAA00] to-[#F5C438] hover:from-[#F5C438] hover:to-[#EAAA00] text-[#252525] font-semibold text-sm shadow-[0_12px_30px_-8px_rgba(234,170,0,0.55)] transition-all hover:-translate-y-0.5"
              >
                Explore Collection
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/shop?category=customized-photo-frames"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#DDE3E8]/45 hover:border-[#EAAA00] hover:bg-white/10 text-[#DDE3E8] font-medium text-sm backdrop-blur-md transition-all hover:-translate-y-0.5"
              >
                Customize Your Gift
              </Link>
            </div>

            {/* Subtle Luxury Trust Strip */}
            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#DDE3E8]/80">
              <span className="inline-flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 fill-[#EAAA00] text-[#EAAA00]" />
                4.9/5 Rated Studio
              </span>
              <span className="w-1 h-1 rounded-full bg-[#EAAA00]/60" />
              <span>100% Custom Photo Proofing</span>
              <span className="w-1 h-1 rounded-full bg-[#EAAA00]/60" />
              <span>Signature Gift Wrapping</span>
            </div>
          </div>
        </div>
      </section>

      {/* Luxury Promise Bar */}
      <section className="bg-[#DDE3E8] border-b border-[#EAAA00]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              {
                icon: Sparkles,
                title: 'Bespoke Personalization',
                desc: 'Upload photos, names & custom dedications',
              },
              {
                icon: Award,
                title: 'Heirloom Craftsmanship',
                desc: 'Seasoned walnut, brass & museum prints',
              },
              {
                icon: Gift,
                title: 'Luxury Gift Wrapping',
                desc: 'Signature aubergine & marigold ribbon boxes',
              },
              {
                icon: ShieldCheck,
                title: 'Protected & Insured',
                desc: 'Cushioned delivery across every milestone',
              },
            ].map((item, idx) => (
              <ScrollReveal key={item.title} delayMs={idx * 75}>
                <div className="group flex items-start gap-3 p-3.5 rounded-2xl bg-white/60 hover:bg-white border border-transparent hover:border-[#EAAA00]/45 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#EAAA00]/40 group-hover:bg-[#3A0F34] group-hover:text-[#EAAA00] flex items-center justify-center text-[#3A0F34] shrink-0 shadow-xs transition-colors duration-300">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif font-semibold text-sm text-[#252525] group-hover:text-[#3A0F34] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#252525]/65 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 2. PRODUCT CATEGORIES (ALL 10) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
                Curated Collections
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A0F34] mt-1">
                Shop By Category
              </h2>
            </div>
            <Link
              to="/categories"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#3A0F34] hover:text-[#260822]"
            >
              View All Categories{' '}
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {categories.length === 0
            ? Array.from({ length: 10 }).map((_, i) => <CategoryCardSkeleton key={i} />)
            : categories.map((cat, idx) => (
                <ScrollReveal key={cat.id} delayMs={(idx % 5) * 65}>
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    className="group rounded-2xl border border-[#EAAA00]/25 bg-[#DDE3E8] overflow-hidden shadow-[0_4px_18px_-6px_rgba(58,15,52,0.1)] hover:shadow-[0_20px_40px_-14px_rgba(58,15,52,0.22)] hover:border-[#EAAA00]/70 hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full"
                  >
                    <div className="aspect-[4/3] overflow-hidden relative">
                      <img
                        src={cat.image_url}
                        alt={cat.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#3A0F34]/55 via-transparent to-transparent opacity-60 group-hover:opacity-35 transition-opacity" />
                    </div>
                    <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-2.5 bg-white">
                      <h3 className="font-serif font-semibold text-sm sm:text-base text-[#252525] group-hover:text-[#3A0F34] transition-colors leading-snug">
                        {cat.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3A0F34] group-hover:gap-2 transition-all">
                        Explore <ArrowRight className="w-3.5 h-3.5 text-[#EAAA00]" />
                      </span>
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS */}
      <section className="bg-[#DDE3E8]/70 border-y border-[#EAAA00]/20 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
                  Signature Creations
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A0F34] mt-1">
                  Featured Personalized Gifts
                </h2>
              </div>
              <Link
                to="/shop"
                className="btn-luxury-shimmer inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#3A0F34] text-xs font-semibold text-[#3A0F34] hover:bg-[#3A0F34] hover:text-[#DDE3E8] transition-colors self-start sm:self-auto"
              >
                Shop Full Collection <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : featured.map((product, idx) => (
                  <ScrollReveal key={product.id} delayMs={(idx % 4) * 70}>
                    <ProductCard product={product} />
                  </ScrollReveal>
                ))}
          </div>
        </div>
      </section>

      {/* 4. ABOUT US PREVIEW ("Every Gift Tells A Story") */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <ScrollReveal direction="right">
            <div className="relative">
              <div className="rounded-3xl overflow-hidden shadow-[0_24px_60px_-15px_rgba(58,15,52,0.25)] border border-[#EAAA00]/40 aspect-[4/3] group">
                <img
                  src="/images/about-craftsmanship.jpg"
                  alt="DM CREATIONS artisan gift wrapping and framing studio"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="hidden sm:block absolute -bottom-6 -right-6 rounded-2xl bg-[#3A0F34] text-[#DDE3E8] p-5 shadow-2xl border border-[#EAAA00]/60 max-w-xs animate-float-slow">
                <div className="flex items-center gap-2 text-[#F5C438] text-xs font-semibold uppercase tracking-wider mb-1">
                  <HeartHandshake className="w-4 h-4" />
                  Atelier Guarantee
                </div>
                <p className="text-xs text-[#DDE3E8]/85 leading-relaxed">
                  Every portrait is color-calibrated, hand-mounted, and ribbon-wrapped before leaving our studio.
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="left" delayMs={120}>
            <div className="space-y-5">
              <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
                Our Brand Story
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A0F34] leading-tight">
                Every Gift Tells A Story
              </h2>
              <p className="text-sm sm:text-base text-[#252525]/80 leading-relaxed">
                At DM CREATIONS, we believe the most meaningful gifts are never off-the-shelf.
                They carry a shared laugh, a milestone anniversary, or a quiet family portrait
                worth preserving for decades.
              </p>
              <p className="text-sm sm:text-base text-[#252525]/80 leading-relaxed">
                From hand-finished walnut photo frames with marigold-gold accents to illuminated
                love lamps and curated celebration trunks, each piece is crafted individually
                around your memories.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/about"
                  className="btn-luxury-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#3A0F34] to-[#52184A] hover:from-[#260822] hover:to-[#3A0F34] text-[#DDE3E8] text-sm font-semibold shadow-md transition-all hover:-translate-y-0.5"
                >
                  Read Our Story <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#EAAA00] text-[#3A0F34] hover:bg-[#DDE3E8] text-sm font-semibold transition-all hover:-translate-y-0.5"
                >
                  Custom Inquiries
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

    </div>
  );
}
