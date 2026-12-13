import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  FolderTree,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Upload,
  ShieldCheck,
  X,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { apiFetch, formatDate, formatPrice } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import type { Category, ContactInquiry, Order, Product } from '../types';

type Tab = 'analytics' | 'products' | 'categories' | 'orders' | 'customers' | 'settings';

interface AnalyticsData {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  totalCustomers: number;
  bestSellingProducts: Product[];
  recentOrders: Order[];
}

interface CustomerSummary {
  id: number;
  name: string;
  email: string;
  phone: string;
  created_at: string;
  order_count: number;
  total_spent: number;
}

export function AdminDashboardPage() {
  const { user, loading, hasAdmin, setupAdmin, refreshStoreInfo } = useAuth();
  const { showToast, refreshCategories } = useStore();

  const [tab, setTab] = useState<Tab>('analytics');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [customerOrders, setCustomerOrders] = useState<Record<number, Order[]>>({});
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});

  // Initial Admin Setup Form (only active when 0 admins exist)
  const [setupName, setSetupName] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [settingUp, setSettingUp] = useState(false);

  // Product Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pForm, setPForm] = useState({
    name: '',
    categoryId: 0,
    description: '',
    materialDetails: '',
    deliveryInfo: '',
    originalPrice: '',
    discountedPrice: '',
    badge: '',
    isFeatured: false,
    isCustomizable: true,
    requirePhotoUpload: true,
    requireCustomName: true,
    requireCustomMessage: false,
    sizesText: '6 x 8 in, 8 x 12 in',
    colorsText: 'Champagne Gold, Deep Walnut',
    images: [] as string[],
    stock: '25',
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  // Category Modal State
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [cForm, setCForm] = useState({
    name: '',
    description: '',
    image_url: '/images/frame-classic-gold.jpg',
    sort_order: '10',
  });

  const loadAllAdminData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    try {
      const [an, pr, ca, or, cu, inq, st] = await Promise.all([
        apiFetch<AnalyticsData>('/api/admin/analytics'),
        apiFetch<{ products: Product[] }>('/api/admin/products'),
        apiFetch<{ categories: Category[] }>('/api/admin/categories'),
        apiFetch<{ orders: Order[] }>('/api/admin/orders'),
        apiFetch<{ customers: CustomerSummary[] }>('/api/admin/customers'),
        apiFetch<{ inquiries: ContactInquiry[] }>('/api/admin/inquiries'),
        apiFetch<{ settings: Record<string, string> }>('/api/admin/settings'),
      ]);
      setAnalytics(an);
      setProducts(pr.products);
      setCategories(ca.categories);
      setOrders(or.orders);
      setCustomers(cu.customers);
      setInquiries(inq.inquiries);
      setSettings(st.settings);
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  }, [user, showToast]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingUp(true);
    try {
      await setupAdmin({ name: setupName, email: setupEmail, password: setupPassword });
      showToast('Administrator account created. Welcome to DM CREATIONS Admin!');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSettingUp(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[#252525]/60">
        Verifying administrator session...
      </div>
    );
  }

  if (!hasAdmin) {
    return (
      <div className="bg-[#DDE3E8]/60 min-h-[80vh] flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#EAAA00]/40 p-8 shadow-xl space-y-5">
          <div className="text-center space-y-2">
            <ShieldCheck className="w-10 h-10 text-[#3A0F34] mx-auto" />
            <h1 className="font-serif text-2xl font-bold text-[#3A0F34]">
              Initial Administrator Setup
            </h1>
            <p className="text-xs text-[#252525]/70">
              No administrator account is configured yet. Create your store owner login to unlock
              the DM CREATIONS Admin Dashboard.
            </p>
          </div>

          <form onSubmit={handleAdminSetup} className="space-y-3.5">
            <input
              type="text"
              required
              minLength={2}
              value={setupName}
              onChange={(e) => setSetupName(e.target.value)}
              placeholder="Administrator Full Name"
              className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
            />
            <input
              type="email"
              required
              value={setupEmail}
              onChange={(e) => setSetupEmail(e.target.value)}
              placeholder="Admin Email Address"
              className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
            />
            <input
              type="password"
              required
              minLength={8}
              value={setupPassword}
              onChange={(e) => setSetupPassword(e.target.value)}
              placeholder="Password (min. 8 characters)"
              className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
            />
            <button
              type="submit"
              disabled={settingUp}
              className="w-full py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold hover:bg-[#260822]"
            >
              {settingUp ? 'Creating Admin...' : 'Create Store Administrator'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <ShieldCheck className="w-12 h-12 text-[#3A0F34] mx-auto" />
        <h1 className="font-serif text-3xl font-bold text-[#3A0F34]">
          Administrator Access Required
        </h1>
        <p className="text-sm text-[#252525]/70">
          {user
            ? 'Your account does not have administrator privileges.'
            : 'Please sign in with an authorized administrator account to manage DM CREATIONS.'}
        </p>
        {!user && (
          <Link
            to="/login?redirect=/admin"
            className="inline-block px-7 py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold"
          >
            Sign In as Administrator
          </Link>
        )}
      </div>
    );
  }

  // Product Handlers
  const openCreateProduct = () => {
    setEditingProduct(null);
    setPForm({
      name: '',
      categoryId: categories[0]?.id || 1,
      description: '',
      materialDetails: '',
      deliveryInfo: 'Crafted to order in 2–3 business days.',
      originalPrice: '',
      discountedPrice: '',
      badge: '',
      isFeatured: false,
      isCustomizable: true,
      requirePhotoUpload: true,
      requireCustomName: true,
      requireCustomMessage: false,
      sizesText: '6 x 8 in, 8 x 12 in',
      colorsText: 'Champagne Gold, Deep Walnut',
      images: ['/images/frame-classic-gold.jpg'],
      stock: '25',
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setPForm({
      name: p.name,
      categoryId: p.categoryId,
      description: p.description,
      materialDetails: p.materialDetails,
      deliveryInfo: p.deliveryInfo,
      originalPrice: String(p.originalPrice),
      discountedPrice: String(p.discountedPrice),
      badge: p.badge || '',
      isFeatured: p.isFeatured,
      isCustomizable: p.isCustomizable,
      requirePhotoUpload: p.requirePhotoUpload,
      requireCustomName: p.requireCustomName,
      requireCustomMessage: p.requireCustomMessage,
      sizesText: p.availableSizes.join(', '),
      colorsText: p.availableColors.join(', '),
      images: p.images,
      stock: String(p.stock),
    });
    setProductModalOpen(true);
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await apiFetch<{ url: string }>('/api/admin/uploads/product', {
        method: 'POST',
        body: form,
      });
      setPForm((prev) => ({ ...prev, images: [...prev.images, res.url] }));
      showToast('Product image uploaded.');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: pForm.name,
      categoryId: Number(pForm.categoryId),
      description: pForm.description,
      materialDetails: pForm.materialDetails,
      deliveryInfo: pForm.deliveryInfo,
      originalPrice: Number(pForm.originalPrice),
      discountedPrice: Number(pForm.discountedPrice),
      badge: pForm.badge || null,
      isFeatured: pForm.isFeatured,
      isCustomizable: pForm.isCustomizable,
      requirePhotoUpload: pForm.requirePhotoUpload,
      requireCustomName: pForm.requireCustomName,
      requireCustomMessage: pForm.requireCustomMessage,
      availableSizes: pForm.sizesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      availableColors: pForm.colorsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      images: pForm.images.length > 0 ? pForm.images : ['/images/frame-classic-gold.jpg'],
      stock: Number(pForm.stock) || 0,
    };

    try {
      if (editingProduct) {
        await apiFetch(`/api/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated.');
      } else {
        await apiFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('New product added.');
      }
      setProductModalOpen(false);
      await loadAllAdminData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const deleteProduct = async (id: number) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await apiFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      showToast('Product deleted.', 'info');
      await loadAllAdminData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  // Category Handlers
  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: cForm.name,
        description: cForm.description,
        image_url: cForm.image_url,
        sort_order: Number(cForm.sort_order) || 10,
      };
      if (editingCat) {
        await apiFetch(`/api/admin/categories/${editingCat.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Category updated.');
      } else {
        await apiFetch('/api/admin/categories', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Category created.');
      }
      setCatModalOpen(false);
      await Promise.all([loadAllAdminData(), refreshCategories()]);
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const deleteCategory = async (id: number) => {
    try {
      await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      showToast('Category deleted.', 'info');
      await Promise.all([loadAllAdminData(), refreshCategories()]);
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  // Order Update
  const updateOrder = async (
    orderId: number,
    updates: { orderStatus?: string; paymentStatus?: string; trackingNote?: string }
  ) => {
    try {
      await apiFetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      showToast('Order updated.');
      await loadAllAdminData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const loadCustomerOrders = async (customerId: number) => {
    if (customerOrders[customerId]) {
      setCustomerOrders((prev) => {
        const next = { ...prev };
        delete next[customerId];
        return next;
      });
      return;
    }
    const res = await apiFetch<{ orders: Order[] }>(
      `/api/admin/customers/${customerId}/orders`
    );
    setCustomerOrders((prev) => ({ ...prev, [customerId]: res.orders }));
  };

  const saveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      await refreshStoreInfo();
      showToast('Store settings saved.');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const tabs: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'analytics', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'settings', label: 'Inquiries & Settings', icon: Settings },
  ];

  return (
    <div className="bg-[#DDE3E8]/45 min-h-screen py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
              DM CREATIONS Management
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A0F34] mt-1">
              Admin Dashboard
            </h1>
          </div>
          <button
            type="button"
            onClick={openCreateProduct}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3A0F34] hover:bg-[#260822] text-[#DDE3E8] text-xs font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                tab === t.id
                  ? 'bg-[#3A0F34] text-[#DDE3E8] border-[#3A0F34] shadow-sm'
                  : 'bg-white text-[#252525] border-[#EAAA00]/35 hover:bg-[#DDE3E8]'
              }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </div>

        {/* 1. ANALYTICS TAB */}
        {tab === 'analytics' && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Orders', value: String(analytics.totalOrders) },
                { label: 'Total Revenue', value: formatPrice(analytics.totalRevenue) },
                { label: 'Registered Customers', value: String(analytics.totalCustomers) },
                { label: 'Pending Orders', value: String(analytics.pendingOrders) },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-3xl bg-white border border-[#EAAA00]/30 p-5 shadow-xs"
                >
                  <p className="text-xs text-[#252525]/60">{stat.label}</p>
                  <p className="font-serif text-2xl sm:text-3xl font-bold text-[#3A0F34] mt-1">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#3A0F34]">
                  Best-Selling Products
                </h2>
                <div className="space-y-3">
                  {analytics.bestSellingProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#DDE3E8]/70"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="w-11 h-11 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-xs text-[#252525] truncate">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-[#252525]/60">
                            {p.salesCount} sold &bull; Stock: {p.stock}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#3A0F34] shrink-0">
                        {formatPrice(p.discountedPrice)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#3A0F34]">Recent Orders</h2>
                {analytics.recentOrders.length === 0 ? (
                  <p className="text-xs text-[#252525]/60">No orders placed yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {analytics.recentOrders.map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#DDE3E8]/70 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#3A0F34]">{o.order_number}</p>
                          <p className="text-[#252525]/70">{o.customer_name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[#252525]">
                            {formatPrice(o.final_amount)}
                          </p>
                          <p className="text-[11px] text-[#3A0F34]">{o.order_status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. PRODUCTS TAB */}
        {tab === 'products' && (
          <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#3A0F34]">
                  Catalog &amp; Pricing ({products.length})
                </h2>
                <p className="text-xs text-[#252525]/60">
                  Initial sample products and starter prices can be edited or replaced anytime below.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateProduct}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> New Product
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#CDD5DC] text-[#252525]/60">
                    <th className="py-3 pr-4">Product</th>
                    <th className="py-3 pr-4">Category</th>
                    <th className="py-3 pr-4">Price</th>
                    <th className="py-3 pr-4">Stock</th>
                    <th className="py-3 pr-4">Badge</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CDD5DC]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-11 h-11 rounded-xl object-cover shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-[#252525]">{p.name}</p>
                            <p className="text-[11px] text-[#252525]/55">
                              Sold: {p.salesCount}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-[#252525]/75">{p.categoryName}</td>
                      <td className="py-3 pr-4">
                        <span className="font-bold text-[#3A0F34]">
                          {formatPrice(p.discountedPrice)}
                        </span>{' '}
                        {p.originalPrice > p.discountedPrice && (
                          <span className="line-through text-[#252525]/45">
                            {formatPrice(p.originalPrice)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4">{p.stock}</td>
                      <td className="py-3 pr-4">{p.badge || '—'}</td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="p-2 rounded-lg hover:bg-[#DDE3E8] text-[#3A0F34]"
                            aria-label="Edit product"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            className="p-2 rounded-lg hover:bg-rose-50 text-rose-600"
                            aria-label="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. CATEGORIES TAB */}
        {tab === 'categories' && (
          <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-[#3A0F34]">
                Product Categories ({categories.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingCat(null);
                  setCForm({
                    name: '',
                    description: '',
                    image_url: '/images/frame-classic-gold.jpg',
                    sort_order: '11',
                  });
                  setCatModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Category
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-[#EAAA00]/25 p-4 flex gap-3.5 items-center bg-[#DDE3E8]/45"
                >
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif font-bold text-sm text-[#252525] truncate">
                      {cat.name}
                    </p>
                    <p className="text-[11px] text-[#252525]/60">
                      {cat.product_count ?? 0} products &bull; Order #{cat.sort_order}
                    </p>
                    <div className="flex gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCat(cat);
                          setCForm({
                            name: cat.name,
                            description: cat.description,
                            image_url: cat.image_url,
                            sort_order: String(cat.sort_order),
                          });
                          setCatModalOpen(true);
                        }}
                        className="text-xs font-semibold text-[#3A0F34] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCategory(cat.id)}
                        className="text-xs font-semibold text-rose-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. ORDERS TAB */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-10 text-center text-sm text-[#252525]/60">
                No customer orders have been placed yet.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-3xl bg-white border border-[#EAAA00]/30 p-5 sm:p-6 space-y-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#CDD5DC]">
                    <div className="space-y-0.5 text-xs">
                      <p className="font-bold text-sm text-[#3A0F34]">
                        {order.order_number} &bull; {formatPrice(order.final_amount)}
                      </p>
                      <p className="text-[#252525]/80">
                        {order.customer_name} ({order.customer_email}, {order.customer_mobile})
                      </p>
                      <p className="text-[#252525]/60">
                        {order.delivery_address}, {order.city}, {order.state} - {order.pincode}
                      </p>
                      <p className="text-[#252525]/60">
                        Date: {formatDate(order.created_at)} &bull; Method: {order.payment_method}
                        {order.upi_reference ? ` (Ref: ${order.upi_reference})` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5 text-xs">
                      <select
                        value={order.order_status}
                        onChange={(e) =>
                          updateOrder(order.id, { orderStatus: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-[#EAAA00]/45 bg-[#DDE3E8] font-semibold text-[#3A0F34]"
                      >
                        {[
                          'Pending',
                          'Confirmed',
                          'Processing',
                          'Shipped',
                          'Delivered',
                          'Cancelled',
                        ].map((st) => (
                          <option key={st} value={st}>
                            Status: {st}
                          </option>
                        ))}
                      </select>

                      <select
                        value={order.payment_status}
                        onChange={(e) =>
                          updateOrder(order.id, { paymentStatus: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-[#EAAA00]/45 bg-white font-medium"
                      >
                        {['Pending', 'Awaiting Verification', 'Paid', 'Refunded', 'Failed'].map(
                          (ps) => (
                            <option key={ps} value={ps}>
                              Payment: {ps}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>

                  {/* Customization Requests */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {order.items?.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-[#DDE3E8]/70 border border-[#EAAA00]/25 p-3 flex gap-3 text-xs"
                      >
                        <img
                          src={item.product_image}
                          alt={item.product_name}
                          className="w-14 h-14 rounded-xl object-cover shrink-0"
                        />
                        <div className="space-y-0.5 min-w-0">
                          <p className="font-bold text-[#252525]">
                            {item.product_name} &times; {item.quantity}
                          </p>
                          <p className="text-[#252525]/70">
                            {[item.customization.size, item.customization.color]
                              .filter(Boolean)
                              .join(' • ')}
                          </p>
                          {item.customization.customName && (
                            <p className="text-[#3A0F34] font-medium flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-[#EAAA00]" />
                              Name: {item.customization.customName}
                            </p>
                          )}
                          {item.customization.customMessage && (
                            <p className="italic">Msg: &ldquo;{item.customization.customMessage}&rdquo;</p>
                          )}
                          {item.customization.specialInstructions && (
                            <p>Note: {item.customization.specialInstructions}</p>
                          )}
                          {item.customization.photoUrl && (
                            <a
                              href={item.customization.photoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block text-[#3A0F34] font-semibold underline"
                            >
                              Open Customer Photo
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 5. CUSTOMERS TAB */}
        {tab === 'customers' && (
          <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-5 sm:p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#3A0F34]">
              Registered Customers ({customers.length})
            </h2>
            {customers.length === 0 ? (
              <p className="text-xs text-[#252525]/60">No registered customers yet.</p>
            ) : (
              <div className="space-y-3">
                {customers.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-[#EAAA00]/25 p-4 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-serif font-bold text-sm text-[#252525]">
                          {c.name}
                        </p>
                        <p className="text-[#252525]/65">
                          {c.email} {c.phone ? `• ${c.phone}` : ''} &bull; Joined{' '}
                          {formatDate(c.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-bold text-[#3A0F34]">
                            {c.order_count} {c.order_count === 1 ? 'Order' : 'Orders'}
                          </p>
                          <p className="text-[#252525]/60">
                            Spent: {formatPrice(c.total_spent)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => loadCustomerOrders(c.id)}
                          className="px-3.5 py-1.5 rounded-full border border-[#EAAA00]/45 text-[#3A0F34] font-semibold hover:bg-[#DDE3E8]"
                        >
                          {customerOrders[c.id] ? 'Hide History' : 'Order History'}
                        </button>
                      </div>
                    </div>

                    {customerOrders[c.id] && (
                      <div className="pt-2 border-t border-[#CDD5DC] space-y-1.5">
                        {customerOrders[c.id].length === 0 ? (
                          <p className="text-[#252525]/55">No orders placed by this customer.</p>
                        ) : (
                          customerOrders[c.id].map((o) => (
                            <div
                              key={o.id}
                              className="flex justify-between p-2 rounded-xl bg-[#DDE3E8]"
                            >
                              <span className="font-semibold text-[#3A0F34]">
                                {o.order_number} ({o.order_status})
                              </span>
                              <span>
                                {formatDate(o.created_at)} &bull; {formatPrice(o.final_amount)}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 6. INQUIRIES & STORE SETTINGS TAB */}
        {tab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={saveStoreSettings}
              className="rounded-3xl bg-white border border-[#EAAA00]/30 p-6 space-y-4"
            >
              <div>
                <h2 className="font-serif text-xl font-bold text-[#3A0F34]">
                  Business Contact &amp; Store Settings
                </h2>
                <p className="text-xs text-[#252525]/60">
                  Enter your real DM CREATIONS contact details here to activate Footer, Contact
                  Us, and UPI checkout links.
                </p>
              </div>

              {[
                { key: 'business_email', label: 'Business Email Address', placeholder: 'e.g., studio@your-domain.com' },
                { key: 'whatsapp_number', label: 'WhatsApp Number (with country code)', placeholder: 'e.g., +9198XXXXXXXX' },
                { key: 'instagram_url', label: 'Instagram Profile URL', placeholder: 'https://instagram.com/...' },
                { key: 'business_address', label: 'Studio / Business Address', placeholder: 'City, State, Address' },
                { key: 'business_hours', label: 'Business Hours', placeholder: 'Mon – Sat, 10 AM – 7 PM' },
                { key: 'upi_id', label: 'Merchant UPI ID (for UPI Checkout)', placeholder: 'merchant@upi' },
                { key: 'free_shipping_threshold', label: 'Free Shipping Threshold (₹)', placeholder: '1499' },
                { key: 'default_delivery_fee', label: 'Standard Delivery Fee (₹)', placeholder: '99' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={settings[field.key] || ''}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    placeholder={field.placeholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45 text-xs focus:outline-none focus:border-[#3A0F34]"
                  />
                </div>
              ))}

              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-xs font-semibold hover:bg-[#260822]"
              >
                Save Store Settings
              </button>
            </form>

            {/* Contact Inquiries */}
            <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-6 space-y-4 h-fit">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#EAAA00]" />
                <h2 className="font-serif text-xl font-bold text-[#3A0F34]">
                  Customer Inquiries ({inquiries.length})
                </h2>
              </div>

              {inquiries.length === 0 ? (
                <p className="text-xs text-[#252525]/60">No contact inquiries yet.</p>
              ) : (
                <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-2xl bg-[#DDE3E8]/70 border border-[#EAAA00]/25 p-4 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-[#3A0F34]">{inq.subject}</p>
                        <select
                          value={inq.status}
                          onChange={async (e) => {
                            await apiFetch(`/api/admin/inquiries/${inq.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ status: e.target.value }),
                            });
                            loadAllAdminData();
                          }}
                          className="px-2 py-1 rounded-lg border border-[#EAAA00]/40 bg-white text-[11px]"
                        >
                          <option value="New">New</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>
                      <p className="text-[#252525]/70">
                        From: {inq.name} ({inq.email} {inq.phone ? `• ${inq.phone}` : ''})
                      </p>
                      <p className="text-[#252525] leading-relaxed">{inq.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* PRODUCT CREATE / EDIT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setProductModalOpen(false)}
          />
          <form
            onSubmit={saveProduct}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#EAAA00]/40 p-6 sm:p-8 shadow-2xl space-y-4 animate-modal-in"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-[#3A0F34]">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#DDE3E8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={pForm.name}
                  onChange={(e) => setPForm({ ...pForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Category *</label>
                <select
                  value={pForm.categoryId}
                  onChange={(e) => setPForm({ ...pForm, categoryId: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45 bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Original Price (₹) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={pForm.originalPrice}
                  onChange={(e) => setPForm({ ...pForm, originalPrice: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Discounted Price (₹) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={pForm.discountedPrice}
                  onChange={(e) => setPForm({ ...pForm, discountedPrice: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Inventory Stock *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={pForm.stock}
                  onChange={(e) => setPForm({ ...pForm, stock: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Badge</label>
                <select
                  value={pForm.badge}
                  onChange={(e) => setPForm({ ...pForm, badge: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45 bg-white"
                >
                  <option value="">None</option>
                  <option value="Bestseller">Bestseller</option>
                  <option value="New Arrival">New Arrival</option>
                  <option value="Trending">Trending</option>
                  <option value="Special Offer">Special Offer</option>
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold mb-1">Description *</label>
              <textarea
                rows={3}
                required
                value={pForm.description}
                onChange={(e) => setPForm({ ...pForm, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Available Sizes (comma separated)</label>
                <input
                  type="text"
                  value={pForm.sizesText}
                  onChange={(e) => setPForm({ ...pForm, sizesText: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Available Colors (comma separated)</label>
                <input
                  type="text"
                  value={pForm.colorsText}
                  onChange={(e) => setPForm({ ...pForm, colorsText: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Material Details</label>
                <input
                  type="text"
                  value={pForm.materialDetails}
                  onChange={(e) => setPForm({ ...pForm, materialDetails: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Delivery Info</label>
                <input
                  type="text"
                  value={pForm.deliveryInfo}
                  onChange={(e) => setPForm({ ...pForm, deliveryInfo: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
                />
              </div>
            </div>

            {/* Product Images */}
            <div className="space-y-2 text-xs">
              <label className="block font-semibold">Product Images</label>
              <div className="flex flex-wrap gap-2 items-center">
                {pForm.images.map((img, i) => (
                  <div key={img + i} className="relative w-16 h-16 rounded-xl overflow-hidden border">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setPForm((prev) => ({
                          ...prev,
                          images: prev.images.filter((_, idx) => idx !== i),
                        }))
                      }
                      className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                <label className="w-16 h-16 rounded-xl border border-dashed border-[#EAAA00] flex flex-col items-center justify-center cursor-pointer hover:bg-[#DDE3E8] text-[#3A0F34]">
                  <Upload className="w-4 h-4" />
                  <span className="text-[10px] mt-0.5">
                    {uploadingImage ? '...' : 'Upload'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleProductImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Flags */}
            <div className="flex flex-wrap gap-4 text-xs pt-1">
              {[
                { key: 'isFeatured', label: 'Featured on Home' },
                { key: 'isCustomizable', label: 'Customizable' },
                { key: 'requirePhotoUpload', label: 'Require Photo' },
                { key: 'requireCustomName', label: 'Require Name' },
                { key: 'requireCustomMessage', label: 'Require Message' },
              ].map((flag) => (
                <label key={flag.key} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(pForm[flag.key as keyof typeof pForm])}
                    onChange={(e) =>
                      setPForm((prev) => ({ ...prev, [flag.key]: e.target.checked }))
                    }
                    className="accent-[#3A0F34]"
                  />
                  {flag.label}
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="px-5 py-2.5 rounded-full border border-[#EAAA00]/45 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-xs font-semibold hover:bg-[#260822]"
              >
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {catModalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setCatModalOpen(false)}
          />
          <form
            onSubmit={saveCategory}
            className="relative w-full max-w-md rounded-3xl bg-white border border-[#EAAA00]/40 p-6 shadow-2xl space-y-4 animate-modal-in text-xs"
          >
            <h2 className="font-serif text-xl font-bold text-[#3A0F34]">
              {editingCat ? 'Edit Category' : 'Add Category'}
            </h2>
            <div>
              <label className="block font-semibold mb-1">Category Name *</label>
              <input
                type="text"
                required
                value={cForm.name}
                onChange={(e) => setCForm({ ...cForm, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Description</label>
              <textarea
                rows={2}
                value={cForm.description}
                onChange={(e) => setCForm({ ...cForm, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Image URL *</label>
              <input
                type="text"
                required
                value={cForm.image_url}
                onChange={(e) => setCForm({ ...cForm, image_url: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Sort Order</label>
              <input
                type="number"
                value={cForm.sort_order}
                onChange={(e) => setCForm({ ...cForm, sort_order: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EAAA00]/45"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="px-4 py-2 rounded-full border border-[#EAAA00]/45 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#3A0F34] text-[#DDE3E8] font-semibold"
              >
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
