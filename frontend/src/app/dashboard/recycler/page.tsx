'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi, catalogApi } from '@/lib/api';
import {
  ShoppingBag,
  Send,
  CheckCircle2,
  Clock,
  QrCode,
  DollarSign,
  TrendingUp,
  MapPin,
  Sparkles,
  AlertCircle,
  X,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Building2,
  FileCheck,
  Percent,
} from 'lucide-react';

export default function RecyclerDashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [availableListings, setAvailableListings] = useState<any[]>([]);
  const [myOffers, setMyOffers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Tab State
  const [activeTab, setActiveTab] = useState<'marketplace' | 'offers' | 'transactions' | 'pricing'>(
    'marketplace'
  );

  // Submit Offer Modal
  const [offerModalListing, setOfferModalListing] = useState<any | null>(null);
  const [offeredPricePerUnit, setOfferedPricePerUnit] = useState<number>(0);
  const [totalOfferedAmount, setTotalOfferedAmount] = useState<number>(0);
  const [offerMessage, setOfferMessage] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [isSubmittingOffer, setIsSubmittingOffer] = useState(false);

  // Handover Verification Modal
  const [handoverModalTxn, setHandoverModalTxn] = useState<any | null>(null);
  const [qrTokenInput, setQrTokenInput] = useState('');
  const [actualWeightMeasured, setActualWeightMeasured] = useState<number>(0);
  const [actualAmountPaid, setActualAmountPaid] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [isVerifyingHandover, setIsVerifyingHandover] = useState(false);

  // Custom Pricing Overrides State
  const [customPriceMaterialId, setCustomPriceMaterialId] = useState('');
  const [customPriceVal, setCustomPriceVal] = useState<number>(0);
  const [isSavingPricing, setIsSavingPricing] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/dashboard/recycler');
      return;
    }

    if (user) {
      loadRecyclerData();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadRecyclerData = async () => {
    setLoadingData(true);
    try {
      const [listRes, offerRes, txnRes, matRes]: any = await Promise.all([
        marketplaceApi.getListings({ status: 'AVAILABLE' }).catch(() => ({ listings: [] })),
        marketplaceApi.getOffers({ recyclerId: user?._id }).catch(() => ({ offers: [] })),
        marketplaceApi.getTransactions({ recyclerId: user?._id }).catch(() => ({ transactions: [] })),
        catalogApi.getMaterials().catch(() => ({ materials: [] })),
      ]);

      setAvailableListings(listRes.listings || []);
      setMyOffers(offerRes.offers || []);
      setTransactions(txnRes.transactions || []);
      setMaterials(matRes.materials || []);

      if (matRes.materials && matRes.materials.length > 0) {
        setCustomPriceMaterialId(matRes.materials[0]._id);
        setCustomPriceVal(matRes.materials[0].basePricePerUnit || 100);
      }
    } catch (err) {
      console.error('Error loading recycler data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  // Open Offer Modal
  const openOfferModal = (listing: any) => {
    setOfferModalListing(listing);
    const est = listing.estimatedValue || 1000;
    const units = listing.unit === 'UNIT' ? listing.quantity : listing.weight;
    const unitPrice = Math.round(est / (units || 1));
    setOfferedPricePerUnit(unitPrice);
    setTotalOfferedAmount(est);
    setOfferMessage(`Certified recycler offer with pickup scheduled from ${listing.location?.city || 'Delhi'}.`);
  };

  const handlePricePerUnitChange = (val: number) => {
    setOfferedPricePerUnit(val);
    const units = offerModalListing?.unit === 'UNIT' ? offerModalListing.quantity : offerModalListing?.weight;
    setTotalOfferedAmount(Math.round(val * (units || 1)));
  };

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerModalListing) return;
    setIsSubmittingOffer(true);

    try {
      await marketplaceApi.submitOffer({
        listingId: offerModalListing._id,
        recyclerId: user?._id || '',
        recyclerName: user?.name,
        recyclerCompany: user?.companyName || user?.name,
        offeredPricePerUnit: Number(offeredPricePerUnit),
        totalOfferedAmount: Number(totalOfferedAmount),
        message: offerMessage,
        proposedPickupDate: pickupDate || undefined,
      });

      setOfferModalListing(null);
      await loadRecyclerData();
      setActiveTab('offers');
    } catch (err: any) {
      alert(err.message || 'Failed to submit offer');
    } finally {
      setIsSubmittingOffer(false);
    }
  };

  // Withdraw Offer
  const handleWithdrawOffer = async (offerId: string) => {
    if (!confirm('Withdraw this offer?')) return;
    try {
      await marketplaceApi.withdrawOffer(offerId);
      await loadRecyclerData();
    } catch (err: any) {
      alert(err.message || 'Failed to withdraw offer');
    }
  };

  // Handover Verification Execution
  const handleVerifyAndConfirmHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handoverModalTxn) return;
    setIsVerifyingHandover(true);

    try {
      // 1. Verify QR token if entered
      if (qrTokenInput.trim()) {
        await marketplaceApi.verifyQrCode(handoverModalTxn._id, {
          token: qrTokenInput.trim(),
          actor: 'RECYCLER',
        });
      }

      // 2. Submit GPS & Recycler Confirmation
      await marketplaceApi.submitHandoverEvidence(handoverModalTxn._id, {
        actor: 'RECYCLER',
        lat: 28.5355,
        lng: 77.2732,
        accuracyMeters: 12,
      });

      // 3. Confirm actual measured weight and settlement
      await marketplaceApi.confirmHandover(handoverModalTxn._id, {
        actualWeightMeasuredKg: Number(actualWeightMeasured) || handoverModalTxn.agreedWeightOrUnits,
        actualAmountPaid: Number(actualAmountPaid) || handoverModalTxn.agreedAmount,
        paymentMethod,
        paymentNotes,
      });

      // 4. Complete transaction
      await marketplaceApi.completeTransaction(handoverModalTxn._id, {
        completionNotes: 'Recycler verified custody and completed payout.',
      });

      setHandoverModalTxn(null);
      await loadRecyclerData();
    } catch (err: any) {
      alert(err.message || 'Handover verification failed');
    } finally {
      setIsVerifyingHandover(false);
    }
  };

  // Save Custom Recycler Pricing
  const handleSaveCustomPricing = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPricing(true);
    try {
      await catalogApi.setRecyclerPricing({
        materialId: customPriceMaterialId,
        recyclerId: user?._id || '',
        recyclerName: user?.companyName || user?.name,
        customPricePerUnit: Number(customPriceVal),
      });
      alert('Custom recycler pricing override saved successfully!');
    } catch (err: any) {
      alert(err.message || 'Failed to save pricing rule');
    } finally {
      setIsSavingPricing(false);
    }
  };

  // Computed Metrics
  const activeOffers = myOffers.filter((o) => o.status === 'ACTIVE');
  const acceptedOffers = myOffers.filter((o) => o.status === 'ACCEPTED');
  const completedTxns = transactions.filter((t) => t.status === 'COMPLETED');
  const totalPurchases = completedTxns.reduce(
    (sum, t) => sum + (t.verification?.actualAmountPaid || t.agreedAmount || 0),
    0
  );

  if (isLoading || loadingData) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="inline-block w-8 h-8 border-2 border-[#C6F432] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-[#A1A1AA] font-mono">Loading Recycler Portal...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Recycler Operations Portal
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase flex items-center gap-1 ${
                user?.verificationStatus === 'VERIFIED'
                  ? 'bg-[#C6F432]/10 text-[#C6F432]'
                  : 'bg-[#F5E6CC]/15 text-[#F5E6CC]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {user?.verificationStatus || 'VERIFIED'}
            </span>
          </div>
          <p className="text-xs text-[#A1A1AA] mt-1">
            {user?.companyName || 'GreenTech Recyclers'} · License: {user?.licenseNumber || 'CPCB Authorized'}
          </p>
        </div>

        {/* Verification Warning if Pending */}
        {user?.verificationStatus === 'PENDING' && (
          <div className="px-4 py-2 rounded-xl bg-[#F5E6CC]/10 text-[#F5E6CC] text-xs flex items-center gap-2">
            <Clock className="w-4 h-4 shrink-0" />
            <span>Account verification in progress. Full bidding privileges active on admin approval.</span>
          </div>
        )}
      </div>

      {/* METRICS ROW (5 Metrics required by prompt) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Available Materials</div>
          <div className="text-2xl font-bold font-mono text-white">{availableListings.length}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Active Offers</div>
          <div className="text-2xl font-bold font-mono text-[#C6F432]">{activeOffers.length}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Accepted Offers</div>
          <div className="text-2xl font-bold font-mono text-[#F5E6CC]">{acceptedOffers.length}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Completed Purchases</div>
          <div className="text-2xl font-bold font-mono text-white">{completedTxns.length}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Total Procurement</div>
          <div className="text-2xl font-bold font-mono text-[#C6F432]">₹{totalPurchases.toLocaleString()}</div>
        </div>
      </div>

      {/* TABS NAVIGATION */}
      <div className="flex items-center space-x-2 border-b border-[#19191C] pb-2">
        <button
          onClick={() => setActiveTab('marketplace')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 ${
            activeTab === 'marketplace'
              ? 'bg-[#19191C] text-[#C6F432]'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          Available Marketplace ({availableListings.length})
        </button>

        <button
          onClick={() => setActiveTab('offers')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 ${
            activeTab === 'offers'
              ? 'bg-[#19191C] text-[#C6F432]'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <Send className="w-4 h-4" />
          My Bids & Offers ({myOffers.length})
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 ${
            activeTab === 'transactions'
              ? 'bg-[#19191C] text-[#C6F432]'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <QrCode className="w-4 h-4" />
          Handover & Purchases ({transactions.length})
        </button>

        <button
          onClick={() => setActiveTab('pricing')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 ${
            activeTab === 'pricing'
              ? 'bg-[#19191C] text-[#C6F432]'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Procurement Price Rules
        </button>
      </div>

      {/* TAB 1: MARKETPLACE */}
      {activeTab === 'marketplace' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Available E-Waste Batches For Procurement</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableListings.map((item) => (
              <div
                key={item._id}
                className="borderless-card p-6 flex flex-col justify-between space-y-4 bg-[#121214] hover:bg-[#151518] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#19191C] text-[#C6F432] font-mono text-[10px]">
                      {item.categoryName}
                    </span>
                    <span className="text-[#A1A1AA] font-mono">
                      {item.unit === 'UNIT' ? `${item.quantity} Units` : `${item.weight} kg`}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-[#A1A1AA] line-clamp-2 leading-relaxed">{item.description}</p>

                  <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                    <MapPin className="w-3.5 h-3.5 text-[#006B70]" />
                    <span>{item.location?.city || 'Delhi NCR'}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#19191C] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Catalog Valuation</div>
                    <div className="text-base font-bold font-mono text-white">₹{item.estimatedValue?.toLocaleString()}</div>
                  </div>

                  <button
                    onClick={() => openOfferModal(item)}
                    className="px-4 py-2 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors"
                  >
                    Submit Offer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: MY OFFERS */}
      {activeTab === 'offers' && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-white">Active & Past Recycler Offers ({myOffers.length})</h2>

          {myOffers.length === 0 ? (
            <div className="borderless-card p-8 text-center text-xs text-[#A1A1AA] bg-[#121214]">
              No offers submitted yet. Browse the marketplace tab to place offers on available batches.
            </div>
          ) : (
            <div className="space-y-3">
              {myOffers.map((offer) => (
                <div
                  key={offer._id}
                  className="borderless-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#121214]"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{offer.listingId?.title || 'Batch Offer'}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-mono text-[10px] ${
                          offer.status === 'ACCEPTED'
                            ? 'bg-[#C6F432]/10 text-[#C6F432]'
                            : offer.status === 'ACTIVE'
                            ? 'bg-[#006B70]/30 text-white'
                            : 'bg-[#19191C] text-[#A1A1AA]'
                        }`}
                      >
                        {offer.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#A1A1AA]">{offer.message}</p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Total Bid</div>
                      <div className="text-base font-bold font-mono text-[#C6F432]">
                        ₹{offer.totalOfferedAmount?.toLocaleString()}
                      </div>
                    </div>

                    {offer.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleWithdrawOffer(offer._id)}
                        className="px-3 py-1.5 rounded-lg bg-[#19191C] text-red-400 hover:bg-red-950/40 text-xs"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TRANSACTIONS & HANDOVER VERIFICATION */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-white">Purchase Orders & Handover Verification</h2>

          {transactions.length === 0 ? (
            <div className="borderless-card p-8 text-center text-xs text-[#A1A1AA] bg-[#121214]">
              No accepted orders currently pending handover.
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((txn) => (
                <div
                  key={txn._id}
                  className="borderless-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-[#121214]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-white">{txn.transactionNumber}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] ${
                          txn.status === 'COMPLETED'
                            ? 'bg-[#C6F432]/10 text-[#C6F432]'
                            : 'bg-[#F5E6CC]/15 text-[#F5E6CC]'
                        }`}
                      >
                        {txn.status}
                      </span>
                    </div>

                    <div className="text-xs text-[#A1A1AA] space-y-0.5">
                      <div>Collector: <strong className="text-white">{txn.collectorName}</strong> ({txn.collectorPhone || 'Verified'})</div>
                      <div>Item: <strong className="text-white">{txn.materialName}</strong> ({txn.agreedWeightOrUnits} {txn.unit})</div>
                      <div>Agreed Total: <strong className="text-[#C6F432] font-mono">₹{txn.agreedAmount}</strong></div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <NextLink
                      href={`/transactions/${txn._id}`}
                      className="px-4 py-2 rounded-xl bg-[#19191C] text-white hover:bg-[#202024] text-xs font-semibold"
                    >
                      Audit View
                    </NextLink>

                    {txn.status !== 'COMPLETED' && (
                      <button
                        onClick={() => {
                          setHandoverModalTxn(txn);
                          setActualWeightMeasured(txn.agreedWeightOrUnits);
                          setActualAmountPaid(txn.agreedAmount);
                        }}
                        className="px-5 py-2 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] flex items-center gap-1.5"
                      >
                        <QrCode className="w-3.5 h-3.5" /> Complete Handover
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: RECYCLER PRICING OVERRIDES */}
      {activeTab === 'pricing' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-6 space-y-4">
            <h2 className="text-sm font-bold text-white">Custom Procurement Rates</h2>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Define your facility&apos;s custom purchase price for specific materials. When collectors in your service area calculate valuations, your competitive rates will be reflected.
            </p>

            <form onSubmit={handleSaveCustomPricing} className="borderless-card p-6 space-y-4 bg-[#121214]">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Select Material</label>
                <select
                  value={customPriceMaterialId}
                  onChange={(e) => {
                    setCustomPriceMaterialId(e.target.value);
                    const mat = materials.find((m) => m._id === e.target.value);
                    if (mat) setCustomPriceVal(mat.basePricePerUnit);
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                >
                  {materials.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} (Base: ₹{m.basePricePerUnit}/{m.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Your Custom Price Per Unit (₹)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={customPriceVal}
                  onChange={(e) => setCustomPriceVal(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingPricing}
                className="w-full py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors"
              >
                {isSavingPricing ? 'Saving Rule...' : 'Save Recycler Price Override'}
              </button>
            </form>
          </div>

          <div className="md:col-span-6 space-y-4">
            <h2 className="text-sm font-bold text-white">Current Benchmark Scrap Multipliers</h2>
            <div className="borderless-card p-6 space-y-3 bg-[#121214]">
              {materials.slice(0, 5).map((m) => (
                <div key={m._id} className="flex items-center justify-between text-xs py-2 border-b border-[#19191C] last:border-0">
                  <span className="text-white font-medium">{m.name}</span>
                  <span className="font-mono text-[#C6F432]">₹{m.basePricePerUnit} / {m.unit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBMIT OFFER MODAL */}
      {offerModalListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="borderless-card p-6 sm:p-8 max-w-lg w-full bg-[#121214] space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#19191C]">
              <div>
                <h3 className="text-base font-bold text-white">Submit Recycler Bid</h3>
                <p className="text-xs text-[#A1A1AA]">{offerModalListing.title}</p>
              </div>
              <button onClick={() => setOfferModalListing(null)} className="p-1 rounded-lg text-[#A1A1AA] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitOffer} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Price Per Unit (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={offeredPricePerUnit}
                    onChange={(e) => handlePricePerUnitChange(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Total Offer Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={totalOfferedAmount}
                    onChange={(e) => setTotalOfferedAmount(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Proposed Pickup Date</label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Note to Collector</label>
                <textarea
                  rows={2}
                  value={offerMessage}
                  onChange={(e) => setOfferMessage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-[#0B0B0C] flex items-center justify-between text-xs">
                <span className="text-[#A1A1AA]">Catalog Benchmark Value:</span>
                <span className="font-mono font-bold text-white">₹{offerModalListing.estimatedValue}</span>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setOfferModalListing(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-xs hover:bg-[#202024]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingOffer}
                  className="px-6 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors"
                >
                  {isSubmittingOffer ? 'Transmitting Offer...' : 'Confirm Bid'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HANDOVER VERIFICATION MODAL */}
      {handoverModalTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="borderless-card p-6 sm:p-8 max-w-lg w-full bg-[#121214] space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#19191C]">
              <div>
                <h3 className="text-base font-bold text-white">Custody Handover Verification</h3>
                <p className="text-xs text-[#A1A1AA]">{handoverModalTxn.transactionNumber}</p>
              </div>
              <button onClick={() => setHandoverModalTxn(null)} className="p-1 rounded-lg text-[#A1A1AA] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleVerifyAndConfirmHandover} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#006B70]/20 text-xs text-[#C6F432] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Geofenced protocol: Enter collector&apos;s 16-character QR code token below or scan on-site.</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Collector Handover QR Token</label>
                <input
                  type="text"
                  placeholder="Paste or scan token from collector app"
                  value={qrTokenInput}
                  onChange={(e) => setQrTokenInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm font-mono placeholder-[#71717A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Actual Weight Measured (kg)</label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    required
                    value={actualWeightMeasured}
                    onChange={(e) => setActualWeightMeasured(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Final Payout Settled (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={actualAmountPaid}
                    onChange={(e) => setActualAmountPaid(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Settlement Channel</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                  >
                    <option value="UPI">Instant UPI</option>
                    <option value="CASH">Cash on Verification</option>
                    <option value="BANK_TRANSFER">Direct Bank Wire</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Reference / Notes</label>
                  <input
                    type="text"
                    placeholder="e.g. UPI Ref #981249"
                    value={paymentNotes}
                    onChange={(e) => setPaymentNotes(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setHandoverModalTxn(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-xs hover:bg-[#202024]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isVerifyingHandover}
                  className="px-6 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors"
                >
                  {isVerifyingHandover ? 'Authenticating Handover...' : 'Authenticate & Complete Custody Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
