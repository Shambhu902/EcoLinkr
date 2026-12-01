'use client';

import { ProgressOverlay } from '@/components/ui/ProgressOverlay';
import React, { useEffect, useRef, useState, Suspense } from 'react';
import NextLink from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, AlertCircle, MailCheck } from 'lucide-react';
import { LogoIcon } from '@/components/ui/Logo';
import { Skeleton } from '@/components/ui/Skeleton';
import { toast } from '@/lib/toast';
import { authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifyEmail } = useAuth();
  const email = searchParams.get('email') || '';
  const autoResend = searchParams.get('resend') === '1';

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const didAutoResend = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const resend = async (silent = false) => {
    if (!email) return;
    setResending(true);
    setError('');
    try {
      await authApi.resendOtp({ email });
      if (!silent) toast.success('A new verification code has been sent.');
      setCooldown(60);
    } catch (err: any) {
      // A code may have just been sent (cooldown) — only surface the error for manual resends
      if (!silent) setError(err.message || 'Could not resend the code.');
    } finally {
      setResending(false);
    }
  };

  // Arriving from login with an unverified account: send a fresh code
  useEffect(() => {
    if (autoResend && email && !didAutoResend.current) {
      didAutoResend.current = true;
      resend(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit code from your email.');
      return;
    }
    setIsLoading(true);
    try {
      const user = await verifyEmail(email, otp);
      toast.success('Email verified! Welcome to EcoLinkr.');
      setRedirecting(true);
      router.push(user.role === 'RECYCLER' ? '/dashboard/recycler' : user.role === 'ADMIN' ? '/dashboard/admin' : '/dashboard/collector');
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!email) {
    return (
      <div className="w-full flex-1 flex items-center justify-center p-4" style={{ minHeight: '100dvh' }}>
        <div className="auth-card p-6 sm:p-8 space-y-4 text-center">
          <p className="text-sm" style={{ color: 'var(--auth-text-secondary)' }}>
            No email to verify. Start by creating an account or signing in.
          </p>
          <NextLink href="/register" className="font-semibold hover:underline" style={{ color: 'var(--auth-accent)' }}>
            Create account
          </NextLink>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex items-center justify-center p-4 sm:p-6" style={{ minHeight: '100dvh' }}>
      <ProgressOverlay
        show={isLoading || redirecting}
        label={redirecting ? 'Taking you to your dashboard…' : 'Verifying your code…'}
      />
      <div className="auth-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-2 mb-2">
            <LogoIcon className="h-8" />
            <span className="text-xl font-bold tracking-tight font-mono" style={{ color: 'var(--auth-text-primary)' }}>
              Eco<span style={{ color: 'var(--auth-accent)' }}>Linkr</span>
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--auth-text-primary)' }}>
            Verify your email
          </h1>
          <p className="text-sm" style={{ color: 'var(--auth-text-secondary)' }}>
            We sent a 6-digit code to <strong>{email}</strong>
          </p>
        </div>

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

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="verify-otp" className="block text-sm font-medium" style={{ color: 'var(--auth-text-primary)' }}>
              Verification code
            </label>
            <input
              id="verify-otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              autoFocus
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (error) setError('');
              }}
              placeholder="000000"
              className="auth-input w-full px-3.5 text-xl font-mono tracking-[0.5em] text-center"
            />
          </div>

          <button type="submit" disabled={isLoading} className="auth-btn-primary w-full flex items-center justify-center gap-2">
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <MailCheck className="w-4 h-4" />
                <span>Verify &amp; continue</span>
              </>
            )}
          </button>
        </form>

        <div className="text-center space-y-2 pt-2">
          <button
            type="button"
            onClick={() => resend(false)}
            disabled={resending || cooldown > 0}
            className="text-sm font-semibold hover:underline disabled:opacity-50 disabled:no-underline"
            style={{ color: 'var(--auth-accent)' }}
          >
            {resending ? 'Sending...' : cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
          </button>
          <p className="text-sm" style={{ color: 'var(--auth-text-secondary)' }}>
            Wrong email?{' '}
            <NextLink href="/register" className="font-semibold hover:underline" style={{ color: 'var(--auth-accent)' }}>
              Register again
            </NextLink>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-4" style={{ minHeight: '100dvh' }}>
          <div className="auth-card p-8 w-full space-y-4">
            <Skeleton className="h-8 w-40 mx-auto" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      }
    >
      <VerifyEmailForm />
    </Suspense>
  );
}
