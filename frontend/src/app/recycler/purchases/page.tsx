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
import { toast } from '@/lib/toast';
import { Spinner } from '@/components/ui/Spinner';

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
      toast.error((err as any)?.message || 'Failed to load purchase ledger.');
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
    <div className="w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#FFFFFF] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#2E7D32]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32]">RECYCLER OPERATIONS</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#1F2933]">
            E-WASTE PROCUREMENT LOGS
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
            Certified intake records, physical handover proofs, and procurement audit summaries.
          </p>
        </div>

        <NextLink
          href="/dashboard/recycler"
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </NextLink>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#6B7280]">
            <span>Total Procured Mass</span>
            <PackageCheck className="w-4 h-4 text-[#2E7D32]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#2E7D32]">
            {Math.round(totalVolumePurchased * 10) / 10} kg
          </div>
          <p className="text-[10px] text-[#6B7280] font-mono">Across {completedPurchases.length} completed transactions</p>
        </div>

        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#6B7280]">
            <span>Procurement Capital Settled</span>
            <DollarSign className="w-4 h-4 text-[#1B5E20]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#1F2933]">
            ₹{totalSpend.toLocaleString('en-IN')}
          </div>
          <p className="text-[10px] text-[#6B7280] font-mono">Directly paid to collectors via verified settlement</p>
        </div>

        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#6B7280]">
            <span>In-Flight Intakes</span>
            <Clock className="w-4 h-4 text-yellow-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#E8E5DD]">
            {transactions.filter((t) => t.status !== 'COMPLETED' && t.status !== 'CANCELLED').length} Lots
          </div>
          <p className="text-[10px] text-[#6B7280] font-mono">Scheduled for pickup / QR handover</p>
        </div>
      </div>

      {/* Purchases List */}
      <div className="card overflow-x-auto bg-[#EFEDE6] border border-[#FFFFFF]">
        <div className="p-4 border-b border-[#FFFFFF]">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold">Purchase Intake Ledger</h3>
        </div>

        {loading ? (
          <div className="text-center py-12 text-xs font-mono text-[#6B7280] uppercase tracking-wider">
            <Spinner className="w-5 h-5 mx-auto mb-2 text-[#2E7D32]" />
            Loading purchase ledger...
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-12 text-xs font-mono text-[#6B7280]">
            No transactions available.
          </div>
        ) : (
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-[#F7F5F0] text-[#6B7280] uppercase font-mono text-[10px] border-b border-[#FFFFFF]">
              <tr>
                <th className="px-5 py-3">Transaction</th>
                <th className="px-5 py-3">Material</th>
                <th className="px-5 py-3">Collector</th>
                <th className="px-5 py-3">Weight / Qty</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Handover Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FFFFFF]">
              {transactions.map((t) => (
                <tr key={t._id} className="hover:bg-[#FFFFFF]/40 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-[#1F2933]">{t.transactionNumber}</td>
                  <td className="px-5 py-3.5 text-[#1F2933]">{t.materialName}</td>
                  <td className="px-5 py-3.5 text-[#4B5563]">{t.collectorName}</td>
                  <td className="px-5 py-3.5 text-[#1F2933] font-mono">
                    {t.verification?.actualWeightMeasuredKg || t.agreedWeightOrUnits} {t.unit}
                  </td>
                  <td className="px-5 py-3.5 text-[#2E7D32] font-bold font-mono">
                    ₹{(t.verification?.actualAmountPaid || t.agreedAmount)?.toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] font-mono uppercase border ${
                        t.status === 'COMPLETED'
                          ? 'border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF]'
                          : t.status === 'HANDOVER_VERIFIED'
                          ? 'border-[#1B5E20]/40 text-[#1B5E20] bg-[#FFFFFF]'
                          : 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                      }`}
                    >
                      {t.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <NextLink
                      href={`/transactions/${t._id}`}
                      className="text-[#2E7D32] hover:underline font-mono text-xs inline-flex items-center gap-1"
                    >
                      Inspect Handover →
                    </NextLink>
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