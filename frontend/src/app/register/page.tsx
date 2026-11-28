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
    <div className="w-full py-10 px-4 flex justify-center">
      <div className="w-full max-w-2xl space-y-6">
        {/* Header */}
        <div className="border border-[#202620] bg-[#191D19] p-8 text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-[#39FF14] border border-[#39FF14] mb-2">
            <Recycle className="w-6 h-6 text-[#111311]" />
          </div>
          <h1 className="text-2xl font-bold font-mono uppercase tracking-tight text-[#F4F6F1]">
            EcoLinkr Platform Registration
          </h1>
          <p className="text-xs font-mono text-[#A2AAA0]">
            Create a verified account as an E-Waste Collector or Certified Recycler.
          </p>
        </div>

        {/* Role Selection Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-[#191D19] border border-[#202620]">
          <button
            type="button"
            onClick={() => setRole('COLLECTOR')}
            className={`flex items-center justify-center gap-2 py-3 text-xs font-mono uppercase tracking-wider font-bold transition-all border ${
              role === 'COLLECTOR'
                ? 'bg-[#39FF14] text-[#111311] border-[#39FF14]'
                : 'text-[#A2AAA0] hover:text-[#F4F6F1] bg-[#202620] border-transparent'
            }`}
          >
            <User className="w-4 h-4" />
            <span>I am a Collector</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('RECYCLER')}
            className={`flex items-center justify-center gap-2 py-3 text-xs font-mono uppercase tracking-wider font-bold transition-all border ${
              role === 'RECYCLER'
                ? 'bg-[#39FF14] text-[#111311] border-[#39FF14]'
                : 'text-[#A2AAA0] hover:text-[#F4F6F1] bg-[#202620] border-transparent'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Certified Recycler</span>
          </button>
        </div>

        {error && (
          <div className="p-4 bg-[#202620] border-l-4 border-red-500 text-red-300 text-xs font-mono flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="border border-[#202620] bg-[#202620] p-8 space-y-6">
          {/* Core Credentials */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-[#A2AAA0]">Full Name / Authorized Contact</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Legal Name"
                className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-[#A2AAA0]">Phone Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-[#A2AAA0]">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@organization.com"
                className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-[#A2AAA0]">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none"
              />
            </div>
          </div>

          {/* Address */}
          <div className="space-y-3 pt-3 border-t border-[#292F29]">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#39FF14] font-bold">Location & Address</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-3 space-y-1">
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Street Address / Facility Plot"
                  className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="State"
                  className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Pincode"
                  className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Collector Specifics */}
          {role === 'COLLECTOR' && (
            <div className="space-y-3 pt-3 border-t border-[#292F29]">
              <h4 className="text-xs font-mono uppercase tracking-wider text-[#39FF14] font-bold">Payout Preference</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <select
                    value={preferredPaymentMethod}
                    onChange={(e) => setPreferredPaymentMethod(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm focus:border-[#39FF14] focus:outline-none"
                  >
                    <option value="UPI">Instant UPI Settlement</option>
                    <option value="BANK_TRANSFER">Bank NEFT/IMPS</option>
                    <option value="CASH">Cash at Handover</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="UPI ID (e.g. user@bank)"
                    className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Recycler Specifics */}
          {role === 'RECYCLER' && (
            <div className="space-y-4 pt-3 border-t border-[#292F29]">
              <h4 className="text-xs font-mono uppercase tracking-wider text-[#39FF14] font-bold">Recycler Authorization Data</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Registered Company / Facility Name"
                    className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <input
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="CPCB/SPCB Authorization / License #"
                    className="w-full px-4 py-2.5 bg-[#191D19] border border-[#292F29] text-[#F4F6F1] text-sm placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A2AAA0]">Accepted Waste Categories</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {availableCategories.map((cat) => {
                    const isChecked = acceptedCategories.includes(cat);
                    return (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => toggleCategory(cat)}
                        className={`px-3 py-2 text-xs font-mono text-left flex items-center justify-between border transition-colors ${
                          isChecked
                            ? 'bg-[#292F29] border-[#39FF14] text-[#39FF14]'
                            : 'bg-[#191D19] border-[#292F29] text-[#A2AAA0] hover:text-[#F4F6F1]'
                        }`}
                      >
                        <span className="truncate">{cat}</span>
                        {isChecked && <Check className="w-3.5 h-3.5 text-[#39FF14]" />}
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
            className="btn-primary w-full py-3.5 text-xs font-mono font-bold tracking-wider mt-4"
          >
            {isSubmitting ? (
              <span className="w-4 h-4 border-2 border-[#111311] border-t-transparent animate-spin" />
            ) : (
              <>
                Register Account
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs font-mono text-[#A2AAA0]">
          Already registered?{' '}
          <NextLink href="/login" className="text-[#39FF14] hover:underline font-bold">
            Sign In Here →
          </NextLink>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-xs font-mono text-[#A2AAA0]">Loading registration form...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
