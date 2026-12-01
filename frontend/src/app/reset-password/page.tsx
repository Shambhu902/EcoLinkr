'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { LogoIcon } from '@/components/ui/Logo';
import { Skeleton } from '@/components/ui/Skeleton';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from '@/lib/toast';
import { authApi } from '@/lib/api';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const emailFromUrl = searchParams.get('email') || '';
  const router = useRouter();

  const [email, setEmail] = useState(emailFromUrl);
  const [otp, setOtp] = useState('');
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; otp?: string; newPassword?: string; confirmPassword?: string }>({});

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleResend = async () => {
    if (!email.trim()) {
      setFieldErrors((p) => ({ ...p, email: 'Enter your email first.' }));
      return;
    }
    setResending(true);
    setErrorMsg('');
    try {
      await authApi.forgotPassword({ email: email.trim() });
      toast.success('A new code has been sent if the account exists.');
      setCooldown(60);
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not resend the code.');
    } finally {
      setResending(false);
    }
  };

  const validate = () => {
    const errs: { email?: string; otp?: string; newPassword?: string; confirmPassword?: string } = {};

    if (!email.trim()) {
      errs.email = 'Email is required.';
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      errs.otp = 'Enter the 6-digit code from your email.';
    }

    if (!newPassword) {
      errs.newPassword = 'New password is required.';
    } else if (newPassword.length < 8) {
      errs.newPassword = 'Password must be at least 8 characters long.';
    }

    if (newPassword !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!validate()) return;

    setIsLoading(true);

    try {
      const res: any = await authApi.resetPassword({ email: email.trim(), otp: otp.trim(), newPassword });
      setSuccessMsg(res.message || 'Password successfully reset! Redirecting to sign in...');
      toast.success('Password reset successfully. Please sign in.');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reset password. The code may be expired.');
      toast.error(err.message || 'Failed to reset password. The code may be expired.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full flex-1 flex items-center justify-center p-4 sm:p-6" style={{ minHeight: '100dvh' }}>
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
            Set new password
          </h1>
          <p className="text-sm" style={{ color: 'var(--auth-text-secondary)' }}>
            Enter the 6-digit code we emailed you and choose a new password
          </p>
        </div>

        {/* Error Banner */}
        {errorMsg && (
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
            <span className="leading-snug">{errorMsg}</span>
          </div>
        )}

        {/* Success Banner */}
        {successMsg && (
          <div
            className="p-3.5 rounded-lg text-sm flex items-start gap-2.5"
            style={{
              backgroundColor: 'var(--auth-accent-light)',
              border: '1px solid rgba(46, 125, 50, 0.3)',
              color: 'var(--auth-accent)',
            }}
            role="status"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="leading-snug font-medium">{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Email */}
          <div className="space-y-1.5">
            <label htmlFor="reset-email" className="block text-sm font-medium" style={{ color: 'var(--auth-text-primary)' }}>
              Email Address
            </label>
            <input
              id="reset-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="name@example.com"
              className="auth-input w-full px-3.5 text-base"
              aria-invalid={!!fieldErrors.email}
            />
            {fieldErrors.email && <p className="text-xs" style={{ color: 'var(--auth-error-text)' }}>{fieldErrors.email}</p>}
          </div>

          {/* OTP */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="reset-otp" className="block text-sm font-medium" style={{ color: 'var(--auth-text-primary)' }}>
                6-digit code
              </label>
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || cooldown > 0}
                className="text-xs font-semibold hover:underline disabled:opacity-50 disabled:no-underline"
                style={{ color: 'var(--auth-accent)' }}
              >
                {resending ? 'Sending...' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
              </button>
            </div>
            <input
              id="reset-otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (fieldErrors.otp) setFieldErrors((prev) => ({ ...prev, otp: undefined }));
              }}
              placeholder="000000"
              className="auth-input w-full px-3.5 text-xl font-mono tracking-[0.5em] text-center"
              aria-invalid={!!fieldErrors.otp}
              aria-describedby={fieldErrors.otp ? 'otp-error' : undefined}
            />
            {fieldErrors.otp && <p id="otp-error" className="text-xs" style={{ color: 'var(--auth-error-text)' }}>{fieldErrors.otp}</p>}
          </div>

          {/* New Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="reset-newPassword"
              className="block text-sm font-medium"
              style={{ color: 'var(--auth-text-primary)' }}
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="reset-newPassword"
                name="newPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (fieldErrors.newPassword) setFieldErrors((prev) => ({ ...prev, newPassword: undefined }));
                }}
                placeholder="At least 8 characters"
                className="auth-input w-full pl-3.5 pr-12 text-base"
                aria-invalid={!!fieldErrors.newPassword}
                aria-describedby={fieldErrors.newPassword ? 'new-pwd-error' : undefined}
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
            {fieldErrors.newPassword && (
              <p id="new-pwd-error" className="text-xs" style={{ color: 'var(--auth-error-text)' }}>
                {fieldErrors.newPassword}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="reset-confirmPassword"
              className="block text-sm font-medium"
              style={{ color: 'var(--auth-text-primary)' }}
            >
              Confirm Password
            </label>
            <input
              id="reset-confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }}
              placeholder="Re-enter your new password"
              className="auth-input w-full px-3.5 text-base"
              aria-invalid={!!fieldErrors.confirmPassword}
              aria-describedby={fieldErrors.confirmPassword ? 'confirm-pwd-error' : undefined}
            />
            {fieldErrors.confirmPassword && (
              <p id="confirm-pwd-error" className="text-xs" style={{ color: 'var(--auth-error-text)' }}>
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="auth-btn-primary w-full flex items-center justify-center gap-2 mt-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating password...</span>
              </>
            ) : (
              <span>Set new password</span>
            )}
          </button>
        </form>

        {/* Switch Link */}
        <div className="text-center pt-2">
          <p className="text-sm" style={{ color: 'var(--auth-text-secondary)' }}>
            Back to{' '}
            <NextLink
              href="/login"
              className="font-semibold hover:underline"
              style={{ color: 'var(--auth-accent)' }}
            >
              Sign in
            </NextLink>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center p-4" style={{ minHeight: '100dvh' }}>
        <div className="auth-card p-8 w-full space-y-4">
          <Skeleton className="h-8 w-40 mx-auto" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}
