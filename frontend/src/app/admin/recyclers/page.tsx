'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
import {
  Building2,
  ShieldCheck,
  Search,
  ArrowLeft,
  FileCheck,
  MapPin,
} from 'lucide-react';

export default function AdminRecyclersPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [recyclers, setRecyclers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login?redirect=/admin/recyclers');
      return;
    }
    if (user && user.role === 'ADMIN') {
      loadRecyclers();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadRecyclers = async () => {
    setLoading(true);
    try {
      const res: any = await authApi.getUsers({ role: 'RECYCLER', search: search || undefined });
      setRecyclers(res.users || []);
    } catch (err) {
      console.error('Failed to load recyclers:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <NextLink
            href="/dashboard/admin"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Overview
          </NextLink>
          <h1 className="text-3xl font-black text-white">Recycling Partners Directory</h1>
          <p className="text-sm text-[#A1A1AA]">
            Review CPCB licenses, facility addresses, service radius, and intake capabilities.
          </p>
        </div>

        <NextLink
          href="/admin/verifications"
          className="px-4 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors"
        >
          Review Pending Verifications
        </NextLink>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && loadRecyclers()}
          placeholder="Search by company, license, or city..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#121214] text-white text-xs focus:ring-1 focus:ring-[#C6F432]"
        />
      </div>

      <div className="borderless-card p-6 space-y-4">
        {loading ? (
          <div className="text-center py-8 text-sm text-[#A1A1AA]">Loading recyclers...</div>
        ) : recyclers.length === 0 ? (
          <div className="text-center py-8 text-sm text-[#A1A1AA]">No recycling facilities found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#19191C] text-[#A1A1AA]">
                  <th className="pb-3 font-medium">Company Name</th>
                  <th className="pb-3 font-medium">License / Reg. Number</th>
                  <th className="pb-3 font-medium">Contact Person</th>
                  <th className="pb-3 font-medium">Facility Location</th>
                  <th className="pb-3 font-medium">Radius</th>
                  <th className="pb-3 font-medium">Verification Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19191C]">
                {recyclers.map((r) => (
                  <tr key={r._id} className="hover:bg-[#19191C]/50 transition-colors">
                    <td className="py-3 text-white font-bold">{r.companyName || r.name}</td>
                    <td className="py-3 text-[#A1A1AA]">
                      {r.licenseNumber || r.registrationNumber || 'CPCB-E-WASTE-2024'}
                    </td>
                    <td className="py-3 text-[#A1A1AA]">
                      <div>{r.contactPerson || r.name}</div>
                      <div className="text-[10px] text-zinc-500">{r.email}</div>
                    </td>
                    <td className="py-3 text-[#A1A1AA]">
                      {r.facilityAddress || r.address?.city || 'New Delhi'}
                    </td>
                    <td className="py-3 text-white">{r.serviceRadiusKm || 30} km</td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          r.verificationStatus === 'VERIFIED'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : r.verificationStatus === 'PENDING'
                            ? 'bg-amber-500/10 text-amber-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}
                      >
                        {r.verificationStatus || 'PENDING'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
