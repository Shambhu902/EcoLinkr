'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import {
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  ChevronRight,
  Trash2,
  Edit2,
  DollarSign,
} from 'lucide-react';

export default function RecyclerOffersPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Offer Modal
  const [editingOffer, setEditingOffer] = useState<any | null>(null);
  const [newPrice, setNewPrice] = useState<number>(0);
  const [newTotal, setNewTotal] = useState<number>(0);
  const [newMessage, setNewMessage] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/recycler/offers');
      return;
    }
    if (user) {
      loadOffers();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadOffers = async () => {
    setLoading(true);
    try {
      const res: any = await marketplaceApi.getOffers({ recyclerId: user?._id });
      setOffers(res.offers || []);
    } catch (err) {
      console.error('Failed to load submitted bids:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawOffer = async (offerId: string) => {
    if (!confirm('Are you sure you want to withdraw this purchase proposal?')) return;
    try {
      await marketplaceApi.withdrawOffer(offerId);
      await loadOffers();
    } catch (err: any) {
      alert(err.message || 'Failed to withdraw offer');
    }
  };

  const handleOpenEdit = (offer: any) => {
    setEditingOffer(offer);
    setNewPrice(offer.offeredPricePerUnit);
    setNewTotal(offer.totalOfferedAmount);
    setNewMessage(offer.message || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOffer) return;
    setIsUpdating(true);
    try {
      await marketplaceApi.updateOffer(editingOffer._id, {
        offeredPricePerUnit: newPrice,
        totalOfferedAmount: newTotal,
        message: newMessage,
      });
      setEditingOffer(null);
      await loadOffers();
    } catch (err: any) {
      alert(err.message || 'Failed to update offer');
    } finally {
      setIsUpdating(false);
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
          <h1 className="text-3xl font-black text-white">Manage Submitted Offers</h1>
          <p className="text-sm text-[#A1A1AA]">
            Track status of purchase bids submitted on collector e-waste listings.
          </p>
        </div>

        <NextLink
          href="/marketplace"
          className="px-5 py-3 rounded-2xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          Browse Marketplace
        </NextLink>
      </div>

      {loading ? (
        <div className="borderless-card p-12 text-center text-[#A1A1AA] text-sm">
          Loading submitted offers...
        </div>
      ) : offers.length === 0 ? (
        <div className="borderless-card p-12 text-center space-y-4">
          <Send className="w-10 h-10 text-[#A1A1AA] mx-auto opacity-50" />
          <h3 className="text-base font-bold text-white">No active proposals</h3>
          <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto">
            You haven&apos;t placed any bids on marketplace listings. Discover available e-waste lots to place competitive purchase offers.
          </p>
          <NextLink
            href="/marketplace"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs"
          >
            Explore Marketplace Now
          </NextLink>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => (
            <div
              key={offer._id}
              className="borderless-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono uppercase font-bold ${
                      offer.status === 'ACCEPTED'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : offer.status === 'ACTIVE'
                        ? 'bg-[#C6F432]/10 text-[#C6F432]'
                        : offer.status === 'REJECTED'
                        ? 'bg-red-500/10 text-red-400'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {offer.status}
                  </span>
                  <span className="text-xs text-white font-medium">
                    {offer.listingId?.title || 'E-Waste Item'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-xs text-[#A1A1AA] font-mono">
                  <span>
                    Offered Price:{' '}
                    <span className="text-white font-bold">₹{offer.totalOfferedAmount?.toLocaleString('en-IN')}</span>
                  </span>
                  <span>Unit Rate: ₹{offer.offeredPricePerUnit}</span>
                  <span>Validity: {offer.validityDays} Days</span>
                  {offer.proposedPickupDate && (
                    <span>Pickup: {new Date(offer.proposedPickupDate).toLocaleDateString()}</span>
                  )}
                </div>

                {offer.message && (
                  <p className="text-xs text-[#F5E6CC]/80 italic bg-[#19191C] p-2.5 rounded-xl">
                    &ldquo;{offer.message}&rdquo;
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {offer.status === 'ACTIVE' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(offer)}
                      className="px-3.5 py-2 rounded-xl bg-[#19191C] text-white hover:bg-[#202024] font-medium text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Adjust
                    </button>
                    <button
                      type="button"
                      onClick={() => handleWithdrawOffer(offer._id)}
                      className="px-3.5 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 font-medium text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Withdraw
                    </button>
                  </>
                )}

                {offer.status === 'ACCEPTED' && (
                  <NextLink
                    href="/recycler/transactions"
                    className="px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 font-semibold text-xs flex items-center gap-1.5"
                  >
                    View Transaction →
                  </NextLink>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="borderless-card p-6 w-full max-w-md space-y-4 bg-[#121214]">
            <h3 className="text-base font-bold text-white">Adjust Offer Pricing</h3>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Rate per Unit (₹)
                </label>
                <input
                  type="number"
                  required
                  value={newPrice}
                  onChange={(e) => {
                    const p = parseFloat(e.target.value) || 0;
                    setNewPrice(p);
                    setNewTotal(p * (editingOffer.listingId?.weight || 1));
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Total Bid Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  value={newTotal}
                  onChange={(e) => setNewTotal(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Message to Collector
                </label>
                <textarea
                  rows={2}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingOffer(null)}
                  className="px-4 py-2 rounded-xl text-xs text-[#A1A1AA] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-2 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] disabled:opacity-50"
                >
                  {isUpdating ? 'Saving...' : 'Update Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
