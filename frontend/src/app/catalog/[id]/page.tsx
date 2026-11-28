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
      } finally {
        setIsCalculating(false);
      }
    }
    runValuation();
  }, [material, calcWeight, calcQuantity, calcCondition]);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="inline-block w-8 h-8 border-2 border-[#C6F432] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!material) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Material specification not found</h2>
        <NextLink href="/catalog" className="text-xs text-[#C6F432] underline">
          Return to Catalog
        </NextLink>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6 max-w-5xl mx-auto">
      {/* Back Link */}
      <NextLink
        href="/catalog"
        className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Catalog
      </NextLink>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Details (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          <div className="borderless-card p-6 sm:p-8 space-y-6 bg-[#121214]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full bg-[#19191C] text-[#C6F432] font-mono text-xs">
                {material.categoryName} · {material.subcategoryName}
              </span>
              <span
                className={`px-3 py-1 rounded-full font-mono text-xs ${
                  material.hazardClassification === 'CRITICAL'
                    ? 'bg-red-500/20 text-red-400'
                    : material.hazardClassification === 'HIGH'
                    ? 'bg-[#F5E6CC]/20 text-[#F5E6CC]'
                    : 'bg-[#006B70]/20 text-[#C6F432]'
                }`}
              >
                {material.hazardClassification} HAZARD
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">{material.name}</h1>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">{material.description}</p>
            </div>

            {/* Base Spot Price Pill */}
            <div className="p-4 rounded-2xl bg-[#0B0B0C] flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Standard Benchmark</div>
                <div className="text-xl font-bold font-mono text-white">
                  ₹{material.basePricePerUnit} <span className="text-xs text-[#A1A1AA]">per {material.unit}</span>
                </div>
              </div>
              <NextLink
                href={`/marketplace?category=${material.categoryId}`}
                className="px-4 py-2 rounded-xl bg-[#C6F432] text-[#0B0B0C] text-xs font-semibold hover:bg-[#B5E622] flex items-center gap-1.5"
              >
                Find Marketplace Batches
                <ExternalLink className="w-3.5 h-3.5" />
              </NextLink>
            </div>
          </div>

          {/* Specifications Table */}
          {material.specifications && material.specifications.length > 0 && (
            <div className="borderless-card p-6 sm:p-8 space-y-4 bg-[#121214]">
              <h2 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                Recoverable Content & Scientific Specifications
              </h2>
              <div className="divide-y divide-[#19191C]">
                {material.specifications.map((spec: any, idx: number) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                    <span className="text-[#A1A1AA]">{spec.key}</span>
                    <span className="font-mono text-white font-medium">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Safety Protocols & Hazardous Substances */}
          <div className="borderless-card p-6 sm:p-8 space-y-5 bg-[#121214]">
            <h2 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#F5E6CC]" />
              Safe Handling & Hazardous Substances Protocol
            </h2>

            {material.hazardousSubstances && material.hazardousSubstances.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs text-[#A1A1AA]">Hazardous compounds present:</div>
                <div className="flex flex-wrap gap-2">
                  {material.hazardousSubstances.map((s: string) => (
                    <span
                      key={s}
                      className="px-3 py-1 rounded-lg bg-red-950/30 text-red-300 text-xs font-mono"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {material.safetyInstructions && material.safetyInstructions.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="text-xs text-[#A1A1AA]">Mandatory handling procedures:</div>
                <ul className="space-y-2 text-xs text-white">
                  {material.safetyInstructions.map((ins: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#C6F432] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{ins}</span>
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
          <div className="borderless-card p-6 space-y-4 bg-[#121214]">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#C6F432]">
              <Sparkles className="w-3.5 h-3.5" /> Instant Valuation Calculator
            </div>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Formula: Weight × Base Unit Rate × Condition Multiplier
            </p>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] text-[#A1A1AA]">Weight (kg)</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.5"
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#19191C] text-xs text-white"
                />
              </div>

              {material.unit === 'UNIT' && (
                <div className="space-y-1">
                  <label className="text-[11px] text-[#A1A1AA]">Units / Pieces</label>
                  <input
                    type="number"
                    min="1"
                    value={calcQuantity}
                    onChange={(e) => setCalcQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#19191C] text-xs text-white"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[11px] text-[#A1A1AA]">Physical Condition</label>
                <select
                  value={calcCondition}
                  onChange={(e) => setCalcCondition(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#19191C] text-xs text-white capitalize"
                >
                  <option value="brandNew">Brand New (1.25x)</option>
                  <option value="working">Working (1.0x)</option>
                  <option value="minorFlaws">Minor Flaws (0.75x)</option>
                  <option value="broken">Broken (0.45x)</option>
                  <option value="scrapOnly">Scrap Only (0.25x)</option>
                </select>
              </div>

              <div className="p-4 rounded-xl bg-[#0B0B0C] space-y-1">
                <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Estimated Value</div>
                <div className="text-2xl font-bold font-mono text-[#C6F432]">
                  ₹{calcValuation?.estimatedValue?.toLocaleString() || '0'}
                </div>
                {calcValuation?.estimatedRange && (
                  <div className="text-[10px] text-[#A1A1AA] font-mono">
                    Range: ₹{calcValuation.estimatedRange.low} – ₹{calcValuation.estimatedRange.high}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* PRICE HISTORY */}
          <div className="borderless-card p-6 space-y-4 bg-[#121214]">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#F5E6CC]">
              <History className="w-3.5 h-3.5" /> Price Audit Trail
            </div>

            {priceHistory.length === 0 ? (
              <p className="text-xs text-[#A1A1AA]">Initial benchmark rate active. No revisions logged.</p>
            ) : (
              <div className="space-y-3">
                {priceHistory.map((h) => (
                  <div key={h._id} className="p-3 rounded-xl bg-[#19191C] space-y-1 text-xs">
                    <div className="flex justify-between font-mono">
                      <span className="text-[#A1A1AA]">₹{h.previousPrice} → <strong className="text-[#C6F432]">₹{h.newPrice}</strong></span>
                      <span className="text-[10px] text-[#A1A1AA]">{new Date(h.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="text-[11px] text-[#A1A1AA]">{h.reason}</div>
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
