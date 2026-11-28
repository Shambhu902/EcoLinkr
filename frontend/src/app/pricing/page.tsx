'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { catalogApi } from '@/lib/api';
import { DollarSign, TrendingUp, Sparkles, ArrowRight, ShieldCheck, Check } from 'lucide-react';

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
      } catch (err) {}
    }
    computeValuation();
  }, [selectedMatId, calcWeight, calcCondition]);

  return (
    <div className="space-y-12 py-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121214] text-[#C6F432] text-xs font-mono uppercase tracking-wider">
          <DollarSign className="w-3.5 h-3.5" /> Open Market Indices
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Transparent E-Waste Pricing Engine
        </h1>
        <p className="text-sm text-[#A1A1AA] leading-relaxed">
          No opaque informal cuts. EcoLinkr benchmarks material scrap values against global precious metal refinery recoveries and published CPCB norms.
        </p>
      </div>

      {/* INTERACTIVE ESTIMATOR WIDGET */}
      <div className="borderless-card p-6 sm:p-10 bg-gradient-to-r from-[#121214] via-[#141416] to-[#0F0F10] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#19191C]">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#C6F432]" />
              Valuation Simulator
            </h2>
            <p className="text-xs text-[#A1A1AA]">
              Test any material combination with real-time condition multipliers.
            </p>
          </div>
          <span className="text-xs font-mono text-[#C6F432] bg-[#C6F432]/10 px-3 py-1 rounded-full self-start sm:self-auto">
            Formula: Weight × Base Unit Rate × Condition
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">Material Type</label>
            <select
              value={selectedMatId}
              onChange={(e) => setSelectedMatId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-sm text-white"
            >
              {pricingList.map((p) => (
                <option key={p.materialId} value={p.materialId}>
                  {p.name} ({p.category})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">Weight / Units</label>
            <input
              type="number"
              min="0.5"
              step="0.5"
              value={calcWeight}
              onChange={(e) => setCalcWeight(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-sm text-white font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">Condition Grade</label>
            <select
              value={calcCondition}
              onChange={(e) => setCalcCondition(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-sm text-white capitalize"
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
          <div className="p-6 rounded-2xl bg-[#0B0B0C] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="text-xs text-[#A1A1AA] uppercase font-mono">
                {valuationResult.materialName} ({valuationResult.unitsEvaluated} {valuationResult.unit})
              </div>
              <div className="text-3xl font-extrabold font-mono text-[#C6F432]">
                ₹{valuationResult.estimatedValue?.toLocaleString()}
              </div>
              <div className="text-xs text-[#A1A1AA]">
                Effective Unit Rate: <strong className="text-white font-mono">₹{valuationResult.applicablePricePerUnit} / {valuationResult.unit}</strong>
              </div>
            </div>

            <NextLink
              href="/register?role=COLLECTOR"
              className="px-6 py-3 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors flex items-center justify-center gap-2"
            >
              List This Batch For Offers
              <ArrowRight className="w-4 h-4" />
            </NextLink>
          </div>
        )}
      </div>

      {/* PRICING TABLE */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Published Scrap Benchmark Indices</h2>
        <div className="borderless-card overflow-x-auto bg-[#121214]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#19191C] text-[#A1A1AA] uppercase font-mono text-[10px]">
              <tr>
                <th className="px-6 py-3.5">Material</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Base Spot Rate</th>
                <th className="px-6 py-3.5">Working Condition</th>
                <th className="px-6 py-3.5">Scrap Condition</th>
                <th className="px-6 py-3.5">Brand New</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#19191C]">
              {pricingList.map((item) => (
                <tr key={item.materialId} className="hover:bg-[#151518]">
                  <td className="px-6 py-4 font-semibold text-white">{item.name}</td>
                  <td className="px-6 py-4 text-[#A1A1AA]">{item.category}</td>
                  <td className="px-6 py-4 font-mono font-bold text-[#C6F432]">
                    ₹{item.basePrice} / {item.unit}
                  </td>
                  <td className="px-6 py-4 font-mono text-white">₹{item.workingPrice}</td>
                  <td className="px-6 py-4 font-mono text-[#A1A1AA]">₹{item.scrapPrice}</td>
                  <td className="px-6 py-4 font-mono text-[#F5E6CC]">₹{item.brandNewPrice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
