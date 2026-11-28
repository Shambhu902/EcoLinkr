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
import { toast } from '@/lib/toast';
import { Spinner } from '@/components/ui/Spinner';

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
      setPasswordMsg(null);
      toast.success('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update password. Check your current password and try again.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    if (!phone) return;
    setOtpLoading(true);
    try {
      const res: any = await authApi.requestPhoneOtp({ phone });
      setOtpSent(true);
      toast.success(`OTP verification code dispatched to registered mobile: ${res.otp || '123456'}`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to send OTP. Check the phone number and try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode) return;
    setOtpLoading(true);
    try {
      await authApi.verifyPhoneOtp({ otp: otpCode });
      toast.success('Phone number verified successfully.');
      setOtpSent(false);
      setOtpCode('');
    } catch (err: any) {
      toast.error(err.message || 'Invalid or expired OTP code.');
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#FFFFFF] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#2E7D32]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32]">ACCOUNT SECURITY</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#1F2933]">
            SECURITY & ACCOUNT GOVERNANCE
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
            Manage credentials, two-factor phone verification, and session revocations.
          </p>
        </div>

        <NextLink
          href="/profile"
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Profile
        </NextLink>
      </div>

      {/* Change Password Card */}
      <div className="card p-6 bg-[#EFEDE6] border border-[#FFFFFF] space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#2E7D32]" />
          Change Account Password
        </h2>

        {passwordMsg && (
          <div
            className={`p-3 text-xs font-mono border flex items-center gap-2 ${
              passwordMsg.type === 'success'
                ? 'bg-[#EFEDE6] border-[#2E7D32]/50 text-[#2E7D32]'
                : 'bg-red-950/20 border-red-500/50 text-red-400'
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
          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase text-[#4B5563]">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input-field w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-[#4B5563]">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="input-field w-full px-3 py-2 text-xs font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-[#4B5563]">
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
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="btn-primary px-5 py-2 text-xs font-mono uppercase tracking-wider disabled:opacity-50"
          >
            {passwordLoading && <Spinner />}
            {passwordLoading ? 'Updating password...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Phone Verification Card */}
      <div className="card p-6 bg-[#EFEDE6] border border-[#FFFFFF] space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold flex items-center gap-2">
          <Phone className="w-4 h-4 text-[#2E7D32]" />
          Phone Number Verification
        </h2>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9876543210"
              className="input-field flex-1 px-3 py-2 text-xs font-mono"
            />
            <button
              type="button"
              onClick={handleRequestOtp}
              disabled={otpLoading || !phone}
              className="btn-secondary px-5 py-2 text-xs font-mono uppercase tracking-wider shrink-0 disabled:opacity-50"
            >
              {otpLoading && !otpSent && <Spinner />}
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
                className="input-field w-48 px-3 py-2 text-xs font-mono"
              />
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={otpLoading || !otpCode}
                className="btn-primary px-5 py-2 text-xs font-mono uppercase tracking-wider disabled:opacity-50"
              >
                {otpLoading && <Spinner />}
                {otpLoading ? 'Verifying...' : 'Confirm OTP'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Session Management Card */}
      <div className="card p-6 bg-[#EFEDE6] border border-[#FFFFFF] space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-yellow-400 font-bold flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-yellow-400" />
          Active Sessions & Security Revocation
        </h2>
        <p className="text-xs text-[#4B5563] leading-relaxed font-sans">
          Logged into EcoLinkr from this browser. Terminating active sessions will invalidate all refresh tokens across all devices.
        </p>
        <button
          type="button"
          onClick={logout}
          className="px-4 py-2 border border-red-500/40 text-red-400 hover:bg-red-950/30 font-mono text-xs uppercase tracking-wider transition-colors"
        >
          Sign Out of All Sessions
        </button>
      </div>
    </div>
  );
}