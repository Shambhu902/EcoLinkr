'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import {
  Package,
  PlusCircle,
  Tag,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';

export default function CollectorListingsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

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
    } finally {
      setLoading(false);
    }
  };

  const handleCancelListing = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this listing?')) return;
    try {
      await marketplaceApi.cancelListing(id);
      await loadListings();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel listing');
    }
  };

  const filteredListings = listings.filter((l) => {
    if (filterStatus === 'ALL') return true;
    return l.status === filterStatus;
  });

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
          <h1 className="text-3xl font-black text-white">My Material Listings</h1>
          <p className="text-sm text-[#A1A1AA]">
            Track status, review recycler offers, and manage published inventory.
          </p>
        </div>

        <NextLink
          href="/collector/create-listing"
          className="px-5 py-3 rounded-2xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Create New Listing
        </NextLink>
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {['ALL', 'AVAILABLE', 'UNDER_OFFER', 'TRANSACTION_PENDING', 'COMPLETED', 'DRAFT', 'CANCELLED'].map(
          (status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono transition-colors ${
                filterStatus === status
                  ? 'bg-[#C6F432] text-[#0B0B0C] font-semibold'
                  : 'bg-[#121214] text-[#A1A1AA] hover:text-white hover:bg-[#19191C]'
              }`}
            >
              {status}
            </button>
          )
        )}
      </div>

      {/* Listings List */}
      {loading ? (
        <div className="borderless-card p-12 text-center text-[#A1A1AA] text-sm">
          Loading your listings...
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="borderless-card p-12 text-center space-y-4">
          <Package className="w-10 h-10 text-[#A1A1AA] mx-auto opacity-50" />
          <h3 className="text-base font-bold text-white">No listings found</h3>
          <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto">
            You don&apos;t have any listings in this status. Create your first listing to start receiving offers from verified recyclers.
          </p>
          <NextLink
            href="/collector/create-listing"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs"
          >
            Create Listing Now
          </NextLink>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredListings.map((listing) => (
            <div
              key={listing._id}
              className="borderless-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono uppercase font-bold ${
                      listing.status === 'AVAILABLE'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : listing.status === 'UNDER_OFFER'
                        ? 'bg-amber-500/10 text-amber-400'
                        : listing.status === 'TRANSACTION_PENDING'
                        ? 'bg-cyan-500/10 text-cyan-400'
                        : listing.status === 'COMPLETED'
                        ? 'bg-[#C6F432]/10 text-[#C6F432]'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {listing.status}
                  </span>
                  <span className="text-xs text-[#A1A1AA] font-mono">{listing.categoryName}</span>
                </div>

                <h3 className="text-lg font-bold text-white">{listing.title}</h3>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#A1A1AA] font-mono">
                  <span>
                    Weight/Qty: {listing.unit === 'UNIT' ? `${listing.quantity} Units` : `${listing.weight} kg`}
                  </span>
                  <span>Condition: {listing.condition}</span>
                  <span>Est. Value: ₹{listing.estimatedValue?.toLocaleString('en-IN') || 0}</span>
                  <span>{listing.offersCount || 0} offers received</span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <NextLink
                  href={`/marketplace/${listing._id}`}
                  className="px-4 py-2 rounded-xl bg-[#19191C] text-white text-xs font-semibold hover:bg-[#202024] flex items-center gap-1.5 transition-colors"
                >
                  View Offers
                  <ChevronRight className="w-3.5 h-3.5" />
                </NextLink>

                {listing.status !== 'COMPLETED' && listing.status !== 'CANCELLED' && (
                  <button
                    type="button"
                    onClick={() => handleCancelListing(listing._id)}
                    className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                    title="Cancel Listing"
                  >
                    <Trash2 className="w-4 h-4" />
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
