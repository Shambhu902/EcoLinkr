'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi, aiApi } from '@/lib/api';
import {
  Tag,
  CheckCircle2,
  XCircle,
  Building2,
  ShieldCheck,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { PageLoader, Spinner } from '@/components/ui/Spinner';

export default function CollectorOffersPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fairnessMap, setFairnessMap] = useState<Record<string, any>>({});
  const [actionProcessing, setActionProcessing] = useState<string | null>(null);
  const [actionKind, setActionKind] = useState<'accept' | 'reject' | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/collector/offers');
      return;
    }
    if (user) {
      loadOffers();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadOffers = async () => {
    setLoading(true);
    try {
      const listRes: any = await marketplaceApi.getListings({ collectorId: user?._id });
      const myListings = listRes.listings || [];
      const listingIds = myListings.map((l: any) => l._id);

      if (listingIds.length === 0) {
        setOffers([]);
        setLoading(false);
        return;
      }

      const allOffers: any[] = [];
      for (const id of listingIds) {
        const oRes: any = await marketplaceApi.getOffers({ listingId: id });
        if (oRes.offers) {
          allOffers.push(...oRes.offers);
        }
      }

      setOffers(allOffers);

      const fairnessAssessments: Record<string, any> = {};
      for (const o of allOffers.slice(0, 10)) {
        if (o.listingId) {
          try {
            const fRes: any = await aiApi.checkFairness({
              offeredAmount: o.totalOfferedAmount,
              estimatedValue: o.listingId?.estimatedValue || o.totalOfferedAmount,
            });
            if (fRes.fairness) {
              fairnessAssessments[o._id] = fRes.fairness;
            }
          } catch (e) {}
        }
      }
      setFairnessMap(fairnessAssessments);
    } catch (err) {
      console.error('Failed to load incoming offers:', err);
      toast.error((err as any)?.message || 'Failed to load incoming offers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    if (!confirm('Accept this recycler offer and initiate handover transaction?')) return;
    setActionProcessing(offerId);
    setActionKind('accept');
    try {
      const res: any = await marketplaceApi.acceptOffer(offerId);
      toast.success('Offer accepted. Handover transaction initiated.');
      if (res.transaction) {
        router.push(`/transactions/${res.transaction._id}`);
      } else {
        await loadOffers();
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to accept offer');
    } finally {
      setActionProcessing(null);
      setActionKind(null);
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    if (!confirm('Decline this purchase offer?')) return;
    setActionProcessing(offerId);
    setActionKind('reject');
    try {
      await marketplaceApi.rejectOffer(offerId);
      toast.success('Offer declined.');
      await loadOffers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to reject offer');
    } finally {
      setActionProcessing(null);
      setActionKind(null);
    }
  };

  return (
    <div className="w-full space-y-6 py-4 font-mono">
      {/* Header */}
      <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <NextLink
            href="/dashboard/collector"
            className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] hover:text-[#2E7D32] transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Collector Dashboard
          </NextLink>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1F2933] uppercase">Incoming Recycler Bids</h1>
          <p className="text-xs text-[#4B5563]">
            Review purchase bids from CPCB-certified recycling partners, compare rates, and accept transactions.
          </p>
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading incoming bids..." />
      ) : offers.length === 0 ? (
        <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-12 text-center space-y-4">
          <Tag className="w-10 h-10 text-[#5B7F3A] mx-auto" />
          <h3 className="text-base font-bold text-[#1F2933]">No offers received.</h3>
          <p className="text-xs text-[#4B5563] max-w-sm mx-auto">
            When verified recyclers discover your listings on the marketplace, their purchase proposals will appear here.
          </p>
          <NextLink
            href="/collector/create-listing"
            className="btn-primary text-xs"
          >
            Create New Listing
          </NextLink>
        </div>
      ) : (
        <div className="space-y-3">
          {offers.map((offer) => {
            const fairness = fairnessMap[offer._id];
            return (
              <div
                key={offer._id}
                className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono uppercase font-bold border ${
                        offer.status === 'ACTIVE'
                          ? 'bg-[#2E7D32]/10 text-[#2E7D32] border-[#2E7D32]/30'
                          : offer.status === 'ACCEPTED'
                          ? 'bg-[#2E7D32]/20 text-[#2E7D32] border-[#2E7D32]'
                          : 'bg-[#FFFFFF] text-[#6B7280] border-[#E8E5DD]'
                      }`}
                    >
                      {offer.status}
                    </span>
                    <span className="text-xs text-[#1F2933] font-bold">
                      Listing: {offer.listingId?.title || 'E-Waste Item'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-[#1F2933]">
                    <Building2 className="w-4 h-4 text-[#2E7D32]" />
                    <span className="font-bold">{offer.recyclerCompany || offer.recyclerName}</span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-[#2E7D32] bg-[#FFFFFF] border border-[#E8E5DD] px-2 py-0.5">
                      <ShieldCheck className="w-3 h-3 text-[#2E7D32]" />
                      CPCB Certified
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 text-xs text-[#4B5563]">
                    <div>
                      Offered Amount:{' '}
                      <span className="text-[#2E7D32] font-bold text-sm">
                        ₹{offer.totalOfferedAmount?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div>Rate: ₹{offer.offeredPricePerUnit} / unit</div>
                    {offer.proposedPickupDate && (
                      <div>Pickup: {new Date(offer.proposedPickupDate).toLocaleDateString()}</div>
                    )}
                  </div>

                  {offer.message && (
                    <p className="text-xs text-[#4B5563] italic bg-[#F7F5F0] border border-[#FFFFFF] p-3">
                      &ldquo;{offer.message}&rdquo;
                    </p>
                  )}

                  {fairness && (
                    <div className="flex items-center gap-2 text-xs text-[#2E7D32] bg-[#F7F5F0] border border-[#FFFFFF] px-3 py-1.5 w-fit">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{fairness.label.replace(/_/g, ' ')}: {fairness.explanation}</span>
                    </div>
                  )}
                </div>

                {offer.status === 'ACTIVE' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleAcceptOffer(offer._id)}
                      disabled={actionProcessing === offer._id}
                      className="btn-primary py-2 px-4 text-xs"
                    >
                      {actionProcessing === offer._id && actionKind === 'accept' ? <Spinner /> : <CheckCircle2 className="w-4 h-4" />}
                      {actionProcessing === offer._id && actionKind === 'accept' ? 'Accepting...' : 'Accept Offer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectOffer(offer._id)}
                      disabled={actionProcessing === offer._id}
                      className="btn-secondary py-2 px-3 text-xs text-red-400 hover:text-red-300"
                    >
                      {actionProcessing === offer._id && actionKind === 'reject' ? <Spinner /> : <XCircle className="w-4 h-4" />}
                      {actionProcessing === offer._id && actionKind === 'reject' ? 'Declining...' : 'Decline'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
