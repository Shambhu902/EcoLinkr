'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { catalogApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
import {
  DollarSign,
  TrendingUp,
  History,
  MapPin,
  Calculator,
  Search,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  X,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export default function AdminPricingPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [prices, setPrices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Rate Update Modal
  const [selectedMatForUpdate, setSelectedMatForUpdate] = useState<any | null>(null);
  const [newBasePrice, setNewBasePrice] = useState<number>(0);
  const [updateReason, setUpdateReason] = useState('Market rate adjustment');
  const [updating, setUpdating] = useState(false);

  // Price History Modal
  const [historyModalMat, setHistoryModalMat] = useState<any | null>(null);
  const [priceHistory, setPriceHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Location Rule Form
  const [locationForm, setLocationForm] = useState({
    materialId: '',
    state: '',
    city: '',
    locationMultiplier: 1.05,
    notes: 'High logistics hub multiplier',
  });
  const [submittingLocation, setSubmittingLocation] = useState(false);

  // Valuation Sandbox State
  const [calcMatId, setCalcMatId] = useState('');
  const [calcWeight, setCalcWeight] = useState<number>(10);
  const [calcCondition, setCalcCondition] = useState('WORKING');
  const [calcCity, setCalcCity] = useState('Bengaluru');
  const [calcState, setCalcState] = useState('Karnataka');
  const [calcResult, setCalcResult] = useState<any | null>(null);
  const [calculating, setCalculating] = useState(false);

  // Notifications
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login?redirect=/admin/pricing');
      return;
    }
    if (user && user.role === 'ADMIN') {
      loadPricing();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadPricing = async () => {
    setLoading(true);
    try {
      const res: any = await catalogApi.getPricing();
      setPrices(res.prices || []);
      if (res.prices?.length > 0 && !calcMatId) {
        setCalcMatId(res.prices[0].materialId);
      }
    } catch (err: any) {
      console.error('Failed to load pricing:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBasePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatForUpdate || newBasePrice < 0) return;
    setUpdating(true);
    try {
      await catalogApi.updateBasePrice(selectedMatForUpdate.materialId, {
        basePricePerUnit: newBasePrice,
        reason: updateReason,
        changedBy: user?.name || 'Administrator',
      });
      setToast({
        type: 'success',
        text: `Base rate for ${selectedMatForUpdate.name} updated to ₹${newBasePrice} and logged.`,
      });
      setSelectedMatForUpdate(null);
      await loadPricing();
    } catch (err: any) {
      setToast({ type: 'error', text: err.message || 'Failed to update base rate.' });
    } finally {
      setUpdating(false);
    }
  };

  const openPriceHistory = async (mat: any) => {
    setHistoryModalMat(mat);
    setLoadingHistory(true);
    try {
      const res: any = await catalogApi.getPriceHistory(mat.materialId);
      setPriceHistory(res.history || []);
    } catch (err: any) {
      console.error('Failed to load price history:', err);
      setPriceHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleCreateLocationRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingLocation(true);
    try {
      await catalogApi.setLocationPricing(locationForm);
      setToast({
        type: 'success',
        text: `Location pricing rule for ${locationForm.city || locationForm.state} saved successfully.`,
      });
      setLocationForm({
        materialId: '',
        state: '',
        city: '',
        locationMultiplier: 1.05,
        notes: '',
      });
    } catch (err: any) {
      setToast({ type: 'error', text: err.message || 'Failed to save location rule.' });
    } finally {
      setSubmittingLocation(false);
    }
  };

  const runValuationTest = async () => {
    if (!calcMatId) return;
    setCalculating(true);
    try {
      const res: any = await catalogApi.getValuation({
        materialId: calcMatId,
        weight: calcWeight,
        condition: calcCondition,
        city: calcCity,
        state: calcState,
      });
      setCalcResult(res.breakdown || res.valuation || res);
    } catch (err: any) {
      console.error('Valuation calc error:', err);
    } finally {
      setCalculating(false);
    }
  };

  const filteredPrices = prices.filter(
    (p) =>
      !search ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.materialCode?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">Pricing & Valuation Engine</h1>
          <p className="text-sm text-[#A1A1AA]">
            Control base material rates, audit price revision history, configure location multipliers, and verify the valuation engine.
          </p>
        </div>
        <button
          onClick={loadPricing}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#121214] text-white text-xs hover:bg-[#1A1A1E] transition-colors self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Rates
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

      {/* Grid: Rates Table + Valuation Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Rates Table (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#C6F432]" />
              Material Base Rates ({filteredPrices.length})
            </h2>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                type="text"
                placeholder="Search material rate..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-xl bg-[#121214] text-white text-xs w-60 focus:ring-1 focus:ring-[#C6F432]"
              />
            </div>
          </div>

          <div className="bg-[#121214] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#1A1A1E] text-[#A1A1AA] uppercase font-mono">
                  <tr>
                    <th className="px-5 py-4">Material</th>
                    <th className="px-5 py-4">Base Rate</th>
                    <th className="px-5 py-4">Working Cond.</th>
                    <th className="px-5 py-4">Scrap Cond.</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A1A1E]">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center text-[#A1A1AA]">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#C6F432]" />
                        Loading rate matrix...
                      </td>
                    </tr>
                  ) : filteredPrices.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center text-[#A1A1AA]">
                        No pricing records found.
                      </td>
                    </tr>
                  ) : (
                    filteredPrices.map((p) => (
                      <tr key={p.materialId} className="hover:bg-[#161619] transition-colors">
                        <td className="px-5 py-4">
                          <div className="font-bold text-white text-sm">{p.name}</div>
                          <div className="text-[11px] text-[#A1A1AA] font-mono">
                            {p.materialCode || p.categoryId}
                          </div>
                        </td>
                        <td className="px-5 py-4 font-mono font-bold text-white text-sm">
                          ₹{p.basePrice} <span className="text-xs text-[#A1A1AA] font-normal">/ {p.unit || 'kg'}</span>
                        </td>
                        <td className="px-5 py-4 font-mono text-[#C6F432]">
                          ₹{p.workingPrice} <span className="text-[10px] text-[#A1A1AA]">(1.0x)</span>
                        </td>
                        <td className="px-5 py-4 font-mono text-[#F5E6CC]">
                          ₹{p.scrapPrice} <span className="text-[10px] text-[#A1A1AA]">(0.25x)</span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setSelectedMatForUpdate(p);
                                setNewBasePrice(p.basePrice);
                                setUpdateReason('Market rate adjustment');
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-[#1A1A1E] text-white hover:bg-[#C6F432] hover:text-[#0B0B0C] transition-colors font-medium flex items-center gap-1.5"
                              title="Update Base Rate"
                            >
                              <Edit2 className="w-3 h-3" /> Edit Rate
                            </button>
                            <button
                              onClick={() => openPriceHistory(p)}
                              className="p-1.5 rounded-lg bg-[#1A1A1E] text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors"
                              title="Audit History"
                            >
                              <History className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Valuation Engine Sandbox & Location Multipliers (1 col) */}
        <div className="space-y-6">
          {/* Valuation Sandbox Widget */}
          <div className="bg-[#121214] p-5 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#C6F432]" />
              Valuation Engine Simulator
            </h3>
            <p className="text-xs text-[#A1A1AA]">
              Simulate backend calculation breakdown ($Weight \times BaseRate \times Condition \times Location$).
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#A1A1AA] mb-1">Target Material</label>
                <select
                  value={calcMatId}
                  onChange={(e) => setCalcMatId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                >
                  {prices.map((p) => (
                    <option key={p.materialId} value={p.materialId}>
                      {p.name} (Base: ₹{p.basePrice})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Weight / Qty</label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Condition</label>
                  <select
                    value={calcCondition}
                    onChange={(e) => setCalcCondition(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  >
                    <option value="BRAND_NEW">Brand New (1.25x)</option>
                    <option value="WORKING">Working (1.0x)</option>
                    <option value="MINOR_FLAWS">Minor Flaws (0.75x)</option>
                    <option value="BROKEN">Broken (0.45x)</option>
                    <option value="SCRAP_ONLY">Scrap Only (0.25x)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A1A1AA] mb-1">City</label>
                  <input
                    type="text"
                    value={calcCity}
                    onChange={(e) => setCalcCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">State</label>
                  <input
                    type="text"
                    value={calcState}
                    onChange={(e) => setCalcState(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  />
                </div>
              </div>

              <button
                onClick={runValuationTest}
                disabled={calculating}
                className="w-full py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-bold text-xs hover:bg-[#B5E328] transition-colors"
              >
                {calculating ? 'Calculating...' : 'Run Valuation Test'}
              </button>

              {calcResult && (
                <div className="p-3.5 rounded-xl bg-[#1A1A1E] space-y-2 mt-3 font-mono text-xs">
                  <div className="flex justify-between text-[#A1A1AA]">
                    <span>Base Price:</span>
                    <span className="text-white">₹{calcResult.basePricePerUnit || 0}</span>
                  </div>
                  <div className="flex justify-between text-[#A1A1AA]">
                    <span>Condition Multiplier:</span>
                    <span className="text-white">{calcResult.conditionMultiplier || 1}x</span>
                  </div>
                  <div className="flex justify-between text-[#A1A1AA]">
                    <span>Location Multiplier:</span>
                    <span className="text-white">{calcResult.locationMultiplier || 1}x</span>
                  </div>
                  <div className="flex justify-between text-[#A1A1AA]">
                    <span>Effective Rate / Unit:</span>
                    <span className="text-[#C6F432]">₹{calcResult.effectivePricePerUnit || 0}</span>
                  </div>
                  <div className="pt-2 border-t border-[#27272A] flex justify-between font-bold text-sm">
                    <span className="text-white">Total Valuation:</span>
                    <span className="text-[#C6F432]">₹{calcResult.estimatedTotalValue || 0}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Location Multiplier Rule Form */}
          <div className="bg-[#121214] p-5 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#C6F432]" />
              Add Location Multiplier
            </h3>
            <form onSubmit={handleCreateLocationRule} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A1A1AA] mb-1">State</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Maharashtra"
                    value={locationForm.state}
                    onChange={(e) => setLocationForm({ ...locationForm, state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">City (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Mumbai"
                    value={locationForm.city}
                    onChange={(e) => setLocationForm({ ...locationForm, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#A1A1AA] mb-1">Multiplier (e.g. 1.10 for +10%)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.5"
                  max="2.0"
                  required
                  value={locationForm.locationMultiplier}
                  onChange={(e) =>
                    setLocationForm({
                      ...locationForm,
                      locationMultiplier: parseFloat(e.target.value) || 1.0,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[#A1A1AA] mb-1">Notes / Reason</label>
                <input
                  type="text"
                  placeholder="e.g. Metropolitian recycling hub rate"
                  value={locationForm.notes}
                  onChange={(e) => setLocationForm({ ...locationForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                />
              </div>

              <button
                type="submit"
                disabled={submittingLocation}
                className="w-full py-2.5 rounded-xl bg-[#1A1A1E] text-white hover:bg-[#27272A] font-semibold transition-colors"
              >
                {submittingLocation ? 'Saving Rule...' : 'Save Location Rule'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Modal: Edit Base Price */}
      {selectedMatForUpdate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#121214] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Update Base Material Rate</h3>
              <button
                onClick={() => setSelectedMatForUpdate(null)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-[#A1A1AA]">
              Material: <span className="text-white font-bold">{selectedMatForUpdate.name}</span> (
              {selectedMatForUpdate.unit || 'kg'})
            </div>
            <form onSubmit={handleUpdateBasePrice} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#A1A1AA] mb-1">Current Base Rate</label>
                <div className="font-mono text-base font-bold text-white">
                  ₹{selectedMatForUpdate.basePrice} / {selectedMatForUpdate.unit || 'kg'}
                </div>
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">New Base Rate (₹) *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={newBasePrice}
                  onChange={(e) => setNewBasePrice(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">Reason for Revision (Audit Trail) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Copper price surge on global commodities exchange"
                  value={updateReason}
                  onChange={(e) => setUpdateReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedMatForUpdate(null)}
                  className="px-4 py-2 rounded-xl bg-[#1A1A1E] text-[#A1A1AA] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-4 py-2 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-bold hover:bg-[#B5E328]"
                >
                  {updating ? 'Updating...' : 'Commit Rate Change'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Price History Audit */}
      {historyModalMat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-[#121214] rounded-2xl p-6 space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <History className="w-4 h-4 text-[#C6F432]" />
                  Price Revision Audit History
                </h3>
                <p className="text-xs text-[#A1A1AA]">Material: {historyModalMat.name}</p>
              </div>
              <button onClick={() => setHistoryModalMat(null)} className="text-[#A1A1AA] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {loadingHistory ? (
                <div className="py-8 text-center text-[#A1A1AA]">
                  <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-[#C6F432]" />
                  Fetching audit logs...
                </div>
              ) : priceHistory.length === 0 ? (
                <div className="py-8 text-center text-[#A1A1AA]">
                  No historical rate revisions recorded yet for this material.
                </div>
              ) : (
                priceHistory.map((item, idx) => (
                  <div key={item._id || idx} className="p-3.5 rounded-xl bg-[#1A1A1E] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="font-mono text-xs font-bold text-white flex items-center gap-2">
                        <span className="text-[#A1A1AA] line-through">₹{item.previousPrice}</span>
                        <ArrowRight className="w-3 h-3 text-[#C6F432]" />
                        <span className="text-[#C6F432]">₹{item.newPrice}</span>
                      </div>
                      <span className="text-[10px] text-[#A1A1AA]">
                        {new Date(item.effectiveDate || item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#E4E4E7]">
                      Reason: <span className="text-[#A1A1AA]">{item.reason || 'Rate adjustment'}</span>
                    </div>
                    <div className="text-[10px] text-[#A1A1AA] flex items-center gap-1 font-mono">
                      <ShieldCheck className="w-3 h-3 text-[#C6F432]" /> Authorized by: {item.changedBy || 'Admin'}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-[#1E1E22] flex justify-end">
              <button
                onClick={() => setHistoryModalMat(null)}
                className="px-4 py-2 rounded-xl bg-[#1A1A1E] text-white hover:bg-[#27272A] text-xs"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
