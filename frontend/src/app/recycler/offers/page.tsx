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
import { toast } from '@/lib/toast';
import { Spinner } from '@/components/ui/Spinner';

export default function RecyclerOffersPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);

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
      toast.error((err as any)?.message || 'Failed to load submitted offers.');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawOffer = async (offerId: string) => {
    if (!confirm('Are you sure you want to withdraw this purchase proposal?')) return;
    setWithdrawingId(offerId);
    try {
      await marketplaceApi.withdrawOffer(offerId);
      toast.success('Offer withdrawn successfully.');
      await loadOffers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to withdraw offer');
    } finally {
      setWithdrawingId(null);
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
      toast.success('Offer updated successfully.');
      await loadOffers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update offer');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#FFFFFF] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#2E7D32]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32]">RECYCLER OPERATIONS</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#1F2933]">
            SUBMITTED PURCHASE OFFERS
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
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
        <div className="card p-12 text-center text-[#6B7280] text-xs font-mono uppercase tracking-wider bg-[#EFEDE6] border border-[#FFFFFF]">
          <Spinner className="w-5 h-5 mx-auto mb-2 text-[#2E7D32]" />
          Loading submitted offers...
        </div>
      ) : offers.length === 0 ? (
        <div className="card p-12 text-center space-y-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <Send className="w-8 h-8 text-[#6B7280] mx-auto opacity-50" />
          <h3 className="text-sm font-bold font-mono text-[#1F2933]">No offers received</h3>
          <p className="text-xs text-[#6B7280] max-w-sm mx-auto font-sans">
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
              className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#EFEDE6] border border-[#FFFFFF]"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 text-[10px] font-mono uppercase border ${
                      offer.status === 'ACCEPTED'
                        ? 'border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF]'
                        : offer.status === 'ACTIVE'
                        ? 'border-[#1B5E20]/40 text-[#1B5E20] bg-[#FFFFFF]'
                        : offer.status === 'REJECTED'
                        ? 'border-red-500/40 text-red-400 bg-red-950/20'
                        : 'border-[#FFFFFF] text-[#6B7280] bg-[#F7F5F0]'
                    }`}
                  >
                    {offer.status}
                  </span>
                  <span className="text-xs text-[#1F2933] font-mono font-medium">
                    {offer.listingId?.title || 'E-Waste Item'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-xs text-[#4B5563] font-mono">
                  <div>
                    Offered Price:{' '}
                    <span className="text-[#2E7D32] font-bold">₹{offer.totalOfferedAmount?.toLocaleString('en-IN')}</span>
                  </div>
                  <div>Unit Rate: ₹{offer.offeredPricePerUnit}</div>
                  <div>Validity: {offer.validityDays} Days</div>
                  {offer.proposedPickupDate && (
                    <div>Pickup: {new Date(offer.proposedPickupDate).toLocaleDateString()}</div>
                  )}
                </div>

                {offer.message && (
                  <p className="text-xs text-[#4B5563] italic bg-[#F7F5F0] border border-[#FFFFFF] p-2.5 font-sans">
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
                      disabled={withdrawingId === offer._id}
                      className="px-3.5 py-1.5 border border-red-500/40 text-red-400 hover:bg-red-950/30 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                    >
                      {withdrawingId === offer._id ? <Spinner className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5" />}
                      {withdrawingId === offer._id ? 'Withdrawing...' : 'Withdraw'}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="card p-6 w-full max-w-md space-y-4 bg-[#EFEDE6] border border-[#FFFFFF]">
            <div className="border-b border-[#FFFFFF] pb-3">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[#1F2933]">Adjust Offer Pricing</h3>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#4B5563]">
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
                <label className="text-[10px] font-mono uppercase text-[#4B5563]">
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
                <label className="text-[10px] font-mono uppercase text-[#4B5563]">
                  Message to Collector
                </label>
                <textarea
                  rows={2}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-sans resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#FFFFFF]">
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
                  className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider disabled:opacity-50 flex items-center gap-2"
                >
                  {isUpdating && <Spinner className="w-3.5 h-3.5" />}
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