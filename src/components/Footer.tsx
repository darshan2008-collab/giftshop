import { Link } from 'react-router-dom';
import { Instagram, MessageCircle, Mail, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { storeInfo } = useAuth();
  const { showToast } = useStore();

  const cleanWhatsapp = storeInfo.whatsappNumber.replace(/\D/g, '');
  const whatsappHref = cleanWhatsapp ? `https://wa.me/${cleanWhatsapp}` : '';

  const handleUnconfigured = (label: string) => {
    showToast(
      `${label} contact details have not been configured yet. You can reach us via the Contact form or update details in Admin Settings.`,
      'info'
    );
  };

  return (
    <footer className="bg-[#3A0F34] text-[#DDE3E8] border-t border-[#EAAA00]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Brand + Socials */}
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#DDE3E8] border border-[#EAAA00] flex items-center justify-center shadow-sm">
                <span className="font-serif font-bold text-sm text-[#3A0F34] tracking-wider">
                  DM
                </span>
              </div>
              <div>
                <span className="font-serif font-bold text-lg tracking-wide text-[#DDE3E8] block leading-tight">
                  DM CREATIONS
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#EAAA00]">
                  Customized Frames &amp; Gifts
                </span>
              </div>
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              {storeInfo.instagramUrl ? (
                <a
                  href={storeInfo.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-[#EAAA00] hover:text-[#252525] text-xs font-medium transition-all border border-[#EAAA00]/35"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  Instagram
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => handleUnconfigured('Instagram')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium transition-all border border-[#EAAA00]/35"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#EAAA00]" />
                  Instagram
                </button>
              )}

              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-[#EAAA00] hover:text-[#252525] text-xs font-medium transition-all border border-[#EAAA00]/35"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium transition-all border border-[#EAAA00]/35"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#EAAA00]" />
                  WhatsApp Support
                </Link>
              )}

              {storeInfo.businessEmail && (
                <a
                  href={`mailto:${storeInfo.businessEmail}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-[#EAAA00] hover:text-[#252525] text-xs font-medium transition-all border border-[#EAAA00]/35"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {storeInfo.businessEmail}
                </a>
              )}
            </div>
          </div>

          {/* Compact Navigation Links */}
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#DDE3E8]/85">
            <Link to="/shop" className="hover:text-[#F5C438] transition-colors">
              Shop
            </Link>
            <Link to="/categories" className="hover:text-[#F5C438] transition-colors">
              Categories
            </Link>
            <Link to="/orders" className="hover:text-[#F5C438] transition-colors">
              Orders
            </Link>
            <Link to="/about" className="hover:text-[#F5C438] transition-colors">
              About
            </Link>
            <Link to="/contact" className="hover:text-[#F5C438] transition-colors">
              Contact
            </Link>
            <Link to="/policies/privacy-policy" className="hover:text-[#F5C438] transition-colors">
              Privacy
            </Link>
            <Link
              to="/policies/terms-and-conditions"
              className="hover:text-[#F5C438] transition-colors"
            >
              Terms
            </Link>
            <Link to="/policies/return-policy" className="hover:text-[#F5C438] transition-colors">
              Returns
            </Link>
          </nav>
        </div>

        {/* Bottom Centered Credit */}
        <div className="mt-6 pt-4 border-t border-white/15 flex flex-col items-center justify-center gap-1 text-center text-xs text-[#DDE3E8]/70">
          <p>&copy; {new Date().getFullYear()} DM CREATIONS. All rights reserved.</p>
          <p className="text-xs text-[#DDE3E8]/75 tracking-wide">
            Designed and developed by{' '}
            <span className="font-bold tracking-wider">
              <span className="text-[#EAAA00]">Zero</span>
              <span className="text-white">Watts</span>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
