'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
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
    <div className="w-full space-y-6 pb-12">
      <AdminNav />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#202620] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#39FF14]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#39FF14]">ADMIN CONSOLE</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#F4F6F1]">
            RECYCLING PARTNERS DIRECTORY
          </h1>
          <p className="text-xs text-[#A2AAA0] mt-1 font-sans">
            Review CPCB licenses, facility locations, service radius, and intake capabilities.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <NextLink
            href="/admin/verifications"
            className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider"
          >
            Review Pending Audits
          </NextLink>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737C73]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && loadRecyclers()}
          placeholder="Search by company, license, or city..."
          className="input-field w-full pl-10 pr-4 py-2 text-xs font-mono"
        />
      </div>

      <div className="card overflow-x-auto bg-[#191D19] border border-[#202620]">
        {loading ? (
          <div className="text-center py-12 text-xs font-mono text-[#737C73] uppercase tracking-wider">
            Loading recyclers...
          </div>
        ) : recyclers.length === 0 ? (
          <div className="text-center py-12 text-xs font-mono text-[#737C73]">
            No recycling facilities registered yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-[#111311] text-[#737C73] uppercase font-mono text-[10px] border-b border-[#202620]">
              <tr>
                <th className="px-5 py-3">Company / Entity</th>
                <th className="px-5 py-3">License / Reg. Number</th>
                <th className="px-5 py-3">Contact Person</th>
                <th className="px-5 py-3">Facility Location</th>
                <th className="px-5 py-3">Service Radius</th>
                <th className="px-5 py-3">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#202620]">
              {recyclers.map((r) => (
                <tr key={r._id} className="hover:bg-[#202620]/40 transition-colors">
                  <td className="px-5 py-3.5 text-[#F4F6F1] font-bold font-mono text-xs">{r.companyName || r.name}</td>
                  <td className="px-5 py-3.5 text-[#39FF14] font-mono text-xs">
                    {r.licenseNumber || r.registrationNumber || 'Pending Document'}
                  </td>
                  <td className="px-5 py-3.5 text-[#A2AAA0]">
                    <div className="text-[#F4F6F1] font-mono">{r.contactPerson || r.name}</div>
                    <div className="text-[10px] text-[#737C73]">{r.email}</div>
                  </td>
                  <td className="px-5 py-3.5 text-[#A2AAA0]">
                    {r.facilityAddress || r.address?.city || 'Not provided'}
                  </td>
                  <td className="px-5 py-3.5 text-[#F4F6F1] font-mono">{r.serviceRadiusKm || 30} km</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] font-mono uppercase border ${
                        r.verificationStatus === 'VERIFIED'
                          ? 'border-[#39FF14]/40 text-[#39FF14] bg-[#202620]'
                          : r.verificationStatus === 'PENDING'
                          ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                          : 'border-red-500/40 text-red-400 bg-red-950/20'
                      }`}
                    >
                      {r.verificationStatus || 'PENDING'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}