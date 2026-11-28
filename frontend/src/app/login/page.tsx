'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Recycle, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect');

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
      if (redirectUrl) {
        router.push(redirectUrl);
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

  const setDemoCredentials = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#C6F432] mb-2">
          <Recycle className="w-6 h-6 text-[#0B0B0C]" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Sign In to EcoLinkr</h1>
        <p className="text-sm text-[#A1A1AA]">
          Access your collector listings, recycler bids, or administrative portal.
        </p>
      </div>

      {/* Quick Demo Persona Switcher */}
      <div className="borderless-card p-4 space-y-2 bg-[#121214]">
        <div className="text-xs font-mono uppercase text-[#A1A1AA] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#C6F432]" /> Instant Demo Sign-In
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setDemoCredentials('collector@ecolinkr.com', 'Collector@123')}
            className="p-2 text-left rounded-xl bg-[#19191C] hover:bg-[#202024] transition-colors text-xs"
          >
            <div className="font-semibold text-white">Collector</div>
            <div className="text-[10px] text-[#A1A1AA]">Rahul Sharma</div>
          </button>
          <button
            type="button"
            onClick={() => setDemoCredentials('recycler@ecolinkr.com', 'Recycler@123')}
            className="p-2 text-left rounded-xl bg-[#19191C] hover:bg-[#202024] transition-colors text-xs"
          >
            <div className="font-semibold text-white">Recycler</div>
            <div className="text-[10px] text-[#A1A1AA]">GreenTech Ltd</div>
          </button>
          <button
            type="button"
            onClick={() => setDemoCredentials('admin@ecolinkr.com', 'AdminPassword@2026')}
            className="p-2 text-left rounded-xl bg-[#19191C] hover:bg-[#202024] transition-colors text-xs"
          >
            <div className="font-semibold text-white">Admin</div>
            <div className="text-[10px] text-[#A1A1AA]">Operations</div>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-950/40 text-red-300 text-xs flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="borderless-card p-6 sm:p-8 space-y-5 bg-[#121214]">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#A1A1AA]">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. collector@ecolinkr.com"
            className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#A1A1AA]">Password</label>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-sm hover:bg-[#B5E622] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isSubmitting ? (
            <span className="w-4 h-4 border-2 border-[#0B0B0C] border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              Sign In
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="text-center text-xs text-[#A1A1AA]">
        Do not have an account?{' '}
        <NextLink href="/register" className="text-[#C6F432] hover:underline font-medium">
          Create collector or recycler account
        </NextLink>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-xs text-[#A1A1AA]">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
