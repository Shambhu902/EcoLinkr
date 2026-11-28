'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
import {
  Settings,
  Lock,
  Phone,
  Mail,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  KeyRound,
} from 'lucide-react';

export default function SettingsPage() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const router = useRouter();

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Phone OTP state
  const [phone, setPhone] = useState(user?.phone || '');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpMsg, setOtpMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }

    setPasswordLoading(true);
    setPasswordMsg(null);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setPasswordMsg({ type: 'success', text: 'Password changed successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordMsg({ type: 'error', text: err.message || 'Failed to update password.' });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    if (!phone) return;
    setOtpLoading(true);
    setOtpMsg(null);
    try {
      const res: any = await authApi.requestPhoneOtp({ phone });
      setOtpSent(true);
      setOtpMsg({
        type: 'success',
        text: `OTP sent! Verification code for testing: ${res.otp || '123456'}`,
      });
    } catch (err: any) {
      setOtpMsg({ type: 'error', text: err.message || 'Failed to request OTP.' });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode) return;
    setOtpLoading(true);
    setOtpMsg(null);
    try {
      await authApi.verifyPhoneOtp({ otp: otpCode });
      setOtpMsg({ type: 'success', text: 'Phone number verified successfully!' });
      setOtpSent(false);
      setOtpCode('');
    } catch (err: any) {
      setOtpMsg({ type: 'error', text: err.message || 'Invalid or expired OTP code.' });
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-8">
      {/* Header */}
      <div className="space-y-1">
        <NextLink
          href="/profile"
          className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white transition-colors mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Profile
        </NextLink>
        <h1 className="text-3xl font-black text-white">Security & Account Settings</h1>
        <p className="text-sm text-[#A1A1AA]">
          Manage credentials, two-factor phone verification, and session security.
        </p>
      </div>

      {/* Change Password Card */}
      <div className="borderless-card p-6 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#C6F432]" />
          Change Password
        </h2>

        {passwordMsg && (
          <div
            className={`p-4 rounded-xl text-xs flex items-center gap-2 ${
              passwordMsg.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-400'
                : 'bg-red-500/10 text-red-400'
            }`}
          >
            {passwordMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{passwordMsg.text}</span>
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="px-5 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors disabled:opacity-50"
          >
            {passwordLoading ? 'Updating password...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Phone Verification Card */}
      <div className="borderless-card p-6 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Phone className="w-4 h-4 text-[#C6F432]" />
          Phone Number Verification
        </h2>

        {otpMsg && (
          <div
            className={`p-4 rounded-xl text-xs flex items-center gap-2 ${
              otpMsg.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-400'
                : 'bg-red-500/10 text-red-400'
            }`}
          >
            {otpMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{otpMsg.text}</span>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9876543210"
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
            />
            <button
              type="button"
              onClick={handleRequestOtp}
              disabled={otpLoading || !phone}
              className="px-5 py-2.5 rounded-xl bg-[#19191C] text-white hover:bg-[#222226] font-medium text-xs transition-colors shrink-0 disabled:opacity-50"
            >
              {otpLoading ? 'Sending...' : 'Request OTP'}
            </button>
          </div>

          {otpSent && (
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                className="w-48 px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432] font-mono"
              />
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={otpLoading || !otpCode}
                className="px-5 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors disabled:opacity-50"
              >
                Confirm OTP
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Session Management Card */}
      <div className="borderless-card p-6 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          Active Sessions
        </h2>
        <p className="text-xs text-[#A1A1AA] leading-relaxed">
          Logged into EcoLinkr from this browser. Terminating active sessions will invalidate all refresh tokens across all devices.
        </p>
        <button
          type="button"
          onClick={logout}
          className="px-4 py-2.5 rounded-xl bg-red-500/10 text-red-400 font-semibold text-xs hover:bg-red-500/20 transition-colors"
        >
          Sign Out of All Sessions
        </button>
      </div>
    </div>
  );
}
