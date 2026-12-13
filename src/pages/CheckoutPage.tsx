import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Smartphone,
  Banknote,
  CreditCard,
  CheckCircle2,
  MapPin,
  Lock,
} from 'lucide-react';
import { apiFetch, formatPrice } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import type { Address, Order } from '../types';

export function CheckoutPage() {
  const { user, storeInfo } = useAuth();
  const {
    cart,
    cartSubtotal,
    cartDiscount,
    deliveryFee,
    cartTotal,
    clearCartAfterOrder,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerMobile, setCustomerMobile] = useState(user?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [saveAddress, setSaveAddress] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'COD' | 'ONLINE_GATEWAY'>('UPI');
  const [upiReference, setUpiReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerEmail((prev) => prev || user.email);
      setCustomerMobile((prev) => prev || user.phone);
      apiFetch<{ addresses: Address[] }>('/api/auth/addresses')
        .then((res) => {
          setSavedAddresses(res.addresses);
          const def = res.addresses.find((a) => a.is_default) || res.addresses[0];
          if (def) {
            setCustomerName(def.full_name);
            setCustomerEmail(def.email);
            setCustomerMobile(def.mobile_number);
            setDeliveryAddress(def.address_line);
            setCity(def.city);
            setState(def.state);
            setPincode(def.pincode);
          }
        })
        .catch(() => undefined);
    }
  }, [user]);

  const applySavedAddress = (addr: Address) => {
    setCustomerName(addr.full_name);
    setCustomerEmail(addr.email);
    setCustomerMobile(addr.mobile_number);
    setDeliveryAddress(addr.address_line);
    setCity(addr.city);
    setState(addr.state);
    setPincode(addr.pincode);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Your cart is empty.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ order: Order }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerMobile,
          deliveryAddress,
          city,
          state,
          pincode,
          paymentMethod,
          upiReference: paymentMethod === 'UPI' ? upiReference : '',
          saveAddress: Boolean(user && saveAddress),
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            customization: item.customization,
          })),
        }),
      });
      clearCartAfterOrder();
      setConfirmedOrder(res.order);
      showToast(`Order ${res.order.order_number} placed successfully!`);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="bg-[#DDE3E8]/50 min-h-screen py-14 px-4">
        <div className="max-w-2xl mx-auto rounded-3xl bg-white border border-[#EAAA00]/40 p-8 sm:p-10 text-center space-y-5 shadow-xl animate-modal-in">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 mx-auto flex items-center justify-center text-emerald-700">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
            Thank You For Choosing DM CREATIONS
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#3A0F34]">
            Order Confirmed!
          </h1>
          <p className="text-sm text-[#252525]/75">
            Your order <strong className="text-[#3A0F34]">{confirmedOrder.order_number}</strong>{' '}
            has been received. Our craftspeople will begin preparing your personalized gift.
          </p>

          <div className="rounded-2xl bg-[#DDE3E8] border border-[#EAAA00]/30 p-5 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[#252525]/65">Order Number</span>
              <span className="font-bold text-[#3A0F34]">{confirmedOrder.order_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#252525]/65">Payment Method</span>
              <span className="font-semibold">{confirmedOrder.payment_method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#252525]/65">Order Status</span>
              <span className="font-semibold">{confirmedOrder.order_status}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#EAAA00]/25 text-sm font-bold text-[#3A0F34]">
              <span>Final Amount</span>
              <span>{formatPrice(confirmedOrder.final_amount)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {user ? (
              <button
                type="button"
                onClick={() => navigate('/orders')}
                className="px-7 py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold hover:bg-[#260822]"
              >
                View My Orders
              </button>
            ) : (
              <Link
                to="/login"
                className="px-7 py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold hover:bg-[#260822]"
              >
                Sign In to Track Orders
              </Link>
            )}
            <Link
              to="/shop"
              className="px-7 py-3 rounded-full border border-[#3A0F34] text-[#3A0F34] text-sm font-semibold hover:bg-[#DDE3E8]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#3A0F34]">Your Bag is Empty</h1>
        <p className="text-sm text-[#252525]/70">
          Add personalized frames or gift hampers to your cart before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-block px-7 py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold"
        >
          Browse Gifts
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#DDE3E8]/45 min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
            Secure Order Placement
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A0F34] mt-1">
            Checkout
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left 2 Columns: Customer Info & Payment */}
          <div className="lg:col-span-2 space-y-6">
            {/* Saved Addresses */}
            {savedAddresses.length > 0 && (
              <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3A0F34]">
                  <MapPin className="w-4 h-4 text-[#EAAA00]" />
                  Saved Delivery Addresses
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className="text-left p-3.5 rounded-2xl border border-[#EAAA00]/35 hover:border-[#3A0F34] bg-[#DDE3E8]/50 text-xs space-y-0.5"
                    >
                      <p className="font-semibold text-[#3A0F34]">{addr.full_name}</p>
                      <p className="text-[#252525]/75 line-clamp-1">{addr.address_line}</p>
                      <p className="text-[#252525]/60">
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Customer Delivery Information */}
            <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-6 sm:p-8 space-y-5 shadow-xs">
              <h2 className="font-serif text-xl font-bold text-[#3A0F34]">
                1. Delivery Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Recipient or customer full name"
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
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                    Mobile Number (10 digits) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                    Pincode (6 digits) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="e.g., 400001"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                  Delivery Address *
                </label>
                <textarea
                  rows={2}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House/Flat No., Building, Street, Landmark"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
                  />
                </div>
              </div>

              {user && (
                <label className="flex items-center gap-2 text-xs text-[#252525]/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                    className="accent-[#3A0F34]"
                  />
                  Save this address to my account for future orders
                </label>
              )}
            </div>

            {/* Payment Options */}
            <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-6 sm:p-8 space-y-5 shadow-xs">
              <h2 className="font-serif text-xl font-bold text-[#3A0F34]">
                2. Payment Option
              </h2>

              <div className="space-y-3">
                {/* UPI */}
                <label
                  className={`block rounded-2xl border p-4 cursor-pointer transition-all ${
                    paymentMethod === 'UPI'
                      ? 'border-[#3A0F34] bg-[#DDE3E8]/75 shadow-xs'
                      : 'border-[#EAAA00]/35 hover:border-[#3A0F34]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'UPI'}
                      onChange={() => setPaymentMethod('UPI')}
                      className="accent-[#3A0F34]"
                    />
                    <Smartphone className="w-5 h-5 text-[#3A0F34]" />
                    <div>
                      <p className="text-sm font-semibold text-[#252525]">UPI Payment</p>
                      <p className="text-xs text-[#252525]/65">
                        {storeInfo.upiId
                          ? `Pay to UPI ID: ${storeInfo.upiId} and enter your transaction reference.`
                          : 'Pay via UPI on order confirmation (merchant UPI ID can be set in Admin Settings).'}
                      </p>
                    </div>
                  </div>
                  {paymentMethod === 'UPI' && (
                    <div className="mt-3 pl-7">
                      <input
                        type="text"
                        value={upiReference}
                        onChange={(e) => setUpiReference(e.target.value)}
                        placeholder="Optional UPI Transaction / UTR Reference ID"
                        className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45 bg-white text-xs focus:outline-none focus:border-[#3A0F34]"
                      />
                    </div>
                  )}
                </label>

                {/* COD */}
                <label
                  className={`block rounded-2xl border p-4 cursor-pointer transition-all ${
                    paymentMethod === 'COD'
                      ? 'border-[#3A0F34] bg-[#DDE3E8]/75 shadow-xs'
                      : 'border-[#EAAA00]/35 hover:border-[#3A0F34]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'COD'}
                      onChange={() => setPaymentMethod('COD')}
                      className="accent-[#3A0F34]"
                    />
                    <Banknote className="w-5 h-5 text-[#3A0F34]" />
                    <div>
                      <p className="text-sm font-semibold text-[#252525]">
                        Cash on Delivery (COD)
                      </p>
                      <p className="text-xs text-[#252525]/65">
                        Pay by cash or UPI at your doorstep upon gift delivery.
                      </p>
                    </div>
                  </div>
                </label>

                {/* Online Payment Gateway (only active when credentials + verification configured) */}
                <div
                  className={`rounded-2xl border p-4 transition-all ${
                    storeInfo.paymentGatewayConfigured
                      ? paymentMethod === 'ONLINE_GATEWAY'
                        ? 'border-[#3A0F34] bg-[#DDE3E8]/75 cursor-pointer'
                        : 'border-[#EAAA00]/35 hover:border-[#3A0F34] cursor-pointer'
                      : 'border-neutral-200 bg-neutral-50 opacity-75'
                  }`}
                  onClick={() => {
                    if (storeInfo.paymentGatewayConfigured) {
                      setPaymentMethod('ONLINE_GATEWAY');
                    }
                  }}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      disabled={!storeInfo.paymentGatewayConfigured}
                      checked={paymentMethod === 'ONLINE_GATEWAY'}
                      onChange={() => setPaymentMethod('ONLINE_GATEWAY')}
                      className="accent-[#3A0F34]"
                    />
                    <CreditCard className="w-5 h-5 text-[#3A0F34]" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#252525]">
                          Online Payment Gateway (Cards / Netbanking)
                        </p>
                        {!storeInfo.paymentGatewayConfigured && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-semibold">
                            Requires Merchant Config
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#252525]/65">
                        {storeInfo.paymentGatewayConfigured
                          ? `Powered by ${storeInfo.paymentGatewayProvider}`
                          : 'Available once valid merchant credentials and backend verification are configured.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <aside className="rounded-3xl bg-white border border-[#EAAA00]/35 p-6 shadow-sm space-y-5 sticky top-28">
            <h2 className="font-serif text-xl font-bold text-[#3A0F34]">Order Summary</h2>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 pb-3 border-b border-[#CDD5DC] last:border-0"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#EAAA00]/20"
                  />
                  <div className="flex-1 min-w-0 text-xs">
                    <p className="font-serif font-semibold text-[#252525] truncate">
                      {item.name}
                    </p>
                    <p className="text-[#252525]/60">Qty: {item.quantity}</p>
                    {(item.customization.size || item.customization.customName) && (
                      <p className="text-[11px] text-[#3A0F34] truncate">
                        {[item.customization.size, item.customization.customName]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    )}
                  </div>
                  <p className="text-xs font-bold text-[#3A0F34] shrink-0">
                    {formatPrice(item.discountedPrice * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-2 border-t border-[#CDD5DC]">
              <div className="flex justify-between text-[#252525]/75">
                <span>Subtotal</span>
                <span>{formatPrice(cartSubtotal)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Product Discount</span>
                  <span>-{formatPrice(cartDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#252525]/75">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? 'Complimentary' : formatPrice(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#3A0F34] pt-2 border-t border-[#EAAA00]/30">
                <span>Final Amount</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#3A0F34] hover:bg-[#260822] disabled:opacity-60 text-[#DDE3E8] text-sm font-semibold shadow-md transition-all"
            >
              <Lock className="w-4 h-4" />
              {submitting ? 'Placing Your Order...' : `Place Order • ${formatPrice(cartTotal)}`}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#252525]/60">
              <ShieldCheck className="w-4 h-4 text-[#EAAA00]" />
              Safe checkout with server-verified pricing
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}
