import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';
import { FcGoogle } from 'react-icons/fc';
import { useAuthStore } from '@/store';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

/* ── Slideshow images from /public/login-image/ ── */
const SLIDE_IMAGES = [
  '/login-image/visionclassic.png',
  '/login-image/visionindia.png',
];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]           = useState(false);
  const [slideIdx, setSlideIdx]         = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();

  // Success message passed from RegisterPage after signup
  const successMessage = location.state?.successMessage || '';

  /* Auto-advance every 2 seconds */
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx(i => (i + 1) % SLIDE_IMAGES.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const [apiError, setApiError] = useState('');

  const onSubmit = async (data) => {
    setLoading(true);
    setApiError('');

    const tryLocalLogin = () => {
      const users = JSON.parse(localStorage.getItem('vk_local_users') || '[]');
      const found = users.find(u => u.email === data.email && u.password === data.password);
      if (found) {
        const { password: _pw, ...safeUser } = found;
        login(safeUser, 'local-token-' + Date.now());
        navigate('/');
        return true;
      }
      setApiError('Invalid email or password. If you registered before, try creating a new account.');
      return false;
    };

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email: data.email, password: data.password }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      const json = await res.json();

      // DB unavailable (MongoDB TLS) → try local users
      if (json.code === 'db_unavailable' || res.status === 503) {
        tryLocalLogin();
        return;
      }

      if (!res.ok) {
        setApiError(json.message || json.errors?.email?.[0] || 'Login failed. Check your credentials.');
        return;
      }

      login(json.data.user, json.data.token);
      navigate('/');

    } catch {
      // Network error / timeout → try local users
      tryLocalLogin();
    } finally {
      setLoading(false);
    }
  };


  return (
    <>
      <Helmet>
        <title>Sign In — VisionKart</title>
      </Helmet>

      <div className="min-h-screen flex">

        {/* ══ Left — Crossfading Image Slideshow ══ */}
        <div className="hidden lg:block w-[45%] relative overflow-hidden bg-white flex-shrink-0">

          {/* Crossfade images */}
          <AnimatePresence mode="sync">
            <motion.img
              key={slideIdx}
              src={SLIDE_IMAGES[slideIdx]}
              alt={`VisionKart presentation ${slideIdx + 1}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
              className="absolute inset-0 w-full h-full object-contain"
              draggable={false}
            />
          </AnimatePresence>

          {/* Removed bottom gradient overlay per user request */}

          {/* Dot / pill indicators */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {SLIDE_IMAGES.map((_, i) => (
              <button
                key={i}
                onClick={() => setSlideIdx(i)}
                aria-label={`View slide ${i + 1}`}
                className={`transition-all duration-400 rounded-full ${
                  i === slideIdx
                    ? 'w-7 h-2.5 bg-white shadow-md'
                    : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/65'
                }`}
              />
            ))}
          </div>
        </div>

        {/* ══ Right — Login Form ══ */}
        <div className="flex-1 flex items-center justify-center p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
          >
            {/* Brand */}
            <div className="mb-8">
              <Link to="/" className="inline-flex items-center gap-2 mb-8">
                <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
                  <span className="text-white font-display font-bold text-sm">VK</span>
                </div>
                <span className="font-display font-bold text-xl">VisionKart</span>
              </Link>
              <h1 className="font-display text-3xl font-bold text-accent">Welcome back</h1>
              <p className="text-neutral-500 mt-1">Sign in to your account to continue</p>
            </div>


            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

              {/* Success Banner — shown after signup redirect */}
              {successMessage && (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
                  <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  {successMessage}
                </div>
              )}

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-accent mb-1.5">Email</label>
                <div className="relative">
                  <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="you@example.com"
                    className={`w-full pl-12 pr-4 py-3.5 border-2 rounded-xl text-sm focus:outline-none transition-colors ${
                      errors.email ? 'border-error focus:border-error' : 'border-neutral-200 focus:border-primary'
                    }`}
                  />
                </div>
                {errors.email && <p className="text-xs text-error mt-1">{errors.email.message}</p>}
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-accent">Password</label>
                  <Link to="/forgot-password" className="text-xs text-primary hover:text-secondary transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className={`w-full pl-12 pr-12 py-3.5 border-2 rounded-xl text-sm focus:outline-none transition-colors ${
                      errors.password ? 'border-error focus:border-error' : 'border-neutral-200 focus:border-primary'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-accent"
                  >
                    {showPassword ? <HiOutlineEyeOff className="w-5 h-5" /> : <HiOutlineEye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-error mt-1">{errors.password.message}</p>}
              </div>

              {/* API Error Banner */}
              {apiError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                  <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  {apiError}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-primary text-white font-semibold rounded-xl hover:bg-primary-light disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in...
                  </span>
                ) : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-sm text-neutral-500 mt-6">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-primary hover:text-secondary transition-colors">
                Create account
              </Link>
            </p>
          </motion.div>
        </div>

      </div>
    </>
  );
}
