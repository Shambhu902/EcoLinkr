'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { KeyRound, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { authApi } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res: any = await authApi.forgotPassword({ email });
      setSuccessMsg(res.message || 'If an account exists, a recovery token has been issued.');
      if (res.resetToken) {
        setResetToken(res.resetToken);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to request password reset.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-[75vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-[#191D19] border border-[#202620] flex items-center justify-center text-[#39FF14] mx-auto mb-3">
            <KeyRound className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold font-mono text-[#F4F6F1]">RESET PASSWORD</h1>
          <p className="text-xs text-[#A2AAA0] font-sans">
            Enter your account email to receive recovery instructions.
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
            <div className="space-y-4">
              <div className="p-3 bg-[#111311] border border-[#39FF14]/40 text-[#39FF14] text-xs font-mono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>

              {resetToken && (
                <div className="p-4 bg-[#111311] border border-[#202620] space-y-2">
                  <div className="text-[10px] font-mono uppercase text-[#737C73]">Development Reset Token:</div>
                  <div className="p-2 bg-[#191D19] border border-[#202620] font-mono text-xs text-[#39FF14] break-all select-all">
                    {resetToken}
                  </div>
                  <NextLink
                    href={`/reset-password?token=${resetToken}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-[#39FF14] hover:underline pt-1"
                  >
                    Proceed to Reset Form <ArrowRight className="w-3.5 h-3.5" />
                  </NextLink>
                </div>
              )}
            </div>
          )}

          {!resetToken && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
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
                    Request Recovery Code
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="pt-2 text-center">
            <NextLink
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#737C73] hover:text-[#F4F6F1] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Login
            </NextLink>
          </div>
        </div>
      </div>
    </div>
  );
}