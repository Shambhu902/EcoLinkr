'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi, catalogApi, authApi, aiApi } from '@/lib/api';
import {
  Package,
  PlusCircle,
  Tag,
  CheckCircle2,
  Clock,
  QrCode,
  DollarSign,
  TrendingUp,
  MapPin,
  Sparkles,
  AlertCircle,
  X,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export default function CollectorDashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  // State
  const [listings, setListings] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [nearbyRecyclers, setNearbyRecyclers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // New Listing Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [selectedCat, setSelectedCat] = useState('mobile-devices');
  const [selectedMatId, setSelectedMatId] = useState('');
  const [newWeight, setNewWeight] = useState(1);
  const [newQuantity, setNewQuantity] = useState(1);
  const [newUnit, setNewUnit] = useState('KG');
  const [newCondition, setNewCondition] = useState('working');
  const [newDesc, setNewDesc] = useState('');
  const [estimatedVal, setEstimatedVal] = useState(0);
  const [aiSuggestions, setAiSuggestions] = useState<any>(null);
  const [isEstimating, setIsEstimating] = useState(false);
  const [isSubmittingListing, setIsSubmittingListing] = useState(false);

  // Selected Listing for viewing offers
  const [viewingListingId, setViewingListingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/dashboard/collector');
      return;
    }

    if (user) {
      loadDashboardData();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadDashboardData = async () => {
    setLoadingData(true);
    try {
      const [listRes, txnRes, catRes, matRes, recRes]: any = await Promise.all([
        marketplaceApi.getListings({ collectorId: user?._id }).catch(() => ({ listings: [] })),
        marketplaceApi.getTransactions({ collectorId: user?._id }).catch(() => ({ transactions: [] })),
        catalogApi.getCategories().catch(() => ({ categories: [] })),
        catalogApi.getMaterials().catch(() => ({ materials: [] })),
        authApi.getNearbyRecyclers().catch(() => ({ recyclers: [] })),
      ]);

      setListings(listRes.listings || []);
      setTransactions(txnRes.transactions || []);
      setCategories(catRes.categories || []);
      setMaterials(matRes.materials || []);
      setNearbyRecyclers(recRes.recyclers || []);

      if (matRes.materials && matRes.materials.length > 0) {
        setSelectedMatId(matRes.materials[0]._id);
      }
    } catch (err) {
      console.error('Error loading collector dashboard:', err);
    } finally {
      setLoadingData(false);
    }
  };

  // Run Valuation when inputs change
  useEffect(() => {
    if (!selectedMatId) return;
    async function calculateVal() {
      setIsEstimating(true);
      try {
        const valRes: any = await catalogApi.getValuation({
          materialId: selectedMatId,
          weight: Number(newWeight),
          quantity: Number(newQuantity),
          condition: newCondition,
        });
        if (valRes.valuation) {
          setEstimatedVal(valRes.valuation.estimatedValue);
        }
      } catch (err) {
        console.error('Valuation error:', err);
      } finally {
        setIsEstimating(false);
      }
    }
    calculateVal();
  }, [selectedMatId, newWeight, newQuantity, newCondition]);

  // AI Classification Trigger
  const handleAiClassify = async (hintText: string) => {
    if (!hintText) return;
    try {
      const aiRes: any = await aiApi.classifyImage({ hints: hintText });
      if (aiRes.prediction) {
        setAiSuggestions(aiRes.prediction);
        if (aiRes.prediction.category) {
          setSelectedCat(aiRes.prediction.category);
          // find matching material
          const match = materials.find((m) => m.categoryId === aiRes.prediction.category);
          if (match) setSelectedMatId(match._id);
        }
        if (aiRes.prediction.suggestedCondition) {
          setNewCondition(aiRes.prediction.suggestedCondition);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submit Listing
  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingListing(true);
    try {
      const selectedMat = materials.find((m) => m._id === selectedMatId);
      const catObj = categories.find((c) => c.id === selectedCat);

      await marketplaceApi.createListing({
        collectorId: user?._id,
        collectorName: user?.name,
        collectorPhone: user?.phone,
        title: newTitle,
        categoryId: selectedCat,
        categoryName: catObj?.name || 'Mobile Devices',
        materialId: selectedMatId,
        materialName: selectedMat?.name || newTitle,
        description: newDesc,
        weight: Number(newWeight),
        quantity: Number(newQuantity),
        unit: newUnit,
        condition: newCondition,
        estimatedValue: estimatedVal,
        location: user?.address || { city: 'New Delhi', state: 'Delhi' },
      });

      setIsModalOpen(false);
      setNewTitle('');
      setNewDesc('');
      await loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Failed to create listing');
    } finally {
      setIsSubmittingListing(false);
    }
  };

  // Accept Offer Handler
  const handleAcceptOffer = async (offerId: string) => {
    if (!confirm('Are you sure you want to accept this offer? A transaction will be initiated.')) return;
    try {
      const res: any = await marketplaceApi.acceptOffer(offerId);
      if (res.transaction) {
        router.push(`/transactions/${res.transaction._id}`);
      } else {
        await loadDashboardData();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to accept offer');
    }
  };

  // Reject Offer Handler
  const handleRejectOffer = async (offerId: string) => {
    try {
      await marketplaceApi.rejectOffer(offerId);
      await loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Failed to reject offer');
    }
  };

  // Computed metrics
  const activeListings = listings.filter((l) => ['AVAILABLE', 'UNDER_OFFER'].includes(l.status));
  const completedTxns = transactions.filter((t) => t.status === 'COMPLETED');
  const totalEarnings = completedTxns.reduce(
    (sum, t) => sum + (t.verification?.actualAmountPaid || t.agreedAmount || 0),
    0
  );
  const pendingPayments = transactions
    .filter((t) => ['HANDOVER_PENDING', 'HANDOVER_VERIFIED', 'RECYCLER_CONFIRMED'].includes(t.status))
    .reduce((sum, t) => sum + (t.agreedAmount || 0), 0);

  if (isLoading || loadingData) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="inline-block w-8 h-8 border-2 border-[#C6F432] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-[#A1A1AA] font-mono">Loading Collector Workspace...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Collector Hub <span className="text-[#C6F432]">·</span> {user?.name}
          </h1>
          <p className="text-xs text-[#A1A1AA] mt-1">
            Manage your electronic waste inventory, monitor recycler bids, and verify custody handovers.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-sm hover:bg-[#B5E622] transition-transform hover:scale-[1.02] flex items-center gap-2 shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          Add E-Waste Batch
        </button>
      </div>

      {/* METRICS ROW (6 Metrics required by prompt) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Total Batches</div>
          <div className="text-2xl font-bold font-mono text-white">{listings.length}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Active Listings</div>
          <div className="text-2xl font-bold font-mono text-[#C6F432]">{activeListings.length}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Bids Received</div>
          <div className="text-2xl font-bold font-mono text-[#F5E6CC]">
            {listings.reduce((sum, l) => sum + (l.offersCount || 0), 0)}
          </div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Completed Txns</div>
          <div className="text-2xl font-bold font-mono text-white">{completedTxns.length}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Total Earnings</div>
          <div className="text-2xl font-bold font-mono text-[#C6F432]">₹{totalEarnings.toLocaleString()}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Pending Payments</div>
          <div className="text-2xl font-bold font-mono text-[#A1A1AA]">₹{pendingPayments.toLocaleString()}</div>
        </div>
      </div>

      {/* TABS / SECTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 8 Cols: My Listings & Incoming Offers */}
        <div className="lg:col-span-8 space-y-8">
          {/* MY LISTINGS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-[#C6F432]" />
                My Listed Materials ({listings.length})
              </h2>
            </div>

            {listings.length === 0 ? (
              <div className="borderless-card p-8 text-center space-y-3 bg-[#121214]">
                <Package className="w-8 h-8 text-[#A1A1AA] mx-auto opacity-50" />
                <p className="text-sm text-[#A1A1AA]">No listings created yet.</p>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#19191C] text-[#C6F432] text-xs font-semibold hover:bg-[#202024]"
                >
                  Create your first batch
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {listings.map((item) => (
                  <div
                    key={item._id}
                    className="borderless-card p-5 space-y-3 bg-[#121214] hover:bg-[#151518] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-[#19191C] text-[#C6F432] font-mono text-[10px]">
                            {item.categoryName}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-mono text-[10px] ${
                              item.status === 'AVAILABLE'
                                ? 'bg-[#C6F432]/10 text-[#C6F432]'
                                : item.status === 'UNDER_OFFER'
                                ? 'bg-[#F5E6CC]/15 text-[#F5E6CC]'
                                : item.status === 'COMPLETED'
                                ? 'bg-white/10 text-white'
                                : 'bg-[#19191C] text-[#A1A1AA]'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-white mt-1.5">{item.title}</h3>
                        <p className="text-xs text-[#A1A1AA] line-clamp-1 mt-0.5">{item.description}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xs text-[#A1A1AA] font-mono">Catalog Valuation</div>
                        <div className="text-base font-bold font-mono text-white">
                          ₹{item.estimatedValue?.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#A1A1AA] pt-2 border-t border-[#19191C]">
                      <div className="flex items-center gap-3">
                        <span>Quantity: <strong className="text-white">{item.unit === 'UNIT' ? `${item.quantity} Units` : `${item.weight} kg`}</strong></span>
                        <span>Condition: <strong className="text-white capitalize">{item.condition}</strong></span>
                      </div>

                      <div className="flex items-center gap-2">
                        <NextLink
                          href={`/marketplace/${item._id}`}
                          className="px-3 py-1.5 rounded-lg bg-[#19191C] text-[#C6F432] hover:bg-[#202024] font-medium flex items-center gap-1"
                        >
                          Offers ({item.offersCount || 0})
                          <ChevronRight className="w-3.5 h-3.5" />
                        </NextLink>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* TRANSACTION HISTORY */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#006B70]" />
              Custody Transfer & Handover History ({transactions.length})
            </h2>

            {transactions.length === 0 ? (
              <div className="borderless-card p-6 text-center text-xs text-[#A1A1AA] bg-[#121214]">
                No custody transactions initiated yet. Accepted offers will appear here for QR verification.
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((txn) => (
                  <NextLink
                    key={txn._id}
                    href={`/transactions/${txn._id}`}
                    className="borderless-card p-4 flex items-center justify-between bg-[#121214] hover:bg-[#161619] transition-colors block"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-white">
                          {txn.transactionNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-mono text-[10px] ${
                            txn.status === 'COMPLETED'
                              ? 'bg-[#C6F432]/10 text-[#C6F432]'
                              : txn.status === 'HANDOVER_VERIFIED'
                              ? 'bg-[#006B70]/30 text-white'
                              : 'bg-[#F5E6CC]/15 text-[#F5E6CC]'
                          }`}
                        >
                          {txn.status}
                        </span>
                      </div>
                      <div className="text-xs text-[#A1A1AA]">
                        Recycler: <strong className="text-white">{txn.recyclerCompany || txn.recyclerName}</strong> · Material: {txn.materialName}
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-4">
                      <div>
                        <div className="text-xs text-[#A1A1AA] font-mono">Agreed Payout</div>
                        <div className="text-sm font-bold font-mono text-[#C6F432]">
                          ₹{txn.agreedAmount?.toLocaleString()}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#A1A1AA]" />
                    </div>
                  </NextLink>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 4 Cols: Nearby Recyclers & Material Valuation Quick Tool */}
        <div className="lg:col-span-4 space-y-6">
          {/* NEARBY RECYCLERS */}
          <div className="borderless-card p-6 space-y-4 bg-[#121214]">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#C6F432] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Nearby Certified Recyclers
              </h3>
            </div>

            <div className="space-y-3">
              {nearbyRecyclers.slice(0, 4).map((rec) => (
                <div key={rec._id} className="p-3.5 rounded-xl bg-[#19191C] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-white">{rec.companyName || rec.name}</h4>
                    <span className="text-[10px] font-mono text-[#C6F432] bg-[#C6F432]/10 px-2 py-0.5 rounded-full">
                      ~{rec.distanceKm} km away
                    </span>
                  </div>
                  <p className="text-[11px] text-[#A1A1AA] line-clamp-1">{rec.facilityAddress || 'Authorized Processing Facility'}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {rec.acceptedCategories?.slice(0, 3).map((c: string) => (
                      <span key={c} className="text-[9px] px-1.5 py-0.5 rounded bg-[#121214] text-[#A1A1AA] font-mono">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* VALUATION CALCULATOR WIDGET */}
          <div className="borderless-card p-6 space-y-4 bg-gradient-to-b from-[#121214] to-[#0F0F10]">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#F5E6CC]">
              <Sparkles className="w-3.5 h-3.5" /> Instant E-Waste Estimator
            </div>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Transparent spot benchmark calculated from current recycling refinery scrap indices.
            </p>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] text-[#A1A1AA]">Material Category</label>
                <select
                  value={selectedMatId}
                  onChange={(e) => setSelectedMatId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#19191C] text-xs text-white"
                >
                  {materials.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.basePricePerUnit} ₹/{m.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] text-[#A1A1AA]">Weight (kg)</label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.5"
                    value={newWeight}
                    onChange={(e) => setNewWeight(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#19191C] text-xs text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-[#A1A1AA]">Condition</label>
                  <select
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#19191C] text-xs text-white capitalize"
                  >
                    <option value="brandNew">Brand New (1.25x)</option>
                    <option value="working">Working (1.0x)</option>
                    <option value="minorFlaws">Minor Flaws (0.75x)</option>
                    <option value="broken">Broken (0.45x)</option>
                    <option value="scrapOnly">Scrap Only (0.25x)</option>
                  </select>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0B0B0C] flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Calculated Benchmark</div>
                  <div className="text-lg font-bold font-mono text-[#C6F432]">₹{estimatedVal?.toLocaleString()}</div>
                </div>
                {isEstimating && (
                  <span className="w-3.5 h-3.5 border-2 border-[#C6F432] border-t-transparent rounded-full animate-spin" />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CREATE LISTING MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="borderless-card p-6 sm:p-8 max-w-xl w-full bg-[#121214] max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#19191C]">
              <div>
                <h3 className="text-lg font-bold text-white">Add E-Waste Batch</h3>
                <p className="text-xs text-[#A1A1AA]">List your electronic items for verified recycler bids</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-[#A1A1AA] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Listing Title</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. 15 Used Dell Motherboards with Gold Edge Connectors"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAiClassify(newTitle)}
                    className="px-3 py-2 rounded-xl bg-[#19191C] text-[#C6F432] hover:bg-[#202024] text-xs font-mono flex items-center gap-1 shrink-0"
                    title="AI Auto-Detect Category"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> AI Suggest
                  </button>
                </div>
              </div>

              {aiSuggestions && (
                <div className="p-3 rounded-xl bg-[#006B70]/20 text-xs text-[#C6F432] space-y-1">
                  <div className="font-semibold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> AI Detected: {aiSuggestions.categoryName} ({Math.round(aiSuggestions.confidence * 100)}% match)
                  </div>
                  <div className="text-[11px] text-[#A1A1AA]">
                    Hazard advisory: {aiSuggestions.safetyAdvisory}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Category</label>
                  <select
                    value={selectedCat}
                    onChange={(e) => {
                      setSelectedCat(e.target.value);
                      const match = materials.find((m) => m.categoryId === e.target.value);
                      if (match) setSelectedMatId(match._id);
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Material Specification</label>
                  <select
                    value={selectedMatId}
                    onChange={(e) => setSelectedMatId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                  >
                    {materials
                      .filter((m) => m.categoryId === selectedCat)
                      .map((m) => (
                        <option key={m._id} value={m._id}>
                          {m.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Weight (kg)</label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.5"
                    required
                    value={newWeight}
                    onChange={(e) => setNewWeight(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Condition</label>
                  <select
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm capitalize"
                  >
                    <option value="brandNew">Brand New</option>
                    <option value="working">Working</option>
                    <option value="minorFlaws">Minor Flaws</option>
                    <option value="broken">Broken</option>
                    <option value="scrapOnly">Scrap Only</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Item Description & Condition Notes</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Detail brand, serials, physical condition, and battery disconnection..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm placeholder-[#71717A]"
                />
              </div>

              {/* Instant Valuation Preview */}
              <div className="p-4 rounded-xl bg-[#0B0B0C] flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Automated Baseline Valuation</div>
                  <div className="text-xl font-bold font-mono text-[#C6F432]">₹{estimatedVal?.toLocaleString()}</div>
                </div>
                <span className="text-xs text-[#A1A1AA]">Formula: Weight × Base × Modifier</span>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-xs hover:bg-[#202024]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingListing}
                  className="px-6 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isSubmittingListing ? 'Publishing...' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
