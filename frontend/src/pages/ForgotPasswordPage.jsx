import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff, HiCheckCircle } from 'react-icons/hi';

const emailSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

const resetSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('email'); // 'email' | 'reset' | 'done'
  const [loading, setLoading] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  /* ── Step 1: Email form ── */
  const emailForm = useForm({ resolver: zodResolver(emailSchema) });

  const onEmailSubmit = async (data) => {
    setLoading(true);
    setApiError('');

    // Check if email exists in local users
    const localUsers = JSON.parse(localStorage.getItem('vk_local_users') || '[]');
    const localUser = localUsers.find(u => u.email === data.email);

    if (localUser) {
      setUserEmail(data.email);
      setStep('reset');
      setLoading(false);
      return;
    }

    // Try the backend API
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email: data.email }),
      });

      if (res.ok || res.status === 422) {
        // 422 might mean "email not found" but we still advance for security
        const json = await res.json();
        if (json.success === false && json.message?.toLowerCase().includes('not found')) {
          setApiError('No account found with this email address.');
          setLoading(false);
          return;
        }
        setUserEmail(data.email);
        setStep('reset');
      } else if (res.status === 503 || res.status === 404) {
        // Backend unavailable or route not set up — allow local reset flow
        if (!localUser) {
          setApiError('No account found with this email address. Please register first.');
          setLoading(false);
          return;
        }
        setUserEmail(data.email);
        setStep('reset');
      } else {
        setApiError('Something went wrong. Please try again.');
      }
    } catch {
      // Offline / network error — check local users
      if (localUser) {
        setUserEmail(data.email);
        setStep('reset');
      } else {
        setApiError('No account found with this email. Please check and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  /* ── Step 2: New password form ── */
  const resetForm = useForm({ resolver: zodResolver(resetSchema) });

  const onResetSubmit = async (data) => {
    setLoading(true);
    setApiError('');

    // Update local users store
    const localUsers = JSON.parse(localStorage.getItem('vk_local_users') || '[]');
    const idx = localUsers.findIndex(u => u.email === userEmail);
    if (idx !== -1) {
      localUsers[idx].password = data.password;
      localStorage.setItem('vk_local_users', JSON.stringify(localUsers));
    }

    // Also attempt backend reset
    try {
      await fetch('http://127.0.0.1:8000/api/v1/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email: userEmail, password: data.password, password_confirmation: data.confirmPassword }),
      });
    } catch {
      // ignore — local update already done
    }

    setStep('done');
    setLoading(false);
  };

  const inputClass = (error) =>
    `w-full pl-11 pr-4 py-3.5 border-2 rounded-xl text-sm focus:outline-none transition-colors ${
      error ? 'border-red-400 focus:border-red-400' : 'border-neutral-200 focus:border-primary'
    }`;

  return (
    <>
      <Helmet>
        <title>Forgot Password — VisionKart</title>
      </Helmet>

      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {/* Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {/* Brand */}
            <Link to="/" className="inline-flex items-center gap-2 mb-8">
              <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
                <span className="text-white font-display font-bold text-sm">VK</span>
              </div>
              <span className="font-display font-bold text-xl">VisionKart</span>
            </Link>

            {/* ── Step: Email ── */}
            {step === 'email' && (
              <>
                <h1 className="font-display text-2xl font-bold text-gray-900 mb-1">Forgot password?</h1>
                <p className="text-sm text-neutral-500 mb-6">
                  Enter your email and we'll help you reset your password.
                </p>

                <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Email address</label>
                    <div className="relative">
                      <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                      <input
                        {...emailForm.register('email')}
                        type="email"
                        placeholder="you@example.com"
                        className={inputClass(emailForm.formState.errors.email)}
                      />
                    </div>
                    {emailForm.formState.errors.email && (
                      <p className="text-xs text-red-500 mt-1">{emailForm.formState.errors.email.message}</p>
                    )}
                  </div>

                  {apiError && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                      {apiError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-light disabled:opacity-50 transition-colors"
                  >
                    {loading ? 'Checking...' : 'Continue'}
                  </button>
                </form>
              </>
            )}

            {/* ── Step: New Password ── */}
            {step === 'reset' && (
              <>
                <h1 className="font-display text-2xl font-bold text-gray-900 mb-1">Set new password</h1>
                <p className="text-sm text-neutral-500 mb-6">
                  Resetting password for <span className="font-medium text-gray-800">{userEmail}</span>
                </p>

                <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">New Password</label>
                    <div className="relative">
                      <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                      <input
                        {...resetForm.register('password')}
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Min 8 chars, 1 uppercase, 1 number"
                        className={`${inputClass(resetForm.formState.errors.password)} pr-12`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(p => !p)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400"
                      >
                        {showPassword ? <HiOutlineEyeOff className="w-5 h-5" /> : <HiOutlineEye className="w-5 h-5" />}
                      </button>
                    </div>
                    {resetForm.formState.errors.password && (
                      <p className="text-xs text-red-500 mt-1">{resetForm.formState.errors.password.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Confirm Password</label>
                    <div className="relative">
                      <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                      <input
                        {...resetForm.register('confirmPassword')}
                        type="password"
                        placeholder="••••••••"
                        className={inputClass(resetForm.formState.errors.confirmPassword)}
                      />
                    </div>
                    {resetForm.formState.errors.confirmPassword && (
                      <p className="text-xs text-red-500 mt-1">{resetForm.formState.errors.confirmPassword.message}</p>
                    )}
                  </div>

                  {apiError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{apiError}</div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-light disabled:opacity-50 transition-colors"
                  >
                    {loading ? 'Saving...' : 'Reset Password'}
                  </button>
                </form>
              </>
            )}

            {/* ── Step: Done ── */}
            {step === 'done' && (
              <div className="text-center py-4">
                <div className="flex justify-center mb-4">
                  <HiCheckCircle className="w-16 h-16 text-green-500" />
                </div>
                <h1 className="font-display text-2xl font-bold text-gray-900 mb-2">Password reset!</h1>
                <p className="text-sm text-neutral-500 mb-8">
                  Your password has been updated successfully. You can now sign in with your new password.
                </p>
                <button
                  onClick={() => navigate('/login')}
                  className="w-full py-3.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-light transition-colors"
                >
                  Go to Sign In
                </button>
              </div>
            )}

            {/* Back link */}
            {step !== 'done' && (
              <p className="text-center text-sm text-neutral-500 mt-6">
                Remember your password?{' '}
                <Link to="/login" className="font-semibold text-primary hover:text-secondary transition-colors">
                  Sign in
                </Link>
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </>
  );
}
