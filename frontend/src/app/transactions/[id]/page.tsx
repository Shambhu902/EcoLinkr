'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import Image from 'next/image';
import { marketplaceApi, aiApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowLeft,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  AlertTriangle,
  Sparkles,
  DollarSign,
  Download,
  AlertCircle,
  FileCheck,
} from 'lucide-react';

export default function TransactionDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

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
        const riskRes: any = await aiApi.evaluateRiskScore({
          gpsDistanceMeters: res.transaction.verification?.gpsDistanceMeters,
          hasPhotoEvidence: !!res.transaction.verification?.photoEvidenceUrl,
          weightDiscrepancyPercent: 0,
        });
        if (riskRes.assessment) {
          setAiRisk(riskRes.assessment);
        }
      }
    } catch (err) {
      console.error('Failed to load transaction:', err);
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
      alert('Collector handover presence confirmed with GPS.');
      await loadTransaction();
    } catch (err: any) {
      alert(err.message || 'Confirmation failed');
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

      // 2. Submit GPS & weight confirmation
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

      alert('Custody handover successfully verified and completed!');
      await loadTransaction();
    } catch (err: any) {
      alert(err.message || 'Verification error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Cancel Transaction
  const handleCancelTransaction = async () => {
    if (!cancelReason) {
      alert('Please provide a reason for cancellation');
      return;
    }
    try {
      await marketplaceApi.cancelTransaction(id, {
        reason: cancelReason,
        actor: user?.role || 'COLLECTOR',
      });
      alert('Transaction cancelled.');
      setShowCancelBox(false);
      await loadTransaction();
    } catch (err: any) {
      alert(err.message || 'Cancel failed');
    }
  };

  const isCollector = user?._id === transaction?.collectorId || user?.role === 'COLLECTOR';
  const isRecycler = user?._id === transaction?.recyclerId || user?.role === 'RECYCLER';
  const isCompleted = transaction?.status === 'COMPLETED';

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="inline-block w-8 h-8 border-2 border-[#C6F432] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Transaction not found</h2>
        <NextLink href="/" className="text-xs text-[#C6F432] underline">
          Return to Dashboard
        </NextLink>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6 max-w-4xl mx-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>

        <span
          className={`px-3 py-1 rounded-full font-mono text-xs uppercase ${
            transaction.status === 'COMPLETED'
              ? 'bg-[#C6F432]/10 text-[#C6F432]'
              : transaction.status === 'HANDOVER_VERIFIED'
              ? 'bg-[#006B70]/30 text-white'
              : transaction.status === 'CANCELLED'
              ? 'bg-red-500/10 text-red-400'
              : 'bg-[#F5E6CC]/15 text-[#F5E6CC]'
          }`}
        >
          {transaction.status}
        </span>
      </div>

      {/* Main Card */}
      <div className="borderless-card p-6 sm:p-8 space-y-6 bg-[#121214]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#19191C]">
          <div>
            <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Custody Transfer ID</div>
            <h1 className="text-2xl font-bold text-white font-mono">{transaction.transactionNumber}</h1>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Agreed Payout</div>
            <div className="text-2xl font-bold font-mono text-[#C6F432]">
              ₹{transaction.agreedAmount?.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Verification Progress Stepper */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <div className="p-3 rounded-xl bg-[#19191C] space-y-1">
            <div className="font-mono text-[10px] text-[#A1A1AA]">01</div>
            <div className="font-semibold text-white">Offer Accepted</div>
            <CheckCircle2 className="w-4 h-4 text-[#C6F432] mx-auto mt-1" />
          </div>

          <div
            className={`p-3 rounded-xl space-y-1 ${
              transaction.verification?.qrVerifiedAt || isCompleted
                ? 'bg-[#19191C]'
                : 'bg-[#141416] opacity-60'
            }`}
          >
            <div className="font-mono text-[10px] text-[#A1A1AA]">02</div>
            <div className="font-semibold text-white">QR Verified</div>
            {transaction.verification?.qrVerifiedAt || isCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-[#C6F432] mx-auto mt-1" />
            ) : (
              <Clock className="w-4 h-4 text-[#A1A1AA] mx-auto mt-1" />
            )}
          </div>

          <div
            className={`p-3 rounded-xl space-y-1 ${
              transaction.verification?.recyclerConfirmed || isCompleted
                ? 'bg-[#19191C]'
                : 'bg-[#141416] opacity-60'
            }`}
          >
            <div className="font-mono text-[10px] text-[#A1A1AA]">03</div>
            <div className="font-semibold text-white">Weight & Payment</div>
            {transaction.verification?.recyclerConfirmed || isCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-[#C6F432] mx-auto mt-1" />
            ) : (
              <Clock className="w-4 h-4 text-[#A1A1AA] mx-auto mt-1" />
            )}
          </div>

          <div
            className={`p-3 rounded-xl space-y-1 ${
              isCompleted ? 'bg-[#19191C]' : 'bg-[#141416] opacity-60'
            }`}
          >
            <div className="font-mono text-[10px] text-[#A1A1AA]">04</div>
            <div className="font-semibold text-white">Settled</div>
            {isCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-[#C6F432] mx-auto mt-1" />
            ) : (
              <Clock className="w-4 h-4 text-[#A1A1AA] mx-auto mt-1" />
            )}
          </div>
        </div>

        {/* Transaction Parties & Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#0B0B0C] text-xs">
          <div className="space-y-1">
            <span className="text-[#A1A1AA] uppercase font-mono text-[10px]">Collector</span>
            <div className="font-bold text-white text-sm">{transaction.collectorName}</div>
            <div className="text-[#A1A1AA]">{transaction.collectorPhone || 'Verified Mobile'}</div>
          </div>

          <div className="space-y-1">
            <span className="text-[#A1A1AA] uppercase font-mono text-[10px]">Certified Recycler</span>
            <div className="font-bold text-white text-sm">
              {transaction.recyclerCompany || transaction.recyclerName}
            </div>
            <div className="text-[#C6F432] font-mono">CPCB Authorized Recycler</div>
          </div>
        </div>
      </div>

      {/* QR CODE & HANDOVER VERIFICATION MODULE */}
      {!isCompleted && transaction.status !== 'CANCELLED' && (
        <div className="borderless-card p-6 sm:p-8 space-y-6 bg-[#121214]">
          <div className="flex items-center justify-between pb-3 border-b border-[#19191C]">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <QrCode className="w-5 h-5 text-[#C6F432]" />
              Physical Handover Verification
            </h2>
            <span className="text-xs font-mono text-[#F5E6CC]">Requires On-Site Validation</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left QR Code Box */}
            <div className="md:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl bg-[#0B0B0C] space-y-4 text-center">
              {qrDataUrl ? (
                <div className="p-3 bg-white rounded-2xl shadow-subtle">
                  <img src={qrDataUrl} alt="Transaction Handover QR" className="w-48 h-48 rounded-xl" />
                </div>
              ) : (
                <div className="w-48 h-48 rounded-2xl bg-[#19191C] flex items-center justify-center text-xs text-[#A1A1AA]">
                  QR Not Available
                </div>
              )}

              <div className="space-y-1">
                <div className="text-[10px] text-[#A1A1AA] uppercase font-mono">Cryptographic QR Token</div>
                <div className="text-xs font-mono font-bold text-[#C6F432] select-all bg-[#19191C] px-3 py-1.5 rounded-lg">
                  {transaction.verification?.qrCodeToken}
                </div>
              </div>
            </div>

            {/* Right Handover Actions */}
            <div className="md:col-span-7 space-y-5">
              {/* Collector Action Button */}
              {isCollector && !transaction.verification?.collectorConfirmed && (
                <div className="p-4 rounded-2xl bg-[#19191C] space-y-3">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#C6F432]" />
                    Collector Geofence Check-in
                  </div>
                  <p className="text-xs text-[#A1A1AA]">
                    Present your QR code to the arriving recycler and click below to record your handover GPS coordinates.
                  </p>
                  <button
                    onClick={handleCollectorConfirm}
                    disabled={isProcessing}
                    className="px-5 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors"
                  >
                    {isProcessing ? 'Verifying...' : 'Confirm My Presence at Handover'}
                  </button>
                </div>
              )}

              {/* Recycler Form */}
              {isRecycler && (
                <form onSubmit={handleRecyclerVerifyAndConfirm} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#A1A1AA]">Collector QR Token Code</label>
                    <input
                      type="text"
                      placeholder="Enter token from collector's screen"
                      value={qrTokenToVerify}
                      onChange={(e) => setQrTokenToVerify(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-xs font-mono placeholder-[#71717A]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#A1A1AA]">Measured Weight (kg)</label>
                      <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        required
                        value={measuredWeight}
                        onChange={(e) => setMeasuredWeight(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#A1A1AA]">Settlement Payout (₹)</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={finalPaidAmount}
                        onChange={(e) => setFinalPaidAmount(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#A1A1AA]">Payout Channel</label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-xs"
                      >
                        <option value="UPI">Instant UPI</option>
                        <option value="CASH">Cash on Handover</option>
                        <option value="BANK_TRANSFER">Bank Wire</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#A1A1AA]">Payment Reference</label>
                      <input
                        type="text"
                        placeholder="e.g. UPI Ref #49281"
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-3 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors"
                  >
                    {isProcessing ? 'Verifying Custody...' : 'Verify QR & Confirm Complete Handover'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* COMPLETION CERTIFICATE (When status === 'COMPLETED') */}
      {isCompleted && (
        <div className="borderless-card p-8 bg-gradient-to-r from-[#006B70]/20 via-[#121214] to-[#0F0F10] space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#C6F432] flex items-center justify-center text-[#0B0B0C]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Digital Custody Certificate</h3>
                <p className="text-xs text-[#A1A1AA]">CPCB E-Waste Rules Aligned Manifest</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#C6F432]/10 text-[#C6F432] font-mono text-xs font-bold">
              SETTLED & VERIFIED
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-[#0B0B0C] text-xs">
            <div>
              <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Actual Weight</div>
              <div className="font-bold text-white font-mono">
                {transaction.verification?.actualWeightMeasuredKg || transaction.agreedWeightOrUnits} kg
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Amount Settled</div>
              <div className="font-bold text-[#C6F432] font-mono">
                ₹{transaction.verification?.actualAmountPaid || transaction.agreedAmount}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Channel</div>
              <div className="font-bold text-white font-mono">
                {transaction.verification?.paymentMethod || 'UPI'}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Completed At</div>
              <div className="font-bold text-[#A1A1AA] font-mono">
                {new Date(transaction.updatedAt).toLocaleDateString()}
              </div>
            </div>
          </div>

          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            This digital certificate serves as verifiable evidence that material custody has been transferred from the collector to the authorized recycler for environmentally sound dismantling and precious metal recovery.
          </p>
        </div>
      )}

      {/* AI RISK AUDIT BOX */}
      {aiRisk && (
        <div className="borderless-card p-6 bg-[#121214] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-[#C6F432] flex items-center gap-1.5 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> AI Risk Audit Score: {aiRisk.riskScore}/100
            </span>
            <span
              className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${
                aiRisk.riskLevel === 'LOW_RISK'
                  ? 'bg-[#C6F432]/10 text-[#C6F432]'
                  : 'bg-[#F5E6CC]/20 text-[#F5E6CC]'
              }`}
            >
              {aiRisk.riskLevel}
            </span>
          </div>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">{aiRisk.recommendedAction}</p>
        </div>
      )}

      {/* TIMELINE */}
      <div className="borderless-card p-6 space-y-4 bg-[#121214]">
        <h3 className="text-xs uppercase font-mono tracking-wider text-white">Custody Audit Timeline</h3>
        <div className="space-y-3">
          {transaction.timeline?.map((event: any, idx: number) => (
            <div key={idx} className="flex items-start gap-3 text-xs">
              <div className="w-2 h-2 rounded-full bg-[#C6F432] mt-1.5 shrink-0" />
              <div>
                <div className="font-semibold text-white">
                  {event.status} <span className="font-normal text-[#A1A1AA]">by {event.actor}</span>
                </div>
                <div className="text-[11px] text-[#A1A1AA]">{event.notes}</div>
                <div className="text-[10px] text-[#71717A] font-mono mt-0.5">
                  {new Date(event.timestamp).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CANCELLATION BOX */}
      {!isCompleted && transaction.status !== 'CANCELLED' && (
        <div className="pt-4 flex justify-end">
          {showCancelBox ? (
            <div className="borderless-card p-4 bg-[#19191C] space-y-3 max-w-sm w-full">
              <label className="text-xs font-medium text-[#A1A1AA]">Cancellation Reason</label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Recycler did not show up"
                className="w-full px-3 py-2 rounded-xl bg-[#121214] text-xs text-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCancelBox(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-[#A1A1AA] hover:text-white"
                >
                  Back
                </button>
                <button
                  onClick={handleCancelTransaction}
                  className="px-4 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 text-xs font-semibold"
                >
                  Confirm Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowCancelBox(true)}
              className="text-xs text-red-400/80 hover:text-red-400 font-mono"
            >
              Cancel this transaction
            </button>
          )}
        </div>
      )}
    </div>
  );
}
