import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  User,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  Package,
  LogOut,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function Navbar() {
  const { user, logout, storeInfo } = useAuth();
  const {
    categories,
    cartCount,
    wishlist,
    setCartDrawerOpen,
    setSearchOpen,
    cartBounce,
    showToast,
  } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    setAccountOpen(false);
    setMobileOpen(false);
    showToast('You have been signed out.', 'info');
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative py-1 text-sm font-medium tracking-wide transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-gradient-to-r after:from-[#3A0F34] after:to-[#EAAA00] after:transition-all after:duration-300 ${
      isActive
        ? 'text-[#3A0F34] after:w-full'
        : 'text-[#252525] hover:text-[#3A0F34] after:w-0 hover:after:w-full'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 border-b ${
        scrolled
          ? 'bg-white/88 backdrop-blur-xl border-[#EAAA00]/35 shadow-[0_10px_35px_-12px_rgba(58,15,52,0.16)]'
          : 'bg-white/95 backdrop-blur-md border-[#EAAA00]/20 shadow-sm'
      }`}
    >
      {/* Subtle Top Luxury Ribbon (smoothly collapses on scroll) */}
      <div
        className={`bg-[#3A0F34] text-[#DDE3E8] text-[11px] sm:text-xs px-4 text-center tracking-wider overflow-hidden transition-all duration-300 ${
          scrolled ? 'max-h-0 opacity-0 py-0' : 'max-h-10 opacity-100 py-1.5'
        }`}
      >
        <span>
          Handcrafted Personalized Gifting &bull; Complimentary Shipping Over{' '}
          <span className="text-[#F5C438] font-medium">
            ₹{storeInfo.freeShippingThreshold.toLocaleString('en-IN')}
          </span>
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-16 lg:h-20'
          }`}
        >
          {/* Mobile Hamburger + Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#252525] hover:bg-[#DDE3E8] hover:text-[#3A0F34] transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#3A0F34] border border-[#EAAA00] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <span className="font-serif font-bold text-sm sm:text-base text-[#DDE3E8] tracking-wider">
                  DM
                </span>
              </div>
              <div className="leading-tight">
                <span className="font-serif font-bold text-lg sm:text-xl tracking-wide text-[#3A0F34] block">
                  DM CREATIONS
                </span>
                <span className="hidden sm:block text-[10px] uppercase tracking-[0.22em] text-[#EAAA00] font-medium">
                  Personalized Atelier
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              Shop
            </NavLink>

            {/* Categories Dropdown with smooth open & scroll animations */}
            <div
              className="relative"
              onMouseEnter={() => setCategoriesOpen(true)}
              onMouseLeave={() => setCategoriesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCategoriesOpen((v) => !v)}
                className={`relative flex items-center gap-1 text-sm font-medium tracking-wide transition-colors py-2 after:content-[''] after:absolute after:left-0 after:bottom-1 after:h-[2px] after:rounded-full after:bg-gradient-to-r after:from-[#3A0F34] after:to-[#EAAA00] after:transition-all after:duration-300 ${
                  categoriesOpen
                    ? 'text-[#3A0F34] after:w-full'
                    : 'text-[#252525] hover:text-[#3A0F34] after:w-0 hover:after:w-full'
                }`}
              >
                Categories
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-300 ${
                    categoriesOpen ? 'rotate-180 text-[#EAAA00]' : ''
                  }`}
                />
              </button>

              <div
                className={`absolute left-0 top-full pt-2 w-80 z-50 transition-all duration-300 origin-top-left ${
                  categoriesOpen
                    ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                    : 'opacity-0 -translate-y-2 scale-95 pointer-events-none'
                }`}
              >
                <div className="rounded-2xl bg-white/95 backdrop-blur-xl border border-[#EAAA00]/35 shadow-[0_24px_55px_-15px_rgba(58,15,52,0.28)] p-3 overflow-hidden">
                  <Link
                    to="/categories"
                    onClick={() => setCategoriesOpen(false)}
                    className="group/all flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-[#DDE3E8] bg-gradient-to-r from-[#3A0F34] to-[#52184A] hover:from-[#260822] hover:to-[#3A0F34] mb-2 shadow-sm transition-all"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#EAAA00]" />
                      View All {categories.length || 10} Categories
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#EAAA00] transition-transform duration-200 group-hover/all:translate-x-1" />
                  </Link>

                  <div className="max-h-[58vh] overflow-y-auto custom-scrollbar pr-1 space-y-1">
                    {categories.map((cat, idx) => (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${cat.slug}`}
                        onClick={() => setCategoriesOpen(false)}
                        style={{ animationDelay: `${idx * 30}ms` }}
                        className={`group/item px-2.5 py-2 rounded-xl text-sm text-[#252525] hover:bg-[#DDE3E8]/85 hover:text-[#3A0F34] transition-all duration-200 flex items-center justify-between gap-2.5 hover:translate-x-1 ${
                          categoriesOpen ? 'animate-submenu-item' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={cat.image_url}
                            alt={cat.name}
                            className="w-8 h-8 rounded-lg object-cover border border-[#EAAA00]/30 shrink-0 transition-transform duration-300 group-hover/item:scale-105"
                          />
                          <span className="truncate font-medium">{cat.name}</span>
                        </div>
                        {cat.product_count !== undefined && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#DDE3E8] text-[#3A0F34] group-hover/item:bg-[#EAAA00] group-hover/item:text-[#252525] transition-colors shrink-0">
                            {cat.product_count}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <NavLink to="/shop?sort=best_selling" className={navLinkClass}>
              Best Sellers
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Right Utility Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-full text-[#252525] hover:bg-[#DDE3E8] hover:text-[#3A0F34] transition-colors"
              aria-label="Search products"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              to="/wishlist"
              className="relative p-2 rounded-full text-[#252525] hover:bg-[#DDE3E8] hover:text-[#3A0F34] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EAAA00] text-white text-[10px] font-semibold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Account Dropdown */}
            <div className="relative">
              {user ? (
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  className="flex items-center gap-1.5 p-2 rounded-full text-[#252525] hover:bg-[#DDE3E8] hover:text-[#3A0F34] transition-colors"
                  aria-label="Account menu"
                >
                  <User className="w-5 h-5 text-[#3A0F34]" />
                  <span className="hidden xl:inline text-xs font-medium max-w-[90px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 p-2 rounded-full text-[#252525] hover:bg-[#DDE3E8] hover:text-[#3A0F34] transition-colors"
                  aria-label="Sign in"
                >
                  <User className="w-5 h-5" />
                </Link>
              )}

              {user && accountOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setAccountOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white border border-[#EAAA00]/30 shadow-2xl p-2 z-50 animate-modal-in">
                    <div className="px-3 py-2 border-b border-[#CDD5DC] mb-1">
                      <p className="text-sm font-semibold text-[#252525] truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-[#252525]/60 truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#252525] hover:bg-[#DDE3E8] hover:text-[#3A0F34]"
                    >
                      <User className="w-4 h-4" /> My Profile
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#252525] hover:bg-[#DDE3E8] hover:text-[#3A0F34]"
                    >
                      <Package className="w-4 h-4" /> My Orders
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#252525] hover:bg-[#DDE3E8] hover:text-[#3A0F34]"
                    >
                      <Heart className="w-4 h-4" /> Wishlist ({wishlist.length})
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[#3A0F34] bg-[#DDE3E8] hover:bg-[#CDD5DC] mt-1"
                      >
                        <ShieldCheck className="w-4 h-4" /> Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-700 hover:bg-rose-50 mt-1"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Shopping Cart Button */}
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className={`relative p-2 rounded-full text-[#252525] hover:bg-[#DDE3E8] hover:text-[#3A0F34] transition-colors ${
                cartBounce ? 'animate-cart-bounce' : ''
              }`}
              aria-label="Open shopping cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-[10px] font-semibold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-2xl flex flex-col animate-modal-in">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAAA00]/25 bg-[#DDE3E8]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#3A0F34] border border-[#EAAA00] flex items-center justify-center">
                  <span className="font-serif font-bold text-sm text-[#DDE3E8]">DM</span>
                </div>
                <span className="font-serif font-bold text-lg text-[#3A0F34]">
                  DM CREATIONS
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg text-[#252525] hover:bg-white"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              <nav className="flex flex-col space-y-1">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/shop', label: 'Shop All Gifts' },
                  { to: '/categories', label: 'Categories' },
                  { to: '/shop?sort=best_selling', label: 'Best Sellers' },
                  { to: '/about', label: 'About Us' },
                  { to: '/contact', label: 'Contact Us' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium text-[#252525] hover:bg-[#DDE3E8] hover:text-[#3A0F34] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="border-t border-[#CDD5DC] pt-4">
                <button
                  type="button"
                  onClick={() => setMobileCatsOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#3A0F34]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#EAAA00]" />
                    Quick Categories
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#EAAA00] transition-transform duration-300 ${
                      mobileCatsOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    mobileCatsOpen ? 'max-h-96 opacity-100 mt-2' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="space-y-1 max-h-72 overflow-y-auto custom-scrollbar pr-1">
                    {categories.map((cat, idx) => (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${cat.slug}`}
                        onClick={() => setMobileOpen(false)}
                        style={{ transitionDelay: `${idx * 25}ms` }}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#252525]/85 hover:bg-[#DDE3E8] hover:text-[#3A0F34] transition-colors"
                      >
                        <img
                          src={cat.image_url}
                          alt={cat.name}
                          className="w-6 h-6 rounded-md object-cover border border-[#EAAA00]/30 shrink-0"
                        />
                        <span className="truncate">{cat.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-[#CDD5DC] pt-4 space-y-2">
                {user ? (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2.5 rounded-xl text-sm font-medium bg-[#DDE3E8] text-[#3A0F34]"
                    >
                      Profile &bull; {user.name}
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 rounded-xl text-sm text-[#252525] hover:bg-[#DDE3E8]"
                    >
                      My Orders
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#3A0F34] hover:bg-[#DDE3E8]"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 rounded-xl text-sm text-rose-700 hover:bg-rose-50"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="text-center py-2.5 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-medium"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="text-center py-2.5 rounded-full border border-[#3A0F34] text-[#3A0F34] text-sm font-medium"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
      {/* Scroll Progress Indicator */}
      <div className="h-[2px] w-full bg-transparent overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#3A0F34] via-[#EAAA00] to-[#F5C438] transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
    </header>
  );
}
