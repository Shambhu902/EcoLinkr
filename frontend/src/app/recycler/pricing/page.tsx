'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { catalogApi } from '@/lib/api';
import {
  DollarSign,
  TrendingUp,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Layers,
  Save,
} from 'lucide-react';

export default function RecyclerPricingPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [materials, setMaterials] = useState<any[]>([]);
  const [activeRules, setActiveRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [selectedMaterialId, setSelectedMaterialId] = useState('');
  const [customPrice, setCustomPrice] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/recycler/pricing');
      return;
    }
    if (user) {
      loadPricingData();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadPricingData = async () => {
    setLoading(true);
    try {
      const [matRes, ruleRes]: any = await Promise.all([
        catalogApi.getMaterials(),
        catalogApi.getRecyclerPricing(user?._id),
      ]);

      const mats = matRes.materials || [];
      setMaterials(mats);
      setActiveRules(ruleRes.rules || []);

      if (mats.length > 0 && !selectedMaterialId) {
        setSelectedMaterialId(mats[0]._id);
        setCustomPrice(mats[0].basePricePerUnit || 100);
      }
    } catch (err) {
      console.error('Failed to load pricing data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMaterialChange = (matId: string) => {
    setSelectedMaterialId(matId);
    const existingRule = activeRules.find((r) => (r.materialId?._id || r.materialId) === matId);
    if (existingRule) {
      setCustomPrice(existingRule.customPricePerUnit);
      setNotes(existingRule.notes || '');
    } else {
      const mat = materials.find((m) => m._id === matId);
      setCustomPrice(mat?.basePricePerUnit || 100);
      setNotes('');
    }
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterialId || customPrice <= 0) return;

    setIsSubmitting(true);
    setStatusMsg(null);

    try {
      await catalogApi.setRecyclerPricing({
        materialId: selectedMaterialId,
        recyclerId: user?._id || '',
        recyclerName: user?.companyName || user?.name || 'Recycler',
        customPricePerUnit: customPrice,
        notes,
      });

      setStatusMsg({ type: 'success', text: 'Custom pricing override saved successfully!' });
      await loadPricingData();
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to save pricing rule.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <NextLink
            href="/dashboard/recycler"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Recycler Dashboard
          </NextLink>
          <h1 className="text-3xl font-black text-white">Custom Purchase Pricing Rules</h1>
          <p className="text-sm text-[#A1A1AA]">
            Define custom rates your facility is willing to pay above baseline catalog values.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Set Custom Price Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="borderless-card p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#C6F432]" />
              Set Custom Material Rate
            </h3>

            {statusMsg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  statusMsg.type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-red-500/10 text-red-400'
                }`}
              >
                {statusMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{statusMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveRule} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Target Material
                </label>
                <select
                  value={selectedMaterialId}
                  onChange={(e) => handleMaterialChange(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                >
                  {materials.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} (Base: ₹{m.basePricePerUnit}/{m.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Your Facility Rate (₹ per unit/kg)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={customPrice}
                  onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Rate Criteria Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Valid for intact telecom boards without corrosion"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                {isSubmitting ? 'Saving rate...' : 'Save Custom Rate'}
              </button>
            </form>
          </div>
        </div>

        {/* Existing Custom Rates List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="borderless-card p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#C6F432]" />
              Active Pricing Overrides ({activeRules.length})
            </h3>

            {loading ? (
              <div className="text-center py-8 text-sm text-[#A1A1AA]">Loading rates...</div>
            ) : activeRules.length === 0 ? (
              <div className="text-center py-8 text-sm text-[#A1A1AA]">
                No custom pricing overrides configured yet. Standard platform catalog rates are active.
              </div>
            ) : (
              <div className="space-y-3">
                {activeRules.map((rule) => {
                  const mat = materials.find((m) => m._id === (rule.materialId?._id || rule.materialId));
                  return (
                    <div
                      key={rule._id}
                      className="p-4 rounded-xl bg-[#19191C] flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-bold text-white">
                          {mat?.name || rule.materialId?.name || 'Material Item'}
                        </div>
                        <div className="text-xs text-[#A1A1AA] font-mono">
                          Catalog Base: ₹{mat?.basePricePerUnit || '—'} →{' '}
                          <span className="text-[#C6F432] font-bold">
                            Your Rate: ₹{rule.customPricePerUnit}
                          </span>
                        </div>
                        {rule.notes && (
                          <div className="text-[11px] text-[#F5E6CC]/80">{rule.notes}</div>
                        )}
                      </div>

                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold">
                        ACTIVE
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
