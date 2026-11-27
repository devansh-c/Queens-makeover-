import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarHeart,
  CheckCircle2,
  Gem,
  Heart,
  KeyRound,
  LogOut,
  Package,
  Shield,
  ShoppingBag,
  User,
} from 'lucide-react';
import {
  formatDisplayDate,
  formatINR,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { APP_MODE } from '../firebase';
import { CosmeticProductVisual, LehengaEditorialVisual } from './BrandVisual';
import { ROYAL_EASE } from './MotionPrimitives';
import { PWAInstallButton } from './PWAWidgets';

type AuthMode = 'login' | 'signup' | 'forgot';
type DashboardTab = 'appointments' | 'lehengas' | 'orders' | 'wishlist' | 'profile';

export function AccountView() {
  const {
    currentUser,
    firebaseUser,
    signInWithGoogle,
    lehengas,
    cosmeticProducts,
    signUp,
    login,
    logout,
    updateProfile,
    requestPasswordReset,
    confirmPasswordReset,
    userAppointments,
    cancelAppointment,
    userLehengaBookings,
    userOrders,
    wishlist,
    toggleWishlist,
    addToCart,
    setActiveTab,
    navigateToMakeupBooking,
    studioSettings,
    openPriceRequest,
  } = useStore();
  const hidePrices = studioSettings.hidePrices;

  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [dashTab, setDashTab] = useState<DashboardTab>('appointments');

  // Login form
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign up form
  const [suName, setSuName] = useState('');
  const [suPhone, setSuPhone] = useState('');
  const [suEmail, setSuEmail] = useState('');
  const [suAddress, setSuAddress] = useState('');
  const [suPassword, setSuPassword] = useState('');

  // Forgot password flow
  const [fpIdentifier, setFpIdentifier] = useState('');
  const [fpSentCode, setFpSentCode] = useState<string | null>(null);
  const [fpInputCode, setFpInputCode] = useState('');
  const [fpNewPassword, setFpNewPassword] = useState('');
  const [fpDone, setFpDone] = useState(false);

  const [authError, setAuthError] = useState<string | null>(null);

  // Profile edit form
  const [profName, setProfName] = useState(currentUser?.name ?? '');
  const [profPhone, setProfPhone] = useState(currentUser?.phone ?? '');
  const [profEmail, setProfEmail] = useState(currentUser?.email ?? '');
  const [profAddress, setProfAddress] = useState(currentUser?.address ?? '');
  const [profMessage, setProfMessage] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setProfName(currentUser.name);
      setProfPhone(currentUser.phone);
      setProfEmail(currentUser.email);
      setProfAddress(currentUser.address);
    }
  }, [currentUser]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await login(loginIdentifier, loginPassword);
    if (!res.ok) setAuthError(res.error ?? 'Sign in failed.');
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await signUp({
      name: suName,
      email: suEmail,
      phone: suPhone,
      address: suAddress,
      password: suPassword,
    });
    if (!res.ok) setAuthError(res.error ?? 'Sign up failed.');
  };

  const handleRequestReset = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = requestPasswordReset(fpIdentifier);
    if (!res.ok) {
      setAuthError(res.error ?? 'Account not found.');
      return;
    }
    setFpSentCode(res.code!);
    setFpDone(false);
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (fpInputCode.trim() !== fpSentCode) {
      setAuthError('Verification code does not match. Please enter the 6-digit code shown above.');
      return;
    }
    const res = await confirmPasswordReset(fpIdentifier, fpNewPassword);
    if (!res.ok) {
      setAuthError(res.error ?? 'Reset failed.');
      return;
    }
    setFpDone(true);
    setFpSentCode(null);
    setFpInputCode('');
    setFpNewPassword('');
    setAuthMode('login');
    setLoginIdentifier(fpIdentifier);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfMessage(null);
    const res = updateProfile({
      name: profName,
      email: profEmail,
      phone: profPhone,
      address: profAddress,
    });
    setProfMessage(res.ok ? 'Profile updated successfully.' : res.error ?? 'Update failed.');
  };

  const wishlistedLehengas = lehengas.filter((l) => wishlist.includes(l.id));
  const wishlistedProducts = cosmeticProducts.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-28 lg:pb-16">
      {/* Account / Auth Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: ROYAL_EASE }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E7DFD8] pb-6"
      >
        <div>
          <p className="text-xs tracking-[0.18em] uppercase text-[#B88A32] font-medium">
            Customer Portal &amp; Tracking
          </p>
          <h1 className="mt-1.5 font-serif text-3xl sm:text-5xl font-semibold text-[#121215]">
            {currentUser ? `Welcome, ${currentUser.name}` : 'Your Queens Account & Bookings'}
          </h1>
          <p className="mt-2 text-sm text-[#574F4B]">
            {currentUser
              ? `${currentUser.email} · ${currentUser.phone}`
              : 'Sign in with email or mobile number to sync your profile, appointments, lehenga rentals, and cosmetic orders.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <PWAInstallButton variant="customer" label="Install App" />

          {APP_MODE !== 'customer' && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setActiveTab('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="royal-sheen inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] border border-[#B88A32]/50 rounded-md whitespace-nowrap"
            >
              <Shield className="w-4 h-4 text-[#E8D5AE]" />
              <span>Admin Control Panel</span>
            </motion.button>
          )}

          {currentUser && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium text-[#121215] border border-[#D8CEC6] hover:border-[#BE185D] hover:text-[#BE185D] rounded-md"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Authentication Panel when not logged in */}
      {!currentUser && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: ROYAL_EASE }}
            className="lg:col-span-5 bg-white border border-[#E7DFD8] p-6 sm:p-8"
          >
            {/* Cloud Sync Google Sign-In */}
            {!firebaseUser && (
              <div className="mb-6 pb-5 border-b border-[#EFE8E2]">
                <button
                  type="button"
                  onClick={async () => {
                    setAuthError(null);
                    const res = await signInWithGoogle();
                    if (!res.ok) setAuthError(res.error ?? 'Google Sign-In failed.');
                  }}
                  className="w-full py-3 px-4 min-h-[44px] bg-[#121215] hover:bg-[#BE185D] text-white text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#E8D5AE]" />
                  <span>Continue with Google (Live Cloud Sync)</span>
                </button>
                <p className="mt-2 text-[11px] text-[#786E68] text-center">
                  Recommended — instantly syncs appointments, lehenga bookings &amp; orders across phones.
                </p>
              </div>
            )}

            <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2ECE7] rounded-lg mb-6">
              {(
                [
                  ['login', 'Login'],
                  ['signup', 'Sign Up'],
                  ['forgot', 'Reset Password'],
                ] as const
              ).map(([mode, label]) => {
                const isActive = authMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setAuthMode(mode);
                      setAuthError(null);
                    }}
                    className={`relative py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      isActive ? 'text-[#BE185D]' : 'text-[#574F4B] hover:text-[#121215]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="authTabPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-white rounded-md shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            {fpDone && authMode === 'login' && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 text-xs text-[#166534] bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-2.5 rounded-md flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Password reset complete. Sign in with your new password.</span>
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              {authMode === 'login' && (
                <motion.form
                  key="form-login"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.22, ease: ROYAL_EASE }}
                  onSubmit={handleLoginSubmit}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-medium text-[#121215] mb-1">
                      Email or Mobile Number
                    </label>
                    <input
                      type="text"
                      required
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="email@example.com or 10-digit mobile"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#121215] mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                    />
                  </div>

                  {authError && (
                    <motion.p
                      role="alert"
                      animate={{ x: [0, -4, 4, -2, 0] }}
                      className="text-xs text-[#9D174D] bg-[#FDF2F8] border border-[#FBCFE8] px-3 py-2 rounded-md"
                    >
                      {authError}
                    </motion.p>
                  )}

                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    className="royal-sheen w-full py-3 text-sm font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] transition-colors rounded-md"
                  >
                    Sign In
                  </motion.button>

                  <div className="flex items-center justify-between pt-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setAuthMode('forgot')}
                      className="text-[#6B625D] hover:text-[#BE185D]"
                    >
                      Forgot password?
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('signup')}
                      className="text-[#BE185D] font-medium hover:underline"
                    >
                      Create an account
                    </button>
                  </div>
                </motion.form>
              )}

              {authMode === 'signup' && (
                <motion.form
                  key="form-signup"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.22, ease: ROYAL_EASE }}
                  onSubmit={handleSignUpSubmit}
                  className="space-y-3.5"
                >
                  <div>
                    <label className="block text-xs font-medium text-[#121215] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={suName}
                      onChange={(e) => setSuName(e.target.value)}
                      placeholder="e.g. Meera Rajagopal"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={suPhone}
                        onChange={(e) => setSuPhone(e.target.value)}
                        placeholder="10-digit mobile"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums focus:outline-none focus:border-[#BE185D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={suEmail}
                        onChange={(e) => setSuEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#121215] mb-1">
                      Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={suAddress}
                      onChange={(e) => setSuAddress(e.target.value)}
                      placeholder="Street, Locality, City, PIN"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#121215] mb-1">
                      Create Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={suPassword}
                      onChange={(e) => setSuPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                    />
                  </div>

                  {authError && (
                    <motion.p
                      role="alert"
                      animate={{ x: [0, -4, 4, -2, 0] }}
                      className="text-xs text-[#9D174D] bg-[#FDF2F8] border border-[#FBCFE8] px-3 py-2 rounded-md"
                    >
                      {authError}
                    </motion.p>
                  )}

                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    className="royal-sheen w-full py-3 text-sm font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] transition-colors rounded-md"
                  >
                    Create Queens Account
                  </motion.button>
                </motion.form>
              )}

              {authMode === 'forgot' && (
                <motion.div
                  key="form-forgot"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.22, ease: ROYAL_EASE }}
                  className="space-y-4"
                >
                  {!fpSentCode ? (
                    <form onSubmit={handleRequestReset} className="space-y-4">
                      <p className="text-xs text-[#574F4B] leading-relaxed">
                        Enter the email address or 10-digit mobile number linked to your account to
                        generate a 6-digit password reset verification code.
                      </p>
                      <input
                        type="text"
                        required
                        value={fpIdentifier}
                        onChange={(e) => setFpIdentifier(e.target.value)}
                        placeholder="Registered email or mobile number"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                      />
                      {authError && (
                        <p role="alert" className="text-xs text-[#9D174D] bg-[#FDF2F8] border border-[#FBCFE8] px-3 py-2 rounded-md">
                          {authError}
                        </p>
                      )}
                      <motion.button
                        type="submit"
                        whileTap={{ scale: 0.97 }}
                        className="royal-sheen w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
                      >
                        <KeyRound className="w-4 h-4" />
                        <span>Send Verification Code</span>
                      </motion.button>
                    </form>
                  ) : (
                    <form onSubmit={handleConfirmReset} className="space-y-3.5">
                      <div className="p-3 bg-[#FAF8F6] border border-[#E8D5AE] text-xs text-[#121215]">
                        Verification code generated for <strong>{fpIdentifier}</strong>:{' '}
                        <span className="font-semibold tracking-widest text-[#BE185D] tabular-nums">
                          {fpSentCode}
                        </span>
                      </div>
                      <input
                        type="text"
                        required
                        value={fpInputCode}
                        onChange={(e) => setFpInputCode(e.target.value)}
                        placeholder="Enter 6-digit verification code"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums focus:outline-none focus:border-[#BE185D]"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={fpNewPassword}
                        onChange={(e) => setFpNewPassword(e.target.value)}
                        placeholder="Enter new password (min 6 chars)"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                      />
                      {authError && (
                        <p role="alert" className="text-xs text-[#9D174D] bg-[#FDF2F8] border border-[#FBCFE8] px-3 py-2 rounded-md">
                          {authError}
                        </p>
                      )}
                      <motion.button
                        type="submit"
                        whileTap={{ scale: 0.97 }}
                        className="royal-sheen w-full py-3 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                      >
                        Update Password
                      </motion.button>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Right: Immediate Activity Summary even before sign-in */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: ROYAL_EASE }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="bg-white border border-[#E7DFD8] p-6">
              <h2 className="font-serif text-2xl font-semibold text-[#121215]">
                Your Recent Activity on This Device
              </h2>
              <p className="text-xs text-[#6B625D] mt-1">
                Bookings and orders you place are saved automatically. Create an account to save
                your address and speed up future bridal bookings.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-4 border-t border-[#EFE8E2] pt-5">
                <div>
                  <p className="font-serif text-2xl font-semibold text-[#121215] tabular-nums">
                    {userAppointments.length}
                  </p>
                  <p className="text-xs text-[#6B625D]">Makeup Bookings</p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-semibold text-[#121215] tabular-nums">
                    {userLehengaBookings.length}
                  </p>
                  <p className="text-xs text-[#6B625D]">Lehenga Bookings</p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-semibold text-[#121215] tabular-nums">
                    {userOrders.length}
                  </p>
                  <p className="text-xs text-[#6B625D]">Cosmetic Orders</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Animated Dashboard Tabs */}
      <div className="mt-10">
        <div className="overflow-x-auto no-scrollbar pb-2">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F2ECE7] rounded-lg">
            {(
              [
                ['appointments', `Makeup Appointments (${userAppointments.length})`, CalendarHeart],
                ['lehengas', `Lehenga Bookings (${userLehengaBookings.length})`, Gem],
                ['orders', `Cosmetics Orders (${userOrders.length})`, Package],
                ['wishlist', `Wishlist (${wishlist.length})`, Heart],
                ...(currentUser ? [['profile', 'Customer Profile', User] as const] : []),
              ] as const
            ).map(([id, label, Icon]) => {
              const isActive = dashTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDashTab(id as DashboardTab)}
                  className={`relative inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isActive ? 'text-[#BE185D]' : 'text-[#574F4B] hover:text-[#121215]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="accountDashPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-white rounded-md shadow-xs"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* Tab 1: Makeup Appointments */}
          {dashTab === 'appointments' && (
            <motion.div
              key="dash-appointments"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: ROYAL_EASE }}
              className="mt-6 space-y-4"
            >
              {userAppointments.length === 0 ? (
                <div className="bg-white border border-[#E7DFD8] p-10 text-center">
                  <p className="font-serif text-2xl font-semibold text-[#121215]">
                    No makeup appointments yet
                  </p>
                  <p className="mt-1.5 text-sm text-[#6B625D]">
                    Select your bridal or party makeup package and lock your preferred time slot.
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => navigateToMakeupBooking()}
                    className="royal-sheen mt-5 px-5 py-2.5 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                  >
                    Book Makeup Appointment
                  </motion.button>
                </div>
              ) : (
                userAppointments.map((appt, idx) => (
                  <motion.article
                    key={appt.bookingId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.3, ease: ROYAL_EASE }}
                    whileHover={{ y: -2 }}
                    className="bg-white border border-[#E7DFD8] hover:border-[#B88A32]/60 transition-colors p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B625D]">
                        <span className="font-semibold text-[#121215] tabular-nums">
                          {appt.bookingId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#BE185D] font-medium">{appt.category}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            appt.status === 'Cancelled'
                              ? 'text-[#9D174D] font-medium'
                              : 'text-[#166534] font-medium'
                          }
                        >
                          {appt.status}
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl font-semibold text-[#121215]">
                        {appt.packageName}
                      </h3>
                      <p className="text-xs text-[#574F4B] tabular-nums">
                        {formatDisplayDate(appt.date)} at {appt.timeSlot} · {appt.venueType} ({appt.address})
                      </p>
                      <p className="text-xs text-[#786E68]">
                        Client: {appt.customerName} ({appt.customerPhone}) · {appt.paymentMethod}
                      </p>
                    </div>

                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0">
                      <div className="md:text-right tabular-nums">
                        <p className="text-base font-semibold text-[#121215]">
                          Paid {formatINR(appt.paidAmount)}
                        </p>
                        <p className="text-xs text-[#786E68]">Total {formatINR(appt.price)}</p>
                      </div>
                      {appt.status !== 'Cancelled' && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => cancelAppointment(appt.bookingId)}
                          className="px-3.5 py-1.5 text-xs font-medium text-[#9D174D] border border-[#FBCFE8] hover:bg-[#FDF2F8] rounded-md"
                        >
                          Cancel &amp; Release Slot
                        </motion.button>
                      )}
                    </div>
                  </motion.article>
                ))
              )}
            </motion.div>
          )}

          {/* Tab 2: Lehenga Bookings */}
          {dashTab === 'lehengas' && (
            <motion.div
              key="dash-lehengas"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: ROYAL_EASE }}
              className="mt-6 space-y-4"
            >
              {userLehengaBookings.length === 0 ? (
                <div className="bg-white border border-[#E7DFD8] p-10 text-center">
                  <p className="font-serif text-2xl font-semibold text-[#121215]">
                    No lehenga bookings yet
                  </p>
                  <p className="mt-1.5 text-sm text-[#6B625D]">
                    Browse royal velvet and raw silk lehengas available to rent or purchase.
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      setActiveTab('lehengas');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="royal-sheen mt-5 px-5 py-2.5 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                  >
                    Explore Lehenga Vault
                  </motion.button>
                </div>
              ) : (
                userLehengaBookings.map((b, idx) => (
                  <motion.article
                    key={b.bookingId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.3, ease: ROYAL_EASE }}
                    whileHover={{ y: -2 }}
                    className="bg-white border border-[#E7DFD8] hover:border-[#B88A32]/60 transition-colors p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B625D]">
                        <span className="font-semibold text-[#121215] tabular-nums">
                          {b.bookingId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#BE185D] font-medium">
                          {b.mode === 'rent' ? `Rental (${b.rentalDays} Days)` : 'Couture Purchase'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#166534] font-medium">{b.status}</span>
                      </div>
                      <h3 className="font-serif text-2xl font-semibold text-[#121215]">
                        {b.lehengaName}
                      </h3>
                      <p className="text-xs text-[#574F4B] tabular-nums">
                        Size {b.size} · {b.colorName} · Event {formatDisplayDate(b.eventDate)}
                        {b.mode === 'rent' ? ` – ${formatDisplayDate(b.endDate)}` : ''}
                      </p>
                      <p className="text-xs text-[#786E68]">
                        Delivery/Fitting: {b.address} · {b.paymentMethod}
                      </p>
                    </div>
                    <div className="md:text-right tabular-nums shrink-0">
                      <p className="text-lg font-semibold text-[#121215]">
                        {formatINR(b.totalAmount)}
                      </p>
                      <p className="text-xs text-[#786E68]">
                        {b.mode === 'rent' ? 'Includes Refundable Deposit' : 'Custom Tailoring Included'}
                      </p>
                    </div>
                  </motion.article>
                ))
              )}
            </motion.div>
          )}

          {/* Tab 3: Cosmetics Orders */}
          {dashTab === 'orders' && (
            <motion.div
              key="dash-orders"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: ROYAL_EASE }}
              className="mt-6 space-y-4"
            >
              {userOrders.length === 0 ? (
                <div className="bg-white border border-[#E7DFD8] p-10 text-center">
                  <p className="font-serif text-2xl font-semibold text-[#121215]">
                    No cosmetics orders yet
                  </p>
                  <p className="mt-1.5 text-sm text-[#6B625D]">
                    Explore luxury lipsticks, HD foundations, kajals, and pre-bridal serums.
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      setActiveTab('cosmetics');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="royal-sheen mt-5 px-5 py-2.5 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                  >
                    Shop Cosmetics
                  </motion.button>
                </div>
              ) : (
                userOrders.map((ord, idx) => (
                  <motion.article
                    key={ord.orderId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.3, ease: ROYAL_EASE }}
                    whileHover={{ y: -2 }}
                    className="bg-white border border-[#E7DFD8] p-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#EFE8E2]">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B625D]">
                        <span className="font-semibold text-[#121215] tabular-nums">
                          {ord.orderId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#166534] font-medium">{ord.status}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ord.paymentMethod}</span>
                      </div>
                      <span className="text-base font-semibold text-[#121215] tabular-nums">
                        {formatINR(ord.total)}
                      </span>
                    </div>
                    <div className="mt-4 space-y-2 text-xs">
                      {ord.items.map((item) => (
                        <div key={item.productId} className="flex justify-between gap-3">
                          <span className="text-[#3D3633]">
                            {item.brand} — {item.name} × {item.quantity}
                          </span>
                          <span className="tabular-nums font-medium text-[#121215]">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 pt-3 border-t border-[#F2EBE5] text-xs text-[#786E68]">
                      Shipping to {ord.customerName}, {ord.address}
                    </p>
                  </motion.article>
                ))
              )}
            </motion.div>
          )}

          {/* Tab 4: Wishlist */}
          {dashTab === 'wishlist' && (
            <motion.div
              key="dash-wishlist"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: ROYAL_EASE }}
              className="mt-6"
            >
              {wishlistedLehengas.length === 0 && wishlistedProducts.length === 0 ? (
                <div className="bg-white border border-[#E7DFD8] p-10 text-center">
                  <p className="font-serif text-2xl font-semibold text-[#121215]">
                    Your wishlist is empty
                  </p>
                  <p className="mt-1.5 text-sm text-[#6B625D]">
                    Tap the heart icon on any lehenga or cosmetics item to save it for later.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishlistedLehengas.map((l) => (
                    <motion.div
                      key={l.id}
                      layout
                      whileHover={{ y: -4 }}
                      className="group bg-white border border-[#E7DFD8] flex flex-col"
                    >
                      <LehengaEditorialVisual
                        colorHex={l.colors[0].hex}
                        accentHex={l.colors[0].accentHex}
                        name={l.name}
                        imageUrl={l.imageUrl}
                        className="aspect-[4/3]"
                      />
                      <div className="p-5 flex-1 flex flex-col">
                        <p className="text-xs text-[#BE185D] font-medium">Lehenga · {l.category}</p>
                        <h3 className="mt-1 font-serif text-xl font-semibold text-[#121215]">
                          {l.name}
                        </h3>
                        <p className="mt-2 text-xs text-[#574F4B] tabular-nums">
                          {hidePrices ? (
                            <span className="font-semibold text-[#B88A32]">Price on Request</span>
                          ) : (
                            <>Rent {formatINR(l.rentalPrice)} · Buy {formatINR(l.purchasePrice)}</>
                          )}
                        </p>
                        <div className="mt-4 pt-3 border-t border-[#F0E9E3] flex gap-2">
                          {hidePrices ? (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() =>
                                openPriceRequest({
                                  itemType: 'lehenga',
                                  itemId: l.id,
                                  itemName: l.name,
                                  itemCategory: `${l.category} Lehenga`,
                                  itemImageUrl: l.imageUrl,
                                })
                              }
                              className="royal-sheen flex-1 py-2 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                            >
                              Request for Price
                            </motion.button>
                          ) : (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => {
                                setActiveTab('lehengas');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="royal-sheen flex-1 py-2 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
                            >
                              View Lehenga
                            </motion.button>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleWishlist(l.id, l.name)}
                            className="px-3 py-2 text-xs border border-[#DDD4CC] rounded-md text-[#6B625D] hover:text-[#BE185D]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {wishlistedProducts.map((p) => (
                    <motion.div
                      key={p.id}
                      layout
                      whileHover={{ y: -4 }}
                      className="group bg-white border border-[#E7DFD8] flex flex-col"
                    >
                      <CosmeticProductVisual
                        visualType={p.visualType}
                        accentHex={p.accentHex}
                        brand={p.brand}
                        name={p.name}
                        imageUrl={p.imageUrl}
                      />
                      <div className="p-5 flex-1 flex flex-col">
                        <p className="text-xs text-[#6B625D]">{p.category}</p>
                        <h3 className="mt-1 text-sm font-semibold text-[#121215] font-sans">
                          {p.name}
                        </h3>
                        <p className="mt-2 text-sm font-semibold text-[#121215] tabular-nums">
                          {hidePrices ? (
                            <span className="text-xs font-semibold text-[#B88A32]">
                              Price on Request
                            </span>
                          ) : (
                            formatINR(p.price)
                          )}
                        </p>
                        <div className="mt-4 pt-3 border-t border-[#F0E9E3] flex gap-2">
                          {hidePrices ? (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() =>
                                openPriceRequest({
                                  itemType: 'cosmetic',
                                  itemId: p.id,
                                  itemName: `${p.brand} ${p.name}`,
                                  itemCategory: p.category,
                                  itemImageUrl: p.imageUrl,
                                })
                              }
                              className="royal-sheen flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                            >
                              <span>Request for Price</span>
                            </motion.button>
                          ) : (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => addToCart(p.id)}
                              className="royal-sheen flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Add to Bag</span>
                            </motion.button>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id, p.name)}
                            className="px-3 py-2 text-xs border border-[#DDD4CC] rounded-md text-[#6B625D] hover:text-[#BE185D]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Tab 5: Customer Profile Settings */}
          {dashTab === 'profile' && currentUser && (
            <motion.div
              key="dash-profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: ROYAL_EASE }}
              className="mt-6 max-w-xl bg-white border border-[#E7DFD8] p-6 sm:p-8"
            >
              <h2 className="font-serif text-2xl font-semibold text-[#121215]">
                Customer Profile Details
              </h2>
              <p className="text-xs text-[#6B625D] mt-1">
                Keep your mobile number and address updated for studio appointments and deliveries.
              </p>
              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#121215] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#121215] mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={profPhone}
                      onChange={(e) => setProfPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums focus:outline-none focus:border-[#BE185D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#121215] mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={profEmail}
                      onChange={(e) => setProfEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#121215] mb-1">Address</label>
                  <textarea
                    rows={3}
                    value={profAddress}
                    onChange={(e) => setProfAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                  />
                </div>
                {profMessage && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-[#BE185D] font-medium"
                  >
                    {profMessage}
                  </motion.p>
                )}
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.96 }}
                  className="royal-sheen px-6 py-2.5 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
                >
                  Save Changes
                </motion.button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
