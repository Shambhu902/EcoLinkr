'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import {
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ChevronRight,
  DollarSign,
  AlertTriangle,
} from 'lucide-react';

export default function CollectorTransactionsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/collector/transactions');
      return;
    }
    if (user) {
      loadTransactions();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const res: any = await marketplaceApi.getTransactions({ collectorId: user?._id });
      setTransactions(res.transactions || []);
    } catch (err) {
      console.error('Failed to load transactions:', err);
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
            href="/dashboard/collector"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Collector Dashboard
          </NextLink>
          <h1 className="text-3xl font-black text-white">Transactions & Handovers</h1>
          <p className="text-sm text-[#A1A1AA]">
            View active handover QR codes, track payments, and review completed settlement records.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="borderless-card p-12 text-center text-[#A1A1AA] text-sm">
          Loading transactions...
        </div>
      ) : transactions.length === 0 ? (
        <div className="borderless-card p-12 text-center space-y-4">
          <QrCode className="w-10 h-10 text-[#A1A1AA] mx-auto opacity-50" />
          <h3 className="text-base font-bold text-white">No active transactions</h3>
          <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto">
            Once you accept an offer on a listing, a transaction is generated here with a cryptographic QR code for physical collection.
          </p>
          <NextLink
            href="/dashboard/collector"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs"
          >
            Go to My Listings
          </NextLink>
        </div>
      ) : (
        <div className="space-y-4">
          {transactions.map((txn) => (
            <div
              key={txn._id}
              className="borderless-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono uppercase font-bold ${
                      txn.status === 'COMPLETED'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : txn.status === 'HANDOVER_VERIFIED'
                        ? 'bg-cyan-500/10 text-cyan-400'
                        : txn.status === 'RECYCLER_CONFIRMED'
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-[#C6F432]/10 text-[#C6F432]'
                    }`}
                  >
                    {txn.status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-[#A1A1AA] font-mono">
                    Ref: {txn.transactionNumber}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white">{txn.materialName}</h3>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#A1A1AA] font-mono">
                  <span>Recycler: {txn.recyclerName}</span>
                  <span>Agreed: ₹{txn.agreedAmount?.toLocaleString('en-IN')}</span>
                  <span>Quantity: {txn.agreedWeightOrUnits} {txn.unit}</span>
                  <span>Payment: {txn.paymentStatus}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <NextLink
                  href={`/transactions/${txn._id}`}
                  className="px-4 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] text-xs font-semibold hover:bg-[#B5E622] flex items-center gap-1.5 transition-colors"
                >
                  <QrCode className="w-4 h-4" />
                  View QR & Handover
                  <ChevronRight className="w-3.5 h-3.5" />
                </NextLink>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
