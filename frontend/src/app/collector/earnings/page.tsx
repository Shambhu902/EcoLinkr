'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi, authApi } from '@/lib/api';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Building2,
  Calendar,
  Leaf,
} from 'lucide-react';

export default function CollectorEarningsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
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
      const [txnRes, payRes]: any = await Promise.all([
        marketplaceApi.getTransactions({ collectorId: user?._id }).catch(() => ({ transactions: [] })),
        marketplaceApi.getPayments({ collectorId: user?._id }).catch(() => ({ payments: [] })),
      ]);

      setTransactions(txnRes.transactions || []);
      setPayments(payRes.payments || []);
    } catch (err) {
      console.error('Failed to load collector financial telemetry:', err);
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
    <div className="space-y-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <NextLink
            href="/dashboard/collector"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Collector Dashboard
          </NextLink>
          <h1 className="text-3xl font-black text-white">Earnings & Payouts</h1>
          <p className="text-sm text-[#A1A1AA]">
            Track settled recycling revenue, verified payment receipts, and pending payout dues.
          </p>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="borderless-card p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
            <span>Total Settled Earnings</span>
            <DollarSign className="w-4 h-4 text-[#C6F432]" />
          </div>
          <div className="text-3xl font-black text-[#C6F432]">
            ₹{totalSettledEarnings.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-[#A1A1AA]">Credited across {completedTransactions.length} completed transactions</p>
        </div>

        <div className="borderless-card p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
            <span>Pending Payout Dues</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black text-white">
            ₹{totalPendingDues.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-[#A1A1AA]">In {pendingTransactions.length} ongoing handover verifications</p>
        </div>

        <div className="borderless-card p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
            <span>E-Waste Diverted</span>
            <Leaf className="w-4 h-4 text-[#006B70]" />
          </div>
          <div className="text-3xl font-black text-[#F5E6CC]">
            {Math.round(totalKgDiverted * 10) / 10} kg
          </div>
          <p className="text-[11px] text-[#A1A1AA]">Diverted from illegal landfills into certified recycling</p>
        </div>
      </div>

      {/* Payment Configuration Info */}
      <div className="borderless-card p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#C6F432]" />
            Payout Account Destination
          </h3>
          <NextLink
            href="/profile"
            className="text-xs font-mono text-[#C6F432] hover:underline"
          >
            Update in Profile →
          </NextLink>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono text-[#A1A1AA]">
          <div className="p-3 rounded-xl bg-[#19191C]">
            <span className="text-white block">Method:</span>
            {user?.preferredPaymentMethod || 'UPI (Direct)'}
          </div>
          <div className="p-3 rounded-xl bg-[#19191C]">
            <span className="text-white block">UPI / Bank Identifier:</span>
            {user?.paymentDetails?.upiId || user?.paymentDetails?.accountNumber || 'rahul@okaxis (Configured)'}
          </div>
          <div className="p-3 rounded-xl bg-[#19191C]">
            <span className="text-white block">Settlement SLA:</span>
            Instant upon physical QR verification
          </div>
        </div>
      </div>

      {/* Payout History Table */}
      <div className="borderless-card p-6 space-y-4">
        <h3 className="text-base font-bold text-white">Settlement History</h3>

        {loading ? (
          <div className="text-center py-8 text-sm text-[#A1A1AA]">Loading payout history...</div>
        ) : completedTransactions.length === 0 ? (
          <div className="text-center py-8 text-sm text-[#A1A1AA]">
            No completed transaction payouts recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#19191C] text-[#A1A1AA]">
                  <th className="pb-3 font-medium">Transaction</th>
                  <th className="pb-3 font-medium">Recycler</th>
                  <th className="pb-3 font-medium">Material</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Method</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19191C]">
                {completedTransactions.map((t) => (
                  <tr key={t._id} className="hover:bg-[#19191C]/50 transition-colors">
                    <td className="py-3 text-white">{t.transactionNumber}</td>
                    <td className="py-3 text-[#A1A1AA]">{t.recyclerName}</td>
                    <td className="py-3 text-[#A1A1AA]">{t.materialName}</td>
                    <td className="py-3 text-[#C6F432] font-bold">
                      ₹{(t.verification?.actualAmountPaid || t.agreedAmount)?.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 text-[#A1A1AA]">{t.verification?.paymentMethod || 'UPI'}</td>
                    <td className="py-3 text-[#A1A1AA]">
                      {new Date(t.updatedAt || t.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold text-[10px]">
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
