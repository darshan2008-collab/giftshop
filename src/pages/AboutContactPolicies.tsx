import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MessageCircle,
  Instagram,
  Mail,
  MapPin,
  Clock,
  Send,
  Sparkles,
  Award,
  Heart,
  ArrowRight,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function AboutPage() {
  return (
    <div className="bg-white">
      <section className="bg-[#3A0F34] text-[#DDE3E8] py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
              About DM CREATIONS
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-tight">
              Every Gift Tells A Story
            </h1>
            <p className="text-sm sm:text-base text-[#DDE3E8]/85 leading-relaxed">
              DM CREATIONS is a personalized gifting studio devoted to transforming fleeting
              photographs and personal milestones into tangible, heirloom-quality keepsakes.
            </p>
            <p className="text-sm sm:text-base text-[#DDE3E8]/80 leading-relaxed">
              Whether it is a couple&apos;s first anniversary, a family portrait collage, a
              milestone birthday desk block, or a bespoke wedding gift trunk, every piece is
              thoughtfully crafted, inspected, and ribbon-wrapped with care.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#EAAA00] hover:bg-[#F5C438] text-[#252525] text-sm font-semibold transition-all"
            >
              Explore Our Collection <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="rounded-3xl overflow-hidden border border-[#EAAA00]/40 shadow-2xl aspect-[4/3]">
            <img
              src="/images/about-craftsmanship.jpg"
              alt="DM CREATIONS personalized gift craftsmanship"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Sparkles,
              title: 'Tailored Personalization',
              body: 'Upload your portrait, add custom engraving titles, and include a heartfelt dedication tailored specifically to the recipient.',
            },
            {
              icon: Award,
              title: 'Archival Materials',
              body: 'We pair seasoned walnut, rosewood, and brushed champagne brass with museum-grade prints built to resist fading.',
            },
            {
              icon: Heart,
              title: 'Presentation Worth Remembering',
              body: 'Every creation arrives cushioned in our signature soft cream and deep burgundy keepsake packaging, ready to gift.',
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-3xl bg-[#DDE3E8] border border-[#EAAA00]/30 p-7 space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#3A0F34] text-[#DDE3E8] flex items-center justify-center">
                <pillar.icon className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-xl font-bold text-[#3A0F34]">{pillar.title}</h2>
              <p className="text-sm text-[#252525]/75 leading-relaxed">{pillar.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { storeInfo } = useAuth();
  const { showToast } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const cleanWhatsapp = storeInfo.whatsappNumber.replace(/\D/g, '');
  const whatsappUrl = cleanWhatsapp ? `https://wa.me/${cleanWhatsapp}` : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      showToast(res.message);
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#DDE3E8]/45 min-h-screen py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
            Get In Touch
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#3A0F34]">
            Contact DM CREATIONS
          </h1>
          <p className="text-sm text-[#252525]/75">
            Have a custom framing request, bulk celebration order, or question about your gift?
            Send us a message below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Business Contact Channels */}
          <div className="lg:col-span-2 rounded-3xl bg-[#3A0F34] text-[#DDE3E8] p-7 space-y-6 shadow-xl">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#F5C438]">
                Direct Channels
              </h2>
              <p className="text-xs text-[#DDE3E8]/75 mt-1">
                Connect directly once studio contact details are configured in Store Settings.
              </p>
            </div>

            <div className="space-y-4 text-sm">
              {/* WhatsApp */}
              <div className="rounded-2xl bg-white/10 border border-[#EAAA00]/30 p-4 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-[#F5C438]">
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </div>
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EAAA00] text-[#252525] text-xs font-semibold hover:bg-[#F5C438]"
                  >
                    Chat on WhatsApp ({storeInfo.whatsappNumber})
                  </a>
                ) : (
                  <p className="text-xs text-[#DDE3E8]/70">
                    WhatsApp number not yet configured. Store owners can add it in Admin &rarr; Store Settings.
                  </p>
                )}
              </div>

              {/* Instagram */}
              <div className="rounded-2xl bg-white/10 border border-[#EAAA00]/30 p-4 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-[#F5C438]">
                  <Instagram className="w-4 h-4" /> Instagram
                </div>
                {storeInfo.instagramUrl ? (
                  <a
                    href={storeInfo.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold"
                  >
                    Visit Instagram Profile
                  </a>
                ) : (
                  <p className="text-xs text-[#DDE3E8]/70">
                    Instagram link not yet configured. Configure in Admin &rarr; Store Settings.
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#EAAA00] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#F5C438]">Email</p>
                  <p className="text-xs text-[#DDE3E8]/80">
                    {storeInfo.businessEmail || 'Not configured yet (use contact form)'}
                  </p>
                </div>
              </div>

              {/* Business Address */}
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#EAAA00] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#F5C438]">Atelier Location</p>
                  <p className="text-xs text-[#DDE3E8]/80">
                    {storeInfo.businessAddress || 'Configure studio address in Admin Settings'}
                  </p>
                </div>
              </div>

              {/* Business Hours */}
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#EAAA00] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#F5C438]">Studio Hours</p>
                  <p className="text-xs text-[#DDE3E8]/80">
                    {storeInfo.businessHours || 'Configure studio hours in Admin Settings'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-3 rounded-3xl bg-white border border-[#EAAA00]/30 p-7 sm:p-9 space-y-4 shadow-sm"
          >
            <h2 className="font-serif text-2xl font-bold text-[#3A0F34]">
              Send Us a Message
            </h2>

            {submitted && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800 font-medium">
                Thank you! Your inquiry has been saved and our team will respond promptly.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                  Mobile Number (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Your phone number"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Custom frame, bulk gifting, order help..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your occasion, preferred frame style, or inquiry..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#3A0F34] hover:bg-[#260822] text-[#DDE3E8] text-sm font-semibold shadow-md transition-all"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const POLICIES: Record<string, { title: string; sections: Array<{ heading: string; body: string }> }> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'DM CREATIONS collects only the details required to craft and deliver your customized gifts: your name, contact details, delivery address, and the photographs or dedications you upload for personalization.',
      },
      {
        heading: 'Protection of Uploaded Photos',
        body: 'Customer portraits and customization notes are stored securely solely for fulfilling your order and are never shared publicly or sold to third parties.',
      },
      {
        heading: 'Account & Session Security',
        body: 'Passwords are encrypted with salted cryptographic hashing, and sessions use secure HTTP-only cookies.',
      },
    ],
  },
  'terms-and-conditions': {
    title: 'Terms & Conditions',
    sections: [
      {
        heading: 'Personalized Orders',
        body: 'Because every customized photo frame and engraved keepsake is crafted to order, please review your uploaded photo, spelling of names, and frame dimensions carefully before placing your order.',
      },
      {
        heading: 'Order Cancellations',
        body: 'Orders in Pending or Confirmed status may be cancelled directly from your My Orders dashboard before studio production begins.',
      },
      {
        heading: 'Pricing & Availability',
        body: 'All listed prices are calculated securely on our server at checkout. Promotions and discounts are subject to active inventory.',
      },
    ],
  },
  'return-policy': {
    title: 'Return & Replacement Policy',
    sections: [
      {
        heading: 'Damaged or Incorrect Items',
        body: 'If your gift arrives damaged in transit or with a craftsmanship error, contact us within 48 hours of delivery with photos of the package for a complimentary replacement.',
      },
      {
        heading: 'Custom-Made Keepsakes',
        body: 'Due to the bespoke nature of personalized photo prints and custom engravings, customized gifts are eligible for replacement or refund only in cases of transit damage or production defects.',
      },
    ],
  },
};

export function PolicyPage() {
  const { slug } = useParams();
  const policy = POLICIES[slug || 'privacy-policy'] || POLICIES['privacy-policy'];

  return (
    <div className="bg-[#DDE3E8]/45 min-h-[75vh] py-12 lg:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-white border border-[#EAAA00]/35 p-8 sm:p-10 space-y-6 shadow-xs">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
              DM CREATIONS Policies
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A0F34] mt-1">
              {policy.title}
            </h1>
          </div>

          <div className="space-y-5">
            {policy.sections.map((sec) => (
              <div key={sec.heading} className="space-y-1.5">
                <h2 className="font-serif text-lg font-bold text-[#252525]">{sec.heading}</h2>
                <p className="text-sm text-[#252525]/75 leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
