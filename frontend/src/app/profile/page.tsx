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
      <div className="py-20 text-center">
        <div className="inline-block w-6 h-6 border-2 border-[#C6F432] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      {/* Profile Header */}
      <div className="borderless-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-[#121214]">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-[#006B70] flex items-center justify-center text-white font-bold text-2xl">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-white">{user.name}</h1>
            <p className="text-xs text-[#A1A1AA]">{user.email}</p>
            <div className="flex items-center gap-2 pt-1">
              <span className="px-2.5 py-0.5 rounded-full bg-[#19191C] text-[#C6F432] text-[10px] font-mono uppercase">
                {user.role}
              </span>

              {user.role === 'RECYCLER' && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase flex items-center gap-1 ${
                    user.verificationStatus === 'VERIFIED'
                      ? 'bg-[#C6F432]/10 text-[#C6F432]'
                      : user.verificationStatus === 'PENDING'
                      ? 'bg-[#F5E6CC]/10 text-[#F5E6CC]'
                      : 'bg-red-500/10 text-red-400'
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
          <div className="text-[10px] text-[#A1A1AA] font-mono uppercase">Account ID</div>
          <div className="text-xs font-mono text-white mt-0.5">{user._id}</div>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-[#C6F432]/10 text-[#C6F432]'
              : 'bg-red-950/40 text-red-300'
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
      <form onSubmit={handleSave} className="borderless-card p-6 sm:p-8 space-y-6 bg-[#121214]">
        <div className="space-y-4">
          <h2 className="text-xs uppercase font-mono tracking-wider text-[#C6F432]">
            General Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
              />
            </div>
          </div>
        </div>

        {/* Location Information */}
        <div className="space-y-4 pt-4 border-t border-[#19191C]">
          <h2 className="text-xs uppercase font-mono tracking-wider text-[#C6F432]">
            Operational Address
          </h2>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Street Address</label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Pincode</label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Payout Information (Collectors & Recyclers) */}
        <div className="space-y-4 pt-4 border-t border-[#19191C]">
          <h2 className="text-xs uppercase font-mono tracking-wider text-[#C6F432]">
            Financial Settlement
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Preferred Settlement Channel</label>
              <select
                value={preferredPaymentMethod}
                onChange={(e) => setPreferredPaymentMethod(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
              >
                <option value="UPI">UPI Transfer</option>
                <option value="BANK_TRANSFER">Bank NEFT/IMPS</option>
                <option value="CASH">Cash on Verification</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">VPA / UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g. user@okhdfcbank"
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
              />
            </div>
          </div>
        </div>

        {/* Recycler Accreditation */}
        {user.role === 'RECYCLER' && (
          <div className="space-y-4 pt-4 border-t border-[#19191C]">
            <h2 className="text-xs uppercase font-mono tracking-wider text-[#C6F432]">
              Recycling Enterprise Parameters
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Enterprise Entity Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">CPCB Authorization #</label>
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Processing Facility Address</label>
              <input
                type="text"
                value={facilityAddress}
                onChange={(e) => setFacilityAddress(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
              />
            </div>
          </div>
        )}

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-sm hover:bg-[#B5E622] transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {isSaving ? (
              <span className="w-4 h-4 border-2 border-[#0B0B0C] border-t-transparent rounded-full animate-spin" />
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
