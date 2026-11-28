'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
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
      setSuccessMsg(res.message || 'If an account exists, a reset token has been issued.');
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
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#C6F432]/10 flex items-center justify-center text-[#C6F432] mx-auto mb-4">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-black text-white">Reset Password</h1>
          <p className="text-sm text-[#A1A1AA]">
            Enter your account email to receive recovery instructions.
          </p>
        </div>

        <div className="borderless-card p-8 space-y-6">
          {errorMsg && (
            <div className="p-4 rounded-xl bg-red-500/10 text-red-400 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-400 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>

              {resetToken && (
                <div className="p-4 rounded-xl bg-[#19191C] space-y-2">
                  <div className="text-xs font-mono text-[#A1A1AA]">Development Reset Token:</div>
                  <div className="p-2 rounded-lg bg-[#121214] font-mono text-xs text-[#C6F432] break-all select-all">
                    {resetToken}
                  </div>
                  <NextLink
                    href={`/reset-password?token=${resetToken}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#C6F432] hover:underline pt-1"
                  >
                    Proceed to Reset Form <ArrowRight className="w-3.5 h-3.5" />
                  </NextLink>
                </div>
              )}
            </div>
          )}

          {!resetToken && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432] transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-sm hover:bg-[#B5E622] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? 'Generating token...' : 'Request Password Reset'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="text-center pt-2">
            <NextLink
              href="/login"
              className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </NextLink>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
