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
import { toast } from '@/lib/toast';
import { Spinner } from '@/components/ui/Spinner';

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
      toast.error((err as any)?.message || 'Failed to load facility inventory.');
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
    <div className="w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#FFFFFF] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#2E7D32]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32]">RECYCLER OPERATIONS</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#1F2933]">
            FACILITY FEEDSTOCK INVENTORY
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
            Real-time breakdown of received materials, stockpiled feedstock, and downstream extraction batches.
          </p>
        </div>

        <NextLink
          href="/dashboard/recycler"
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </NextLink>
      </div>

      {/* Aggregate Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#6B7280]">
            <span>Total Stockpiled Mass</span>
            <Boxes className="w-4 h-4 text-[#2E7D32]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#2E7D32]">
            {Math.round(totalFacilityMassKg * 10) / 10} kg
          </div>
          <p className="text-[10px] text-[#6B7280] font-mono">Across {transactions.length} verified handover deliveries</p>
        </div>

        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#6B7280]">
            <span>Active Streams</span>
            <Layers className="w-4 h-4 text-[#1B5E20]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#1F2933]">
            {Object.keys(inventoryByCategory).length} Streams
          </div>
          <p className="text-[10px] text-[#6B7280] font-mono">Sorted into metallurgical recovery lines</p>
        </div>

        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#6B7280]">
            <span>Est. Precious Metal Yield</span>
            <Sparkles className="w-4 h-4 text-[#2E7D32]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#1B5E20]">
            ~{Math.round(totalFacilityMassKg * 0.18 * 10) / 10} g
          </div>
          <p className="text-[10px] text-[#6B7280] font-mono">Estimated gold & palladium recoverable content</p>
        </div>
      </div>

      {/* Categories Breakdown */}
      {loading ? (
        <div className="card p-12 text-center text-[#6B7280] text-xs font-mono uppercase tracking-wider bg-[#EFEDE6] border border-[#FFFFFF]">
          <Spinner className="w-5 h-5 mx-auto mb-2 text-[#2E7D32]" />
          Loading facility inventory...
        </div>
      ) : Object.keys(inventoryByCategory).length === 0 ? (
        <div className="card p-12 text-center space-y-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <Boxes className="w-8 h-8 text-[#6B7280] mx-auto opacity-50" />
          <h3 className="text-sm font-bold font-mono text-[#1F2933]">Facility inventory empty</h3>
          <p className="text-xs text-[#6B7280] max-w-sm mx-auto font-sans">
            Once transactions reach &ldquo;COMPLETED&rdquo; status through QR handover verification, intake lots are cataloged into your active facility stock.
          </p>
          <NextLink
            href="/marketplace"
            className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider mt-2"
          >
            Acquire E-Waste on Marketplace
          </NextLink>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(inventoryByCategory).map(([catName, data]) => (
            <div key={catName} className="card p-5 space-y-3 bg-[#EFEDE6] border border-[#FFFFFF]">
              <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-2">
                <h3 className="text-sm font-bold font-mono text-[#1F2933]">{catName}</h3>
                <span className="text-xs font-mono px-2 py-0.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#2E7D32]">
                  {Math.round(data.totalWeightKg * 10) / 10} kg
                </span>
              </div>

              <div className="space-y-1.5 text-xs font-mono text-[#4B5563]">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Intake Lots Count:</span>
                  <span className="text-[#1F2933] font-bold">{data.count} Handover batches</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Storage Protocol:</span>
                  <span className="text-[#1F2933]">Dry ventilated bunded zone</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#FFFFFF]">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#6B7280] mb-2">
                  Recent Received Batches:
                </div>
                <div className="space-y-1">
                  {data.items.slice(0, 3).map((item) => (
                    <div
                      key={item._id}
                      className="p-2 bg-[#F7F5F0] border border-[#FFFFFF] flex items-center justify-between text-xs font-mono"
                    >
                      <span className="text-[#1F2933] truncate max-w-[220px]">{item.materialName}</span>
                      <span className="text-[#2E7D32]">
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