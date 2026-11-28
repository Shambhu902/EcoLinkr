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
import { toast } from '@/lib/toast';
import { Spinner } from '@/components/ui/Spinner';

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
        catalogApi.getRecyclerPricing(user?._id || ''),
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
      toast.error((err as any)?.message || 'Failed to load pricing data.');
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
      toast.success('Custom pricing override saved successfully!');
      await loadPricingData();
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to save pricing rule.' });
      toast.error(err.message || 'Failed to save pricing rule.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#FFFFFF] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#2E7D32]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32]">RECYCLER OPERATIONS</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#1F2933]">
            CUSTOM PURCHASE PRICING RULES
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
            Define custom rates your facility is willing to pay above baseline catalog values.
          </p>
        </div>

        <NextLink
          href="/dashboard/recycler"
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </NextLink>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Set Custom Price Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card p-6 bg-[#EFEDE6] border border-[#FFFFFF] space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#2E7D32]" />
              Set Custom Material Rate
            </h3>

            {statusMsg && (
              <div
                className={`p-3 text-xs font-mono border flex items-center gap-2 ${
                  statusMsg.type === 'success'
                    ? 'bg-[#EFEDE6] border-[#2E7D32]/50 text-[#2E7D32]'
                    : 'bg-red-950/20 border-red-500/50 text-red-400'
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
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#4B5563]">
                  Target Material
                </label>
                <select
                  value={selectedMaterialId}
                  onChange={(e) => handleMaterialChange(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                >
                  {materials.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} (Base: ₹{m.basePricePerUnit}/{m.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#4B5563]">
                  Your Facility Rate (₹ per unit/kg)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={customPrice}
                  onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#4B5563]">
                  Rate Criteria Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Valid for intact telecom boards without corrosion"
                  className="input-field w-full px-3 py-2 text-xs font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full py-2.5 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Spinner className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                {isSubmitting ? 'Saving rate...' : 'Save Custom Rate'}
              </button>
            </form>
          </div>
        </div>

        {/* Existing Custom Rates List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="card p-6 bg-[#EFEDE6] border border-[#FFFFFF] space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2E7D32]" />
              Active Pricing Overrides ({activeRules.length})
            </h3>

            {loading ? (
              <div className="text-center py-8 text-xs font-mono text-[#6B7280] uppercase tracking-wider"><Spinner className="w-5 h-5 mx-auto mb-2 text-[#2E7D32]" />Loading rates...</div>
            ) : activeRules.length === 0 ? (
              <div className="text-center py-8 text-xs font-mono text-[#6B7280]">
                No custom pricing overrides configured yet. Standard platform catalog rates are active.
              </div>
            ) : (
              <div className="space-y-2">
                {activeRules.map((rule) => {
                  const mat = materials.find((m) => m._id === (rule.materialId?._id || rule.materialId));
                  return (
                    <div
                      key={rule._id}
                      className="p-3.5 bg-[#F7F5F0] border border-[#FFFFFF] flex items-center justify-between gap-4 font-mono text-xs"
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-bold text-[#1F2933]">
                          {mat?.name || rule.materialId?.name || 'Material Item'}
                        </div>
                        <div className="text-xs text-[#6B7280]">
                          Catalog Base: ₹{mat?.basePricePerUnit || '—'} →{' '}
                          <span className="text-[#2E7D32] font-bold">
                            Your Rate: ₹{rule.customPricePerUnit}
                          </span>
                        </div>
                        {rule.notes && (
                          <div className="text-[11px] text-[#4B5563] font-sans">{rule.notes}</div>
                        )}
                      </div>

                      <span className="px-2 py-0.5 border border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF] text-[10px] uppercase">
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