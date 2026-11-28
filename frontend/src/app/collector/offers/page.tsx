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
  Clock,
  Building2,
  ShieldCheck,
  ArrowLeft,
  ChevronRight,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

export default function CollectorOffersPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fairnessMap, setFairnessMap] = useState<Record<string, any>>({});
  const [actionProcessing, setActionProcessing] = useState<string | null>(null);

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
      // First get collector's listings
      const listRes: any = await marketplaceApi.getListings({ collectorId: user?._id });
      const myListings = listRes.listings || [];
      const listingIds = myListings.map((l: any) => l._id);

      if (listingIds.length === 0) {
        setOffers([]);
        setLoading(false);
        return;
      }

      // Fetch offers for these listings
      const allOffers: any[] = [];
      for (const id of listingIds) {
        const oRes: any = await marketplaceApi.getOffers({ listingId: id });
        if (oRes.offers) {
          allOffers.push(...oRes.offers);
        }
      }

      setOffers(allOffers);

      // Assess AI fairness for active offers
      const fairnessAssessments: Record<string, any> = {};
      for (const o of allOffers.slice(0, 10)) {
        if (o.listingId) {
          try {
            const fRes: any = await aiApi.checkFairness({
              offeredAmount: o.totalOfferedAmount,
              estimatedValue: o.listingId.estimatedValue || o.totalOfferedAmount,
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
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    if (!confirm('Accept this recycler offer and initiate handover transaction?')) return;
    setActionProcessing(offerId);
    try {
      const res: any = await marketplaceApi.acceptOffer(offerId);
      if (res.transaction) {
        router.push(`/transactions/${res.transaction._id}`);
      } else {
        await loadOffers();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to accept offer');
    } finally {
      setActionProcessing(null);
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    if (!confirm('Decline this purchase offer?')) return;
    setActionProcessing(offerId);
    try {
      await marketplaceApi.rejectOffer(offerId);
      await loadOffers();
    } catch (err: any) {
      alert(err.message || 'Failed to reject offer');
    } finally {
      setActionProcessing(null);
    }
  };

  return (
    <div className="space-y-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <NextLink
            href="/dashboard/collector"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Collector Dashboard
          </NextLink>
          <h1 className="text-3xl font-black text-white">Incoming Recycler Offers</h1>
          <p className="text-sm text-[#A1A1AA]">
            Review purchase bids from CPCB-certified recycling partners, compare rates, and accept transactions.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="borderless-card p-12 text-center text-[#A1A1AA] text-sm">
          Loading incoming bids...
        </div>
      ) : offers.length === 0 ? (
        <div className="borderless-card p-12 text-center space-y-4">
          <Tag className="w-10 h-10 text-[#A1A1AA] mx-auto opacity-50" />
          <h3 className="text-base font-bold text-white">No incoming offers yet</h3>
          <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto">
            When verified recyclers discover your listings on the marketplace, their purchase proposals will appear here.
          </p>
          <NextLink
            href="/collector/create-listing"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs"
          >
            Create New Listing
          </NextLink>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => {
            const fairness = fairnessMap[offer._id];
            return (
              <div
                key={offer._id}
                className="borderless-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono uppercase font-bold ${
                        offer.status === 'ACTIVE'
                          ? 'bg-[#C6F432]/10 text-[#C6F432]'
                          : offer.status === 'ACCEPTED'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : offer.status === 'REJECTED'
                          ? 'bg-red-500/10 text-red-400'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {offer.status}
                    </span>
                    <span className="text-xs text-white font-medium">
                      Listing: {offer.listingId?.title || 'E-Waste Item'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-white">
                    <Building2 className="w-4 h-4 text-[#C6F432]" />
                    <span className="font-bold">{offer.recyclerCompany || offer.recyclerName}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#006B70] bg-[#006B70]/10 px-2 py-0.5 rounded">
                      <ShieldCheck className="w-3 h-3" />
                      CPCB Certified
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 text-xs text-[#A1A1AA] font-mono">
                    <div>
                      Offered Amount:{' '}
                      <span className="text-white font-bold text-sm">
                        ₹{offer.totalOfferedAmount?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div>Rate: ₹{offer.offeredPricePerUnit} / unit</div>
                    {offer.proposedPickupDate && (
                      <div>Pickup: {new Date(offer.proposedPickupDate).toLocaleDateString()}</div>
                    )}
                  </div>

                  {offer.message && (
                    <p className="text-xs text-[#F5E6CC]/80 italic bg-[#19191C] p-2.5 rounded-xl">
                      &ldquo;{offer.message}&rdquo;
                    </p>
                  )}

                  {fairness && (
                    <div className="flex items-center gap-2 text-xs font-mono text-[#C6F432] bg-[#121214] px-3 py-1.5 rounded-xl w-fit">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{fairness.label.replace(/_/g, ' ')}: {fairness.explanation}</span>
                    </div>
                  )}
                </div>

                {offer.status === 'ACTIVE' && (
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleAcceptOffer(offer._id)}
                      disabled={actionProcessing === offer._id}
                      className="px-4 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {actionProcessing === offer._id ? 'Accepting...' : 'Accept Offer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectOffer(offer._id)}
                      disabled={actionProcessing === offer._id}
                      className="px-3.5 py-2.5 rounded-xl bg-[#19191C] text-red-400 font-medium text-xs hover:bg-[#202024] transition-colors flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      Decline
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
