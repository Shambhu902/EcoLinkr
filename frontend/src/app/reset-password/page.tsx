'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { Lock, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { authApi } from '@/lib/api';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get('token') || '';
  const router = useRouter();

  const [token, setToken] = useState(tokenFromUrl);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
    }
  }, [tokenFromUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newPassword) return;

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res: any = await authApi.resetPassword({ token, newPassword });
      setSuccessMsg(res.message || 'Password successfully reset! Redirecting to login...');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reset password. Token may be invalid or expired.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-[#191D19] border border-[#202620] flex items-center justify-center text-[#39FF14] mx-auto mb-3">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="text-2xl font-bold font-mono text-[#F4F6F1]">CREATE NEW PASSWORD</h1>
        <p className="text-xs text-[#A2AAA0] font-sans">
          Enter your recovery token and new secure password.
        </p>
      </div>

      <div className="card p-6 sm:p-8 bg-[#191D19] border border-[#202620] space-y-5">
        {errorMsg && (
          <div className="p-3 bg-red-950/20 border border-red-500/40 text-red-400 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-[#111311] border border-[#39FF14]/40 text-[#39FF14] text-xs font-mono flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">
              Reset Token
            </label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste recovery token"
              className="input-field w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">
              New Password
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="input-field w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="input-field w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full py-2.5 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-[#111311] border-t-transparent animate-spin" />
            ) : (
              <>
                Update Password
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 text-center">
          <NextLink
            href="/login"
            className="text-xs font-mono text-[#737C73] hover:text-[#F4F6F1] transition-colors"
          >
            Back to Login
          </NextLink>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="w-full min-h-[75vh] flex items-center justify-center py-12 px-4">
      <Suspense fallback={<div className="text-center font-mono text-xs text-[#737C73]">Loading reset interface...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}