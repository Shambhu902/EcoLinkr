'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import {
  Package,
  PlusCircle,
  ArrowLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { PageLoader, Spinner } from '@/components/ui/Spinner';

export default function CollectorListingsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/collector/listings');
      return;
    }
    if (user) {
      loadListings();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadListings = async () => {
    setLoading(true);
    try {
      const res: any = await marketplaceApi.getListings({ collectorId: user?._id });
      setListings(res.listings || []);
    } catch (err) {
      console.error('Failed to load listings:', err);
      toast.error((err as any)?.message || 'Failed to load your listings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelListing = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this listing?')) return;
    setCancellingId(id);
    try {
      await marketplaceApi.cancelListing(id);
      toast.success('Listing cancelled successfully.');
      await loadListings();
    } catch (err: any) {
      toast.error(err.message || 'Failed to cancel listing');
    } finally {
      setCancellingId(null);
    }
  };

  const filteredListings = listings.filter((l) => {
    if (filterStatus === 'ALL') return true;
    return l.status === filterStatus;
  });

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
          <h1 className="text-2xl sm:text-3xl font-black text-[#1F2933] uppercase">My Material Listings</h1>
          <p className="text-xs text-[#4B5563]">
            Track status, review recycler offers, and manage published inventory.
          </p>
        </div>

        <NextLink
          href="/collector/create-listing"
          className="btn-primary self-start sm:self-auto text-xs"
        >
          <PlusCircle className="w-4 h-4" />
          Create New Listing
        </NextLink>
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap items-center gap-1.5 bg-[#EFEDE6] border border-[#FFFFFF] p-1.5">
        {['ALL', 'AVAILABLE', 'UNDER_OFFER', 'TRANSACTION_PENDING', 'COMPLETED', 'DRAFT', 'CANCELLED'].map(
          (status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-colors border ${
                filterStatus === status
                  ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
                  : 'text-[#4B5563] hover:text-[#1F2933] hover:bg-[#FFFFFF] border-transparent'
              }`}
            >
              {status}
            </button>
          )
        )}
      </div>

      {/* Listings List */}
      {loading ? (
        <PageLoader label="Loading your listings..." />
      ) : filteredListings.length === 0 ? (
        <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-12 text-center space-y-4">
          <Package className="w-10 h-10 text-[#5B7F3A] mx-auto" />
          <h3 className="text-base font-bold text-[#1F2933]">No material listings yet.</h3>
          <p className="text-xs text-[#4B5563] max-w-sm mx-auto">
            You don&apos;t have any listings in this status. Create your first listing to start receiving offers from verified recyclers.
          </p>
          <NextLink
            href="/collector/create-listing"
            className="btn-primary text-xs"
          >
            Create Listing Now
          </NextLink>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredListings.map((listing) => (
            <div
              key={listing._id}
              className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 text-[10px] font-mono uppercase font-bold border ${
                      listing.status === 'AVAILABLE'
                        ? 'bg-[#2E7D32]/10 text-[#2E7D32] border-[#2E7D32]/30'
                        : listing.status === 'UNDER_OFFER'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : listing.status === 'COMPLETED'
                        ? 'bg-[#2E7D32]/10 text-[#2E7D32] border-[#2E7D32]/30'
                        : 'bg-[#FFFFFF] text-[#6B7280] border-[#E8E5DD]'
                    }`}
                  >
                    {listing.status}
                  </span>
                  <span className="text-xs text-[#6B7280] font-mono">{listing.categoryName}</span>
                </div>

                <h3 className="text-base font-bold text-[#1F2933]">{listing.title}</h3>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#4B5563] font-mono">
                  <span>
                    Weight/Qty: {listing.unit === 'UNIT' ? `${listing.quantity} Units` : `${listing.weight} kg`}
                  </span>
                  <span>Condition: {listing.condition}</span>
                  <span>Est. Value: ₹{listing.estimatedValue?.toLocaleString('en-IN') || 0}</span>
                  <span className="text-[#2E7D32]">{listing.offersCount || 0} offers received</span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <NextLink
                  href={`/marketplace/${listing._id}`}
                  className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
                >
                  View Offers
                  <ChevronRight className="w-3.5 h-3.5" />
                </NextLink>

                {listing.status !== 'COMPLETED' && listing.status !== 'CANCELLED' && (
                  <button
                    type="button"
                    onClick={() => handleCancelListing(listing._id)}
                    disabled={cancellingId === listing._id}
                    className="disabled:opacity-50 disabled:cursor-not-allowed p-2 bg-[#FFFFFF] border border-[#E8E5DD] text-red-400 hover:text-red-300 hover:border-red-500/40 transition-colors"
                    title="Cancel Listing"
                  >
                    {cancellingId === listing._id ? <Spinner className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
