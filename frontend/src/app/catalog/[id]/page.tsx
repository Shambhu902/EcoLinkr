'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import NextLink from 'next/link';
import { catalogApi } from '@/lib/api';
import {
  ArrowLeft,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  History,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { PageLoader } from '@/components/ui/Spinner';

export default function MaterialDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [material, setMaterial] = useState<any | null>(null);
  const [priceHistory, setPriceHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Valuation Tool State
  const [calcWeight, setCalcWeight] = useState(1);
  const [calcQuantity, setCalcQuantity] = useState(1);
  const [calcCondition, setCalcCondition] = useState('working');
  const [calcValuation, setCalcValuation] = useState<any | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    if (id) {
      loadMaterial();
    }
  }, [id]);

  const loadMaterial = async () => {
    setLoading(true);
    try {
      const res: any = await catalogApi.getMaterialById(id);
      if (res.material) {
        setMaterial(res.material);
        setPriceHistory(res.priceHistory || []);
      }
    } catch (err) {
      console.error('Error fetching material details:', err);
      toast.error((err as any)?.message || 'Failed to load material details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!material) return;
    async function runValuation() {
      setIsCalculating(true);
      try {
        const res: any = await catalogApi.getValuation({
          materialId: material._id,
          weight: Number(calcWeight),
          quantity: Number(calcQuantity),
          condition: calcCondition,
        });
        if (res.valuation) {
          setCalcValuation(res.valuation);
        }
      } catch (err) {
        console.error('Valuation calc error:', err);
        toast.error((err as any)?.message || 'Could not calculate valuation. Please check your inputs.');
      } finally {
        setIsCalculating(false);
      }
    }
    runValuation();
  }, [material, calcWeight, calcQuantity, calcCondition]);

  if (loading) {
    return (
      <PageLoader label="Loading specification..." />
    );
  }

  if (!material) {
    return (
      <div className="w-full py-20 text-center space-y-4">
        <h2 className="text-xl font-bold font-mono text-[#1F2933]">Material specification not found</h2>
        <NextLink href="/catalog" className="text-xs text-[#2E7D32] font-mono uppercase tracking-wider hover:underline">
          Return to Catalog
        </NextLink>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Back Link */}
      <NextLink
        href="/catalog"
        className="btn-secondary inline-flex items-center gap-2 px-3 py-1.5 text-xs font-mono uppercase tracking-wider"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Catalog
      </NextLink>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Details (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="card p-6 sm:p-8 space-y-5 bg-[#EFEDE6] border border-[#FFFFFF]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-2.5 py-0.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#2E7D32] font-mono text-xs uppercase">
                {material.categoryName} · {material.subcategoryName}
              </span>
              <span
                className={`px-2.5 py-0.5 font-mono text-xs uppercase border ${
                  material.hazardClassification === 'CRITICAL'
                    ? 'border-red-500/40 text-red-400 bg-red-950/20'
                    : material.hazardClassification === 'HIGH'
                    ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                    : 'border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF]'
                }`}
              >
                {material.hazardClassification} HAZARD
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold font-mono text-[#1F2933]">{material.name}</h1>
              <p className="text-xs text-[#4B5563] leading-relaxed font-sans">{material.description}</p>
            </div>

            {/* Base Spot Price Pill */}
            <div className="p-4 bg-[#F7F5F0] border border-[#FFFFFF] flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase font-mono text-[#6B7280]">Standard Benchmark</div>
                <div className="text-xl font-bold font-mono text-[#2E7D32]">
                  ₹{material.basePricePerUnit} <span className="text-xs text-[#6B7280] font-normal">per {material.unit}</span>
                </div>
              </div>
              <NextLink
                href={`/marketplace?category=${material.categoryId}`}
                className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
              >
                Find Marketplace Batches
                <ExternalLink className="w-3.5 h-3.5" />
              </NextLink>
            </div>
          </div>

          {/* Specifications Table */}
          {material.specifications && material.specifications.length > 0 && (
            <div className="card p-6 sm:p-8 space-y-4 bg-[#EFEDE6] border border-[#FFFFFF]">
              <h2 className="text-xs font-bold font-mono text-[#1F2933] uppercase tracking-wider">
                Recoverable Content & Scientific Specifications
              </h2>
              <div className="divide-y divide-[#FFFFFF]">
                {material.specifications.map((spec: any, idx: number) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                    <span className="text-[#4B5563]">{spec.key}</span>
                    <span className="font-mono text-[#1F2933] font-medium">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Safety Protocols & Hazardous Substances */}
          <div className="card p-6 sm:p-8 space-y-5 bg-[#EFEDE6] border border-[#FFFFFF]">
            <h2 className="text-xs font-bold font-mono text-[#1F2933] uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-400" />
              Safe Handling & Hazardous Substances Protocol
            </h2>

            {material.hazardousSubstances && material.hazardousSubstances.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs text-[#6B7280] font-mono uppercase">Hazardous compounds present:</div>
                <div className="flex flex-wrap gap-2">
                  {material.hazardousSubstances.map((s: string) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 bg-red-950/30 border border-red-500/40 text-red-300 text-xs font-mono"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {material.safetyInstructions && material.safetyInstructions.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="text-xs text-[#6B7280] font-mono uppercase">Mandatory handling procedures:</div>
                <ul className="space-y-2 text-xs text-[#1F2933]">
                  {material.safetyInstructions.map((ins: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32] shrink-0 mt-0.5" />
                      <span className="leading-relaxed font-sans">{ins}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Dynamic Valuation & Price History (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* VALUATION CALCULATOR */}
          <div className="card p-6 space-y-4 bg-[#EFEDE6] border border-[#FFFFFF]">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#2E7D32]">
              <Sparkles className="w-3.5 h-3.5" /> Instant Valuation Calculator
            </div>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              Formula: Weight × Benchmark Rate × Condition Multiplier
            </p>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#4B5563]">Weight (kg)</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.5"
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(Number(e.target.value))}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>

              {material.unit === 'UNIT' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#4B5563]">Units / Pieces</label>
                  <input
                    type="number"
                    min="1"
                    value={calcQuantity}
                    onChange={(e) => setCalcQuantity(Number(e.target.value))}
                    className="input-field w-full px-3 py-2 text-xs font-mono"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#4B5563]">Physical Condition</label>
                <select
                  value={calcCondition}
                  onChange={(e) => setCalcCondition(e.target.value)}
                  className="input-field w-full px-3 py-2 text-xs font-mono capitalize"
                >
                  <option value="brandNew">Brand New (1.25x)</option>
                  <option value="working">Working (1.0x)</option>
                  <option value="minorFlaws">Minor Flaws (0.75x)</option>
                  <option value="broken">Broken (0.45x)</option>
                  <option value="scrapOnly">Scrap Only (0.25x)</option>
                </select>
              </div>

              <div className="p-4 bg-[#F7F5F0] border border-[#FFFFFF] space-y-1">
                <div className="text-[10px] uppercase font-mono text-[#6B7280]">Estimated Value</div>
                <div className="text-2xl font-bold font-mono text-[#2E7D32]">
                  ₹{calcValuation?.estimatedValue?.toLocaleString() || '0'}
                </div>
                {calcValuation?.estimatedRange && (
                  <div className="text-[10px] text-[#6B7280] font-mono">
                    Range: ₹{calcValuation.estimatedRange.low} – ₹{calcValuation.estimatedRange.high}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* PRICE HISTORY */}
          <div className="card p-6 space-y-4 bg-[#EFEDE6] border border-[#FFFFFF]">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#1B5E20]">
              <History className="w-3.5 h-3.5" /> Price Revision Audit Log
            </div>

            {priceHistory.length === 0 ? (
              <p className="text-xs text-[#6B7280] font-mono">Initial benchmark rate active. No revisions logged.</p>
            ) : (
              <div className="space-y-2">
                {priceHistory.map((h) => (
                  <div key={h._id} className="p-3 bg-[#F7F5F0] border border-[#FFFFFF] space-y-1 text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">₹{h.previousPrice} → <strong className="text-[#2E7D32]">₹{h.newPrice}</strong></span>
                      <span className="text-[10px] text-[#6B7280]">{new Date(h.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="text-[11px] text-[#4B5563] font-sans">{h.reason}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}