'use client';

import { ProgressOverlay } from '@/components/ui/ProgressOverlay';
import { Skeleton } from '@/components/ui/Skeleton';
import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { LogoIcon } from '@/components/ui/Logo';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { toast } from '@/lib/toast';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get('role') === 'RECYCLER' ? 'RECYCLER' : 'COLLECTOR';

  const { register } = useAuth();
  const [name, setName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'hi' | 'mr'>('en');
  const [role, setRole] = useState<'COLLECTOR' | 'RECYCLER'>(defaultRole);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    emailOrPhone?: string;
    password?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const validate = () => {
    const errs: { name?: string; emailOrPhone?: string; password?: string } = {};

    if (!name.trim()) {
      errs.name = 'Please enter your full name.';
    }

    if (!emailOrPhone.trim()) {
      errs.emailOrPhone = 'Please enter your email address.';
    } else {
      const clean = emailOrPhone.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
        errs.emailOrPhone = 'Enter a valid email address — we send a verification code to it.';
      }
    }

    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 8) {
      errs.password = 'Password must be at least 8 characters long.';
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
      const trimmed = emailOrPhone.trim();
      const email = trimmed;
      const phone = '';

      const payload: any = {
        name: name.trim(),
        email,
        phone,
        password,
        role,
        preferredLanguage,
      };

      if (role === 'RECYCLER') {
        payload.companyName = name.trim();
      }

      const result = await register(payload);
      toast.success('We emailed you a 6-digit verification code.');
      setRedirecting(true);
      router.push(`/verify-email?email=${encodeURIComponent(result.email)}`);
    } catch (err: any) {
      const raw: string = err?.message || '';
      const msg = /exist|already|duplicate|registered/i.test(raw)
        ? 'An account with this email or phone already exists. Try signing in instead.'
        : raw || 'Registration failed. Please check your information and try again.';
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
        label={redirecting ? 'Opening verification…' : 'Creating your account & sending your code…'}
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
            Create an account
          </h1>
          <p className="text-sm" style={{ color: 'var(--auth-text-secondary)' }}>
            Connect to India's circular e-waste network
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

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Full Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-name"
              className="block text-sm font-medium"
              style={{ color: 'var(--auth-text-primary)' }}
            >
              Full Name
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g. Ramesh Kumar"
              className="auth-input w-full px-3.5 text-base"
              aria-invalid={!!fieldErrors.name}
              aria-describedby={fieldErrors.name ? 'name-error' : undefined}
            />
            {fieldErrors.name && (
              <p id="name-error" className="text-xs" style={{ color: 'var(--auth-error-text)' }}>
                {fieldErrors.name}
              </p>
            )}
          </div>

          {/* Email or Phone */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-emailOrPhone"
              className="block text-sm font-medium"
              style={{ color: 'var(--auth-text-primary)' }}
            >
              Email Address
            </label>
            <input
              id="register-emailOrPhone"
              name="emailOrPhone"
              type="email"
              autoComplete="email"
              required
              value={emailOrPhone}
              onChange={(e) => {
                setEmailOrPhone(e.target.value);
                if (fieldErrors.emailOrPhone) setFieldErrors((prev) => ({ ...prev, emailOrPhone: undefined }));
              }}
              placeholder="name@example.com"
              className="auth-input w-full px-3.5 text-base"
              aria-invalid={!!fieldErrors.emailOrPhone}
              aria-describedby={fieldErrors.emailOrPhone ? 'email-error' : undefined}
            />
            {fieldErrors.emailOrPhone && (
              <p id="email-error" className="text-xs" style={{ color: 'var(--auth-error-text)' }}>
                {fieldErrors.emailOrPhone}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block text-sm font-medium"
              style={{ color: 'var(--auth-text-primary)' }}
            >
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }}
                placeholder="At least 8 characters"
                className="auth-input w-full pl-3.5 pr-12 text-base"
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? 'reg-password-error' : undefined}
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
              <p id="reg-password-error" className="text-xs" style={{ color: 'var(--auth-error-text)' }}>
                {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Role & Language in clean side-by-side or stacked grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Role Selection */}
            <div className="space-y-1.5">
              <label
                htmlFor="register-role"
                className="block text-sm font-medium"
                style={{ color: 'var(--auth-text-primary)' }}
              >
                I am a
              </label>
              <select
                id="register-role"
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value as 'COLLECTOR' | 'RECYCLER')}
                className="auth-input w-full px-3 text-base cursor-pointer"
              >
                <option value="COLLECTOR">Collector (कबाड़ी / स्क्रैप)</option>
                <option value="RECYCLER">Recycler (रीसाइक्लर)</option>
              </select>
            </div>

            {/* Preferred Language */}
            <div className="space-y-1.5">
              <label
                htmlFor="register-language"
                className="block text-sm font-medium"
                style={{ color: 'var(--auth-text-primary)' }}
              >
                Preferred Language
              </label>
              <select
                id="register-language"
                name="preferredLanguage"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'hi' | 'mr')}
                className="auth-input w-full px-3 text-base cursor-pointer"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="auth-btn-primary w-full flex items-center justify-center gap-2 mt-3"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <span>Create account</span>
            )}
          </button>
        </form>

        {/* Switch Link: Single text link to Login */}
        <div className="text-center pt-2">
          <p className="text-sm" style={{ color: 'var(--auth-text-secondary)' }}>
            Already have an account?{' '}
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

export default function RegisterPage() {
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
      <RegisterForm />
    </Suspense>
  );
}
