'use client';

import { Skeleton } from '@/components/ui/Skeleton';
import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { catalogApi } from '@/lib/api';
import { DollarSign, TrendingUp, Sparkles, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { toast } from '@/lib/toast';
import { Spinner } from '@/components/ui/Spinner';

export default function PricingPage() {
  const [pricingList, setPricingList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Calculator State
  const [selectedMatId, setSelectedMatId] = useState('');
  const [calcWeight, setCalcWeight] = useState(5);
  const [calcCondition, setCalcCondition] = useState('working');
  const [valuationResult, setValuationResult] = useState<any | null>(null);

  useEffect(() => {
    async function loadPricing() {
      setLoading(true);
      try {
        const res: any = await catalogApi.getPricing();
        if (res.prices) {
          setPricingList(res.prices);
          if (res.prices.length > 0) {
            setSelectedMatId(res.prices[0].materialId);
          }
        }
      } catch (err) {
        console.error('Failed to load prices:', err);
        toast.error((err as any)?.message || 'Failed to load pricing data. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    loadPricing();
  }, []);

  useEffect(() => {
    if (!selectedMatId) return;
    async function computeValuation() {
      try {
        const res: any = await catalogApi.getValuation({
          materialId: selectedMatId,
          weight: Number(calcWeight),
          quantity: Number(calcWeight),
          condition: calcCondition,
        });
        if (res.valuation) {
          setValuationResult(res.valuation);
        }
      } catch (err: any) {
        toast.error(err?.message || 'Could not calculate valuation. Please check your inputs.');
      }
    }
    computeValuation();
  }, [selectedMatId, calcWeight, calcCondition]);

  return (
    <div className="w-full space-y-8 pb-12">
      {/* Header */}
      <div className="border-b border-[#FFFFFF] pb-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="inline-block w-2.5 h-2.5 bg-[#2E7D32]"></span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32]">INDEX MATRIX</span>
        </div>
        <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#1F2933]">
          TRANSPARENT E-WASTE PRICING ENGINE
        </h1>
        <p className="text-xs text-[#4B5563] mt-1 font-sans max-w-3xl">
          No opaque informal cuts. EcoLinkr benchmarks material scrap values against global precious metal refinery recoveries and published CPCB standards.
        </p>
      </div>

      {/* INTERACTIVE ESTIMATOR WIDGET */}
      <div className="card p-6 sm:p-8 bg-[#EFEDE6] border border-[#FFFFFF] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#FFFFFF]">
          <div>
            <h2 className="text-sm font-bold font-mono text-[#1F2933] flex items-center gap-2 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-[#2E7D32]" />
              Valuation Simulator
            </h2>
            <p className="text-xs text-[#4B5563]">
              Test any material combination with real-time condition multipliers.
            </p>
          </div>
          <span className="text-xs font-mono text-[#2E7D32] bg-[#F7F5F0] border border-[#FFFFFF] px-3 py-1 uppercase self-start sm:self-auto">
            Formula: Weight × Base Unit Rate × Condition
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase text-[#4B5563]">Material Type</label>
            <select
              value={selectedMatId}
              onChange={(e) => setSelectedMatId(e.target.value)}
              className="input-field w-full px-3 py-2 text-xs font-mono"
            >
              {pricingList.map((p) => (
                <option key={p.materialId} value={p.materialId}>
                  {p.name} ({p.category})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase text-[#4B5563]">Weight / Units</label>
            <input
              type="number"
              min="0.5"
              step="0.5"
              value={calcWeight}
              onChange={(e) => setCalcWeight(Number(e.target.value))}
              className="input-field w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase text-[#4B5563]">Condition Grade</label>
            <select
              value={calcCondition}
              onChange={(e) => setCalcCondition(e.target.value)}
              className="input-field w-full px-3 py-2 text-xs font-mono capitalize"
            >
              <option value="brandNew">Brand New (1.25x – 1.5x)</option>
              <option value="working">Working Intact (1.0x)</option>
              <option value="minorFlaws">Minor Flaws (0.75x)</option>
              <option value="broken">Broken / Damaged (0.45x)</option>
              <option value="scrapOnly">Scrap Only (0.25x)</option>
            </select>
          </div>
        </div>

        {/* Valuation Result Display */}
        {valuationResult && (
          <div className="p-5 bg-[#F7F5F0] border border-[#FFFFFF] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="text-[10px] text-[#6B7280] uppercase font-mono">
                {valuationResult.materialName} ({valuationResult.unitsEvaluated} {valuationResult.unit})
              </div>
              <div className="text-3xl font-bold font-mono text-[#2E7D32]">
                ₹{valuationResult.estimatedValue?.toLocaleString()}
              </div>
              <div className="text-xs text-[#4B5563] font-mono">
                Effective Unit Rate: <span className="text-[#1F2933] font-bold">₹{valuationResult.applicablePricePerUnit} / {valuationResult.unit}</span>
              </div>
            </div>

            <NextLink
              href="/register?role=COLLECTOR"
              className="btn-primary px-6 py-2.5 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2"
            >
              List This Batch For Offers
              <ArrowRight className="w-4 h-4" />
            </NextLink>
          </div>
        )}
      </div>

      {/* PRICING TABLE */}
      <div className="space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold">
          Published Scrap Benchmark Indices
        </h2>
        <div className="card overflow-x-auto bg-[#EFEDE6] border border-[#FFFFFF]">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-[#F7F5F0] text-[#6B7280] uppercase font-mono text-[10px] border-b border-[#FFFFFF]">
              <tr>
                <th className="px-5 py-3">Material</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Base Benchmark</th>
                <th className="px-5 py-3">Working (1.0x)</th>
                <th className="px-5 py-3">Scrap (0.25x)</th>
                <th className="px-5 py-3">Brand New (1.25x)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FFFFFF]">
              {loading && (
                <tr>
                  <td colSpan={6} className="px-5 py-4">
                    <div className="space-y-3" role="status" aria-label="Loading pricing">
                      {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-5 w-full" />)}
                    </div>
                  </td>
                </tr>
              )}
              {pricingList.map((item) => (
                <tr key={item.materialId} className="hover:bg-[#FFFFFF]/40 transition-colors">
                  <td className="px-5 py-3.5 font-bold font-mono text-[#1F2933] text-xs">{item.name}</td>
                  <td className="px-5 py-3.5 text-[#4B5563] font-mono">{item.category}</td>
                  <td className="px-5 py-3.5 font-mono font-bold text-[#2E7D32]">
                    ₹{item.basePrice} / {item.unit}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[#1F2933]">₹{item.workingPrice}</td>
                  <td className="px-5 py-3.5 font-mono text-[#6B7280]">₹{item.scrapPrice}</td>
                  <td className="px-5 py-3.5 font-mono text-[#1B5E20]">₹{item.brandNewPrice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}