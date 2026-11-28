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
            PRICING & VALUATION ENGINE
          </h1>
          <p className="text-xs text-[#A2AAA0] mt-1 font-sans">
            Govern base benchmark rates, audit revision logs, configure location multipliers, and verify valuation formulas.
          </p>
        </div>
        <button
          onClick={loadPricing}
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Rates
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

      {/* Grid: Rates Table + Valuation Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Rates Table (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202620] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#F4F6F1] font-bold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#39FF14]" />
              Material Benchmark Rates ({filteredPrices.length})
            </h2>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#737C73]" />
              <input
                type="text"
                placeholder="Search material rate..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-9 pr-4 py-1.5 text-xs font-mono w-60"
              />
            </div>
          </div>

          <div className="card overflow-x-auto bg-[#191D19] border border-[#202620]">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#111311] text-[#737C73] uppercase font-mono text-[10px] border-b border-[#202620]">
                <tr>
                  <th className="px-5 py-3">Material</th>
                  <th className="px-5 py-3">Base Benchmark</th>
                  <th className="px-5 py-3">Working (1.0x)</th>
                  <th className="px-5 py-3">Scrap (0.25x)</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#202620]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-xs font-mono text-[#737C73]">
                      <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-[#39FF14]" />
                      Loading rate matrix...
                    </td>
                  </tr>
                ) : filteredPrices.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-xs font-mono text-[#737C73]">
                      No pricing records found.
                    </td>
                  </tr>
                ) : (
                  filteredPrices.map((p) => (
                    <tr key={p.materialId} className="hover:bg-[#202620]/40 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-bold font-mono text-[#F4F6F1] text-xs">{p.name}</div>
                        <div className="text-[11px] text-[#737C73] font-mono">
                          {p.materialCode || p.categoryId}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono font-bold text-[#F4F6F1]">
                        ₹{p.basePrice} <span className="text-[10px] text-[#737C73] font-normal">/ {p.unit || 'kg'}</span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[#39FF14]">
                        ₹{p.workingPrice}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[#A2AAA0]">
                        ₹{p.scrapPrice}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setSelectedMatForUpdate(p);
                              setNewBasePrice(p.basePrice);
                              setUpdateReason('Market rate adjustment');
                            }}
                            className="btn-secondary px-2.5 py-1 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
                            title="Update Base Rate"
                          >
                            <Edit2 className="w-3 h-3" /> Edit Rate
                          </button>
                          <button
                            onClick={() => openPriceHistory(p)}
                            className="btn-secondary p-1 text-xs"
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

        {/* Valuation Engine Sandbox & Location Multipliers (1 col) */}
        <div className="space-y-6">
          {/* Valuation Sandbox Widget */}
          <div className="card p-5 bg-[#191D19] border border-[#202620] space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#F4F6F1] font-bold flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#39FF14]" />
              Valuation Engine Simulator
            </h3>
            <p className="text-xs text-[#A2AAA0]">
              Simulate backend calculation breakdown (Weight × Base Rate × Condition × Location).
            </p>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Target Material</label>
                <select
                  value={calcMatId}
                  onChange={(e) => setCalcMatId(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                >
                  {prices.map((p) => (
                    <option key={p.materialId} value={p.materialId}>
                      {p.name} (Base: ₹{p.basePrice})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Weight / Qty</label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(parseFloat(e.target.value) || 0)}
                    className="input-field w-full px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Condition</label>
                  <select
                    value={calcCondition}
                    onChange={(e) => setCalcCondition(e.target.value)}
                    className="input-field w-full px-3 py-2 text-xs font-mono"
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
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">City</label>
                  <input
                    type="text"
                    value={calcCity}
                    onChange={(e) => setCalcCity(e.target.value)}
                    className="input-field w-full px-3 py-2 text-xs font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">State</label>
                  <input
                    type="text"
                    value={calcState}
                    onChange={(e) => setCalcState(e.target.value)}
                    className="input-field w-full px-3 py-2 text-xs font-sans"
                  />
                </div>
              </div>

              <button
                onClick={runValuationTest}
                disabled={calculating}
                className="btn-primary w-full py-2 text-xs font-mono uppercase tracking-wider"
              >
                {calculating ? 'Calculating...' : 'Run Valuation Test'}
              </button>

              {calcResult && (
                <div className="p-3.5 bg-[#111311] border border-[#202620] space-y-2 mt-3 font-mono text-xs">
                  <div className="flex justify-between text-[#737C73]">
                    <span>Base Price:</span>
                    <span className="text-[#F4F6F1]">₹{calcResult.basePricePerUnit || 0}</span>
                  </div>
                  <div className="flex justify-between text-[#737C73]">
                    <span>Condition Multiplier:</span>
                    <span className="text-[#F4F6F1]">{calcResult.conditionMultiplier || 1}x</span>
                  </div>
                  <div className="flex justify-between text-[#737C73]">
                    <span>Location Multiplier:</span>
                    <span className="text-[#F4F6F1]">{calcResult.locationMultiplier || 1}x</span>
                  </div>
                  <div className="flex justify-between text-[#737C73]">
                    <span>Effective Rate / Unit:</span>
                    <span className="text-[#39FF14]">₹{calcResult.effectivePricePerUnit || 0}</span>
                  </div>
                  <div className="pt-2 border-t border-[#202620] flex justify-between font-bold text-sm">
                    <span className="text-[#F4F6F1]">Total Valuation:</span>
                    <span className="text-[#39FF14]">₹{calcResult.estimatedTotalValue || 0}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Location Multiplier Rule Form */}
          <div className="card p-5 bg-[#191D19] border border-[#202620] space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#F4F6F1] font-bold flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#39FF14]" />
              Add Location Multiplier
            </h3>
            <form onSubmit={handleCreateLocationRule} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">State</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Maharashtra"
                    value={locationForm.state}
                    onChange={(e) => setLocationForm({ ...locationForm, state: e.target.value })}
                    className="input-field w-full px-3 py-2 text-xs font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">City (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Mumbai"
                    value={locationForm.city}
                    onChange={(e) => setLocationForm({ ...locationForm, city: e.target.value })}
                    className="input-field w-full px-3 py-2 text-xs font-sans"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Multiplier (e.g. 1.10 for +10%)</label>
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
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Notes / Reason</label>
                <input
                  type="text"
                  placeholder="e.g. Metropolitian recycling hub rate"
                  value={locationForm.notes}
                  onChange={(e) => setLocationForm({ ...locationForm, notes: e.target.value })}
                  className="input-field w-full px-3 py-2 text-xs font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={submittingLocation}
                className="btn-secondary w-full py-2 text-xs font-mono uppercase tracking-wider"
              >
                {submittingLocation ? 'Saving Rule...' : 'Save Location Rule'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Modal: Edit Base Price */}
      {selectedMatForUpdate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
          <div className="card w-full max-w-md bg-[#191D19] border border-[#202620] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#202620] pb-3">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[#F4F6F1]">Update Benchmark Rate</h3>
              <button
                onClick={() => setSelectedMatForUpdate(null)}
                className="text-[#737C73] hover:text-[#F4F6F1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-[#A2AAA0] font-mono">
              Material: <span className="text-[#F4F6F1] font-bold">{selectedMatForUpdate.name}</span> (
              {selectedMatForUpdate.unit || 'kg'})
            </div>
            <form onSubmit={handleUpdateBasePrice} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Current Base Rate</label>
                <div className="font-mono text-base font-bold text-[#F4F6F1]">
                  ₹{selectedMatForUpdate.basePrice} / {selectedMatForUpdate.unit || 'kg'}
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">New Base Rate (₹) *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={newBasePrice}
                  onChange={(e) => setNewBasePrice(parseFloat(e.target.value) || 0)}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Reason for Revision (Audit Trail) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Copper price surge on global commodities exchange"
                  value={updateReason}
                  onChange={(e) => setUpdateReason(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-sans"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#202620]">
                <button
                  type="button"
                  onClick={() => setSelectedMatForUpdate(null)}
                  className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
          <div className="card w-full max-w-xl bg-[#191D19] border border-[#202620] p-6 space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#202620] pb-3">
              <div>
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[#F4F6F1] flex items-center gap-2">
                  <History className="w-4 h-4 text-[#39FF14]" />
                  Price Revision Audit History
                </h3>
                <p className="text-xs text-[#A2AAA0] font-mono mt-0.5">Material: {historyModalMat.name}</p>
              </div>
              <button onClick={() => setHistoryModalMat(null)} className="text-[#737C73] hover:text-[#F4F6F1]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-xs">
              {loadingHistory ? (
                <div className="py-8 text-center text-xs font-mono text-[#737C73]">
                  <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-[#39FF14]" />
                  Fetching audit logs...
                </div>
              ) : priceHistory.length === 0 ? (
                <div className="py-8 text-center text-xs font-mono text-[#737C73]">
                  No historical rate revisions recorded yet for this material.
                </div>
              ) : (
                priceHistory.map((item, idx) => (
                  <div key={item._id || idx} className="p-3 bg-[#111311] border border-[#202620] space-y-1.5 font-mono">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-[#F4F6F1] flex items-center gap-2">
                        <span className="text-[#737C73] line-through">₹{item.previousPrice}</span>
                        <ArrowRight className="w-3 h-3 text-[#39FF14]" />
                        <span className="text-[#39FF14]">₹{item.newPrice}</span>
                      </div>
                      <span className="text-[10px] text-[#737C73]">
                        {new Date(item.effectiveDate || item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#A2AAA0]">
                      Reason: <span className="text-[#F4F6F1]">{item.reason || 'Rate adjustment'}</span>
                    </div>
                    <div className="text-[10px] text-[#737C73] flex items-center gap-1 font-mono">
                      <ShieldCheck className="w-3 h-3 text-[#39FF14]" /> Authorized by: {item.changedBy || 'Admin'}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-[#202620] flex justify-end">
              <button
                onClick={() => setHistoryModalMat(null)}
                className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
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