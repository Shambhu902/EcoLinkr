'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { Recycle, ArrowRight, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from '@/lib/toast';
import { authApi } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim()) {
      setFieldError('Please enter your email address.');
      return;
    }

    setIsLoading(true);

    try {
      const res: any = await authApi.forgotPassword({ email: email.trim() });
      setSuccessMsg(res.message || 'If an account exists, recovery instructions have been sent.');
      toast.success('Recovery instructions requested. Check your email.');
      if (res.resetToken) {
        setResetToken(res.resetToken);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to request password reset. Please try again.');
      toast.error(err.message || 'Failed to request password reset. Please try again.');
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
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: 'var(--auth-accent)' }}>
              <Recycle className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight font-mono" style={{ color: 'var(--auth-text-primary)' }}>
              Eco<span style={{ color: 'var(--auth-accent)' }}>Linkr</span>
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--auth-text-primary)' }}>
            Reset password
          </h1>
          <p className="text-sm" style={{ color: 'var(--auth-text-secondary)' }}>
            Enter your email to receive recovery instructions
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
          <div className="space-y-4">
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

            {resetToken && (
              <div className="p-4 rounded-lg bg-gray-50 border border-gray-200 space-y-2">
                <div className="text-xs font-semibold uppercase text-gray-500">Development Reset Token</div>
                <div className="p-2.5 bg-white rounded border border-gray-200 font-mono text-xs text-gray-800 break-all select-all">
                  {resetToken}
                </div>
                <NextLink
                  href={`/reset-password?token=${resetToken}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline pt-1"
                  style={{ color: 'var(--auth-accent)' }}
                >
                  Proceed to Reset Form <ArrowRight className="w-4 h-4" />
                </NextLink>
              </div>
            )}
          </div>
        )}

        {/* Form */}
        {!resetToken && (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="forgot-email"
                className="block text-sm font-medium"
                style={{ color: 'var(--auth-text-primary)' }}
              >
                Email Address
              </label>
              <input
                id="forgot-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldError) setFieldError(null);
                }}
                placeholder="name@example.com"
                className="auth-input w-full px-3.5 text-base"
                aria-invalid={!!fieldError}
                aria-describedby={fieldError ? 'forgot-email-error' : undefined}
              />
              {fieldError && (
                <p id="forgot-email-error" className="text-xs" style={{ color: 'var(--auth-error-text)' }}>
                  {fieldError}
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
                  <span>Sending instructions...</span>
                </>
              ) : (
                <span>Send instructions</span>
              )}
            </button>
          </form>
        )}

        {/* Switch Link: Single text link back to Sign In */}
        <div className="text-center pt-2">
          <p className="text-sm" style={{ color: 'var(--auth-text-secondary)' }}>
            Remember your password?{' '}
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
