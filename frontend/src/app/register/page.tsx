'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Recycle, ArrowRight, ShieldAlert, Check, Building2, User } from 'lucide-react';

function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get('role') === 'RECYCLER' ? 'RECYCLER' : 'COLLECTOR';

  const [role, setRole] = useState<'COLLECTOR' | 'RECYCLER'>(defaultRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');

  // Collector specifics
  const [preferredPaymentMethod, setPreferredPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');

  // Recycler specifics
  const [companyName, setCompanyName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [facilityAddress, setFacilityAddress] = useState('');
  const [serviceRadiusKm, setServiceRadiusKm] = useState(25);
  const [acceptedCategories, setAcceptedCategories] = useState<string[]>([
    'Mobile Devices',
    'Computers',
  ]);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableCategories = [
    'Mobile Devices',
    'Computers',
    'Consumer Electronics',
    'Batteries',
    'Electrical Equipment',
    'Other E-Waste',
  ];

  const toggleCategory = (cat: string) => {
    if (acceptedCategories.includes(cat)) {
      setAcceptedCategories(acceptedCategories.filter((c) => c !== cat));
    } else {
      setAcceptedCategories([...acceptedCategories, cat]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const payload: any = {
        name,
        email,
        password,
        role,
        phone,
        address: {
          street,
          city,
          state,
          pincode,
        },
      };

      if (role === 'COLLECTOR') {
        payload.preferredPaymentMethod = preferredPaymentMethod;
        payload.paymentDetails = { upiId };
      } else {
        payload.companyName = companyName;
        payload.licenseNumber = licenseNumber;
        payload.facilityAddress = facilityAddress;
        payload.serviceRadiusKm = Number(serviceRadiusKm);
        payload.acceptedCategories = acceptedCategories;
      }

      const user = await register(payload);
      if (user.role === 'RECYCLER') {
        router.push('/dashboard/recycler');
      } else {
        router.push('/dashboard/collector');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-10 px-4 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#C6F432] mb-2">
          <Recycle className="w-6 h-6 text-[#0B0B0C]" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Join the EcoLinkr Network</h1>
        <p className="text-sm text-[#A1A1AA]">
          Create a verified account as an E-Waste Collector or Certified Recycler.
        </p>
      </div>

      {/* Role Selection Tabs */}
      <div className="grid grid-cols-2 gap-3 p-1.5 rounded-2xl bg-[#121214]">
        <button
          type="button"
          onClick={() => setRole('COLLECTOR')}
          className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
            role === 'COLLECTOR'
              ? 'bg-[#C6F432] text-[#0B0B0C] shadow-sm'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <User className="w-4 h-4" />
          <span>I am a Collector</span>
        </button>
        <button
          type="button"
          onClick={() => setRole('RECYCLER')}
          className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
            role === 'RECYCLER'
              ? 'bg-[#C6F432] text-[#0B0B0C] shadow-sm'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Certified Recycler</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-950/40 text-red-300 text-xs flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="borderless-card p-6 sm:p-8 space-y-5 bg-[#121214]">
        {/* Core Credentials */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">Full Name / Authorized Contact</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9876543210"
              className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
            />
          </div>
        </div>

        {/* Address */}
        <div className="space-y-3 pt-2 border-t border-[#19191C]">
          <h4 className="text-xs uppercase font-mono tracking-wider text-white">Location Details</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-3 space-y-1">
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Street Address / Facility Plot"
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
              />
            </div>
            <div className="space-y-1">
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City (e.g. New Delhi)"
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
              />
            </div>
            <div className="space-y-1">
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="State (e.g. Delhi)"
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
              />
            </div>
            <div className="space-y-1">
              <input
                type="text"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Pincode"
                className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
              />
            </div>
          </div>
        </div>

        {/* Collector Specifics */}
        {role === 'COLLECTOR' && (
          <div className="space-y-3 pt-2 border-t border-[#19191C]">
            <h4 className="text-xs uppercase font-mono tracking-wider text-white">Payout Preference</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <select
                  value={preferredPaymentMethod}
                  onChange={(e) => setPreferredPaymentMethod(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                >
                  <option value="UPI">Instant UPI Transfer</option>
                  <option value="BANK_TRANSFER">Direct Bank NEFT/IMPS</option>
                  <option value="CASH">Cash on Handover</option>
                </select>
              </div>
              <div className="space-y-1">
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="UPI ID (e.g. user@okaxis)"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Recycler Specifics */}
        {role === 'RECYCLER' && (
          <div className="space-y-4 pt-2 border-t border-[#19191C]">
            <h4 className="text-xs uppercase font-mono tracking-wider text-white">Recycler Accreditation</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Registered Enterprise Name"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
                />
              </div>
              <div className="space-y-1">
                <input
                  type="text"
                  required
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="CPCB/SPCB E-Waste Authorization #"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Accepted E-Waste Categories</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {availableCategories.map((cat) => {
                  const isChecked = acceptedCategories.includes(cat);
                  return (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => toggleCategory(cat)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium text-left flex items-center justify-between transition-colors ${
                        isChecked
                          ? 'bg-[#006B70] text-white'
                          : 'bg-[#19191C] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      <span className="truncate">{cat}</span>
                      {isChecked && <Check className="w-3.5 h-3.5 text-[#C6F432]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-sm hover:bg-[#B5E622] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
        >
          {isSubmitting ? (
            <span className="w-4 h-4 border-2 border-[#0B0B0C] border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              Complete Registration
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="text-center text-xs text-[#A1A1AA]">
        Already registered?{' '}
        <NextLink href="/login" className="text-[#C6F432] hover:underline font-medium">
          Sign in here
        </NextLink>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-xs text-[#A1A1AA]">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
