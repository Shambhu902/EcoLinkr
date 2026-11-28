'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import {
  DollarSign,
  CreditCard,
  Clock,
  ArrowLeft,
  Leaf,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { PageLoader } from '@/components/ui/Spinner';

export default function CollectorEarningsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/collector/earnings');
      return;
    }
    if (user) {
      loadFinancials();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadFinancials = async () => {
    setLoading(true);
    try {
      const res: any = await marketplaceApi.getTransactions({ collectorId: user?._id });
      setTransactions(res.transactions || []);
    } catch (err) {
      console.error('Failed to load collector financial telemetry:', err);
      toast.error((err as any)?.message || 'Failed to load earnings history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const completedTransactions = transactions.filter((t) => t.status === 'COMPLETED');
  const totalSettledEarnings = completedTransactions.reduce(
    (acc, t) => acc + (t.verification?.actualAmountPaid || t.agreedAmount || 0),
    0
  );

  const pendingTransactions = transactions.filter(
    (t) => t.status !== 'COMPLETED' && t.status !== 'CANCELLED' && t.status !== 'DISPUTED'
  );
  const totalPendingDues = pendingTransactions.reduce((acc, t) => acc + (t.agreedAmount || 0), 0);

  const totalKgDiverted = completedTransactions.reduce(
    (acc, t) => acc + (t.verification?.actualWeightMeasuredKg || t.agreedWeightOrUnits || 0),
    0
  );

  return (
    <div className="w-full space-y-6 py-4 font-mono">
      {/* Header */}
      <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <NextLink
            href="/dashboard/collector"
            className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] hover:text-[#2E7D32] transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Collector Dashboard
          </NextLink>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1F2933] uppercase">Earnings & Settlements</h1>
          <p className="text-xs text-[#4B5563]">
            Track verified recycling payouts, settled balances, and pending handover receipts.
          </p>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6B7280]">
            <span>Total Settled Earnings</span>
            <DollarSign className="w-4 h-4 text-[#2E7D32]" />
          </div>
          <div className="text-3xl font-black text-[#2E7D32]">
            ₹{totalSettledEarnings.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-[#4B5563]">Credited across {completedTransactions.length} completed handovers</p>
        </div>

        <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6B7280]">
            <span>Pending Payout Dues</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black text-[#1F2933]">
            ₹{totalPendingDues.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-[#4B5563]">In {pendingTransactions.length} active transactions</p>
        </div>

        <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6B7280]">
            <span>E-Waste Diverted</span>
            <Leaf className="w-4 h-4 text-[#2E7D32]" />
          </div>
          <div className="text-3xl font-black text-[#1B5E20]">
            {Math.round(totalKgDiverted * 10) / 10} kg
          </div>
          <p className="text-[11px] text-[#4B5563]">Diverted from landfills into authorized dismantling</p>
        </div>
      </div>

      {/* Payment Configuration Info */}
      <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-3">
        <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-2">
          <h3 className="text-xs uppercase font-bold text-[#1F2933] flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#2E7D32]" />
            Settlement Account Destination
          </h3>
          <NextLink
            href="/profile"
            className="text-xs text-[#2E7D32] hover:underline"
          >
            Update in Profile →
          </NextLink>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF]">
            <span className="text-[#6B7280] block text-[10px] uppercase">Channel</span>
            <span className="text-[#1F2933] font-bold">{user?.preferredPaymentMethod || 'UPI (Direct)'}</span>
          </div>
          <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF]">
            <span className="text-[#6B7280] block text-[10px] uppercase">Identifier</span>
            <span className="text-[#1F2933] font-bold">{user?.paymentDetails?.upiId || user?.paymentDetails?.accountNumber || 'Not Configured'}</span>
          </div>
          <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF]">
            <span className="text-[#6B7280] block text-[10px] uppercase">Protocol</span>
            <span className="text-[#2E7D32] font-bold">Instant upon physical QR verification</span>
          </div>
        </div>
      </div>

      {/* Payout History Table */}
      <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-4">
        <h3 className="text-xs uppercase font-bold text-[#1F2933]">Settlement History</h3>

        {loading ? (
          <PageLoader label="Loading settlement history..." />
        ) : completedTransactions.length === 0 ? (
          <div className="text-center py-8 text-xs text-[#4B5563]">
            Your earnings will appear here after completed transactions.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Recycler</th>
                  <th>Material</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {completedTransactions.map((t) => (
                  <tr key={t._id}>
                    <td className="text-[#1F2933] font-bold">{t.transactionNumber}</td>
                    <td className="text-[#4B5563]">{t.recyclerName}</td>
                    <td className="text-[#4B5563]">{t.materialName}</td>
                    <td className="text-[#2E7D32] font-bold">
                      ₹{(t.verification?.actualAmountPaid || t.agreedAmount)?.toLocaleString('en-IN')}
                    </td>
                    <td className="text-[#4B5563]">{t.verification?.paymentMethod || 'UPI'}</td>
                    <td className="text-[#6B7280]">
                      {new Date(t.updatedAt || t.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <span className="badge-neon">
                        SETTLED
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
