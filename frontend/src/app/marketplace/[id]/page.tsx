'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import dynamic from 'next/dynamic';
const LocationMap = dynamic(() => import('@/components/LocationMap'), { ssr: false });
import { getCurrentPosition, distanceKm, formatDistance, isValidCoord } from '@/lib/geo';
import { marketplaceApi, aiApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowLeft,
  MapPin,
  Sparkles,
  Building2,
  DollarSign,
  ShieldCheck,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { PageLoader, Spinner } from '@/components/ui/Spinner';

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
  const [actionError, setActionError] = useState<string | null>(null);
  const [myPos, setMyPos] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsError, setGpsError] = useState('');
  const [gpsBusy, setGpsBusy] = useState(false);
  const [processingOffer, setProcessingOffer] = useState<{ id: string; kind: 'accept' | 'reject' } | null>(null);

  const locateMe = async () => {
    setGpsBusy(true);
    setGpsError('');
    try {
      const p = await getCurrentPosition();
      setMyPos({ lat: p.lat, lng: p.lng });
    } catch (e: any) {
      setGpsError(e.message);
      toast.error(e.message || 'Unable to get your location. Check your browser location permission.');
    } finally {
      setGpsBusy(false);
    }
  };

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
        setOfferMessage(`Recycler procurement bid with certified logistics from ${res.listing.location?.city || 'Delhi'}.`);
      }
    } catch (err) {
      console.error('Error fetching listing details:', err);
      toast.error((err as any)?.message || 'Failed to load listing details. Please try again.');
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
    setActionError(null);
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

      toast.success('Your bid was submitted successfully.');
      await loadListingData();
    } catch (err: any) {
      setActionError(err.message || 'Failed to submit offer');
      toast.error(err.message || 'Failed to submit offer. Please try again.');
    } finally {
      setIsSubmittingOffer(false);
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    setActionError(null);
    setProcessingOffer({ id: offerId, kind: 'accept' });
    try {
      const res: any = await marketplaceApi.acceptOffer(offerId);
      toast.success('Offer accepted. Handover transaction initiated.');
      if (res.transaction) {
        router.push(`/transactions/${res.transaction._id}`);
      } else {
        await loadListingData();
      }
    } catch (err: any) {
      setActionError(err.message || 'Failed to accept offer');
      toast.error(err.message || 'Failed to accept offer. Please try again.');
    } finally {
      setProcessingOffer(null);
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    setActionError(null);
    setProcessingOffer({ id: offerId, kind: 'reject' });
    try {
      await marketplaceApi.rejectOffer(offerId);
      toast.success('Offer rejected.');
      await loadListingData();
    } catch (err: any) {
      setActionError(err.message || 'Failed to reject offer');
      toast.error(err.message || 'Failed to reject offer. Please try again.');
    } finally {
      setProcessingOffer(null);
    }
  };

  const isOwner = user?._id && listing?.collectorId === user?._id;
  const isRecycler = user?.role === 'RECYCLER';

  if (loading) {
    return (
      <PageLoader label="Loading material lot specifications..." />
    );
  }

  if (!listing) {
    return (
      <div className="w-full py-20 text-center space-y-4 border border-[#FFFFFF] bg-[#EFEDE6]">
        <h2 className="text-xl font-mono font-bold text-[#1F2933]">Listing not found</h2>
        <NextLink href="/marketplace" className="text-xs font-mono text-[#2E7D32] underline">
          Return to Marketplace
        </NextLink>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 py-4">
      {/* Top Navigation */}
      <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-3">
        <NextLink
          href="/marketplace"
          className="inline-flex items-center gap-2 text-xs font-mono text-[#4B5563] hover:text-[#2E7D32] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace Inventory
        </NextLink>
        <span className="text-[10px] font-mono text-[#6B7280]">
          LOT ID: {listing._id}
        </span>
      </div>

      {actionError && (
        <div className="p-3 bg-[#FFFFFF] border-l-4 border-red-500 text-red-300 text-xs font-mono">
          {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Details (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FFFFFF] pb-4">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-[#FFFFFF] border border-[#E8E5DD] text-[#2E7D32] font-mono text-xs uppercase">
                  {listing.categoryName}
                </span>
                <span className="px-2.5 py-0.5 bg-[#FFFFFF] border border-[#E8E5DD] text-[#1F2933] font-mono text-xs uppercase">
                  {listing.status}
                </span>
              </div>
              <div className="text-xs text-[#4B5563] font-mono flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
                {listing.location?.address || listing.location?.city || 'Delhi NCR'}
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold font-mono text-[#1F2933] uppercase">{listing.title}</h1>
              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed font-mono">{listing.description}</p>
            </div>

            {/* Pickup location map */}
            {isValidCoord(listing.location?.coordinates) && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs uppercase font-mono tracking-wider text-[#2E7D32] font-bold">
                    Pickup Location
                  </h2>
                  <div className="flex items-center gap-3 text-xs font-mono text-[#4B5563]">
                    {myPos && (
                      <span>
                        {formatDistance(distanceKm(myPos, listing.location.coordinates))} from you
                      </span>
                    )}
                    <button type="button" onClick={locateMe} disabled={gpsBusy} className="btn-outline">
                      {gpsBusy && <Spinner className="w-3.5 h-3.5" />}
                      {gpsBusy ? 'Locating…' : myPos ? 'Update my location' : 'Show distance from me'}
                    </button>
                  </div>
                </div>
                {gpsError && <div className="text-xs text-red-600 font-mono">{gpsError}</div>}
                <LocationMap value={listing.location.coordinates} secondary={myPos} secondaryLabel="You" />
              </div>
            )}

            {/* Spec Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-[#F7F5F0] border border-[#FFFFFF]">
              <div>
                <div className="text-[10px] uppercase font-mono text-[#6B7280]">Volume / Mass</div>
                <div className="text-base font-bold text-[#1F2933] font-mono mt-1">
                  {listing.unit === 'UNIT' ? `${listing.quantity} Units` : `${listing.weight} kg`}
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase font-mono text-[#6B7280]">Condition</div>
                <div className="text-base font-bold text-[#1F2933] font-mono capitalize mt-1">{listing.condition}</div>
              </div>

              <div>
                <div className="text-[10px] uppercase font-mono text-[#6B7280]">Baseline Value</div>
                <div className="text-base font-bold text-[#2E7D32] font-mono mt-1">
                  ₹{listing.estimatedValue?.toLocaleString('en-IN') || 0}
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase font-mono text-[#6B7280]">Offers Placed</div>
                <div className="text-base font-bold text-[#1B5E20] font-mono mt-1">{offers.length}</div>
              </div>
            </div>

            {/* Collector info */}
            <div className="pt-3 border-t border-[#FFFFFF] flex items-center justify-between text-xs font-mono text-[#6B7280]">
              <div>Listed by: <strong className="text-[#1F2933]">{listing.collectorName}</strong></div>
              <div>Published: {new Date(listing.createdAt).toLocaleDateString()}</div>
            </div>
          </div>

          {/* INCOMING OFFERS SECTION */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-2">
              <h2 className="text-sm font-bold font-mono uppercase text-[#1F2933] flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#2E7D32]" />
                Submitted Recycler Offers ({offers.length})
              </h2>
            </div>

            {offers.length === 0 ? (
              <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-8 text-center text-xs font-mono text-[#6B7280]">
                No recycler bids submitted for this lot yet.
              </div>
            ) : (
              <div className="space-y-3">
                {offers.map((offer) => (
                  <div
                    key={offer._id}
                    className="border border-[#FFFFFF] bg-[#EFEDE6] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[#1F2933]">
                          {offer.recyclerCompany || offer.recyclerName}
                        </span>
                        <span
                          className={`px-2 py-0.5 font-mono text-[10px] border uppercase ${
                            offer.status === 'ACCEPTED'
                              ? 'bg-[#2E7D32]/10 text-[#2E7D32] border-[#2E7D32]/40'
                              : offer.status === 'ACTIVE'
                              ? 'bg-[#FFFFFF] text-[#1B5E20] border-[#E8E5DD]'
                              : 'bg-[#FFFFFF] text-[#6B7280] border-[#E8E5DD]'
                          }`}
                        >
                          {offer.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#4B5563] font-mono">{offer.message}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-[9px] uppercase font-mono text-[#6B7280]">Bid Amount</div>
                        <div className="text-base font-bold font-mono text-[#2E7D32]">
                          ₹{offer.totalOfferedAmount?.toLocaleString('en-IN')}
                        </div>
                      </div>

                      {isOwner && offer.status === 'ACTIVE' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleAcceptOffer(offer._id)}
                            disabled={processingOffer?.id === offer._id}
                            className="btn-primary py-1 px-3 text-[11px]"
                          >
                            {processingOffer?.id === offer._id && processingOffer?.kind === 'accept' && <Spinner className="w-3 h-3" />}
                            Accept
                          </button>
                          <button
                            onClick={() => handleRejectOffer(offer._id)}
                            disabled={processingOffer?.id === offer._id}
                            className="btn-secondary py-1 px-3 text-[11px] text-red-400 hover:text-red-300 disabled:opacity-50"
                          >
                            {processingOffer?.id === offer._id && processingOffer?.kind === 'reject' && <Spinner className="w-3 h-3" />}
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
          {isRecycler ? (
            <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-4">
              <div className="pb-3 border-b border-[#FFFFFF]">
                <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-[#1F2933] flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#2E7D32]" />
                  Submit Certified Recycler Offer
                </h3>
              </div>

              <form onSubmit={handleSubmitOffer} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#4B5563]">Rate Per Unit / Kg (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={offeredPricePerUnit}
                    onChange={(e) => handlePricePerUnitChange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs font-mono focus:border-[#2E7D32] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#4B5563]">Total Offer Sum (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={totalOfferedAmount}
                    onChange={(e) => setTotalOfferedAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs font-mono focus:border-[#2E7D32] focus:outline-none"
                  />
                </div>

                {fairnessFeedback && (
                  <div className="p-3 bg-[#FFFFFF] border border-[#E8E5DD] space-y-1 text-xs font-mono">
                    <div className="font-semibold text-[#2E7D32] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Market Index: {fairnessFeedback.label}
                    </div>
                    <div className="text-[10px] text-[#4B5563] leading-relaxed">
                      {fairnessFeedback.explanation}
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#4B5563]">Target Pickup Date</label>
                  <input
                    type="date"
                    value={proposedPickupDate}
                    onChange={(e) => setProposedPickupDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs font-mono focus:border-[#2E7D32] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#4B5563]">Procurement Message</label>
                  <textarea
                    rows={3}
                    value={offerMessage}
                    onChange={(e) => setOfferMessage(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs font-mono focus:border-[#2E7D32] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingOffer}
                  className="btn-primary w-full py-2.5 text-xs font-mono font-bold tracking-wider"
                >
                  {isSubmittingOffer && <Spinner />}
                  {isSubmittingOffer ? 'Transmitting Offer...' : 'Submit Official Bid'}
                </button>
              </form>
            </div>
          ) : (
            <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-3 font-mono">
              <h3 className="text-xs uppercase tracking-wider text-[#2E7D32] font-bold">
                Custody Protocol Notice
              </h3>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                Accepted bids generate a cryptographic transaction certificate with HMAC-SHA256 QR verification and GPS geofence validation to safeguard physical handovers.
              </p>
              {!isAuthenticated && (
                <div className="pt-2">
                  <NextLink
                    href={`/login?redirect=/marketplace/${id}`}
                    className="btn-primary w-full text-center block text-xs"
                  >
                    Sign In to Place Offer
                  </NextLink>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
