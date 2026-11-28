'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import {
  QrCode,
  ArrowLeft,
  ChevronRight,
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
    <div className="w-full space-y-6 py-4 font-mono">
      {/* Header */}
      <div className="border border-[#202620] bg-[#191D19] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <NextLink
            href="/dashboard/collector"
            className="inline-flex items-center gap-1.5 text-xs text-[#A2AAA0] hover:text-[#39FF14] transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Collector Dashboard
          </NextLink>
          <h1 className="text-2xl sm:text-3xl font-black text-[#F4F6F1] uppercase">Transactions & Handovers</h1>
          <p className="text-xs text-[#A2AAA0]">
            View active handover QR codes, track payments, and review completed settlement records.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="border border-[#202620] bg-[#191D19] p-12 text-center text-[#737C73] text-xs">
          Loading transactions...
        </div>
      ) : transactions.length === 0 ? (
        <div className="border border-[#202620] bg-[#191D19] p-12 text-center space-y-4">
          <QrCode className="w-10 h-10 text-[#657D45] mx-auto" />
          <h3 className="text-base font-bold text-[#F4F6F1]">No transactions available.</h3>
          <p className="text-xs text-[#A2AAA0] max-w-sm mx-auto">
            Once you accept an offer on a listing, a transaction is generated here with a cryptographic QR code for physical collection.
          </p>
          <NextLink
            href="/collector/listings"
            className="btn-primary text-xs"
          >
            Go to My Listings
          </NextLink>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((txn) => (
            <div
              key={txn._id}
              className="border border-[#202620] bg-[#191D19] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 text-[10px] uppercase font-bold border ${
                      txn.status === 'COMPLETED'
                        ? 'bg-[#39FF14]/10 text-[#39FF14] border-[#39FF14]/30'
                        : txn.status === 'HANDOVER_VERIFIED'
                        ? 'bg-[#202620] text-[#A3FF12] border-[#292F29]'
                        : 'bg-[#202620] text-[#A2AAA0] border-[#292F29]'
                    }`}
                  >
                    {txn.status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-[#737C73]">
                    Ref: {txn.transactionNumber}
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#F4F6F1]">{txn.materialName}</h3>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#A2AAA0]">
                  <span>Recycler: <strong className="text-[#F4F6F1]">{txn.recyclerName}</strong></span>
                  <span>Agreed: <strong className="text-[#39FF14]">₹{txn.agreedAmount?.toLocaleString('en-IN')}</strong></span>
                  <span>Quantity: {txn.agreedWeightOrUnits} {txn.unit}</span>
                  <span>Payment: {txn.paymentStatus}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <NextLink
                  href={`/transactions/${txn._id}`}
                  className="btn-primary text-xs flex items-center gap-1.5"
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
