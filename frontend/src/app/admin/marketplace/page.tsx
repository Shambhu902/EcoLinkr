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
    <div className="w-full space-y-6 pb-12">
      <AdminNav />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#202620] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#39FF14]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#39FF14]">ADMIN CONSOLE</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#F4F6F1]">
            MARKETPLACE AUDIT & GOVERNANCE
          </h1>
          <p className="text-xs text-[#A2AAA0] mt-1 font-sans">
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

      {/* Toast Notification */}
      {toast && (
        <div
          className={`flex items-center justify-between p-3.5 text-xs font-mono uppercase tracking-wider border ${
            toast.type === 'success' ? 'bg-[#191D19] border-[#39FF14]/50 text-[#39FF14]' : 'bg-red-950/20 border-red-500/50 text-red-400'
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card p-4 bg-[#191D19] border border-[#202620] space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#737C73]">Total Platform Listings</span>
          <div className="text-2xl font-bold font-mono text-[#F4F6F1]">{stats.totalListings || listings.length}</div>
        </div>
        <div className="card p-4 bg-[#191D19] border border-[#202620] space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#737C73]">Active Trading Batches</span>
          <div className="text-2xl font-bold font-mono text-[#39FF14]">{stats.activeListings || 0}</div>
        </div>
        <div className="card p-4 bg-[#191D19] border border-[#202620] space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#737C73]">Settled Transactions</span>
          <div className="text-2xl font-bold font-mono text-[#A3FF12]">{stats.completedTransactions || 0}</div>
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
                  ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
                  : 'bg-[#191D19] text-[#A2AAA0] hover:text-[#F4F6F1] border-[#202620]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#737C73]" />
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
      <div className="card overflow-x-auto bg-[#191D19] border border-[#202620]">
        <table className="w-full text-left text-xs font-sans">
          <thead className="bg-[#111311] text-[#737C73] uppercase font-mono text-[10px] border-b border-[#202620]">
            <tr>
              <th className="px-5 py-3">Listing</th>
              <th className="px-5 py-3">Collector</th>
              <th className="px-5 py-3">Weight & Value</th>
              <th className="px-5 py-3">Location</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#202620]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-xs font-mono text-[#737C73]">
                  <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-[#39FF14]" />
                  Loading marketplace listings...
                </td>
              </tr>
            ) : filteredListings.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-xs font-mono text-[#737C73]">
                  No material listings yet.
                </td>
              </tr>
            ) : (
              filteredListings.map((l) => (
                <tr key={l._id || l.id} className="hover:bg-[#202620]/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-[#F4F6F1] font-mono text-xs">{l.title}</div>
                    <div className="text-[11px] text-[#737C73] font-mono">
                      {l.category} {l.subcategory ? `• ${l.subcategory}` : ''}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="text-[#F4F6F1] font-mono">{l.collectorName || 'Collector'}</div>
                    <div className="text-[10px] text-[#737C73]">{l.collectorPhone || l.collectorEmail || '—'}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-mono text-[#F4F6F1] font-bold">{l.estimatedWeightKg || l.weight || 0} kg</div>
                    <div className="text-[11px] text-[#39FF14] font-mono">
                      ₹{l.estimatedTotalValue || l.estimatedValue || 0}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[#A2AAA0]">
                    <div>{l.city || '—'}</div>
                    <div className="text-[10px] text-[#737C73]">{l.state || ''}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] font-mono uppercase border ${
                        l.status === 'ACTIVE'
                          ? 'border-[#39FF14]/40 text-[#39FF14] bg-[#202620]'
                          : l.status === 'UNDER_OFFER'
                          ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                          : l.status === 'COMPLETED'
                          ? 'border-[#A3FF12]/40 text-[#A3FF12] bg-[#202620]'
                          : 'border-[#202620] text-[#737C73] bg-[#111311]'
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
                          className="p-1 border border-red-500/40 text-red-400 hover:bg-red-950/30 text-xs transition-colors"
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

      {/* Listing Detail & Bids Modal */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
          <div className="card w-full max-w-2xl bg-[#191D19] border border-[#202620] p-6 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#202620] pb-3">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-[#111311] border border-[#202620] text-[#39FF14] uppercase">
                  {selectedListing.status}
                </span>
                <h3 className="text-base font-bold font-mono text-[#F4F6F1] mt-1">{selectedListing.title}</h3>
              </div>
              <button onClick={() => setSelectedListing(null)} className="text-[#737C73] hover:text-[#F4F6F1]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {/* Specification Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-3 bg-[#111311] border border-[#202620]">
                  <span className="text-[#737C73] font-mono uppercase text-[10px]">Weight</span>
                  <div className="text-[#F4F6F1] font-mono font-bold mt-0.5">
                    {selectedListing.estimatedWeightKg || selectedListing.weight || 0} kg
                  </div>
                </div>
                <div className="p-3 bg-[#111311] border border-[#202620]">
                  <span className="text-[#737C73] font-mono uppercase text-[10px]">Est. Value</span>
                  <div className="text-[#39FF14] font-mono font-bold mt-0.5">
                    ₹{selectedListing.estimatedTotalValue || selectedListing.estimatedValue || 0}
                  </div>
                </div>
                <div className="p-3 bg-[#111311] border border-[#202620]">
                  <span className="text-[#737C73] font-mono uppercase text-[10px]">Condition</span>
                  <div className="text-[#F4F6F1] font-mono mt-0.5">{selectedListing.condition || 'ANY'}</div>
                </div>
                <div className="p-3 bg-[#111311] border border-[#202620]">
                  <span className="text-[#737C73] font-mono uppercase text-[10px]">Category</span>
                  <div className="text-[#F4F6F1] font-mono mt-0.5">{selectedListing.category}</div>
                </div>
              </div>

              {/* Collector & Location */}
              <div className="p-3 bg-[#111311] border border-[#202620] space-y-1">
                <div className="text-[10px] font-mono uppercase text-[#737C73]">Collector & Pickup Info</div>
                <div className="text-[#F4F6F1] font-mono">
                  {selectedListing.collectorName} ({selectedListing.collectorPhone || 'No phone'})
                </div>
                <div className="text-[#A2AAA0] flex items-center gap-1.5 font-sans">
                  <MapPin className="w-3.5 h-3.5 text-[#39FF14]" />
                  {selectedListing.address}, {selectedListing.city}, {selectedListing.state}{' '}
                  {selectedListing.pincode ? `- ${selectedListing.pincode}` : ''}
                </div>
              </div>

              {/* Active Offers on Listing */}
              <div className="space-y-2 pt-2">
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#F4F6F1] font-bold flex items-center justify-between">
                  <span>Recycler Bids ({listingOffers.length})</span>
                  {loadingOffers && <RefreshCw className="w-3 h-3 animate-spin text-[#39FF14]" />}
                </h4>

                {listingOffers.length === 0 ? (
                  <div className="p-4 bg-[#111311] border border-[#202620] text-center text-xs font-mono text-[#737C73]">
                    No offers received.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {listingOffers.map((o) => (
                      <div key={o._id || o.id} className="p-3 bg-[#111311] border border-[#202620] flex items-center justify-between">
                        <div>
                          <div className="font-bold text-[#F4F6F1] font-mono">{o.recyclerCompany || o.recyclerName}</div>
                          <div className="text-[10px] text-[#737C73] font-mono">
                            Offered: ₹{o.offeredPricePerUnit}/kg • Status: {o.status}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold font-mono text-[#39FF14]">
                            ₹{o.totalOfferedAmount}
                          </div>
                          <span className="text-[9px] text-[#737C73] font-mono">
                            {new Date(o.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-[#202620] flex items-center justify-between">
              {selectedListing.status !== 'CANCELLED' && selectedListing.status !== 'COMPLETED' ? (
                <button
                  onClick={() => handleAdminCancelListing(selectedListing._id || selectedListing.id)}
                  className="px-4 py-2 border border-red-500/40 text-red-400 hover:bg-red-950/30 text-xs font-mono uppercase tracking-wider transition-colors"
                >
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