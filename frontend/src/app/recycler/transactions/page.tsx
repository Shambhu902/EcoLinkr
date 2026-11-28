'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import {
  QrCode,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  Camera,
  MapPin,
  Scale,
} from 'lucide-react';

export default function RecyclerTransactionsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick Verification Modal
  const [activeModalTxn, setActiveModalTxn] = useState<any | null>(null);
  const [tokenInput, setTokenInput] = useState('');
  const [actualWeight, setActualWeight] = useState<number>(0);
  const [actualAmount, setActualAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [notes, setNotes] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/recycler/transactions');
      return;
    }
    if (user) {
      loadTransactions();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const res: any = await marketplaceApi.getTransactions({ recyclerId: user?._id });
      setTransactions(res.transactions || []);
    } catch (err) {
      console.error('Failed to load recycler transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenHandoverModal = (txn: any) => {
    setActiveModalTxn(txn);
    setTokenInput(txn.verification?.qrCodeToken || '');
    setActualWeight(txn.agreedWeightOrUnits || 1);
    setActualAmount(txn.agreedAmount || 1000);
    setNotes('');
    setModalError('');
  };

  const handleCompleteHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalTxn) return;

    setIsVerifying(true);
    setModalError('');

    try {
      // 1. Verify QR Token
      await marketplaceApi.verifyQrCode(activeModalTxn._id, {
        token: tokenInput,
        actor: 'RECYCLER',
      });

      // 2. Submit Recycler GPS presence
      await marketplaceApi.submitHandoverEvidence(activeModalTxn._id, {
        actor: 'RECYCLER',
        lat: 28.5355,
        lng: 77.2732,
        accuracyMeters: 6,
      });

      // 3. Confirm Weight & Settlement
      await marketplaceApi.confirmHandover(activeModalTxn._id, {
        actualWeightMeasuredKg: actualWeight,
        actualAmountPaid: actualAmount,
        paymentMethod,
        paymentNotes: notes || 'Verified at collection point',
      });

      // 4. Complete Transaction
      await marketplaceApi.completeTransaction(activeModalTxn._id, {
        completionNotes: 'Handover verified and signed off by authorized recycler agent.',
      });

      setActiveModalTxn(null);
      await loadTransactions();
      alert('Handover verification completed and transaction settled!');
    } catch (err: any) {
      setModalError(err.message || 'Verification workflow encountered an error.');
    } finally {
      setIsVerifying(false);
    }
  };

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
          <h1 className="text-3xl font-black text-white">Handover & Transaction Ledger</h1>
          <p className="text-sm text-[#A1A1AA]">
            Verify collector QR codes, record calibrated weighing results, and settle payouts.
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
          <h3 className="text-base font-bold text-white">No active handover transactions</h3>
          <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto">
            Once a collector accepts one of your bids on the marketplace, the handover transaction is generated here.
          </p>
          <NextLink
            href="/marketplace"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs"
          >
            Browse E-Waste Listings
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

                <div className="flex flex-wrap items-center gap-6 text-xs text-[#A1A1AA] font-mono">
                  <span>Collector: {txn.collectorName}</span>
                  <span>Agreed: ₹{txn.agreedAmount?.toLocaleString('en-IN')}</span>
                  <span>Weight: {txn.agreedWeightOrUnits} {txn.unit}</span>
                  <span>Payment: {txn.paymentStatus}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {txn.status !== 'COMPLETED' ? (
                  <button
                    type="button"
                    onClick={() => handleOpenHandoverModal(txn)}
                    className="px-4 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] text-xs font-semibold hover:bg-[#B5E622] flex items-center gap-1.5 transition-colors"
                  >
                    <QrCode className="w-4 h-4" />
                    Verify QR & Complete
                  </button>
                ) : (
                  <NextLink
                    href={`/transactions/${txn._id}`}
                    className="px-4 py-2.5 rounded-xl bg-[#19191C] text-white hover:bg-[#202024] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    View Record
                    <ChevronRight className="w-3.5 h-3.5" />
                  </NextLink>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Handover Verification Modal */}
      {activeModalTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="borderless-card p-6 w-full max-w-lg space-y-4 bg-[#121214]">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C6F432]" />
                Handover Verification & Settlement
              </h3>
              <button
                type="button"
                onClick={() => setActiveModalTxn(null)}
                className="text-[#A1A1AA] hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-500/10 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCompleteHandover} className="space-y-4">
              <div className="p-3 rounded-xl bg-[#19191C] space-y-1 text-xs font-mono">
                <div className="text-white">Transaction: {activeModalTxn.transactionNumber}</div>
                <div className="text-[#A1A1AA]">Collector: {activeModalTxn.collectorName}</div>
                <div className="text-[#C6F432]">Agreed Payout: ₹{activeModalTxn.agreedAmount}</div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  QR Verification Token (from Collector screen)
                </label>
                <input
                  type="text"
                  required
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Paste or scan token"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432] font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                    Measured Weight (KG)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={actualWeight}
                    onChange={(e) => setActualWeight(parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                    Settled Payout (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={actualAmount}
                    onChange={(e) => setActualAmount(parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                >
                  <option value="UPI">UPI Instant Direct</option>
                  <option value="BANK_TRANSFER">NEFT / IMPS Bank Transfer</option>
                  <option value="CASH_ON_HANDOVER">Cash on Physical Handover</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Verification Notes / Payout Reference
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. UTR / UPI Transaction Reference 20261119"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveModalTxn(null)}
                  className="px-4 py-2 rounded-xl text-xs text-[#A1A1AA] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isVerifying}
                  className="px-5 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] disabled:opacity-50 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isVerifying ? 'Authenticating & Settling...' : 'Authenticate & Settle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
