'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
import { toast } from '@/lib/toast';
import { PageLoader } from '@/components/ui/Spinner';
import {
  Users,
  Search,
  ArrowLeft,
  MapPin,
  CreditCard,
  Calendar,
} from 'lucide-react';

export default function AdminCollectorsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [collectors, setCollectors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login?redirect=/admin/collectors');
      return;
    }
    if (user && user.role === 'ADMIN') {
      loadCollectors();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadCollectors = async () => {
    setLoading(true);
    try {
      const res: any = await authApi.getUsers({ role: 'COLLECTOR', search: search || undefined });
      setCollectors(res.users || []);
    } catch (err: any) {
      console.error('Failed to load collectors:', err);
      toast.error(err.message || 'Failed to load collectors. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-6 pb-12">
      <AdminNav />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#FFFFFF] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#2E7D32]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32]">ADMIN CONSOLE</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#1F2933]">
            COLLECTOR MANAGEMENT
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
            Review collector profiles, location distribution, and payout preferences.
          </p>
        </div>

        <NextLink
          href="/dashboard/admin"
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
        </NextLink>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && loadCollectors()}
          placeholder="Search collectors by name, city, or email..."
          className="input-field w-full pl-10 pr-4 py-2 text-xs font-mono"
        />
      </div>

      <div className="card overflow-x-auto bg-[#EFEDE6] border border-[#FFFFFF]">
        {loading ? (
          <PageLoader label="Loading collectors..." />
        ) : collectors.length === 0 ? (
          <div className="text-center py-12 text-xs font-mono text-[#6B7280]">
            No collectors registered yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-[#F7F5F0] text-[#6B7280] uppercase font-mono text-[10px] border-b border-[#FFFFFF]">
              <tr>
                <th className="px-5 py-3">Collector</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Payment Mode</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FFFFFF]">
              {collectors.map((c) => (
                <tr key={c._id} className="hover:bg-[#FFFFFF]/40 transition-colors">
                  <td className="px-5 py-3.5 text-[#1F2933] font-bold font-mono text-xs">{c.name}</td>
                  <td className="px-5 py-3.5 text-[#4B5563]">
                    <div className="font-mono">{c.email}</div>
                    {c.phone && <div className="text-[10px] text-[#6B7280] font-mono">{c.phone}</div>}
                  </td>
                  <td className="px-5 py-3.5 text-[#4B5563]">
                    {c.address?.city || 'Delhi'}, {c.address?.state || 'Delhi'}
                  </td>
                  <td className="px-5 py-3.5 text-[#1F2933] font-mono text-xs">
                    {c.preferredPaymentMethod || 'UPI'}{' '}
                    <span className="text-[10px] text-[#6B7280]">
                      ({c.paymentDetails?.upiId || c.paymentDetails?.accountNumber || 'Configured'})
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-block px-2 py-0.5 text-[10px] font-mono uppercase border border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF]">
                      {c.accountStatus || 'ACTIVE'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[#6B7280] font-mono text-[11px]">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}