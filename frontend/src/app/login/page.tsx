'use client';

import { ProgressOverlay } from '@/components/ui/ProgressOverlay';
import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/Skeleton';
import { LogoIcon } from '@/components/ui/Logo';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { toast } from '@/lib/toast';
import { Spinner } from '@/components/ui/Spinner';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');

  const { login } = useAuth();
  const [redirecting, setRedirecting] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ identifier?: string; password?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs: { identifier?: string; password?: string } = {};
    if (!identifier.trim()) {
      errs.identifier = 'Please enter your email or phone number.';
    }
    if (!password) {
      errs.password = 'Please enter your password.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      // Pass identifier as email for backend compatibility
      const user = await login({ email: identifier.trim(), password });
      setRedirecting(true);
      toast.success(`Welcome back${user?.name ? ', ' + String(user.name).split(' ')[0] : ''}!`);
      if (redirect) {
        router.push(redirect);
      } else if (user.role === 'ADMIN') {
        router.push('/dashboard/admin');
      } else if (user.role === 'RECYCLER') {
        router.push('/dashboard/recycler');
      } else {
        router.push('/dashboard/collector');
      }
    } catch (err: any) {
      if (err?.code === 'EMAIL_NOT_VERIFIED') {
        const em = encodeURIComponent(err?.data?.email || identifier.trim());
        toast.info('Please verify your email to continue.');
        setRedirecting(true);
        router.push(`/verify-email?email=${em}&resend=1`);
        return;
      }
      const raw: string = err?.message || '';
      const lower = raw.toLowerCase();
      let msg = raw || 'Invalid email or password. Please try again.';
      if (/invalid|incorrect|credentials|wrong/.test(lower)) msg = 'Incorrect email/phone or password. Please try again.';
      else if (/suspend|blocked|deactivat/.test(lower)) msg = 'Your account has been suspended. Please contact support.';
      else if (/verify|verified|not active|pending/.test(lower)) msg = raw;
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full flex-1 flex items-center justify-center p-4 sm:p-6" style={{ minHeight: '100dvh' }}>
      <ProgressOverlay
        show={isSubmitting || redirecting}
        label={redirecting ? 'Taking you to your dashboard…' : 'Signing you in…'}
      />
      <div className="auth-card p-6 sm:p-8 space-y-6">
        {/* Wordmark & Header */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-2 mb-2">
            <LogoIcon className="h-8" />
            <span className="text-xl font-bold tracking-tight font-mono" style={{ color: 'var(--auth-text-primary)' }}>
              Eco<span style={{ color: 'var(--auth-accent)' }}>Linkr</span>
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--auth-text-primary)' }}>
            Welcome back
          </h1>
          <p className="text-sm" style={{ color: 'var(--auth-text-secondary)' }}>
            Sign in to access your e-waste trading ledger
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div
            className="p-3.5 rounded-lg text-sm flex items-start gap-2.5"
            style={{
              backgroundColor: 'var(--auth-error-bg)',
              border: '1px solid var(--auth-error-border)',
              color: 'var(--auth-error-text)',
            }}
            role="alert"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Email / Phone Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="login-identifier"
              className="block text-sm font-medium"
              style={{ color: 'var(--auth-text-primary)' }}
            >
              Email or Phone
            </label>
            <input
              id="login-identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              required
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (fieldErrors.identifier) setFieldErrors((prev) => ({ ...prev, identifier: undefined }));
              }}
              placeholder="e.g. name@example.com or 9876543210"
              className="auth-input w-full px-3.5 text-base"
              aria-invalid={!!fieldErrors.identifier}
              aria-describedby={fieldErrors.identifier ? 'identifier-error' : undefined}
            />
            {fieldErrors.identifier && (
              <p id="identifier-error" className="text-xs" style={{ color: 'var(--auth-error-text)' }}>
                {fieldErrors.identifier}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-sm font-medium"
                style={{ color: 'var(--auth-text-primary)' }}
              >
                Password
              </label>
              <NextLink
                href="/forgot-password"
                className="text-xs font-medium hover:underline"
                style={{ color: 'var(--auth-accent)' }}
              >
                Forgot password?
              </NextLink>
            </div>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }}
                placeholder="Enter your password"
                className="auth-input w-full pl-3.5 pr-12 text-base"
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? 'password-error' : undefined}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-0 h-full w-12 flex items-center justify-center text-gray-500 hover:text-gray-700"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="password-error" className="text-xs" style={{ color: 'var(--auth-error-text)' }}>
                {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="auth-btn-primary w-full flex items-center justify-center gap-2 mt-2"
          >
            {isSubmitting ? (
              <>
                <Spinner className="w-4 h-4" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign in</span>
            )}
          </button>
        </form>

        {/* Switch Link: Single text link to Register */}
        <div className="text-center pt-2">
          <p className="text-sm" style={{ color: 'var(--auth-text-secondary)' }}>
            Don't have an account?{' '}
            <NextLink
              href="/register"
              className="font-semibold hover:underline"
              style={{ color: 'var(--auth-accent)' }}
            >
              Register
            </NextLink>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center p-4" style={{ minHeight: '100dvh' }}>
        <div className="auth-card p-8 w-full space-y-4">
          <Skeleton className="h-8 w-40 mx-auto" />
          <Skeleton className="h-6 w-2/3 mx-auto" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
