import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  ArrowRight,
  Package,
  Heart,
  ShieldCheck,
  MapPin,
  Trash2,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import type { Address } from '../types';

export function LoginPage() {
  const { login, user } = useAuth();
  const { showToast } = useStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) navigate(redirect);
  }, [user, navigate, redirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const signedIn = await login(email, password);
      showToast(`Welcome back, ${signedIn.name}!`);
      navigate(signedIn.role === 'admin' && redirect === '/' ? '/admin' : redirect);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#DDE3E8]/55 min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#EAAA00]/35 p-7 sm:p-9 shadow-xl space-y-6">
        <div className="text-center space-y-1.5">
          <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
            Welcome Back
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#3A0F34]">Sign In</h1>
          <p className="text-xs text-[#252525]/65">
            Access your saved gifts, wishlist, and personalized order tracking.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#252525] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#EAAA00] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#252525]">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-[#3A0F34] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#EAAA00] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#3A0F34] hover:bg-[#260822] disabled:opacity-60 text-[#DDE3E8] text-sm font-semibold shadow-md transition-all"
          >
            {submitting ? 'Signing In...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#252525]/70">
          New to DM CREATIONS?{' '}
          <Link to="/register" className="font-semibold text-[#3A0F34] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register, user } = useAuth();
  const { showToast } = useStore();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      showToast('Password must be at least 8 characters long.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const created = await register({ name, email, password, phone });
      showToast(`Welcome to DM CREATIONS, ${created.name}!`);
      navigate('/');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#DDE3E8]/55 min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#EAAA00]/35 p-7 sm:p-9 shadow-xl space-y-6">
        <div className="text-center space-y-1.5">
          <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
            Join DM CREATIONS
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#3A0F34]">Create Account</h1>
          <p className="text-xs text-[#252525]/65">
            Save your wishlist, track orders, and customize gifts seamlessly.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#252525] mb-1.5">
              Full Name *
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-[#EAAA00] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252525] mb-1.5">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#EAAA00] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252525] mb-1.5">
              Mobile Number (Optional)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#EAAA00] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252525] mb-1.5">
              Password (min. 8 characters) *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#EAAA00] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252525] mb-1.5">
              Confirm Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#EAAA00] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[#3A0F34] hover:bg-[#260822] disabled:opacity-60 text-[#DDE3E8] text-sm font-semibold shadow-md transition-all"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-[#252525]/70">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#3A0F34] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [resetPath, setResetPath] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string; resetPath?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        }
      );
      setMessage(res.message);
      setResetPath(res.resetPath || '');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#DDE3E8]/55 min-h-[75vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#EAAA00]/35 p-8 shadow-xl space-y-5">
        <div className="text-center space-y-1.5">
          <h1 className="font-serif text-3xl font-bold text-[#3A0F34]">Forgot Password</h1>
          <p className="text-xs text-[#252525]/65">
            Enter your account email and we will prepare a secure password reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold hover:bg-[#260822]"
          >
            {submitting ? 'Preparing Link...' : 'Send Reset Instructions'}
          </button>
        </form>

        {message && (
          <div className="rounded-2xl bg-[#DDE3E8] border border-[#EAAA00]/40 p-4 text-xs space-y-2">
            <p className="text-[#252525]">{message}</p>
            {resetPath && (
              <Link
                to={resetPath}
                className="inline-block font-semibold text-[#3A0F34] underline"
              >
                Continue to Reset Password &rarr;
              </Link>
            )}
          </div>
        )}

        <p className="text-center text-xs">
          <Link to="/login" className="text-[#3A0F34] font-medium hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { showToast } = useStore();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      showToast('Password must be at least 8 characters.', 'error');
      return;
    }
    if (password !== confirm) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      showToast(res.message);
      navigate('/login');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#DDE3E8]/55 min-h-[75vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#EAAA00]/35 p-8 shadow-xl space-y-5">
        <div className="text-center space-y-1.5">
          <h1 className="font-serif text-3xl font-bold text-[#3A0F34]">Reset Password</h1>
          <p className="text-xs text-[#252525]/65">Choose a new password for your account.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min. 8 characters)"
            className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
          />
          <input
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirm new password"
            className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold hover:bg-[#260822]"
          >
            {submitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user, loading, updateProfile, logout } = useAuth();
  const { wishlist, showToast } = useStore();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login?redirect=/profile');
      return;
    }
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
      apiFetch<{ addresses: Address[] }>('/api/auth/addresses')
        .then((res) => setAddresses(res.addresses))
        .catch(() => undefined);
    }
  }, [user, loading, navigate]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        name,
        phone,
        ...(newPassword ? { currentPassword, newPassword } : {}),
      });
      setCurrentPassword('');
      setNewPassword('');
      showToast('Profile updated successfully.');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteAddress = async (id: number) => {
    await apiFetch(`/api/auth/addresses/${id}`, { method: 'DELETE' });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address removed.', 'info');
  };

  if (!user) return null;

  return (
    <div className="bg-[#DDE3E8]/45 min-h-screen py-10 lg:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#EAAA00] font-semibold">
              Account Settings
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A0F34] mt-1">
              Hello, {user.name}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#EAAA00]/45 text-xs font-semibold text-[#3A0F34] hover:bg-[#DDE3E8]"
            >
              <Package className="w-4 h-4" /> My Orders
            </Link>
            <Link
              to="/wishlist"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#EAAA00]/45 text-xs font-semibold text-[#3A0F34] hover:bg-[#DDE3E8]"
            >
              <Heart className="w-4 h-4" /> Wishlist ({wishlist.length})
            </Link>
            {user.role === 'admin' && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3A0F34] text-xs font-semibold text-[#DDE3E8]"
              >
                <ShieldCheck className="w-4 h-4" /> Admin Dashboard
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Profile Form */}
          <form
            onSubmit={handleSave}
            className="rounded-3xl bg-white border border-[#EAAA00]/30 p-6 sm:p-8 space-y-4 shadow-xs"
          >
            <h2 className="font-serif text-xl font-bold text-[#3A0F34]">
              Personal Details &amp; Security
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-sm text-[#252525]/60"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
            </div>

            <div className="pt-3 border-t border-[#CDD5DC] space-y-3">
              <p className="text-xs font-semibold text-[#3A0F34]">
                Change Password (Optional)
              </p>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min. 8 characters)"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EAAA00]/45 text-sm focus:outline-none focus:border-[#3A0F34]"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-7 py-2.5 rounded-full bg-[#3A0F34] text-[#DDE3E8] text-sm font-semibold hover:bg-[#260822]"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="text-xs font-semibold text-rose-700 hover:underline"
              >
                Sign Out
              </button>
            </div>
          </form>

          {/* Saved Addresses */}
          <div className="rounded-3xl bg-white border border-[#EAAA00]/30 p-6 sm:p-8 space-y-4 shadow-xs h-fit">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#EAAA00]" />
              <h2 className="font-serif text-xl font-bold text-[#3A0F34]">
                Saved Delivery Addresses
              </h2>
            </div>

            {addresses.length === 0 ? (
              <p className="text-xs text-[#252525]/65 leading-relaxed">
                No saved addresses yet. Addresses you enter during checkout can be saved here
                automatically for faster ordering.
              </p>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-2xl bg-[#DDE3E8]/70 border border-[#EAAA00]/30 p-4 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <p className="font-semibold text-[#3A0F34]">{addr.full_name}</p>
                      <p className="text-[#252525]/80">{addr.address_line}</p>
                      <p className="text-[#252525]/70">
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                      <p className="text-[#252525]/60">Mobile: {addr.mobile_number}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      className="text-rose-600 hover:text-rose-800 p-1"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
