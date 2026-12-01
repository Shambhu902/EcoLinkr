'use client';

import { Skeleton } from '@/components/ui/Skeleton';
import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
import { toast } from '@/lib/toast';
import { Spinner } from '@/components/ui/Spinner';
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Scale,
  MapPin,
  Calendar,
  Layers,
  X,
  User,
} from 'lucide-react';

export default function AdminMarketplacePage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [listings, setListings] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Detail Modal
  const [selectedListing, setSelectedListing] = useState<any | null>(null);
  const [listingOffers, setListingOffers] = useState<any[]>([]);
  const [loadingOffers, setLoadingOffers] = useState(false);

  // Notification
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login?redirect=/admin/marketplace');
      return;
    }
    if (user && user.role === 'ADMIN') {
      loadMarketplaceData();
    }
  }, [user, isAuthenticated, isLoading, statusFilter]);

  const loadMarketplaceData = async () => {
    setLoading(true);
    try {
      const [listRes, statsRes]: any = await Promise.all([
        marketplaceApi.getListings({
          status: statusFilter === 'ALL' ? undefined : statusFilter,
        }),
        marketplaceApi.getMarketplaceStats().catch(() => ({ stats: {} })),
      ]);
      setListings(listRes.listings || []);
      setStats(statsRes.stats || {});
    } catch (err: any) {
      console.error('Failed to load marketplace listings:', err);
      toast.error(err.message || 'Failed to load marketplace listings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const openListingDetail = async (listing: any) => {
    setSelectedListing(listing);
    setLoadingOffers(true);
    try {
      const res: any = await marketplaceApi.getOffers({ listingId: listing._id || listing.id });
      setListingOffers(res.offers || []);
    } catch (err: any) {
      console.error('Failed to load offers for listing:', err);
      toast.error(err.message || 'Failed to load offers for this listing.');
      setListingOffers([]);
    } finally {
      setLoadingOffers(false);
    }
  };

  const handleAdminCancelListing = async (listingId: string) => {
    if (!confirm('Are you sure you want to administratively cancel this listing?')) return;
    setCancellingId(listingId);
    try {
      await marketplaceApi.cancelListing(listingId);
      toast.success('Listing cancelled administratively.');
      if (selectedListing && (selectedListing._id === listingId || selectedListing.id === listingId)) {
        setSelectedListing(null);
      }
      await loadMarketplaceData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to cancel listing.');
    } finally {
      setCancellingId(null);
    }
  };

  const filteredListings = listings.filter((l) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      l.title?.toLowerCase().includes(term) ||
      l.category?.toLowerCase().includes(term) ||
      l.collectorName?.toLowerCase().includes(term) ||
      l.city?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="w-full space-y-6 pb-12">
      <AdminNav />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#FFFFFF] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#2E7D32]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32]">ADMIN CONSOLE</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#1F2933]">
            MARKETPLACE AUDIT & GOVERNANCE
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
            Monitor all posted e-waste listings, inspect active purchase bids, and manage listing lifecycle.
          </p>
        </div>
        <button
          onClick={loadMarketplaceData}
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Listings
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#6B7280]">Total Platform Listings</span>
          <div className="text-2xl font-bold font-mono text-[#1F2933]">{stats.totalListings || listings.length}</div>
        </div>
        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#6B7280]">Active Trading Batches</span>
          <div className="text-2xl font-bold font-mono text-[#2E7D32]">{stats.activeListings || 0}</div>
        </div>
        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#6B7280]">Settled Transactions</span>
          <div className="text-2xl font-bold font-mono text-[#1B5E20]">{stats.completedTransactions || 0}</div>
        </div>
      </div>

      {/* Search and Status Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto">
          {['ALL', 'ACTIVE', 'UNDER_OFFER', 'COMPLETED', 'CANCELLED', 'DRAFT'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all border ${
                statusFilter === st
                  ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
                  : 'bg-[#EFEDE6] text-[#4B5563] hover:text-[#1F2933] border-[#FFFFFF]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            placeholder="Search by title, collector, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9 pr-4 py-1.5 text-xs font-mono w-64"
          />
        </div>
      </div>

      {/* Listings Table */}
      <div className="card overflow-x-auto bg-[#EFEDE6] border border-[#FFFFFF]">
        <table className="w-full text-left text-xs font-sans">
          <thead className="bg-[#F7F5F0] text-[#6B7280] uppercase font-mono text-[10px] border-b border-[#FFFFFF]">
            <tr>
              <th className="px-5 py-3">Listing</th>
              <th className="px-5 py-3">Collector</th>
              <th className="px-5 py-3">Weight & Value</th>
              <th className="px-5 py-3">Location</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FFFFFF]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-4" role="status" aria-label="Loading marketplace listings">
                  <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-5 w-full" />)}
                  </div>
                </td>
              </tr>
            ) : filteredListings.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-xs font-mono text-[#6B7280]">
                  No material listings yet.
                </td>
              </tr>
            ) : (
              filteredListings.map((l) => (
                <tr key={l._id || l.id} className="hover:bg-[#FFFFFF]/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-[#1F2933] font-mono text-xs">{l.title}</div>
                    <div className="text-[11px] text-[#6B7280] font-mono">
                      {l.category} {l.subcategory ? `• ${l.subcategory}` : ''}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="text-[#1F2933] font-mono">{l.collectorName || 'Collector'}</div>
                    <div className="text-[10px] text-[#6B7280]">{l.collectorPhone || l.collectorEmail || '—'}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-mono text-[#1F2933] font-bold">{l.estimatedWeightKg || l.weight || 0} kg</div>
                    <div className="text-[11px] text-[#2E7D32] font-mono">
                      ₹{l.estimatedTotalValue || l.estimatedValue || 0}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[#4B5563]">
                    <div>{l.city || '—'}</div>
                    <div className="text-[10px] text-[#6B7280]">{l.state || ''}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] font-mono uppercase border ${
                        l.status === 'ACTIVE'
                          ? 'border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF]'
                          : l.status === 'UNDER_OFFER'
                          ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                          : l.status === 'COMPLETED'
                          ? 'border-[#1B5E20]/40 text-[#1B5E20] bg-[#FFFFFF]'
                          : 'border-[#FFFFFF] text-[#6B7280] bg-[#F7F5F0]'
                      }`}
                    >
                      {l.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openListingDetail(l)}
                        className="btn-secondary px-2.5 py-1 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
                        title="Inspect Listing"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                      {l.status !== 'CANCELLED' && l.status !== 'COMPLETED' && (
                        <button
                          onClick={() => handleAdminCancelListing(l._id || l.id)}
                          disabled={cancellingId === (l._id || l.id)}
                          className="p-1 border border-red-500/40 text-red-400 hover:bg-red-950/30 text-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                          title="Admin Cancel"
                        >
                          {cancellingId === (l._id || l.id) ? <Spinner className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Listing Detail & Bids Modal */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="card w-full max-w-2xl bg-[#EFEDE6] border border-[#FFFFFF] p-6 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-3">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#2E7D32] uppercase">
                  {selectedListing.status}
                </span>
                <h3 className="text-base font-bold font-mono text-[#1F2933] mt-1">{selectedListing.title}</h3>
              </div>
              <button onClick={() => setSelectedListing(null)} className="text-[#6B7280] hover:text-[#1F2933]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {/* Specification Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF]">
                  <span className="text-[#6B7280] font-mono uppercase text-[10px]">Weight</span>
                  <div className="text-[#1F2933] font-mono font-bold mt-0.5">
                    {selectedListing.estimatedWeightKg || selectedListing.weight || 0} kg
                  </div>
                </div>
                <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF]">
                  <span className="text-[#6B7280] font-mono uppercase text-[10px]">Est. Value</span>
                  <div className="text-[#2E7D32] font-mono font-bold mt-0.5">
                    ₹{selectedListing.estimatedTotalValue || selectedListing.estimatedValue || 0}
                  </div>
                </div>
                <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF]">
                  <span className="text-[#6B7280] font-mono uppercase text-[10px]">Condition</span>
                  <div className="text-[#1F2933] font-mono mt-0.5">{selectedListing.condition || 'ANY'}</div>
                </div>
                <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF]">
                  <span className="text-[#6B7280] font-mono uppercase text-[10px]">Category</span>
                  <div className="text-[#1F2933] font-mono mt-0.5">{selectedListing.category}</div>
                </div>
              </div>

              {/* Collector & Location */}
              <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF] space-y-1">
                <div className="text-[10px] font-mono uppercase text-[#6B7280]">Collector & Pickup Info</div>
                <div className="text-[#1F2933] font-mono">
                  {selectedListing.collectorName} ({selectedListing.collectorPhone || 'No phone'})
                </div>
                <div className="text-[#4B5563] flex items-center gap-1.5 font-sans">
                  <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
                  {selectedListing.address}, {selectedListing.city}, {selectedListing.state}{' '}
                  {selectedListing.pincode ? `- ${selectedListing.pincode}` : ''}
                </div>
              </div>

              {/* Active Offers on Listing */}
              <div className="space-y-2 pt-2">
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#1F2933] font-bold flex items-center justify-between">
                  <span>Recycler Bids ({listingOffers.length})</span>
                  {loadingOffers && <RefreshCw className="w-3 h-3 animate-spin text-[#2E7D32]" />}
                </h4>

                {listingOffers.length === 0 ? (
                  <div className="p-4 bg-[#F7F5F0] border border-[#FFFFFF] text-center text-xs font-mono text-[#6B7280]">
                    No offers received.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {listingOffers.map((o) => (
                      <div key={o._id || o.id} className="p-3 bg-[#F7F5F0] border border-[#FFFFFF] flex items-center justify-between">
                        <div>
                          <div className="font-bold text-[#1F2933] font-mono">{o.recyclerCompany || o.recyclerName}</div>
                          <div className="text-[10px] text-[#6B7280] font-mono">
                            Offered: ₹{o.offeredPricePerUnit}/kg • Status: {o.status}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold font-mono text-[#2E7D32]">
                            ₹{o.totalOfferedAmount}
                          </div>
                          <span className="text-[9px] text-[#6B7280] font-mono">
                            {new Date(o.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-[#FFFFFF] flex items-center justify-between">
              {selectedListing.status !== 'CANCELLED' && selectedListing.status !== 'COMPLETED' ? (
                <button
                  onClick={() => handleAdminCancelListing(selectedListing._id || selectedListing.id)}
                  disabled={cancellingId === (selectedListing._id || selectedListing.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-red-500/40 text-red-400 hover:bg-red-950/30 text-xs font-mono uppercase tracking-wider transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {cancellingId === (selectedListing._id || selectedListing.id) && <Spinner className="w-3.5 h-3.5" />}
                  Force Cancel Listing
                </button>
              ) : (
                <div />
              )}
              <button
                onClick={() => setSelectedListing(null)}
                className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}