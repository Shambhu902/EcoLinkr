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
    <div className="w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#202620] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#39FF14]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#39FF14]">RECYCLER OPERATIONS</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#F4F6F1]">
            SUBMITTED PURCHASE OFFERS
          </h1>
          <p className="text-xs text-[#A2AAA0] mt-1 font-sans">
            Track status of purchase bids submitted on collector e-waste listings.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <NextLink
            href="/dashboard/recycler"
            className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
          </NextLink>
          <NextLink
            href="/marketplace"
            className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider"
          >
            Browse Marketplace
          </NextLink>
        </div>
      </div>

      {loading ? (
        <div className="card p-12 text-center text-[#737C73] text-xs font-mono uppercase tracking-wider bg-[#191D19] border border-[#202620]">
          Loading submitted offers...
        </div>
      ) : offers.length === 0 ? (
        <div className="card p-12 text-center space-y-3 bg-[#191D19] border border-[#202620]">
          <Send className="w-8 h-8 text-[#737C73] mx-auto opacity-50" />
          <h3 className="text-sm font-bold font-mono text-[#F4F6F1]">No offers received</h3>
          <p className="text-xs text-[#737C73] max-w-sm mx-auto font-sans">
            You haven&apos;t placed any bids on marketplace listings. Discover available e-waste lots to place competitive purchase offers.
          </p>
          <NextLink
            href="/marketplace"
            className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider mt-2"
          >
            Explore Marketplace Now
          </NextLink>
        </div>
      ) : (
        <div className="space-y-3">
          {offers.map((offer) => (
            <div
              key={offer._id}
              className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#191D19] border border-[#202620]"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 text-[10px] font-mono uppercase border ${
                      offer.status === 'ACCEPTED'
                        ? 'border-[#39FF14]/40 text-[#39FF14] bg-[#202620]'
                        : offer.status === 'ACTIVE'
                        ? 'border-[#A3FF12]/40 text-[#A3FF12] bg-[#202620]'
                        : offer.status === 'REJECTED'
                        ? 'border-red-500/40 text-red-400 bg-red-950/20'
                        : 'border-[#202620] text-[#737C73] bg-[#111311]'
                    }`}
                  >
                    {offer.status}
                  </span>
                  <span className="text-xs text-[#F4F6F1] font-mono font-medium">
                    {offer.listingId?.title || 'E-Waste Item'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-xs text-[#A2AAA0] font-mono">
                  <div>
                    Offered Price:{' '}
                    <span className="text-[#39FF14] font-bold">₹{offer.totalOfferedAmount?.toLocaleString('en-IN')}</span>
                  </div>
                  <div>Unit Rate: ₹{offer.offeredPricePerUnit}</div>
                  <div>Validity: {offer.validityDays} Days</div>
                  {offer.proposedPickupDate && (
                    <div>Pickup: {new Date(offer.proposedPickupDate).toLocaleDateString()}</div>
                  )}
                </div>

                {offer.message && (
                  <p className="text-xs text-[#A2AAA0] italic bg-[#111311] border border-[#202620] p-2.5 font-sans">
                    &ldquo;{offer.message}&rdquo;
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {offer.status === 'ACTIVE' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(offer)}
                      className="btn-secondary px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Adjust
                    </button>
                    <button
                      type="button"
                      onClick={() => handleWithdrawOffer(offer._id)}
                      className="px-3.5 py-1.5 border border-red-500/40 text-red-400 hover:bg-red-950/30 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Withdraw
                    </button>
                  </>
                )}

                {offer.status === 'ACCEPTED' && (
                  <NextLink
                    href="/recycler/transactions"
                    className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
          <div className="card p-6 w-full max-w-md space-y-4 bg-[#191D19] border border-[#202620]">
            <div className="border-b border-[#202620] pb-3">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[#F4F6F1]">Adjust Offer Pricing</h3>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">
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
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">
                  Total Bid Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  value={newTotal}
                  onChange={(e) => setNewTotal(parseFloat(e.target.value) || 0)}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">
                  Message to Collector
                </label>
                <textarea
                  rows={2}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-sans resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#202620]">
                <button
                  type="button"
                  onClick={() => setEditingOffer(null)}
                  className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider disabled:opacity-50"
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