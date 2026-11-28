'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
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
    } catch (err) {
      console.error('Failed to load collectors:', err);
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
          <h1 className="text-3xl font-black text-white">Collector Management</h1>
          <p className="text-sm text-[#A1A1AA]">
            Review collector user profiles, location distribution, and payout preferences.
          </p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && loadCollectors()}
          placeholder="Search collectors by name, city, or email..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#121214] text-white text-xs focus:ring-1 focus:ring-[#C6F432]"
        />
      </div>

      <div className="borderless-card p-6 space-y-4">
        {loading ? (
          <div className="text-center py-8 text-sm text-[#A1A1AA]">Loading collectors...</div>
        ) : collectors.length === 0 ? (
          <div className="text-center py-8 text-sm text-[#A1A1AA]">No collectors found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#19191C] text-[#A1A1AA]">
                  <th className="pb-3 font-medium">Collector</th>
                  <th className="pb-3 font-medium">Contact</th>
                  <th className="pb-3 font-medium">Location</th>
                  <th className="pb-3 font-medium">Payment Mode</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19191C]">
                {collectors.map((c) => (
                  <tr key={c._id} className="hover:bg-[#19191C]/50 transition-colors">
                    <td className="py-3 text-white font-medium">{c.name}</td>
                    <td className="py-3 text-[#A1A1AA]">
                      <div>{c.email}</div>
                      {c.phone && <div className="text-[10px] text-zinc-500">{c.phone}</div>}
                    </td>
                    <td className="py-3 text-[#A1A1AA]">
                      {c.address?.city || 'Delhi'}, {c.address?.state || 'Delhi'}
                    </td>
                    <td className="py-3 text-white">
                      {c.preferredPaymentMethod || 'UPI'}{' '}
                      <span className="text-[10px] text-[#A1A1AA]">
                        ({c.paymentDetails?.upiId || c.paymentDetails?.accountNumber || 'Configured'})
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold text-[10px]">
                        {c.accountStatus || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="py-3 text-[#A1A1AA]">{new Date(c.createdAt).toLocaleDateString()}</td>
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
