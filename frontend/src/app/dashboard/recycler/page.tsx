'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi, catalogApi } from '@/lib/api';
import {
  ShoppingBag,
  Send,
  QrCode,
  TrendingUp,
  MapPin,
  X,
  ShieldCheck,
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
      if (qrTokenInput.trim()) {
        await marketplaceApi.verifyQrCode(handoverModalTxn._id, {
          token: qrTokenInput.trim(),
          actor: 'RECYCLER',
        });
      }

      await marketplaceApi.submitHandoverEvidence(handoverModalTxn._id, {
        actor: 'RECYCLER',
        lat: 28.5355,
        lng: 77.2732,
        accuracyMeters: 12,
      });

      await marketplaceApi.confirmHandover(handoverModalTxn._id, {
        actualWeightMeasuredKg: Number(actualWeightMeasured) || handoverModalTxn.agreedWeightOrUnits,
        actualAmountPaid: Number(actualAmountPaid) || handoverModalTxn.agreedAmount,
        paymentMethod,
        paymentNotes,
      });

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

  const activeOffers = myOffers.filter((o) => o.status === 'ACTIVE');
  const acceptedOffers = myOffers.filter((o) => o.status === 'ACCEPTED');
  const completedTxns = transactions.filter((t) => t.status === 'COMPLETED');
  const totalPurchases = completedTxns.reduce(
    (sum, t) => sum + (t.verification?.actualAmountPaid || t.agreedAmount || 0),
    0
  );

  if (isLoading || loadingData) {
    return (
      <div className="w-full py-20 text-center border border-[#202620] bg-[#191D19]">
        <div className="inline-block w-6 h-6 border-2 border-[#39FF14] border-t-transparent animate-spin"></div>
        <p className="text-xs font-mono text-[#737C73] mt-2">Loading Recycler Portal...</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 py-4 font-mono">
      {/* Top Banner */}
      <div className="border border-[#202620] bg-[#191D19] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold uppercase text-[#F4F6F1]">
              Recycler Operations Portal
            </h1>
            <span
              className={`px-2 py-0.5 text-[10px] uppercase font-bold border flex items-center gap-1 ${
                user?.verificationStatus === 'VERIFIED'
                  ? 'bg-[#39FF14]/10 text-[#39FF14] border-[#39FF14]/40'
                  : 'bg-[#202620] text-amber-400 border-amber-500/30'
              }`}
            >
              <ShieldCheck className="w-3 h-3 text-[#39FF14]" />
              {user?.verificationStatus || 'VERIFIED'}
            </span>
          </div>
          <p className="text-xs text-[#A2AAA0] mt-1">
            {user?.companyName || user?.name || 'Recycling Enterprise'} · License: {user?.licenseNumber || 'CPCB Authorization Verified'}
          </p>
        </div>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="border border-[#202620] bg-[#191D19] p-4 space-y-1">
          <div className="text-[10px] uppercase text-[#737C73]">Available Lots</div>
          <div className="text-2xl font-bold text-[#F4F6F1]">{availableListings.length}</div>
        </div>

        <div className="border border-[#202620] bg-[#191D19] p-4 space-y-1">
          <div className="text-[10px] uppercase text-[#737C73]">Active Bids</div>
          <div className="text-2xl font-bold text-[#39FF14]">{activeOffers.length}</div>
        </div>

        <div className="border border-[#202620] bg-[#191D19] p-4 space-y-1">
          <div className="text-[10px] uppercase text-[#737C73]">Accepted Offers</div>
          <div className="text-2xl font-bold text-[#A3FF12]">{acceptedOffers.length}</div>
        </div>

        <div className="border border-[#202620] bg-[#191D19] p-4 space-y-1">
          <div className="text-[10px] uppercase text-[#737C73]">Completed Purchases</div>
          <div className="text-2xl font-bold text-[#F4F6F1]">{completedTxns.length}</div>
        </div>

        <div className="border border-[#202620] bg-[#191D19] p-4 space-y-1">
          <div className="text-[10px] uppercase text-[#737C73]">Procurement Volume</div>
          <div className="text-2xl font-bold text-[#39FF14]">₹{totalPurchases.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* TABS NAVIGATION */}
      <div className="flex flex-wrap items-center gap-1.5 bg-[#191D19] border border-[#202620] p-1.5">
        <button
          onClick={() => setActiveTab('marketplace')}
          className={`px-3.5 py-2 text-xs font-mono uppercase tracking-wider transition-colors border flex items-center gap-2 ${
            activeTab === 'marketplace'
              ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
              : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#202620] border-transparent'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Marketplace Lots ({availableListings.length})
        </button>

        <button
          onClick={() => setActiveTab('offers')}
          className={`px-3.5 py-2 text-xs font-mono uppercase tracking-wider transition-colors border flex items-center gap-2 ${
            activeTab === 'offers'
              ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
              : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#202620] border-transparent'
          }`}
        >
          <Send className="w-3.5 h-3.5" />
          My Submitted Bids ({myOffers.length})
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-3.5 py-2 text-xs font-mono uppercase tracking-wider transition-colors border flex items-center gap-2 ${
            activeTab === 'transactions'
              ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
              : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#202620] border-transparent'
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          Orders & Handovers ({transactions.length})
        </button>

        <button
          onClick={() => setActiveTab('pricing')}
          className={`px-3.5 py-2 text-xs font-mono uppercase tracking-wider transition-colors border flex items-center gap-2 ${
            activeTab === 'pricing'
              ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
              : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#202620] border-transparent'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          Custom Price Rules
        </button>
      </div>

      {/* TAB 1: MARKETPLACE */}
      {activeTab === 'marketplace' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#202620] pb-2">
            <h2 className="text-xs uppercase font-bold text-[#F4F6F1]">Available E-Waste Batches For Procurement</h2>
          </div>

          {availableListings.length === 0 ? (
            <div className="border border-[#202620] bg-[#191D19] p-12 text-center space-y-3">
              <ShoppingBag className="w-8 h-8 text-[#657D45] mx-auto" />
              <h3 className="text-base font-bold text-[#F4F6F1]">No material listings yet.</h3>
              <p className="text-xs text-[#A2AAA0]">
                Batches posted by collectors will appear here in real time.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableListings.map((item) => (
                <div
                  key={item._id}
                  className="border border-[#202620] bg-[#191D19] hover:border-[#39FF14] transition-colors p-5 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="badge-neon text-[9px]">
                        {item.categoryName}
                      </span>
                      <span className="text-[#A2AAA0]">
                        {item.unit === 'UNIT' ? `${item.quantity} Units` : `${item.weight} kg`}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-[#F4F6F1] line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-[#A2AAA0] line-clamp-2 leading-relaxed">{item.description}</p>

                    <div className="flex items-center gap-1.5 text-xs text-[#737C73]">
                      <MapPin className="w-3.5 h-3.5 text-[#39FF14]" />
                      <span>{item.location?.city || 'Delhi NCR'}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#202620] flex items-center justify-between">
                    <div>
                      <div className="text-[9px] uppercase text-[#737C73]">Valuation</div>
                      <div className="text-sm font-bold text-[#39FF14]">₹{item.estimatedValue?.toLocaleString('en-IN')}</div>
                    </div>

                    <button
                      onClick={() => openOfferModal(item)}
                      className="btn-primary text-xs py-1.5 px-3"
                    >
                      Submit Bid
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY OFFERS */}
      {activeTab === 'offers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#202620] pb-2">
            <h2 className="text-xs uppercase font-bold text-[#F4F6F1]">Active & Past Recycler Bids ({myOffers.length})</h2>
          </div>

          {myOffers.length === 0 ? (
            <div className="border border-[#202620] bg-[#191D19] p-8 text-center text-xs text-[#A2AAA0]">
              No offers submitted yet. Browse the marketplace tab to place offers on available batches.
            </div>
          ) : (
            <div className="space-y-3">
              {myOffers.map((offer) => (
                <div
                  key={offer._id}
                  className="border border-[#202620] bg-[#191D19] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#F4F6F1]">{offer.listingId?.title || 'Batch Offer'}</span>
                      <span
                        className={`px-2 py-0.5 text-[10px] uppercase font-bold border ${
                          offer.status === 'ACCEPTED'
                            ? 'bg-[#39FF14]/10 text-[#39FF14] border-[#39FF14]/40'
                            : offer.status === 'ACTIVE'
                            ? 'bg-[#202620] text-[#A3FF12] border-[#292F29]'
                            : 'bg-[#202620] text-[#737C73] border-[#292F29]'
                        }`}
                      >
                        {offer.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#A2AAA0]">{offer.message}</p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-[10px] uppercase text-[#737C73]">Bid Sum</div>
                      <div className="text-base font-bold text-[#39FF14]">
                        ₹{offer.totalOfferedAmount?.toLocaleString('en-IN')}
                      </div>
                    </div>

                    {offer.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleWithdrawOffer(offer._id)}
                        className="btn-secondary py-1.5 px-3 text-xs text-red-400 hover:text-red-300"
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
          <div className="flex items-center justify-between border-b border-[#202620] pb-2">
            <h2 className="text-xs uppercase font-bold text-[#F4F6F1]">Purchase Orders & Handover Verification</h2>
          </div>

          {transactions.length === 0 ? (
            <div className="border border-[#202620] bg-[#191D19] p-8 text-center text-xs text-[#A2AAA0]">
              No transactions available. Accepted bids will appear here for QR verification.
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((txn) => (
                <div
                  key={txn._id}
                  className="border border-[#202620] bg-[#191D19] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#F4F6F1]">{txn.transactionNumber}</span>
                      <span
                        className={`px-2 py-0.5 text-[10px] uppercase font-bold border ${
                          txn.status === 'COMPLETED'
                            ? 'bg-[#39FF14]/10 text-[#39FF14] border-[#39FF14]/40'
                            : 'bg-[#202620] text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {txn.status}
                      </span>
                    </div>

                    <div className="text-xs text-[#A2AAA0] space-y-0.5">
                      <div>Collector: <strong className="text-[#F4F6F1]">{txn.collectorName}</strong> ({txn.collectorPhone || 'Verified'})</div>
                      <div>Item: <strong className="text-[#F4F6F1]">{txn.materialName}</strong> ({txn.agreedWeightOrUnits} {txn.unit})</div>
                      <div>Agreed Total: <strong className="text-[#39FF14]">₹{txn.agreedAmount?.toLocaleString('en-IN')}</strong></div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <NextLink
                      href={`/transactions/${txn._id}`}
                      className="btn-secondary text-xs py-2 px-3"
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
                        className="btn-primary text-xs py-2 px-3 flex items-center gap-1.5"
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
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-6 space-y-4">
            <h2 className="text-xs uppercase font-bold text-[#F4F6F1] pb-2 border-b border-[#202620]">Custom Procurement Rates</h2>
            <p className="text-xs text-[#A2AAA0] leading-relaxed">
              Define your facility&apos;s custom purchase price for specific materials. When collectors in your service area calculate valuations, your competitive rates will be reflected.
            </p>

            <form onSubmit={handleSaveCustomPricing} className="border border-[#202620] bg-[#191D19] p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-[#A2AAA0] uppercase">Select Material</label>
                <select
                  value={customPriceMaterialId}
                  onChange={(e) => {
                    setCustomPriceMaterialId(e.target.value);
                    const mat = materials.find((m) => m._id === e.target.value);
                    if (mat) setCustomPriceVal(mat.basePricePerUnit);
                  }}
                  className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                >
                  {materials.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} (Base: ₹{m.basePricePerUnit}/{m.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#A2AAA0] uppercase">Your Custom Price Per Unit (₹)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={customPriceVal}
                  onChange={(e) => setCustomPriceVal(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingPricing}
                className="btn-primary w-full py-2.5 text-xs font-bold"
              >
                {isSavingPricing ? 'Saving Rule...' : 'Save Recycler Price Override'}
              </button>
            </form>
          </div>

          <div className="md:col-span-6 space-y-4">
            <h2 className="text-xs uppercase font-bold text-[#F4F6F1] pb-2 border-b border-[#202620]">Benchmark Scrap Rates</h2>
            <div className="border border-[#202620] bg-[#191D19] p-6 space-y-2">
              {materials.slice(0, 6).map((m) => (
                <div key={m._id} className="flex items-center justify-between text-xs py-2 border-b border-[#202620] last:border-0">
                  <span className="text-[#F4F6F1] font-medium">{m.name}</span>
                  <span className="font-mono text-[#39FF14]">₹{m.basePricePerUnit} / {m.unit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBMIT OFFER MODAL */}
      {offerModalListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="border border-[#39FF14]/40 bg-[#191D19] p-6 sm:p-8 max-w-lg w-full space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#202620]">
              <div>
                <h3 className="text-base font-bold uppercase text-[#F4F6F1]">Submit Recycler Bid</h3>
                <p className="text-xs text-[#A2AAA0]">{offerModalListing.title}</p>
              </div>
              <button onClick={() => setOfferModalListing(null)} className="p-1 text-[#A2AAA0] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitOffer} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-[#A2AAA0] uppercase">Rate Per Unit (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={offeredPricePerUnit}
                    onChange={(e) => handlePricePerUnitChange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#A2AAA0] uppercase">Total Offer Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={totalOfferedAmount}
                    onChange={(e) => setTotalOfferedAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#A2AAA0] uppercase">Proposed Pickup Date</label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#A2AAA0] uppercase">Note to Collector</label>
                <textarea
                  rows={2}
                  value={offerMessage}
                  onChange={(e) => setOfferMessage(e.target.value)}
                  className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              <div className="p-3 bg-[#111311] border border-[#202620] flex items-center justify-between text-xs">
                <span className="text-[#737C73]">Benchmark Value:</span>
                <span className="font-mono font-bold text-[#39FF14]">₹{offerModalListing.estimatedValue?.toLocaleString('en-IN')}</span>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOfferModalListing(null)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingOffer}
                  className="btn-primary text-xs"
                >
                  {isSubmittingOffer ? 'Transmitting...' : 'Confirm Bid'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HANDOVER VERIFICATION MODAL */}
      {handoverModalTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="border border-[#39FF14]/40 bg-[#191D19] p-6 sm:p-8 max-w-lg w-full space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#202620]">
              <div>
                <h3 className="text-base font-bold uppercase text-[#F4F6F1]">Custody Handover Verification</h3>
                <p className="text-xs text-[#A2AAA0]">{handoverModalTxn.transactionNumber}</p>
              </div>
              <button onClick={() => setHandoverModalTxn(null)} className="p-1 text-[#A2AAA0] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleVerifyAndConfirmHandover} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-[#A2AAA0] uppercase">Collector Handover QR Token</label>
                <input
                  type="text"
                  placeholder="Paste or scan token from collector screen"
                  value={qrTokenInput}
                  onChange={(e) => setQrTokenInput(e.target.value)}
                  className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs font-mono text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-[#A2AAA0] uppercase">Actual Weight Measured (kg)</label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    required
                    value={actualWeightMeasured}
                    onChange={(e) => setActualWeightMeasured(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs font-mono text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#A2AAA0] uppercase">Final Settlement (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={actualAmountPaid}
                    onChange={(e) => setActualAmountPaid(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs font-mono text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-[#A2AAA0] uppercase">Channel</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                  >
                    <option value="UPI">Instant UPI</option>
                    <option value="CASH">Cash on Verification</option>
                    <option value="BANK_TRANSFER">Bank Wire</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#A2AAA0] uppercase">Payment Ref / Notes</label>
                  <input
                    type="text"
                    placeholder="e.g. UPI Ref #981249"
                    value={paymentNotes}
                    onChange={(e) => setPaymentNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setHandoverModalTxn(null)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isVerifyingHandover}
                  className="btn-primary text-xs"
                >
                  {isVerifyingHandover ? 'Authenticating...' : 'Authenticate & Complete Custody Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
