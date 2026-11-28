'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
import {
  User,
  Building2,
  ShieldCheck,
  Clock,
  AlertTriangle,
  Save,
  CheckCircle2,
} from 'lucide-react';

export default function ProfilePage() {
  const { user, isAuthenticated, isLoading, refreshUser } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [upiId, setUpiId] = useState('');
  const [preferredPaymentMethod, setPreferredPaymentMethod] = useState('UPI');

  // Recycler specifics
  const [companyName, setCompanyName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [facilityAddress, setFacilityAddress] = useState('');
  const [serviceRadiusKm, setServiceRadiusKm] = useState(25);

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/profile');
      return;
    }

    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setStreet(user.address?.street || '');
      setCity(user.address?.city || '');
      setState(user.address?.state || '');
      setPincode(user.address?.pincode || '');
      setUpiId(user.paymentDetails?.upiId || '');
      setPreferredPaymentMethod(user.preferredPaymentMethod || 'UPI');

      setCompanyName(user.companyName || '');
      setLicenseNumber(user.licenseNumber || '');
      setFacilityAddress(user.facilityAddress || '');
      setServiceRadiusKm(user.serviceRadiusKm || 25);
    }
  }, [user, isAuthenticated, isLoading, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    try {
      const updates: any = {
        name,
        phone,
        address: { street, city, state, pincode },
        preferredPaymentMethod,
        paymentDetails: { upiId },
      };

      if (user?.role === 'RECYCLER') {
        updates.companyName = companyName;
        updates.licenseNumber = licenseNumber;
        updates.facilityAddress = facilityAddress;
        updates.serviceRadiusKm = Number(serviceRadiusKm);
      }

      await authApi.updateProfile(updates);
      await refreshUser();
      setFeedback({ type: 'success', message: 'Profile updated successfully.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to update profile.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-2 border-[#39FF14] border-t-transparent animate-spin"></div>
        <p className="text-xs text-[#737C73] font-mono uppercase tracking-wider">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Profile Header */}
      <div className="card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-[#191D19] border border-[#202620]">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-[#111311] border border-[#202620] flex items-center justify-center text-[#39FF14] font-bold font-mono text-xl">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-bold font-mono text-[#F4F6F1]">{user.name}</h1>
            <p className="text-xs text-[#A2AAA0] font-mono">{user.email}</p>
            <div className="flex items-center gap-2 pt-1">
              <span className="px-2 py-0.5 bg-[#111311] border border-[#202620] text-[#39FF14] text-[10px] font-mono uppercase">
                {user.role}
              </span>

              {user.role === 'RECYCLER' && (
                <span
                  className={`px-2 py-0.5 text-[10px] font-mono uppercase border flex items-center gap-1 ${
                    user.verificationStatus === 'VERIFIED'
                      ? 'border-[#39FF14]/40 text-[#39FF14] bg-[#202620]'
                      : user.verificationStatus === 'PENDING'
                      ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                      : 'border-red-500/40 text-red-400 bg-red-950/20'
                  }`}
                >
                  {user.verificationStatus === 'VERIFIED' ? (
                    <ShieldCheck className="w-3 h-3" />
                  ) : (
                    <Clock className="w-3 h-3" />
                  )}
                  {user.verificationStatus}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-[10px] text-[#737C73] font-mono uppercase">Account ID</div>
          <div className="text-xs font-mono text-[#F4F6F1] mt-0.5">{user._id}</div>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 text-xs font-mono uppercase tracking-wider border flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-[#191D19] border-[#39FF14]/50 text-[#39FF14]'
              : 'bg-red-950/20 border-red-500/50 text-red-400'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSave} className="card p-6 sm:p-8 space-y-6 bg-[#191D19] border border-[#202620]">
        <div className="space-y-4">
          <h2 className="text-xs uppercase font-mono tracking-wider text-[#39FF14] font-bold">
            General Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field w-full px-3 py-2 text-xs font-sans"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field w-full px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        {/* Location Information */}
        <div className="space-y-4 pt-4 border-t border-[#202620]">
          <h2 className="text-xs uppercase font-mono tracking-wider text-[#39FF14] font-bold">
            Operational Address
          </h2>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Street Address</label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="input-field w-full px-3 py-2 text-xs font-sans"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-sans"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-sans"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Pincode</label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Payout Information */}
        <div className="space-y-4 pt-4 border-t border-[#202620]">
          <h2 className="text-xs uppercase font-mono tracking-wider text-[#39FF14] font-bold">
            Financial Settlement
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Preferred Settlement Channel</label>
              <select
                value={preferredPaymentMethod}
                onChange={(e) => setPreferredPaymentMethod(e.target.value)}
                className="input-field w-full px-3 py-2 text-xs font-mono"
              >
                <option value="UPI">UPI Transfer</option>
                <option value="BANK_TRANSFER">Bank NEFT/IMPS</option>
                <option value="CASH">Cash on Verification</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">VPA / UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g. user@okhdfcbank"
                className="input-field w-full px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        {/* Recycler Accreditation */}
        {user.role === 'RECYCLER' && (
          <div className="space-y-4 pt-4 border-t border-[#202620]">
            <h2 className="text-xs uppercase font-mono tracking-wider text-[#39FF14] font-bold">
              Recycling Enterprise Parameters
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Enterprise Entity Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">CPCB Authorization #</label>
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Processing Facility Address</label>
              <input
                type="text"
                value={facilityAddress}
                onChange={(e) => setFacilityAddress(e.target.value)}
                className="input-field w-full px-3 py-2 text-xs font-sans"
              />
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#202620] flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="btn-primary px-6 py-2.5 text-xs font-mono uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
          >
            {isSaving ? (
              <span className="w-4 h-4 border-2 border-[#111311] border-t-transparent animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}