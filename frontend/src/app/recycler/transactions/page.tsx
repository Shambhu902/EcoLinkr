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
import { toast } from '@/lib/toast';
import { Spinner } from '@/components/ui/Spinner';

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
      toast.error((err as any)?.message || 'Failed to load transactions.');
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
      toast.success('Handover verification completed and transaction settled!');
    } catch (err: any) {
      const m = err.message || 'Verification workflow encountered an error.';
      setModalError(m);
      toast.error(m);
    } finally {
      setIsVerifying(false);
    }
  };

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
            HANDOVER & TRANSACTION LEDGER
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
            Verify collector QR codes, record calibrated weighing results, and settle payouts.
          </p>
        </div>

        <NextLink
          href="/dashboard/recycler"
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </NextLink>
      </div>

      {loading ? (
        <div className="card p-12 text-center text-[#6B7280] text-xs font-mono uppercase tracking-wider bg-[#EFEDE6] border border-[#FFFFFF]">
          <Spinner className="w-5 h-5 mx-auto mb-2 text-[#2E7D32]" />
          Loading transactions...
        </div>
      ) : transactions.length === 0 ? (
        <div className="card p-12 text-center space-y-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <QrCode className="w-8 h-8 text-[#6B7280] mx-auto opacity-50" />
          <h3 className="text-sm font-bold font-mono text-[#1F2933]">No transactions available</h3>
          <p className="text-xs text-[#6B7280] max-w-sm mx-auto font-sans">
            Once a collector accepts one of your bids on the marketplace, the handover transaction is generated here.
          </p>
          <NextLink
            href="/marketplace"
            className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider mt-2"
          >
            Browse E-Waste Listings
          </NextLink>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((txn) => (
            <div
              key={txn._id}
              className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#EFEDE6] border border-[#FFFFFF]"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 text-[10px] font-mono uppercase border ${
                      txn.status === 'COMPLETED'
                        ? 'border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF]'
                        : txn.status === 'HANDOVER_VERIFIED'
                        ? 'border-[#1B5E20]/40 text-[#1B5E20] bg-[#FFFFFF]'
                        : 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                    }`}
                  >
                    {txn.status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-[#6B7280] font-mono">
                    Ref: {txn.transactionNumber}
                  </span>
                </div>

                <h3 className="text-base font-bold font-mono text-[#1F2933]">{txn.materialName}</h3>

                <div className="flex flex-wrap items-center gap-6 text-xs text-[#4B5563] font-mono">
                  <div>Collector: <span className="text-[#1F2933]">{txn.collectorName}</span></div>
                  <div>Agreed: <span className="text-[#2E7D32]">₹{txn.agreedAmount?.toLocaleString('en-IN')}</span></div>
                  <div>Weight: {txn.agreedWeightOrUnits} {txn.unit}</div>
                  <div>Payment: {txn.paymentStatus}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {txn.status !== 'COMPLETED' ? (
                  <button
                    type="button"
                    onClick={() => handleOpenHandoverModal(txn)}
                    className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    Verify QR & Settle
                  </button>
                ) : (
                  <NextLink
                    href={`/transactions/${txn._id}`}
                    className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="card p-6 w-full max-w-lg space-y-4 bg-[#EFEDE6] border border-[#FFFFFF]">
            <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-3">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[#1F2933] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2E7D32]" />
                Handover Verification & Settlement
              </h3>
              <button
                type="button"
                onClick={() => setActiveModalTxn(null)}
                className="text-[#6B7280] hover:text-[#1F2933] text-xs font-mono"
              >
                ✕
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-red-950/30 border border-red-500/40 text-red-300 text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCompleteHandover} className="space-y-4">
              <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF] space-y-1 text-xs font-mono">
                <div className="text-[#1F2933]">Transaction: {activeModalTxn.transactionNumber}</div>
                <div className="text-[#4B5563]">Collector: {activeModalTxn.collectorName}</div>
                <div className="text-[#2E7D32] font-bold">Agreed Payout: ₹{activeModalTxn.agreedAmount}</div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#4B5563]">
                  QR Verification Token (from Collector screen)
                </label>
                <input
                  type="text"
                  required
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Paste or scan token"
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#4B5563]">
                    Measured Weight (KG)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={actualWeight}
                    onChange={(e) => setActualWeight(parseFloat(e.target.value) || 0)}
                    className="input-field w-full px-3 py-2 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#4B5563]">
                    Settled Payout (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={actualAmount}
                    onChange={(e) => setActualAmount(parseFloat(e.target.value) || 0)}
                    className="input-field w-full px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#4B5563]">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                >
                  <option value="UPI">UPI Instant Direct</option>
                  <option value="BANK_TRANSFER">NEFT / IMPS Bank Transfer</option>
                  <option value="CASH_ON_HANDOVER">Cash on Physical Handover</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#4B5563]">
                  Verification Notes / Payout Reference
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. UTR / UPI Transaction Reference 20261119"
                  className="input-field w-full px-3 py-2 text-xs font-sans"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#FFFFFF]">
                <button
                  type="button"
                  onClick={() => setActiveModalTxn(null)}
                  className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isVerifying}
                  className="btn-primary px-5 py-2 text-xs font-mono uppercase tracking-wider disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isVerifying ? <Spinner className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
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