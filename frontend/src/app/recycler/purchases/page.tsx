'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import {
  ShoppingBag,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ChevronRight,
  Download,
  Calendar,
  DollarSign,
  PackageCheck,
} from 'lucide-react';

export default function RecyclerPurchasesPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/recycler/purchases');
      return;
    }
    if (user) {
      loadPurchases();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadPurchases = async () => {
    setLoading(true);
    try {
      const res: any = await marketplaceApi.getTransactions({ recyclerId: user?._id });
      setTransactions(res.transactions || []);
    } catch (err) {
      console.error('Failed to load purchases:', err);
    } finally {
      setLoading(false);
    }
  };

  const completedPurchases = transactions.filter((t) => t.status === 'COMPLETED');
  const totalVolumePurchased = completedPurchases.reduce(
    (acc, t) => acc + (t.verification?.actualWeightMeasuredKg || t.agreedWeightOrUnits || 0),
    0
  );
  const totalSpend = completedPurchases.reduce(
    (acc, t) => acc + (t.verification?.actualAmountPaid || t.agreedAmount || 0),
    0
  );

  return (
    <div className="space-y-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <NextLink
            href="/dashboard/recycler"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Recycler Dashboard
          </NextLink>
          <h1 className="text-3xl font-black text-white">E-Waste Purchases</h1>
          <p className="text-sm text-[#A1A1AA]">
            Certified intake records, physical handover proofs, and procurement audit summaries.
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="borderless-card p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
            <span>Total Procured Volume</span>
            <PackageCheck className="w-4 h-4 text-[#C6F432]" />
          </div>
          <div className="text-3xl font-black text-[#C6F432]">
            {Math.round(totalVolumePurchased * 10) / 10} kg
          </div>
          <p className="text-[11px] text-[#A1A1AA]">Across {completedPurchases.length} completed transactions</p>
        </div>

        <div className="borderless-card p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
            <span>Procurement Capital Deployed</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white">
            ₹{totalSpend.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-[#A1A1AA]">Directly paid to collectors via verified settlement</p>
        </div>

        <div className="borderless-card p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
            <span>In-Flight Intakes</span>
            <Clock className="w-4 h-4 text-[#F5E6CC]" />
          </div>
          <div className="text-3xl font-black text-[#F5E6CC]">
            {transactions.filter((t) => t.status !== 'COMPLETED' && t.status !== 'CANCELLED').length} Lots
          </div>
          <p className="text-[11px] text-[#A1A1AA]">Scheduled for pickup / QR handover</p>
        </div>
      </div>

      {/* Purchases List */}
      <div className="borderless-card p-6 space-y-4">
        <h3 className="text-base font-bold text-white">Purchase Intake Ledger</h3>

        {loading ? (
          <div className="text-center py-8 text-sm text-[#A1A1AA]">Loading purchase ledger...</div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-8 text-sm text-[#A1A1AA]">
            No procurement transactions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#19191C] text-[#A1A1AA]">
                  <th className="pb-3 font-medium">Transaction</th>
                  <th className="pb-3 font-medium">Material</th>
                  <th className="pb-3 font-medium">Collector</th>
                  <th className="pb-3 font-medium">Weight / Qty</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Handover Status</th>
                  <th className="pb-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19191C]">
                {transactions.map((t) => (
                  <tr key={t._id} className="hover:bg-[#19191C]/50 transition-colors">
                    <td className="py-3 text-white">{t.transactionNumber}</td>
                    <td className="py-3 text-[#A1A1AA]">{t.materialName}</td>
                    <td className="py-3 text-[#A1A1AA]">{t.collectorName}</td>
                    <td className="py-3 text-white">
                      {t.verification?.actualWeightMeasuredKg || t.agreedWeightOrUnits} {t.unit}
                    </td>
                    <td className="py-3 text-[#C6F432] font-bold">
                      ₹{(t.verification?.actualAmountPaid || t.agreedAmount)?.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          t.status === 'COMPLETED'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : t.status === 'HANDOVER_VERIFIED'
                            ? 'bg-cyan-500/10 text-cyan-400'
                            : 'bg-amber-500/10 text-amber-400'
                        }`}
                      >
                        {t.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3">
                      <NextLink
                        href={`/transactions/${t._id}`}
                        className="text-[#C6F432] hover:underline inline-flex items-center gap-1"
                      >
                        Inspect Handover →
                      </NextLink>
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
