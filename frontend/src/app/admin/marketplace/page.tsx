'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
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
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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
    } catch (err) {
      console.error('Failed to load offers for listing:', err);
      setListingOffers([]);
    } finally {
      setLoadingOffers(false);
    }
  };

  const handleAdminCancelListing = async (listingId: string) => {
    if (!confirm('Are you sure you want to administratively cancel this listing?')) return;
    try {
      await marketplaceApi.cancelListing(listingId);
      setToast({ type: 'success', text: 'Listing cancelled administratively.' });
      if (selectedListing && (selectedListing._id === listingId || selectedListing.id === listingId)) {
        setSelectedListing(null);
      }
      await loadMarketplaceData();
    } catch (err: any) {
      setToast({ type: 'error', text: err.message || 'Failed to cancel listing.' });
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
    <div className="space-y-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">Marketplace Administration</h1>
          <p className="text-sm text-[#A1A1AA]">
            Monitor all posted e-waste listings, inspect active purchase bids, and manage listing lifecycle.
          </p>
        </div>
        <button
          onClick={loadMarketplaceData}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#121214] text-white text-xs hover:bg-[#1A1A1E] transition-colors self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Listings
        </button>
      </div>

      {/* Admin Navigation */}
      <AdminNav />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl text-xs font-medium ${
            toast.type === 'success' ? 'bg-[#C6F432]/10 text-[#C6F432]' : 'bg-red-500/10 text-red-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span>{toast.text}</span>
          </div>
          <button onClick={() => setToast(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#121214] space-y-1">
          <span className="text-xs text-[#A1A1AA]">Total Platform Listings</span>
          <div className="text-2xl font-black text-white">{stats.totalListings || listings.length}</div>
        </div>
        <div className="p-5 rounded-2xl bg-[#121214] space-y-1">
          <span className="text-xs text-[#A1A1AA]">Active Trading Listings</span>
          <div className="text-2xl font-black text-[#C6F432]">{stats.activeListings || 0}</div>
        </div>
        <div className="p-5 rounded-2xl bg-[#121214] space-y-1">
          <span className="text-xs text-[#A1A1AA]">Total Completed Transactions</span>
          <div className="text-2xl font-black text-[#F5E6CC]">{stats.completedTransactions || 0}</div>
        </div>
      </div>

      {/* Search and Status Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#121214] rounded-xl w-max">
          {['ALL', 'ACTIVE', 'UNDER_OFFER', 'COMPLETED', 'CANCELLED', 'DRAFT'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === st
                  ? 'bg-[#C6F432] text-[#0B0B0C] font-bold'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="text"
            placeholder="Search by title, collector, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl bg-[#121214] text-white text-xs w-64 focus:ring-1 focus:ring-[#C6F432]"
          />
        </div>
      </div>

      {/* Listings Table */}
      <div className="bg-[#121214] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1A1A1E] text-[#A1A1AA] uppercase font-mono">
              <tr>
                <th className="px-5 py-4">Listing</th>
                <th className="px-5 py-4">Collector</th>
                <th className="px-5 py-4">Weight & Value</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1E]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#A1A1AA]">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#C6F432]" />
                    Loading marketplace listings...
                  </td>
                </tr>
              ) : filteredListings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#A1A1AA]">
                    No listings found matching filter.
                  </td>
                </tr>
              ) : (
                filteredListings.map((l) => (
                  <tr key={l._id || l.id} className="hover:bg-[#161619] transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-bold text-white text-sm">{l.title}</div>
                      <div className="text-[11px] text-[#A1A1AA] font-mono">
                        {l.category} {l.subcategory ? `• ${l.subcategory}` : ''}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-white font-medium">{l.collectorName || 'Collector'}</div>
                      <div className="text-[10px] text-[#A1A1AA]">{l.collectorPhone || l.collectorEmail || '—'}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-mono text-white font-bold">{l.estimatedWeightKg || l.weight || 0} kg</div>
                      <div className="text-[11px] text-[#C6F432] font-mono">
                        ₹{l.estimatedTotalValue || l.estimatedValue || 0}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#A1A1AA]">
                      <div>{l.city || '—'}</div>
                      <div className="text-[10px]">{l.state || ''}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                          l.status === 'ACTIVE'
                            ? 'bg-[#C6F432]/10 text-[#C6F432]'
                            : l.status === 'UNDER_OFFER'
                            ? 'bg-amber-500/20 text-amber-400'
                            : l.status === 'COMPLETED'
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openListingDetail(l)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#1A1A1E] text-white hover:bg-[#27272A] transition-colors flex items-center gap-1.5"
                          title="Inspect Listing"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </button>
                        {l.status !== 'CANCELLED' && l.status !== 'COMPLETED' && (
                          <button
                            onClick={() => handleAdminCancelListing(l._id || l.id)}
                            className="p-1.5 rounded-lg bg-[#1A1A1E] text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors"
                            title="Admin Cancel"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      </div>

      {/* Listing Detail & Bids Modal */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-[#121214] rounded-2xl p-6 space-y-5 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1A1A1E] text-[#C6F432]">
                  {selectedListing.status}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">{selectedListing.title}</h3>
              </div>
              <button onClick={() => setSelectedListing(null)} className="text-[#A1A1AA] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
              {/* Specification Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[#1A1A1E]">
                  <span className="text-[#A1A1AA] text-[10px]">Weight</span>
                  <div className="text-white font-mono font-bold mt-0.5">
                    {selectedListing.estimatedWeightKg || selectedListing.weight || 0} kg
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#1A1A1E]">
                  <span className="text-[#A1A1AA] text-[10px]">Estimated Value</span>
                  <div className="text-[#C6F432] font-mono font-bold mt-0.5">
                    ₹{selectedListing.estimatedTotalValue || selectedListing.estimatedValue || 0}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#1A1A1E]">
                  <span className="text-[#A1A1AA] text-[10px]">Condition</span>
                  <div className="text-white font-medium mt-0.5">{selectedListing.condition || 'ANY'}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#1A1A1E]">
                  <span className="text-[#A1A1AA] text-[10px]">Category</span>
                  <div className="text-white font-medium mt-0.5">{selectedListing.category}</div>
                </div>
              </div>

              {/* Collector & Location */}
              <div className="p-3.5 rounded-xl bg-[#1A1A1E] space-y-1.5">
                <div className="text-[#A1A1AA] font-bold">Collector & Pickup Info</div>
                <div className="text-white font-medium">
                  {selectedListing.collectorName} ({selectedListing.collectorPhone || 'No phone'})
                </div>
                <div className="text-[#A1A1AA] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C6F432]" />
                  {selectedListing.address}, {selectedListing.city}, {selectedListing.state}{' '}
                  {selectedListing.pincode ? `- ${selectedListing.pincode}` : ''}
                </div>
              </div>

              {/* Active Offers on Listing */}
              <div className="space-y-2">
                <h4 className="font-bold text-white flex items-center justify-between">
                  <span>Recycler Bids ({listingOffers.length})</span>
                  {loadingOffers && <RefreshCw className="w-3 h-3 animate-spin text-[#C6F432]" />}
                </h4>

                {listingOffers.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#1A1A1E] text-center text-[#A1A1AA]">
                    No purchase offers submitted for this listing yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {listingOffers.map((o) => (
                      <div key={o._id || o.id} className="p-3 rounded-xl bg-[#1A1A1E] flex items-center justify-between">
                        <div>
                          <div className="font-bold text-white">{o.recyclerCompany || o.recyclerName}</div>
                          <div className="text-[10px] text-[#A1A1AA] font-mono">
                            Offered: ₹{o.offeredPricePerUnit}/kg • Status: {o.status}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold font-mono text-[#C6F432]">
                            ₹{o.totalOfferedAmount}
                          </div>
                          <span className="text-[9px] text-[#A1A1AA]">
                            {new Date(o.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-[#1E1E22] flex items-center justify-between">
              {selectedListing.status !== 'CANCELLED' && selectedListing.status !== 'COMPLETED' ? (
                <button
                  onClick={() => handleAdminCancelListing(selectedListing._id || selectedListing.id)}
                  className="px-4 py-2 rounded-xl bg-red-900/30 text-red-400 hover:bg-red-900/50 text-xs font-bold transition-colors"
                >
                  Force Cancel Listing
                </button>
              ) : (
                <div />
              )}
              <button
                onClick={() => setSelectedListing(null)}
                className="px-4 py-2 rounded-xl bg-[#1A1A1E] text-white hover:bg-[#27272A] text-xs font-medium"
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
