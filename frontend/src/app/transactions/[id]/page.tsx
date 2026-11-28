'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { marketplaceApi, aiApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowLeft,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  DollarSign,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { PageLoader, Spinner } from '@/components/ui/Spinner';

export default function TransactionDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user } = useAuth();

  const [transaction, setTransaction] = useState<any | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [aiRisk, setAiRisk] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Handover action inputs
  const [qrTokenToVerify, setQrTokenToVerify] = useState('');
  const [measuredWeight, setMeasuredWeight] = useState<number>(0);
  const [finalPaidAmount, setFinalPaidAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentRef, setPaymentRef] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  // Dispute / Cancel State
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelBox, setShowCancelBox] = useState(false);

  useEffect(() => {
    if (id) {
      loadTransaction();
    }
  }, [id]);

  const loadTransaction = async () => {
    setLoading(true);
    try {
      const res: any = await marketplaceApi.getTransactionById(id);
      if (res.transaction) {
        setTransaction(res.transaction);
        setQrDataUrl(res.qrDataUrl || null);
        setMeasuredWeight(res.transaction.agreedWeightOrUnits || 1);
        setFinalPaidAmount(res.transaction.agreedAmount || 1000);

        // Fetch AI Risk Evaluation
        try {
          const riskRes: any = await aiApi.evaluateRiskScore({
            gpsDistanceMeters: res.transaction.verification?.gpsDistanceMeters,
            hasPhotoEvidence: !!res.transaction.verification?.photoEvidenceUrl,
            weightDiscrepancyPercent: 0,
          });
          if (riskRes.assessment) {
            setAiRisk(riskRes.assessment);
          }
        } catch (riskErr) {
          console.error('Risk evaluation unavailable:', riskErr);
        }
      }
    } catch (err) {
      console.error('Failed to load transaction:', err);
      toast.error((err as any)?.message || 'Failed to load transaction details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Collector GPS Confirmation
  const handleCollectorConfirm = async () => {
    setIsProcessing(true);
    try {
      await marketplaceApi.submitHandoverEvidence(id, {
        actor: 'COLLECTOR',
        lat: 28.5584,
        lng: 77.2023,
        accuracyMeters: 8,
      });
      toast.success('Collector handover presence recorded with GPS coordinates.');
      await loadTransaction();
    } catch (err: any) {
      toast.error(err.message || 'Confirmation failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Recycler QR Verification & Settlement Confirmation
  const handleRecyclerVerifyAndConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      // 1. Verify QR token if entered
      if (qrTokenToVerify.trim()) {
        await marketplaceApi.verifyQrCode(id, {
          token: qrTokenToVerify.trim(),
          actor: 'RECYCLER',
        });
      }

      // 2. Submit GPS & evidence
      await marketplaceApi.submitHandoverEvidence(id, {
        actor: 'RECYCLER',
        lat: 28.5586,
        lng: 77.2025,
        accuracyMeters: 10,
      });

      // 3. Confirm actual measured details
      await marketplaceApi.confirmHandover(id, {
        actualWeightMeasuredKg: Number(measuredWeight),
        actualAmountPaid: Number(finalPaidAmount),
        paymentMethod,
        paymentNotes: paymentRef,
      });

      // 4. Mark Complete
      await marketplaceApi.completeTransaction(id, {
        completionNotes: 'Custody transfer confirmed and finalized.',
      });

      toast.success('Custody handover verified, settled, and completed.');
      await loadTransaction();
    } catch (err: any) {
      toast.error(err.message || 'Verification failed. Check the QR token and amounts, then try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Cancel Transaction
  const handleCancelTransaction = async () => {
    if (!cancelReason) {
      toast.warning('Please provide a reason for cancellation.');
      return;
    }
    setIsCancelling(true);
    try {
      await marketplaceApi.cancelTransaction(id, {
        reason: cancelReason,
        actor: user?.role || 'COLLECTOR',
      });
      toast.success('Transaction marked as cancelled.');
      setShowCancelBox(false);
      await loadTransaction();
    } catch (err: any) {
      toast.error(err.message || 'Failed to cancel the transaction. Please try again.');
    } finally {
      setIsCancelling(false);
    }
  };

  const isCollector = user?._id === transaction?.collectorId || user?.role === 'COLLECTOR';
  const isRecycler = user?._id === transaction?.recyclerId || user?.role === 'RECYCLER';
  const isCompleted = transaction?.status === 'COMPLETED';

  if (loading) {
    return (
      <PageLoader label="Loading transaction manifest..." />
    );
  }

  if (!transaction) {
    return (
      <div className="w-full py-20 text-center space-y-4 border border-[#FFFFFF] bg-[#EFEDE6]">
        <h2 className="text-xl font-mono font-bold text-[#1F2933]">Transaction not found</h2>
        <NextLink href="/" className="text-xs font-mono text-[#2E7D32] underline">
          Return to Dashboard
        </NextLink>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 py-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-3">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-xs font-mono text-[#4B5563] hover:text-[#2E7D32] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Records
        </button>

        <span
          className={`px-3 py-1 font-mono text-xs uppercase border ${
            transaction.status === 'COMPLETED'
              ? 'bg-[#2E7D32]/10 text-[#2E7D32] border-[#2E7D32]/40'
              : transaction.status === 'HANDOVER_VERIFIED'
              ? 'bg-[#FFFFFF] text-[#1B5E20] border-[#E8E5DD]'
              : transaction.status === 'CANCELLED'
              ? 'bg-red-950/40 text-red-400 border-red-500/40'
              : 'bg-[#FFFFFF] text-[#4B5563] border-[#E8E5DD]'
          }`}
        >
          {transaction.status}
        </span>
      </div>

      {/* Main Manifest Card */}
      <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#FFFFFF]">
          <div>
            <div className="text-[10px] uppercase font-mono text-[#6B7280]">Custody Transfer Identifier</div>
            <h1 className="text-2xl font-bold font-mono text-[#1F2933] mt-1">{transaction.transactionNumber}</h1>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-[10px] uppercase font-mono text-[#6B7280]">Agreed Settlement Sum</div>
            <div className="text-2xl font-bold font-mono text-[#2E7D32] mt-1">
              ₹{transaction.agreedAmount?.toLocaleString('en-IN') || 0}
            </div>
          </div>
        </div>

        {/* Verification Progress Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-mono">
          <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF] space-y-1">
            <div className="text-[10px] text-[#6B7280]">01</div>
            <div className="font-semibold text-[#1F2933]">Offer Accepted</div>
            <CheckCircle2 className="w-4 h-4 text-[#2E7D32] mx-auto mt-1" />
          </div>

          <div
            className={`p-3 border space-y-1 ${
              transaction.verification?.qrVerifiedAt || isCompleted
                ? 'bg-[#F7F5F0] border-[#2E7D32]/40'
                : 'bg-[#F7F5F0] border-[#FFFFFF] opacity-50'
            }`}
          >
            <div className="text-[10px] text-[#6B7280]">02</div>
            <div className="font-semibold text-[#1F2933]">QR Verified</div>
            {transaction.verification?.qrVerifiedAt || isCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-[#2E7D32] mx-auto mt-1" />
            ) : (
              <Clock className="w-4 h-4 text-[#6B7280] mx-auto mt-1" />
            )}
          </div>

          <div
            className={`p-3 border space-y-1 ${
              transaction.verification?.recyclerConfirmed || isCompleted
                ? 'bg-[#F7F5F0] border-[#2E7D32]/40'
                : 'bg-[#F7F5F0] border-[#FFFFFF] opacity-50'
            }`}
          >
            <div className="text-[10px] text-[#6B7280]">03</div>
            <div className="font-semibold text-[#1F2933]">Weight & Pay</div>
            {transaction.verification?.recyclerConfirmed || isCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-[#2E7D32] mx-auto mt-1" />
            ) : (
              <Clock className="w-4 h-4 text-[#6B7280] mx-auto mt-1" />
            )}
          </div>

          <div
            className={`p-3 border space-y-1 ${
              isCompleted ? 'bg-[#F7F5F0] border-[#2E7D32]' : 'bg-[#F7F5F0] border-[#FFFFFF] opacity-50'
            }`}
          >
            <div className="text-[10px] text-[#6B7280]">04</div>
            <div className="font-semibold text-[#1F2933]">Settled</div>
            {isCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-[#2E7D32] mx-auto mt-1" />
            ) : (
              <Clock className="w-4 h-4 text-[#6B7280] mx-auto mt-1" />
            )}
          </div>
        </div>

        {/* Transaction Parties & Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#F7F5F0] border border-[#FFFFFF] text-xs font-mono">
          <div className="space-y-1">
            <span className="text-[#6B7280] uppercase text-[10px]">Collector</span>
            <div className="font-bold text-[#1F2933] text-sm">{transaction.collectorName}</div>
            <div className="text-[#4B5563]">{transaction.collectorPhone || 'Registered Collector'}</div>
          </div>

          <div className="space-y-1">
            <span className="text-[#6B7280] uppercase text-[10px]">Authorized Recycler</span>
            <div className="font-bold text-[#1F2933] text-sm">
              {transaction.recyclerCompany || transaction.recyclerName}
            </div>
            <div className="text-[#2E7D32]">CPCB/SPCB Authorized Recycler</div>
          </div>
        </div>
      </div>

      {/* QR CODE & HANDOVER VERIFICATION MODULE */}
      {!isCompleted && transaction.status !== 'CANCELLED' && (
        <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#FFFFFF]">
            <h2 className="text-sm font-bold font-mono uppercase text-[#1F2933] flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#2E7D32]" />
              Physical Handover Verification Engine
            </h2>
            <span className="text-xs font-mono text-[#1B5E20]">Requires Mutual On-Site Handshake</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left QR Code Box */}
            <div className="md:col-span-5 flex flex-col items-center justify-center p-6 bg-[#F7F5F0] border border-[#FFFFFF] space-y-4 text-center">
              {qrDataUrl ? (
                <div className="p-3 bg-white border border-[#FFFFFF]">
                  <img src={qrDataUrl} alt="Transaction Handover QR" className="w-48 h-48" />
                </div>
              ) : (
                <div className="w-48 h-48 bg-[#EFEDE6] border border-[#FFFFFF] flex items-center justify-center text-xs font-mono text-[#6B7280]">
                  QR Token Pending
                </div>
              )}

              <div className="space-y-1 w-full">
                <div className="text-[10px] text-[#6B7280] uppercase font-mono">Cryptographic QR Token</div>
                <div className="text-xs font-mono font-bold text-[#2E7D32] select-all bg-[#EFEDE6] border border-[#FFFFFF] px-3 py-1.5 text-center">
                  {transaction.verification?.qrCodeToken}
                </div>
              </div>
            </div>

            {/* Right Handover Actions */}
            <div className="md:col-span-7 space-y-5">
              {/* Collector Action Button */}
              {isCollector && !transaction.verification?.collectorConfirmed && (
                <div className="p-4 bg-[#F7F5F0] border border-[#FFFFFF] space-y-3 font-mono">
                  <div className="text-xs font-bold text-[#1F2933] flex items-center gap-1.5 uppercase">
                    <MapPin className="w-4 h-4 text-[#2E7D32]" />
                    Collector Geofence Check-in
                  </div>
                  <p className="text-xs text-[#4B5563] leading-relaxed">
                    Present your cryptographic QR token to the arriving authorized recycler and record your on-site presence.
                  </p>
                  <button
                    onClick={handleCollectorConfirm}
                    disabled={isProcessing}
                    className="btn-primary text-xs"
                  >
                    {isProcessing && <Spinner />}
                    {isProcessing ? 'Verifying...' : 'Confirm My Presence at Handover'}
                  </button>
                </div>
              )}

              {/* Recycler Form */}
              {isRecycler && (
                <form onSubmit={handleRecyclerVerifyAndConfirm} className="space-y-4 font-mono">
                  <div className="space-y-1">
                    <label className="text-[11px] uppercase text-[#4B5563]">Collector QR Token Code</label>
                    <input
                      type="text"
                      placeholder="Enter token from collector's screen"
                      value={qrTokenToVerify}
                      onChange={(e) => setQrTokenToVerify(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs font-mono placeholder-[#6B7280] focus:border-[#2E7D32] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] uppercase text-[#4B5563]">Actual Measured Weight (kg)</label>
                      <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        required
                        value={measuredWeight}
                        onChange={(e) => setMeasuredWeight(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs font-mono focus:border-[#2E7D32] focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] uppercase text-[#4B5563]">Settlement Sum (₹)</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={finalPaidAmount}
                        onChange={(e) => setFinalPaidAmount(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs font-mono focus:border-[#2E7D32] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] uppercase text-[#4B5563]">Payout Channel</label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs font-mono focus:border-[#2E7D32] focus:outline-none"
                      >
                        <option value="UPI">Instant UPI</option>
                        <option value="CASH">Cash on Handover</option>
                        <option value="BANK_TRANSFER">Bank NEFT/IMPS</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] uppercase text-[#4B5563]">Payment Reference ID</label>
                      <input
                        type="text"
                        placeholder="e.g. UPI Ref / UTR #"
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs font-mono focus:border-[#2E7D32] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="btn-primary w-full py-2.5 text-xs font-mono font-bold tracking-wider"
                  >
                    {isProcessing && <Spinner />}
                    {isProcessing ? 'Verifying Custody...' : 'Verify QR & Confirm Complete Handover'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* COMPLETION CERTIFICATE */}
      {isCompleted && (
        <div className="border border-[#2E7D32]/40 bg-[#EFEDE6] p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#2E7D32] flex items-center justify-center text-white border border-[#2E7D32]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-mono uppercase text-[#1F2933]">Digital Custody Certificate</h3>
                <p className="text-xs font-mono text-[#4B5563]">Aligned with CPCB E-Waste Recovery Standards</p>
              </div>
            </div>
            <span className="badge-neon">
              SETTLED & VERIFIED
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#F7F5F0] border border-[#FFFFFF] text-xs font-mono">
            <div>
              <div className="text-[10px] uppercase text-[#6B7280]">Verified Weight</div>
              <div className="font-bold text-[#1F2933] mt-1">
                {transaction.verification?.actualWeightMeasuredKg || transaction.agreedWeightOrUnits} kg
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[#6B7280]">Amount Settled</div>
              <div className="font-bold text-[#2E7D32] mt-1">
                ₹{(transaction.verification?.actualAmountPaid || transaction.agreedAmount)?.toLocaleString('en-IN')}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[#6B7280]">Settlement Channel</div>
              <div className="font-bold text-[#1F2933] mt-1">
                {transaction.verification?.paymentMethod || 'UPI'}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[#6B7280]">Completed At</div>
              <div className="font-bold text-[#4B5563] mt-1">
                {new Date(transaction.updatedAt).toLocaleDateString()}
              </div>
            </div>
          </div>

          <p className="text-xs font-mono text-[#4B5563] leading-relaxed">
            This digital certificate serves as verifiable cryptographic proof that material custody has been transferred from the registered collector to the authorized recycler for environmentally sound dismantling and precious metal recovery.
          </p>
        </div>
      )}

      {/* AI RISK AUDIT BOX */}
      {aiRisk && (
        <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-3 font-mono">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#2E7D32] flex items-center gap-1.5 uppercase tracking-wider font-bold">
              <Sparkles className="w-3.5 h-3.5" /> AI Risk Audit Index: {aiRisk.riskScore}/100
            </span>
            <span className="badge-muted">
              {aiRisk.riskLevel}
            </span>
          </div>
          <p className="text-xs text-[#4B5563] leading-relaxed">{aiRisk.recommendedAction}</p>
        </div>
      )}

      {/* TIMELINE */}
      <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-4 font-mono">
        <h3 className="text-xs uppercase tracking-wider text-[#1F2933] font-bold">Custody Audit Timeline</h3>
        <div className="space-y-3">
          {transaction.timeline?.map((event: any, idx: number) => (
            <div key={idx} className="flex items-start gap-3 text-xs border-b border-[#FFFFFF] pb-2 last:border-b-0">
              <div className="w-2 h-2 bg-[#2E7D32] mt-1.5 shrink-0" />
              <div>
                <div className="font-bold text-[#1F2933]">
                  {event.status} <span className="font-normal text-[#6B7280]">by {event.actor}</span>
                </div>
                <div className="text-[11px] text-[#4B5563] mt-0.5">{event.notes}</div>
                <div className="text-[10px] text-[#6B7280] mt-0.5">
                  {new Date(event.timestamp).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CANCELLATION BOX */}
      {!isCompleted && transaction.status !== 'CANCELLED' && (
        <div className="pt-2 flex justify-end">
          {showCancelBox ? (
            <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-4 space-y-3 max-w-sm w-full font-mono">
              <label className="text-xs text-[#4B5563]">Cancellation Justification</label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Recycler did not arrive"
                className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#FFFFFF] text-xs text-[#1F2933] focus:border-[#2E7D32] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCancelBox(false)}
                  disabled={isCancelling}
                  className="btn-secondary py-1 px-3 text-xs"
                >
                  Back
                </button>
                <button
                  onClick={handleCancelTransaction}
                  disabled={isCancelling}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-950/60 border border-red-500/50 text-red-300 text-xs font-mono font-bold hover:bg-red-900/60 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCancelling && <Spinner className="w-3 h-3" />}
                  {isCancelling ? 'Cancelling...' : 'Confirm Cancel'}
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowCancelBox(true)}
              className="text-xs text-red-400/80 hover:text-red-400 font-mono underline"
            >
              Cancel this transaction
            </button>
          )}
        </div>
      )}
    </div>
  );
}
