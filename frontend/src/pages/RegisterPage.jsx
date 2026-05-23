import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser, HiOutlineEye, HiOutlineEyeOff, HiOutlinePhone } from 'react-icons/hi';
import { FcGoogle } from 'react-icons/fc';
import { useAuthStore } from '@/store';

const SLIDE_IMAGES = [
  '/login-image/visionclassic.png',
  '/login-image/visionindia.png',
];

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx(i => (i + 1) % SLIDE_IMAGES.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);
  const navigate = useNavigate();
  // authRegister no longer used — signup redirects to login instead

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const [apiError, setApiError] = useState('');

  const onSubmit = async (data) => {
    setLoading(true);
    setApiError('');

    const useLocalFallback = () => {
      const users = JSON.parse(localStorage.getItem('vk_local_users') || '[]');
      const exists = users.find(u => u.email === data.email);
      if (exists) {
        setApiError('An account with this email already exists. Please sign in.');
        return false;
      }
      const newUser = {
        id:       'local-' + Date.now(),
        name:     data.name,
        email:    data.email,
        phone:    data.phone,
        role:     'customer',
        avatar:   null,
        password: data.password,
      };
      users.push(newUser);
      localStorage.setItem('vk_local_users', JSON.stringify(users));
      // Do NOT log user in — redirect to login instead
      return true;
    };

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name:                  data.name,
          email:                 data.email,
          phone:                 data.phone,
          password:              data.password,
          password_confirmation: data.confirmPassword,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      const json = await res.json();

      // ── DB unavailable (MongoDB TLS) → use local fallback ──
      if (json.code === 'db_unavailable' || res.status === 503) {
        if (useLocalFallback()) {
          navigate('/login', {
            state: { successMessage: 'Account created! Please sign in to continue.' },
          });
        }
        return;
      }

      if (!res.ok) {
        const firstError =
          json.message ||
          Object.values(json.errors || {})[0]?.[0] ||
          'Registration failed. Please try again.';
        setApiError(firstError);
        return;
      }

      // ── Backend + MongoDB working → account created, redirect to login ──
      navigate('/login', {
        state: { successMessage: 'Account created successfully! Please sign in.' },
      });

    } catch {
      // Network error / timeout → local fallback
      if (useLocalFallback()) {
        navigate('/login', {
          state: { successMessage: 'Account created! Please sign in to continue.' },
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (error) =>
    `w-full pl-11 pr-4 py-2.5 border-2 rounded-xl text-sm focus:outline-none transition-colors ${
      error ? 'border-error focus:border-error' : 'border-neutral-200 focus:border-primary'
    }`;

  return (
    <>
      <Helmet>
        <title>Create Account — VisionKart</title>
      </Helmet>

      <div className="h-screen flex overflow-hidden">
        {/* Left - Visual */}
        {/* ══ Left — Crossfading Image Slideshow ══ */}
        <div className="hidden lg:block w-[45%] relative overflow-hidden bg-white flex-shrink-0">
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

        {/* Right - Form */}
        <div className="flex-1 flex items-center justify-center overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md px-8 py-4"
          >
            <div className="mb-4">
              <Link to="/" className="inline-flex items-center gap-2 mb-4">
                <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
                  <span className="text-white font-display font-bold text-sm">VK</span>
                </div>
                <span className="font-display font-bold text-xl">VisionKart</span>
              </Link>
              <h1 className="font-display text-2xl font-bold text-accent">Create account</h1>
              <p className="text-neutral-500 mt-0.5 text-sm">Join VisionKart for the best eyewear experience</p>
            </div>


            <form onSubmit={handleSubmit(onSubmit)} className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium text-accent mb-1">Full Name</label>
                <div className="relative">
                  <HiOutlineUser className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input {...register('name')} placeholder="John Doe" className={inputClass(errors.name)} />
                </div>
                {errors.name && <p className="text-xs text-error mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-accent mb-1">Email</label>
                <div className="relative">
                  <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input {...register('email')} type="email" placeholder="you@example.com" className={inputClass(errors.email)} />
                </div>
                {errors.email && <p className="text-xs text-error mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-accent mb-1">Phone</label>
                <div className="relative">
                  <HiOutlinePhone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    {...register('phone')}
                    type="tel"
                    placeholder="+91 9876543210"
                    maxLength={10}
                    onInput={e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10); }}
                    className={inputClass(errors.phone)}
                  />
                </div>
                {errors.phone && <p className="text-xs text-error mt-1">{errors.phone.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-accent mb-1">Password</label>
                <div className="relative">
                  <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min 8 chars, 1 uppercase, 1 number"
                    className={`${inputClass(errors.password)} pr-12`}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400">
                    {showPassword ? <HiOutlineEyeOff className="w-5 h-5" /> : <HiOutlineEye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-error mt-1">{errors.password.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-accent mb-1">Confirm Password</label>
                <div className="relative">
                  <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input {...register('confirmPassword')} type="password" placeholder="••••••••" className={inputClass(errors.confirmPassword)} />
                </div>
                {errors.confirmPassword && <p className="text-xs text-error mt-1">{errors.confirmPassword.message}</p>}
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
                className="w-full py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary-light disabled:opacity-50 transition-colors"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <p className="text-center text-sm text-neutral-500 mt-3">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-primary hover:text-secondary transition-colors">
                Sign in
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </>
  );
}
