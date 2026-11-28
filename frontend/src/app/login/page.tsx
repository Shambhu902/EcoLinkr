'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Recycle, ArrowRight, ShieldAlert, Lock, Mail } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');

  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const user = await login({ email, password });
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
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full py-12 px-4 flex justify-center">
      <div className="w-full max-w-xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#191D19] border border-[#202620] text-xs font-mono text-[#39FF14] uppercase tracking-wider">
            <Recycle className="w-3.5 h-3.5" />
            <span>AUTHENTICATED ACCESS</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#F4F6F1]">
            SIGN IN TO ECOLINKR
          </h1>
          <p className="text-xs text-[#A2AAA0] font-sans">
            Access your real-time e-waste trading ledger, telemetry, and payouts.
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-950/20 border border-red-500/50 text-red-400 text-xs font-mono flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-5 bg-[#191D19] border border-[#202620]">
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-[#A2AAA0] flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@organization.org"
              className="input-field w-full px-4 py-2.5 text-xs font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono uppercase tracking-wider text-[#A2AAA0] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Password
              </label>
              <NextLink
                href="/forgot-password"
                className="text-xs font-mono text-[#737C73] hover:text-[#39FF14] transition-colors"
              >
                Forgot Password?
              </NextLink>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="input-field w-full px-4 py-2.5 text-xs font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <span className="w-4 h-4 border-2 border-[#111311] border-t-transparent animate-spin" />
            ) : (
              <>
                Authenticate Session
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-4 border-t border-[#292F29] text-center text-xs font-mono text-[#A2AAA0]">
            Don&apos;t have an account?{' '}
            <NextLink href="/register" className="text-[#39FF14] hover:underline font-bold">
              Register New Account →
            </NextLink>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="w-full py-20 text-center font-mono text-xs text-[#737C73]">Loading login portal...</div>}>
      <LoginForm />
    </Suspense>
  );
}