'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { marketplaceApi, aiApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  XCircle,
  AlertCircle,
  Building2,
  DollarSign,
} from 'lucide-react';

export default function ListingDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const [listing, setListing] = useState<any | null>(null);
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Recycler Offer Form State
  const [offeredPricePerUnit, setOfferedPricePerUnit] = useState<number>(0);
  const [totalOfferedAmount, setTotalOfferedAmount] = useState<number>(0);
  const [offerMessage, setOfferMessage] = useState('');
  const [proposedPickupDate, setProposedPickupDate] = useState('');
  const [fairnessFeedback, setFairnessFeedback] = useState<any | null>(null);
  const [isSubmittingOffer, setIsSubmittingOffer] = useState(false);

  useEffect(() => {
    if (id) {
      loadListingData();
    }
  }, [id]);

  const loadListingData = async () => {
    setLoading(true);
    try {
      const res: any = await marketplaceApi.getListingById(id);
      if (res.listing) {
        setListing(res.listing);
        setOffers(res.offers || []);

        const units = res.listing.unit === 'UNIT' ? res.listing.quantity : res.listing.weight;
        const defaultPerUnit = Math.round((res.listing.estimatedValue || 1000) / (units || 1));
        setOfferedPricePerUnit(defaultPerUnit);
        setTotalOfferedAmount(res.listing.estimatedValue || 1000);
        setOfferMessage(`Recycler procurement bid with certified e-waste logistics from ${res.listing.location?.city || 'Delhi'}.`);
      }
    } catch (err) {
      console.error('Error fetching listing details:', err);
    } finally {
      setLoading(false);
    }
  };

  // Evaluate Offer Fairness using AI
  useEffect(() => {
    if (!listing || !totalOfferedAmount) return;
    async function checkFairness() {
      try {
        const res: any = await aiApi.checkFairness({
          offeredAmount: Number(totalOfferedAmount),
          estimatedValue: Number(listing.estimatedValue || 1000),
        });
        if (res.fairness) setFairnessFeedback(res.fairness);
      } catch (e) {}
    }
    checkFairness();
  }, [totalOfferedAmount, listing]);

  const handlePricePerUnitChange = (val: number) => {
    setOfferedPricePerUnit(val);
    const units = listing?.unit === 'UNIT' ? listing.quantity : listing?.weight;
    setTotalOfferedAmount(Math.round(val * (units || 1)));
  };

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push(`/login?redirect=/marketplace/${id}`);
      return;
    }
    setIsSubmittingOffer(true);

    try {
      await marketplaceApi.submitOffer({
        listingId: id,
        recyclerId: user?._id || '',
        recyclerName: user?.name,
        recyclerCompany: user?.companyName || user?.name,
        offeredPricePerUnit: Number(offeredPricePerUnit),
        totalOfferedAmount: Number(totalOfferedAmount),
        message: offerMessage,
        proposedPickupDate: proposedPickupDate || undefined,
      });

      alert('Offer submitted successfully!');
      await loadListingData();
    } catch (err: any) {
      alert(err.message || 'Failed to submit offer');
    } finally {
      setIsSubmittingOffer(false);
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    if (!confirm('Accept this offer? A verified transaction will be initiated.')) return;
    try {
      const res: any = await marketplaceApi.acceptOffer(offerId);
      if (res.transaction) {
        router.push(`/transactions/${res.transaction._id}`);
      } else {
        await loadListingData();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to accept offer');
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    try {
      await marketplaceApi.rejectOffer(offerId);
      await loadListingData();
    } catch (err: any) {
      alert(err.message || 'Failed to reject offer');
    }
  };

  const isOwner = user?._id && listing?.collectorId === user?._id;
  const isRecycler = user?.role === 'RECYCLER';

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="inline-block w-8 h-8 border-2 border-[#C6F432] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Listing not found</h2>
        <NextLink href="/marketplace" className="text-xs text-[#C6F432] underline">
          Return to Marketplace
        </NextLink>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6 max-w-5xl mx-auto">
      {/* Back Link */}
      <NextLink
        href="/marketplace"
        className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
      </NextLink>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Details (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="borderless-card p-6 sm:p-8 space-y-6 bg-[#121214]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#19191C] text-[#C6F432] font-mono text-xs">
                  {listing.categoryName}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#006B70]/30 text-white font-mono text-xs uppercase">
                  {listing.status}
                </span>
              </div>
              <div className="text-xs text-[#A1A1AA] font-mono flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#006B70]" />
                {listing.location?.address || listing.location?.city || 'Delhi NCR'}
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">{listing.title}</h1>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">{listing.description}</p>
            </div>

            {/* Spec Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-[#0B0B0C]">
              <div>
                <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Quantity</div>
                <div className="text-base font-bold text-white font-mono">
                  {listing.unit === 'UNIT' ? `${listing.quantity} Units` : `${listing.weight} kg`}
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Physical Condition</div>
                <div className="text-base font-bold text-white capitalize">{listing.condition}</div>
              </div>

              <div>
                <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Baseline Value</div>
                <div className="text-base font-bold text-[#C6F432] font-mono">
                  ₹{listing.estimatedValue?.toLocaleString()}
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Bids Received</div>
                <div className="text-base font-bold text-[#F5E6CC] font-mono">{offers.length}</div>
              </div>
            </div>

            {/* Collector info */}
            <div className="pt-4 border-t border-[#19191C] flex items-center justify-between text-xs text-[#A1A1AA]">
              <div>Listed by: <strong className="text-white">{listing.collectorName}</strong></div>
              <div>Posted: {new Date(listing.createdAt).toLocaleDateString()}</div>
            </div>
          </div>

          {/* INCOMING OFFERS SECTION (Visible to Owner Collector and Bidders) */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#C6F432]" />
              Bids & Offers Received ({offers.length})
            </h2>

            {offers.length === 0 ? (
              <div className="borderless-card p-8 text-center text-xs text-[#A1A1AA] bg-[#121214]">
                No recycler offers placed on this batch yet.
              </div>
            ) : (
              <div className="space-y-3">
                {offers.map((offer) => (
                  <div
                    key={offer._id}
                    className="borderless-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#121214]"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {offer.recyclerCompany || offer.recyclerName}
                        </span>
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

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Total Offer</div>
                        <div className="text-lg font-bold font-mono text-[#C6F432]">
                          ₹{offer.totalOfferedAmount?.toLocaleString()}
                        </div>
                      </div>

                      {isOwner && offer.status === 'ACTIVE' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleAcceptOffer(offer._id)}
                            className="px-3.5 py-1.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleRejectOffer(offer._id)}
                            className="px-3 py-1.5 rounded-xl bg-[#19191C] text-red-400 hover:bg-red-950/40 text-xs"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Submit Offer (if Recycler) or Info (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* BIDDING CARD */}
          {isRecycler ? (
            <div className="borderless-card p-6 space-y-5 bg-[#121214]">
              <div className="flex items-center justify-between pb-3 border-b border-[#19191C]">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#C6F432]" />
                  Submit Recycler Offer
                </h3>
              </div>

              <form onSubmit={handleSubmitOffer} className="space-y-4">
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

                {fairnessFeedback && (
                  <div className="p-3 rounded-xl bg-[#006B70]/20 space-y-1 text-xs">
                    <div className="font-semibold text-[#C6F432] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> AI Index: {fairnessFeedback.label}
                    </div>
                    <div className="text-[11px] text-[#A1A1AA] leading-relaxed">
                      {fairnessFeedback.explanation}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Proposed Pickup Date</label>
                  <input
                    type="date"
                    value={proposedPickupDate}
                    onChange={(e) => setProposedPickupDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Message to Collector</label>
                  <textarea
                    rows={2}
                    value={offerMessage}
                    onChange={(e) => setOfferMessage(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingOffer}
                  className="w-full py-3 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors disabled:opacity-50"
                >
                  {isSubmittingOffer ? 'Transmitting Offer...' : 'Place Official Bid'}
                </button>
              </form>
            </div>
          ) : (
            <div className="borderless-card p-6 space-y-4 bg-[#121214]">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#C6F432]">
                Certified Custody Protocol
              </h3>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Accepted bids generate a unique transaction with cryptographic QR verification and GPS geofence validation to safeguard physical handovers.
              </p>
              {!isAuthenticated && (
                <NextLink
                  href={`/login?redirect=/marketplace/${id}`}
                  className="block text-center py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622]"
                >
                  Sign In to Place Offer
                </NextLink>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
