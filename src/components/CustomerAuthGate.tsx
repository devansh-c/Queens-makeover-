import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarHeart,
  Eye,
  EyeOff,
  Gem,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import { APP_MODE } from '../firebase';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandVisual';
import { ROYAL_EASE } from './MotionPrimitives';

type GateMode = 'register' | 'login' | 'reset';

export function CustomerAuthGate() {
  const {
    users,
    studioSettings,
    signUp,
    login,
    signInWithGoogle,
    requestPasswordReset,
    confirmPasswordReset,
    setActiveTab,
  } = useStore();

  const [mode, setMode] = useState<GateMode>(() => (users.length > 0 ? 'login' : 'register'));
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [identifier, setIdentifier] = useState('');
  const [resetCode, setResetCode] = useState<string | null>(null);
  const [enteredResetCode, setEnteredResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Hidden owner shortcut (5 taps on copyright in combined web mode only)
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const handleCopyrightTap = () => {
    if (APP_MODE !== 'combined') return;
    tapCountRef.current += 1;
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      setActiveTab('admin');
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 2000);
  };

  const switchMode = (next: GateMode) => {
    setMode(next);
    setError(null);
    setResetCode(null);
    setEnteredResetCode('');
    setNewPassword('');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await signUp({
      name,
      phone,
      address,
      email,
      password,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error ?? 'Unable to complete registration.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await login(identifier, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error ?? 'Incorrect credentials.');
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setSubmitting(true);
    const res = await signInWithGoogle();
    setSubmitting(false);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const handleResetRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = requestPasswordReset(identifier);
    if (!res.ok) {
      setError(res.error ?? 'Account not found.');
      return;
    }
    setResetCode(res.code ?? '123456');
  };

  const handleResetConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (enteredResetCode.trim() !== resetCode) {
      setError('Verification code does not match.');
      return;
    }
    const res = await confirmPasswordReset(identifier, newPassword);
    if (!res.ok) {
      setError(res.error ?? 'Could not update password.');
      return;
    }
    switchMode('login');
  };

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-[#3B0A2A] via-[#6B1246] to-[#26071B] flex flex-col justify-between px-4 py-6 sm:px-6 lg:px-10">
      <div className="flex-1 flex items-center justify-center w-full max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.36, ease: ROYAL_EASE }}
          className="w-full grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.45)] border border-[#FBCFE8]/25 bg-white"
        >
          {/* Left Showcase Panel (Visible on Tablet/Laptop, Compact Banner on Mobile) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#4C0D36] via-[#831843] to-[#9D174D] text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#FDE68A]/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 w-60 h-60 rounded-full bg-[#F472B6]/20 blur-3xl"
            />

            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <BrandLogo className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl shadow-md ring-2 ring-[#FDE68A]/50 shrink-0" />
                <div className="min-w-0">
                  <p className="font-serif text-xl sm:text-2xl font-bold tracking-[0.06em] leading-tight truncate">
                    {studioSettings.brandName}
                  </p>
                  <p className="text-xs text-[#FDE68A] font-medium truncate">
                    {studioSettings.tagline}
                  </p>
                </div>
              </div>

              <h1 className="mt-5 lg:mt-8 font-serif text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.15]">
                Your Royal Bridal Journey Starts Here
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm text-[#FCE7F3]/90 leading-relaxed">
                Register or log in once to explore Bridal Makeup packages, book Designer Lehengas,
                and shop luxury cosmetics seamlessly on phone, tablet, or laptop.
              </p>

              <div className="mt-5 lg:mt-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 text-xs">
                <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xs rounded-xl px-3.5 py-2.5 border border-white/15">
                  <CalendarHeart className="w-4 h-4 text-[#FDE68A] shrink-0" />
                  <span>HD &amp; Airbrush Bridal Makeup</span>
                </div>
                <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xs rounded-xl px-3.5 py-2.5 border border-white/15">
                  <Gem className="w-4 h-4 text-[#FDE68A] shrink-0" />
                  <span>Couture Bridal Lehenga Rentals</span>
                </div>
                <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xs rounded-xl px-3.5 py-2.5 border border-white/15">
                  <Sparkles className="w-4 h-4 text-[#FDE68A] shrink-0" />
                  <span>Authentic Luxury Cosmetics</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 hidden lg:block pt-6 mt-6 border-t border-white/15 text-xs text-[#FCE7F3]/80">
              <p className="font-semibold text-[#FDE68A]">{studioSettings.studioHours}</p>
              <p className="mt-0.5">{studioSettings.studioAddress}</p>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 bg-white flex flex-col justify-center">
            {/* Mode Switcher */}
            {mode !== 'reset' && (
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#FFF1F6] border border-[#F3DCE6]">
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    mode === 'register'
                      ? 'bg-gradient-to-r from-[#BE185D] to-[#DB2777] text-white shadow-sm'
                      : 'text-[#6E445A] hover:text-[#3B0A2A]'
                  }`}
                >
                  New Customer Register
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    mode === 'login'
                      ? 'bg-gradient-to-r from-[#BE185D] to-[#DB2777] text-white shadow-sm'
                      : 'text-[#6E445A] hover:text-[#3B0A2A]'
                  }`}
                >
                  Customer Login
                </button>
              </div>
            )}

            {/* REGISTER FORM */}
            {mode === 'register' && (
              <form onSubmit={handleRegister} className="mt-6 space-y-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#3B0A2A]">
                    Create Your Account
                  </h2>
                  <p className="text-xs text-[#7A596B] mt-0.5">
                    Fill in your details once to unlock the Queens Makeover app immediately.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="gate-name"
                      className="block text-xs font-semibold text-[#3B0A2A] mb-1"
                    >
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#9D7A8C] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="gate-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Ananya Sharma"
                        className="w-full pl-9 pr-3 py-2.5 min-h-[44px] text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl text-[#24101C] focus:outline-none focus:border-[#C81E68]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="gate-phone"
                      className="block text-xs font-semibold text-[#3B0A2A] mb-1"
                    >
                      Mobile / WhatsApp Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#9D7A8C] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="gate-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full pl-9 pr-3 py-2.5 min-h-[44px] text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl text-[#24101C] tabular-nums focus:outline-none focus:border-[#C81E68]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="gate-address"
                    className="block text-xs font-semibold text-[#3B0A2A] mb-1"
                  >
                    City / Full Address *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#9D7A8C] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="gate-address"
                      type="text"
                      required
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House / Street, Area, City"
                      className="w-full pl-9 pr-3 py-2.5 min-h-[44px] text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl text-[#24101C] focus:outline-none focus:border-[#C81E68]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="gate-email"
                      className="block text-xs font-semibold text-[#3B0A2A] mb-1"
                    >
                      Email Address (Optional)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#9D7A8C] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="gate-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-9 pr-3 py-2.5 min-h-[44px] text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl text-[#24101C] focus:outline-none focus:border-[#C81E68]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="gate-reg-pass"
                      className="block text-xs font-semibold text-[#3B0A2A] mb-1"
                    >
                      Create Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#9D7A8C] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="gate-reg-pass"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full pl-9 pr-10 py-2.5 min-h-[44px] text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl text-[#24101C] focus:outline-none focus:border-[#C81E68]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#7A596B] hover:text-[#C81E68]"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#9D174D] bg-[#FCE7F3] border border-[#F9A8D4] px-3.5 py-2.5 rounded-xl"
                  >
                    {error}
                  </p>
                )}

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileTap={{ scale: 0.98 }}
                  className="royal-sheen w-full py-3 min-h-[48px] text-sm font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] rounded-xl shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{submitting ? 'Opening App...' : 'Register & Enter App'}</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </form>
            )}

            {/* LOGIN FORM */}
            {mode === 'login' && (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#3B0A2A]">Welcome Back</h2>
                  <p className="text-xs text-[#7A596B] mt-0.5">
                    Sign in with your registered mobile number or email to open the app.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="gate-identifier"
                    className="block text-xs font-semibold text-[#3B0A2A] mb-1"
                  >
                    Mobile Number or Email *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#9D7A8C] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="gate-identifier"
                      type="text"
                      required
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="10-digit mobile or email"
                      className="w-full pl-9 pr-3 py-2.5 min-h-[44px] text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl text-[#24101C] focus:outline-none focus:border-[#C81E68]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="gate-login-pass"
                      className="block text-xs font-semibold text-[#3B0A2A]"
                    >
                      Password *
                    </label>
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="text-xs font-medium text-[#C81E68] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#9D7A8C] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="gate-login-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-9 pr-10 py-2.5 min-h-[44px] text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl text-[#24101C] focus:outline-none focus:border-[#C81E68]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#7A596B] hover:text-[#C81E68]"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#9D174D] bg-[#FCE7F3] border border-[#F9A8D4] px-3.5 py-2.5 rounded-xl"
                  >
                    {error}
                  </p>
                )}

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileTap={{ scale: 0.98 }}
                  className="royal-sheen w-full py-3 min-h-[48px] text-sm font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] rounded-xl shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{submitting ? 'Signing In...' : 'Login & Open App'}</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </form>
            )}

            {/* RESET PASSWORD */}
            {mode === 'reset' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#3B0A2A]">
                    <KeyRound className="w-5 h-5 text-[#C81E68]" />
                    <h2 className="font-serif text-2xl font-bold">Reset Password</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-xs font-semibold text-[#C81E68] hover:underline"
                  >
                    Back to Login
                  </button>
                </div>

                {!resetCode ? (
                  <form onSubmit={handleResetRequest} className="space-y-4">
                    <p className="text-xs text-[#7A596B]">
                      Enter your registered mobile number or email to generate a reset code.
                    </p>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Registered mobile number or email"
                      className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl focus:outline-none focus:border-[#C81E68]"
                    />
                    {error && (
                      <p className="text-xs text-[#9D174D] bg-[#FCE7F3] px-3 py-2 rounded-xl">
                        {error}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="w-full py-3 min-h-[46px] text-sm font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] rounded-xl"
                    >
                      Get Verification Code
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetConfirm} className="space-y-3.5">
                    <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#78350F]">
                      Verification Code:{' '}
                      <span className="font-bold tracking-widest tabular-nums">{resetCode}</span>
                    </div>
                    <input
                      type="text"
                      required
                      value={enteredResetCode}
                      onChange={(e) => setEnteredResetCode(e.target.value)}
                      placeholder="Enter 6-digit code"
                      className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl tabular-nums"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (min 6 characters)"
                      className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl"
                    />
                    {error && (
                      <p className="text-xs text-[#9D174D] bg-[#FCE7F3] px-3 py-2 rounded-xl">
                        {error}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="w-full py-3 min-h-[46px] text-sm font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] rounded-xl"
                    >
                      Save New Password
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Divider + Google Sign-In */}
            {mode !== 'reset' && (
              <>
                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#F3DCE6]" />
                  <span className="text-[11px] font-medium text-[#8C6D7E] uppercase tracking-wider">
                    Or Quick Sign-In
                  </span>
                  <div className="h-px flex-1 bg-[#F3DCE6]" />
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleGoogleSignIn()}
                  className="w-full py-2.5 min-h-[46px] px-4 rounded-xl border border-[#E5CAD7] hover:border-[#C81E68] bg-white hover:bg-[#FFF9FB] text-sm font-semibold text-[#3B0A2A] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.29v3.09A12 12 0 0 0 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.99 3.09C6.23 6.87 8.88 4.76 12 4.76z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>

      {/* Subtle Copyright Footer */}
      <footer className="mt-5 text-center text-[11px] text-[#FCE7F3]/65">
        <span onClick={handleCopyrightTap} className="select-none">
          © {new Date().getFullYear()} {studioSettings.brandName} · Luxury Bridal &amp; Couture
          Studio
        </span>
      </footer>
    </div>
  );
}
