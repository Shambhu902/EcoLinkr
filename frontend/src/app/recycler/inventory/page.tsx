'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi, catalogApi } from '@/lib/api';
import {
  Boxes,
  ArrowLeft,
  ChevronRight,
  ShieldAlert,
  Cpu,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

export default function RecyclerInventoryPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/recycler/inventory');
      return;
    }
    if (user) {
      loadInventory();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadInventory = async () => {
    setLoading(true);
    try {
      const [txnRes, catRes]: any = await Promise.all([
        marketplaceApi.getTransactions({ recyclerId: user?._id, status: 'COMPLETED' }),
        catalogApi.getCategories().catch(() => ({ categories: [] })),
      ]);

      setTransactions(txnRes.transactions || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      console.error('Failed to load inventory data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Group completed transactions into inventory categories
  const inventoryByCategory: Record<string, { count: number; totalWeightKg: number; items: any[] }> = {};

  transactions.forEach((t) => {
    const catName = t.listingId?.categoryName || 'General Electronic Scrap';
    if (!inventoryByCategory[catName]) {
      inventoryByCategory[catName] = { count: 0, totalWeightKg: 0, items: [] };
    }
    inventoryByCategory[catName].count += 1;
    const weight = t.verification?.actualWeightMeasuredKg || t.agreedWeightOrUnits || 1;
    inventoryByCategory[catName].totalWeightKg += weight;
    inventoryByCategory[catName].items.push(t);
  });

  const totalFacilityMassKg = Object.values(inventoryByCategory).reduce((acc, c) => acc + c.totalWeightKg, 0);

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
          <h1 className="text-3xl font-black text-white">Facility E-Waste Inventory</h1>
          <p className="text-sm text-[#A1A1AA]">
            Real-time breakdown of received materials, stockpiled feedstock, and downstream extraction batches.
          </p>
        </div>
      </div>

      {/* Aggregate Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="borderless-card p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
            <span>Total Stockpiled Mass</span>
            <Boxes className="w-4 h-4 text-[#C6F432]" />
          </div>
          <div className="text-3xl font-black text-[#C6F432]">
            {Math.round(totalFacilityMassKg * 10) / 10} kg
          </div>
          <p className="text-[11px] text-[#A1A1AA]">Across {transactions.length} verified handover deliveries</p>
        </div>

        <div className="borderless-card p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
            <span>Stock Categories</span>
            <Layers className="w-4 h-4 text-[#F5E6CC]" />
          </div>
          <div className="text-3xl font-black text-white">
            {Object.keys(inventoryByCategory).length} Streams
          </div>
          <p className="text-[11px] text-[#A1A1AA]">Sorted into distinct metallurgical processing lines</p>
        </div>

        <div className="borderless-card p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
            <span>Est. Precious Metal Yield</span>
            <Sparkles className="w-4 h-4 text-[#006B70]" />
          </div>
          <div className="text-3xl font-black text-[#F5E6CC]">
            ~{Math.round(totalFacilityMassKg * 0.18 * 10) / 10} g
          </div>
          <p className="text-[11px] text-[#A1A1AA]">Estimated gold & palladium recoverable content</p>
        </div>
      </div>

      {/* Categories Breakdown */}
      {loading ? (
        <div className="borderless-card p-12 text-center text-[#A1A1AA] text-sm">
          Loading facility inventory...
        </div>
      ) : Object.keys(inventoryByCategory).length === 0 ? (
        <div className="borderless-card p-12 text-center space-y-4">
          <Boxes className="w-10 h-10 text-[#A1A1AA] mx-auto opacity-50" />
          <h3 className="text-base font-bold text-white">Facility inventory empty</h3>
          <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto">
            Once transactions reach &ldquo;COMPLETED&rdquo; status through QR handover verification, intake lots are cataloged into your active facility stock.
          </p>
          <NextLink
            href="/marketplace"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs"
          >
            Acquire E-Waste on Marketplace
          </NextLink>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(inventoryByCategory).map(([catName, data]) => (
            <div key={catName} className="borderless-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">{catName}</h3>
                <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-[#19191C] text-[#C6F432]">
                  {Math.round(data.totalWeightKg * 10) / 10} kg
                </span>
              </div>

              <div className="space-y-2 text-xs text-[#A1A1AA]">
                <div className="flex justify-between border-b border-[#19191C] pb-2">
                  <span>Intake Lots Count:</span>
                  <span className="text-white font-mono">{data.count} Handover batches</span>
                </div>
                <div className="flex justify-between border-b border-[#19191C] pb-2">
                  <span>Storage Protocol:</span>
                  <span className="text-white">Dry ventilated bunded zone</span>
                </div>
              </div>

              <div className="pt-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA] mb-2">
                  Recent Received Batches:
                </div>
                <div className="space-y-1.5">
                  {data.items.slice(0, 3).map((item) => (
                    <div
                      key={item._id}
                      className="p-2.5 rounded-xl bg-[#19191C] flex items-center justify-between text-xs"
                    >
                      <span className="text-white truncate max-w-[200px]">{item.materialName}</span>
                      <span className="text-[#A1A1AA] font-mono">
                        {item.verification?.actualWeightMeasuredKg || item.agreedWeightOrUnits} kg
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
