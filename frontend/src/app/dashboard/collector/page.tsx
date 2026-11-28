'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi, catalogApi, authApi, aiApi } from '@/lib/api';
import {
  Package,
  PlusCircle,
  QrCode,
  MapPin,
  Sparkles,
  X,
  ChevronRight,
  ShieldCheck,
  DollarSign,
} from 'lucide-react';

export default function CollectorDashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  // State
  const [listings, setListings] = useState<any[]>([]);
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
      <div className="w-full py-20 text-center border border-[#202620] bg-[#191D19]">
        <div className="inline-block w-6 h-6 border-2 border-[#39FF14] border-t-transparent animate-spin"></div>
        <p className="text-xs text-[#737C73] font-mono mt-2">Loading Collector Workspace...</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 py-4 font-mono">
      {/* Top Banner */}
      <div className="border border-[#202620] bg-[#191D19] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase text-[#39FF14] font-bold">Collector Operations Node</span>
          <h1 className="text-2xl sm:text-3xl font-black uppercase text-[#F4F6F1] mt-1">
            Collector Hub <span className="text-[#39FF14]">·</span> {user?.name}
          </h1>
          <p className="text-xs text-[#A2AAA0] mt-1">
            Manage your electronic waste inventory, monitor recycler bids, and verify custody handovers.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary self-start sm:self-auto text-xs"
        >
          <PlusCircle className="w-4 h-4" />
          Add E-Waste Batch
        </button>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="border border-[#202620] bg-[#191D19] p-4 space-y-1">
          <div className="text-[10px] uppercase text-[#737C73]">Total Batches</div>
          <div className="text-2xl font-bold text-[#F4F6F1]">{listings.length}</div>
        </div>

        <div className="border border-[#202620] bg-[#191D19] p-4 space-y-1">
          <div className="text-[10px] uppercase text-[#737C73]">Active Lots</div>
          <div className="text-2xl font-bold text-[#39FF14]">{activeListings.length}</div>
        </div>

        <div className="border border-[#202620] bg-[#191D19] p-4 space-y-1">
          <div className="text-[10px] uppercase text-[#737C73]">Bids Received</div>
          <div className="text-2xl font-bold text-[#A3FF12]">
            {listings.reduce((sum, l) => sum + (l.offersCount || 0), 0)}
          </div>
        </div>

        <div className="border border-[#202620] bg-[#191D19] p-4 space-y-1">
          <div className="text-[10px] uppercase text-[#737C73]">Completed Txns</div>
          <div className="text-2xl font-bold text-[#F4F6F1]">{completedTxns.length}</div>
        </div>

        <div className="border border-[#202620] bg-[#191D19] p-4 space-y-1">
          <div className="text-[10px] uppercase text-[#737C73]">Settled Earnings</div>
          <div className="text-2xl font-bold text-[#39FF14]">₹{totalEarnings.toLocaleString('en-IN')}</div>
        </div>

        <div className="border border-[#202620] bg-[#191D19] p-4 space-y-1">
          <div className="text-[10px] uppercase text-[#737C73]">Pending Payouts</div>
          <div className="text-2xl font-bold text-[#A2AAA0]">₹{pendingPayments.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* DASHBOARD GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Cols: My Listings & Handover Transactions */}
        <div className="lg:col-span-8 space-y-6">
          {/* MY LISTINGS */}
          <div className="border border-[#202620] bg-[#191D19] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#202620] pb-3">
              <h2 className="text-xs uppercase font-bold text-[#F4F6F1] flex items-center gap-2">
                <Package className="w-4 h-4 text-[#39FF14]" />
                My Listed Lots ({listings.length})
              </h2>
              <NextLink href="/collector/listings" className="text-xs text-[#39FF14] hover:underline">
                View All →
              </NextLink>
            </div>

            {listings.length === 0 ? (
              <div className="p-8 text-center space-y-3 bg-[#111311] border border-[#202620]">
                <Package className="w-8 h-8 text-[#657D45] mx-auto" />
                <p className="text-xs text-[#A2AAA0]">No material listings yet.</p>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="btn-primary text-xs"
                >
                  Create your first batch
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {listings.slice(0, 5).map((item) => (
                  <div
                    key={item._id}
                    className="p-4 bg-[#111311] border border-[#202620] hover:border-[#39FF14] transition-colors space-y-2"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="badge-neon text-[9px]">
                            {item.categoryName}
                          </span>
                          <span className="badge-muted text-[9px]">
                            {item.status}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#F4F6F1] mt-1">{item.title}</h3>
                        <p className="text-xs text-[#A2AAA0] line-clamp-1">{item.description}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-[10px] text-[#737C73] uppercase">Benchmark</div>
                        <div className="text-base font-bold text-[#39FF14]">
                          ₹{item.estimatedValue?.toLocaleString('en-IN') || 0}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#A2AAA0] pt-2 border-t border-[#202620]">
                      <div className="flex items-center gap-4">
                        <span>Quantity: <strong className="text-[#F4F6F1]">{item.unit === 'UNIT' ? `${item.quantity} Units` : `${item.weight} kg`}</strong></span>
                        <span>Condition: <strong className="text-[#F4F6F1] capitalize">{item.condition}</strong></span>
                      </div>

                      <NextLink
                        href={`/marketplace/${item._id}`}
                        className="btn-secondary text-xs py-1 px-3 flex items-center gap-1"
                      >
                        Offers ({item.offersCount || 0})
                        <ChevronRight className="w-3.5 h-3.5" />
                      </NextLink>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* TRANSACTION HISTORY */}
          <div className="border border-[#202620] bg-[#191D19] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#202620] pb-3">
              <h2 className="text-xs uppercase font-bold text-[#F4F6F1] flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[#39FF14]" />
                Custody Transfer & Handover History ({transactions.length})
              </h2>
              <NextLink href="/collector/transactions" className="text-xs text-[#39FF14] hover:underline">
                View All →
              </NextLink>
            </div>

            {transactions.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#A2AAA0] bg-[#111311] border border-[#202620]">
                No transactions available. Accepted offers will appear here for QR verification.
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.slice(0, 5).map((txn) => (
                  <NextLink
                    key={txn._id}
                    href={`/transactions/${txn._id}`}
                    className="p-4 bg-[#111311] border border-[#202620] hover:border-[#39FF14] transition-colors flex items-center justify-between block"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#F4F6F1]">
                          {txn.transactionNumber}
                        </span>
                        <span className="badge-muted text-[9px]">
                          {txn.status}
                        </span>
                      </div>
                      <div className="text-xs text-[#A2AAA0]">
                        Recycler: <strong className="text-[#F4F6F1]">{txn.recyclerCompany || txn.recyclerName}</strong> · Material: {txn.materialName}
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-4">
                      <div>
                        <div className="text-[10px] text-[#737C73] uppercase">Agreed Payout</div>
                        <div className="text-sm font-bold text-[#39FF14]">
                          ₹{txn.agreedAmount?.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#737C73]" />
                    </div>
                  </NextLink>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 4 Cols: Nearby Recyclers & Spot Valuation Widget */}
        <div className="lg:col-span-4 space-y-6">
          {/* NEARBY RECYCLERS */}
          <div className="border border-[#202620] bg-[#191D19] p-6 space-y-4">
            <h3 className="text-xs uppercase tracking-wider text-[#39FF14] font-bold flex items-center gap-1.5 pb-2 border-b border-[#202620]">
              <MapPin className="w-3.5 h-3.5" /> Nearby Certified Recyclers
            </h3>

            {nearbyRecyclers.length === 0 ? (
              <div className="p-4 text-center text-xs text-[#737C73] bg-[#111311] border border-[#202620]">
                No verified recyclers in immediate radius.
              </div>
            ) : (
              <div className="space-y-3">
                {nearbyRecyclers.slice(0, 4).map((rec) => (
                  <div key={rec._id} className="p-3 bg-[#111311] border border-[#202620] space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#F4F6F1]">{rec.companyName || rec.name}</h4>
                      <span className="text-[10px] text-[#39FF14] bg-[#202620] border border-[#292F29] px-2 py-0.5">
                        ~{rec.distanceKm} km
                      </span>
                    </div>
                    <p className="text-[11px] text-[#A2AAA0] line-clamp-1">{rec.facilityAddress || 'Authorized Processing Facility'}</p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {rec.acceptedCategories?.slice(0, 3).map((c: string) => (
                        <span key={c} className="text-[9px] px-1.5 py-0.5 bg-[#202620] text-[#737C73]">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* VALUATION CALCULATOR WIDGET */}
          <div className="border border-[#202620] bg-[#191D19] p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs uppercase text-[#39FF14] font-bold pb-2 border-b border-[#202620]">
              <Sparkles className="w-3.5 h-3.5" /> Instant E-Waste Estimator
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-[#A2AAA0]">Material Taxonomy</label>
                <select
                  value={selectedMatId}
                  onChange={(e) => setSelectedMatId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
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
                  <label className="text-[#A2AAA0]">Weight (kg)</label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.5"
                    value={newWeight}
                    onChange={(e) => setNewWeight(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs text-[#F4F6F1] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#A2AAA0]">Condition</label>
                  <select
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-xs text-[#F4F6F1] capitalize focus:border-[#39FF14] focus:outline-none"
                  >
                    <option value="brandNew">Brand New (1.25x)</option>
                    <option value="working">Working (1.0x)</option>
                    <option value="minorFlaws">Minor Flaws (0.75x)</option>
                    <option value="broken">Broken (0.45x)</option>
                    <option value="scrapOnly">Scrap Only (0.25x)</option>
                  </select>
                </div>
              </div>

              <div className="p-3 bg-[#111311] border border-[#202620] flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase text-[#737C73]">Calculated Benchmark</div>
                  <div className="text-lg font-bold text-[#39FF14]">₹{estimatedVal?.toLocaleString('en-IN')}</div>
                </div>
                {isEstimating && (
                  <span className="w-3.5 h-3.5 border-2 border-[#39FF14] border-t-transparent animate-spin" />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CREATE LISTING MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="border border-[#39FF14]/40 bg-[#191D19] p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#202620]">
              <div>
                <h3 className="text-base font-bold font-mono uppercase text-[#F4F6F1]">Add E-Waste Batch</h3>
                <p className="text-xs text-[#A2AAA0]">List material for certified recycler bids</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-[#A2AAA0] hover:text-[#F4F6F1]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-[#A2AAA0] uppercase">Listing Title</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. 15 Used Motherboards with Gold Edge Connectors"
                    className="flex-1 px-3 py-2 bg-[#111311] border border-[#202620] text-[#F4F6F1] text-xs focus:border-[#39FF14] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAiClassify(newTitle)}
                    className="btn-secondary text-[11px] py-1 px-3 shrink-0"
                    title="AI Auto-Detect Category"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#39FF14]" /> AI Suggest
                  </button>
                </div>
              </div>

              {aiSuggestions && (
                <div className="p-3 bg-[#111311] border border-[#202620] text-xs space-y-1">
                  <div className="font-semibold text-[#39FF14] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> AI Detected: {aiSuggestions.categoryName} ({Math.round(aiSuggestions.confidence * 100)}% match)
                  </div>
                  <div className="text-[10px] text-[#A2AAA0]">
                    Hazard advisory: {aiSuggestions.safetyAdvisory}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-[#A2AAA0] uppercase">Category</label>
                  <select
                    value={selectedCat}
                    onChange={(e) => {
                      setSelectedCat(e.target.value);
                      const match = materials.find((m) => m.categoryId === e.target.value);
                      if (match) setSelectedMatId(match._id);
                    }}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-[#F4F6F1] text-xs focus:border-[#39FF14] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[#A2AAA0] uppercase">Material Specification</label>
                  <select
                    value={selectedMatId}
                    onChange={(e) => setSelectedMatId(e.target.value)}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-[#F4F6F1] text-xs focus:border-[#39FF14] focus:outline-none"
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

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-xs text-[#A2AAA0] uppercase">Weight (kg)</label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.5"
                    required
                    value={newWeight}
                    onChange={(e) => setNewWeight(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-[#F4F6F1] text-xs focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#A2AAA0] uppercase">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-[#F4F6F1] text-xs focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#A2AAA0] uppercase">Condition</label>
                  <select
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-[#F4F6F1] text-xs capitalize focus:border-[#39FF14] focus:outline-none"
                  >
                    <option value="brandNew">Brand New</option>
                    <option value="working">Working</option>
                    <option value="minorFlaws">Minor Flaws</option>
                    <option value="broken">Broken</option>
                    <option value="scrapOnly">Scrap Only</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#A2AAA0] uppercase">Description & Condition Notes</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Detail condition, serial numbers, and storage condition..."
                  className="w-full px-3 py-2 bg-[#111311] border border-[#202620] text-[#F4F6F1] text-xs focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              {/* Instant Valuation Preview */}
              <div className="p-3 bg-[#111311] border border-[#202620] flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase text-[#737C73]">Benchmark Spot Value</div>
                  <div className="text-lg font-bold text-[#39FF14]">₹{estimatedVal?.toLocaleString('en-IN')}</div>
                </div>
                <span className="text-[10px] text-[#737C73]">Formula: Units × Benchmark × Modifiers</span>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingListing}
                  className="btn-primary text-xs"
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
