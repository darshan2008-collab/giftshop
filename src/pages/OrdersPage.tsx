import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, XCircle, Sparkles, CheckCircle2, Clock } from 'lucide-react';
import { apiFetch, formatDate, formatPrice } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import type { Order } from '../types';

const TRACK_STEPS: Array<Order['order_status']> = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
];

export function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ orders: Order[] }>('/api/orders');
      setOrders(res.orders);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const handleCancelOrder = async (orderNumber: string) => {
    setCancelling(orderNumber);
    try {
      const res = await apiFetch<{ order: Order }>(`/api/orders/${orderNumber}/cancel`, {
        method: 'POST',
      });
      setOrders((prev) =>
        prev.map((o) =>
          o.order_number === orderNumber
            ? {
                ...o,
                order_status: res.order.order_status,
                tracking_note: res.order.tracking_note,
              }
            : o
        )
      );
      if (selectedOrder?.order_number === orderNumber) {
        setSelectedOrder((prev) =>
          prev
            ? {
                ...prev,
                order_status: res.order.order_status,
                tracking_note: res.order.tracking_note,
              }
            : null
        );
      }
      showToast(`Order ${orderNumber} has been cancelled.`, 'info');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setCancelling(null);
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#3A0F34]">Sign In Required</h1>
        <p className="text-sm text-[#252525]/70">
          Please sign in to view your DM CREATIONS orders, delivery tracking, and customization details.
        </p>
        <Link
          to="/login?redirect=/orders"
          className="inline-block px-7 py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold"
        >
          Sign In to My Orders
        </Link>
      </div>
    );
  }

  const statusBadge = (status: Order['order_status']) => {
    const map: Record<Order['order_status'], string> = {
      Pending: 'bg-amber-50 text-amber-800 border-amber-200',
      Confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
      Processing: 'bg-purple-50 text-purple-800 border-purple-200',
      Shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      Cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
    };
    return map[status] || 'bg-neutral-100 text-neutral-700';
  };

  return (
    <div className="bg-[#DDE3E8]/45 min-h-screen py-10 lg:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
            Customer Order Dashboard
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A0F34] mt-1">
            My Orders
          </h1>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-36 rounded-3xl bg-white border border-[#EAAA00]/20 animate-pulse"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-12 text-center space-y-4">
            <Package className="w-12 h-12 text-[#EAAA00] mx-auto" />
            <h2 className="font-serif text-2xl font-bold text-[#252525]">No Orders Yet</h2>
            <p className="text-sm text-[#252525]/70">
              Your customized photo frame orders and tracking updates will appear here.
            </p>
            <Link
              to="/shop"
              className="inline-block px-7 py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold"
            >
              Explore Gifts
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const activeIdx = TRACK_STEPS.indexOf(order.order_status);
              const canCancel = ['Pending', 'Confirmed'].includes(order.order_status);

              return (
                <div
                  key={order.id}
                  className="rounded-3xl bg-white border border-[#EAAA00]/30 p-5 sm:p-6 shadow-xs space-y-5"
                >
                  {/* Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CDD5DC]">
                    <div className="flex flex-wrap gap-6 text-xs">
                      <div>
                        <p className="text-[#252525]/55">Order Number</p>
                        <p className="font-bold text-[#3A0F34] text-sm">{order.order_number}</p>
                      </div>
                      <div>
                        <p className="text-[#252525]/55">Order Date</p>
                        <p className="font-medium text-[#252525]">
                          {formatDate(order.created_at)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#252525]/55">Payment</p>
                        <p className="font-medium text-[#252525]">
                          {order.payment_method} &bull; {order.payment_status}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#252525]/55">Total</p>
                        <p className="font-bold text-[#3A0F34]">
                          {formatPrice(order.final_amount)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusBadge(
                          order.order_status
                        )}`}
                      >
                        {order.order_status}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedOrder(
                            selectedOrder?.id === order.id ? null : order
                          )
                        }
                        className="px-4 py-1.5 rounded-full border border-[#EAAA00]/50 text-xs font-semibold text-[#3A0F34] hover:bg-[#DDE3E8]"
                      >
                        {selectedOrder?.id === order.id ? 'Hide Details' : 'Order Details'}
                      </button>
                    </div>
                  </div>

                  {/* Delivery Tracking Timeline */}
                  {order.order_status !== 'Cancelled' ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs font-medium text-[#3A0F34]">
                        <Truck className="w-4 h-4 text-[#EAAA00]" />
                        Delivery Tracking: {order.tracking_note || order.order_status}
                      </div>
                      <div className="grid grid-cols-5 gap-1.5 sm:gap-3 pt-1">
                        {TRACK_STEPS.map((step, idx) => {
                          const completed = activeIdx >= idx;
                          return (
                            <div key={step} className="space-y-1.5">
                              <div
                                className={`h-1.5 rounded-full transition-colors ${
                                  completed ? 'bg-[#3A0F34]' : 'bg-[#CDD5DC]'
                                }`}
                              />
                              <p
                                className={`text-[10px] sm:text-xs font-medium flex items-center gap-1 ${
                                  completed ? 'text-[#3A0F34]' : 'text-[#252525]/45'
                                }`}
                              >
                                {completed ? (
                                  <CheckCircle2 className="w-3 h-3 shrink-0 text-[#EAAA00]" />
                                ) : (
                                  <Clock className="w-3 h-3 shrink-0" />
                                )}
                                <span className="truncate">{step}</span>
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-rose-700 font-medium flex items-center gap-1.5">
                      <XCircle className="w-4 h-4" />
                      {order.tracking_note || 'This order was cancelled.'}
                    </p>
                  )}

                  {/* Expanded Order Items & Shipping */}
                  {selectedOrder?.id === order.id && (
                    <div className="pt-4 border-t border-[#CDD5DC] grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-up">
                      <div className="md:col-span-2 space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#EAAA00]">
                          Items in Order
                        </p>
                        {order.items?.map((item) => (
                          <div
                            key={item.id}
                            className="flex gap-3 p-3 rounded-2xl bg-[#DDE3E8]/70 border border-[#EAAA00]/20"
                          >
                            <img
                              src={item.product_image}
                              alt={item.product_name}
                              className="w-16 h-16 rounded-xl object-cover shrink-0"
                            />
                            <div className="flex-1 min-w-0 text-xs space-y-1">
                              <p className="font-serif font-bold text-sm text-[#252525]">
                                {item.product_name}
                              </p>
                              <p className="text-[#252525]/70">
                                Qty: {item.quantity} &times;{' '}
                                {formatPrice(item.unit_discounted_price)}
                              </p>
                              {(item.customization.size || item.customization.color) && (
                                <p className="text-[#252525]/75">
                                  {[item.customization.size, item.customization.color]
                                    .filter(Boolean)
                                    .join(' • ')}
                                </p>
                              )}
                              {item.customization.customName && (
                                <p className="text-[#3A0F34] font-medium flex items-center gap-1">
                                  <Sparkles className="w-3 h-3 text-[#EAAA00]" />
                                  {item.customization.customName}
                                </p>
                              )}
                              {item.customization.customMessage && (
                                <p className="italic text-[#252525]/75">
                                  &ldquo;{item.customization.customMessage}&rdquo;
                                </p>
                              )}
                              {item.customization.photoUrl && (
                                <a
                                  href={item.customization.photoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-block text-[#3A0F34] underline font-medium"
                                >
                                  View Attached Photo
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="rounded-2xl bg-[#DDE3E8] p-4 border border-[#EAAA00]/25 space-y-2 text-xs h-fit">
                        <p className="font-semibold text-[#3A0F34] uppercase tracking-wider">
                          Delivery Details
                        </p>
                        <p className="font-medium text-[#252525]">{order.customer_name}</p>
                        <p className="text-[#252525]/75">{order.delivery_address}</p>
                        <p className="text-[#252525]/75">
                          {order.city}, {order.state} - {order.pincode}
                        </p>
                        <p className="text-[#252525]/75">Mobile: {order.customer_mobile}</p>

                        {canCancel && (
                          <button
                            type="button"
                            disabled={cancelling === order.order_number}
                            onClick={() => handleCancelOrder(order.order_number)}
                            className="w-full mt-3 py-2 rounded-full border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold transition-colors"
                          >
                            {cancelling === order.order_number
                              ? 'Cancelling...'
                              : 'Cancel Order'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
