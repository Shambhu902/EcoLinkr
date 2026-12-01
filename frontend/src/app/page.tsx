'use client';

import React, { useEffect, useState } from 'react';
import NextLink from 'next/link';
import {
  Recycle,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  MapPin,
  Cpu,
  Battery,
  Smartphone,
  Laptop,
  Zap,
  Box,
  Leaf,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { catalogApi, marketplaceApi } from '@/lib/api';
import { toast } from '@/lib/toast';
import { Skeleton, SkeletonCard } from '@/components/ui/Skeleton';

export default function HomePage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [recentListings, setRecentListings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        let failed = false;
        const [catRes, marketRes]: any = await Promise.all([
          catalogApi.getCategories().catch(() => { failed = true; return { categories: [] }; }),
          marketplaceApi.getListings({ status: 'AVAILABLE' }).catch(() => { failed = true; return { listings: [] }; }),
        ]);
        if (failed) toast.error('Some content failed to load. Please refresh the page.');
        if (catRes.categories) setCategories(catRes.categories);
        if (marketRes.listings) setRecentListings(marketRes.listings.slice(0, 4));
      } catch (err) {
        console.error('Error fetching landing data:', err);
        toast.error('Failed to load page content. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const categoryIcons: Record<string, any> = {
    'mobile-devices': Smartphone,
    computers: Laptop,
    'consumer-electronics': Cpu,
    batteries: Battery,
    'electrical-equipment': Zap,
    'other-e-waste': Box,
  };

  return (
    <div className="w-full space-y-16 py-4">
      {/* 1. HERO SECTION - Full Width Industrial Dashboard Look */}
      <section className="w-full border border-[#FFFFFF] bg-[#EFEDE6] p-8 md:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FFFFFF] border border-[#2E7D32]/30 text-[#2E7D32] text-[10px] font-mono uppercase tracking-widest">
              <span className="w-2 h-2 bg-[#2E7D32] animate-pulse"></span>
              Unified Circular E-Waste Infrastructure
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black font-mono tracking-tight text-[#1F2933] leading-none uppercase">
              Turn E-Waste Into{' '}
              <span className="text-[#2E7D32] underline decoration-[#2E7D32]/40 underline-offset-8">
                Opportunity.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed font-mono">
              India&apos;s unified circular marketplace connecting collectors directly with authorized recyclers. Data-driven algorithmic pricing, transparent bidding, and cryptographic QR handover verification.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <NextLink
                href="/marketplace"
                className="btn-primary"
              >
                Explore Marketplace
                <ArrowRight className="w-4 h-4" />
              </NextLink>

              <NextLink
                href="/pricing"
                className="btn-secondary"
              >
                Fair Valuation Index
              </NextLink>

              <NextLink
                href="/register?role=RECYCLER"
                className="btn-outline"
              >
                Recycler Onboarding →
              </NextLink>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#FFFFFF]">
              <div className="bg-[#F7F5F0] border border-[#FFFFFF] p-4">
                <div className="text-xl sm:text-2xl font-bold text-[#1F2933] font-mono">100%</div>
                <div className="text-[10px] uppercase font-mono text-[#6B7280]">Custody Auditability</div>
              </div>
              <div className="bg-[#F7F5F0] border border-[#FFFFFF] p-4">
                <div className="text-xl sm:text-2xl font-bold text-[#2E7D32] font-mono">₹ 0</div>
                <div className="text-[10px] uppercase font-mono text-[#6B7280]">Intermediary Tolls</div>
              </div>
              <div className="bg-[#F7F5F0] border border-[#FFFFFF] p-4">
                <div className="text-xl sm:text-2xl font-bold text-[#1B5E20] font-mono">CPCB</div>
                <div className="text-[10px] uppercase font-mono text-[#6B7280]">Regulatory Compliance</div>
              </div>
            </div>
          </div>

          {/* Right Visual Panel - System Protocol Card */}
          <div className="lg:col-span-4 bg-[#F7F5F0] border border-[#FFFFFF] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#2E7D32]">
                Protocol Status
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#2E7D32]">
                <span className="w-1.5 h-1.5 bg-[#2E7D32] animate-ping inline-block"></span>
                ACTIVE
              </span>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-[#EFEDE6]">
                <span className="text-[#6B7280]">Valuation Engine</span>
                <span className="text-[#1F2933]">Multi-Factor Realtime</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-[#EFEDE6]">
                <span className="text-[#6B7280]">Handover Token</span>
                <span className="text-[#1F2933]">HMAC-SHA256 Nonce</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-[#EFEDE6]">
                <span className="text-[#6B7280]">Settlement Layer</span>
                <span className="text-[#2E7D32]">Instant Escrow Clearing</span>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="text-[#6B7280]">Recycler Verification</span>
                <span className="text-[#1F2933]">CPCB/SPCB Authorized</span>
              </div>
            </div>

            <div className="pt-2">
              <NextLink
                href="/how-it-works"
                className="w-full btn-secondary text-center block text-[11px]"
              >
                Review Handover Protocol →
              </NextLink>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THREE-STAGE WORKFLOW */}
      <section className="w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#FFFFFF] pb-4 gap-2">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#2E7D32]">Operating Pipeline</span>
            <h2 className="text-xl sm:text-2xl font-bold font-mono text-[#1F2933] uppercase">Three Pillars of Traceability</h2>
          </div>
          <NextLink href="/how-it-works" className="text-xs font-mono text-[#2E7D32] hover:underline flex items-center gap-1">
            Detailed Step-by-Step Architecture →
          </NextLink>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-3">
            <div className="w-9 h-9 bg-[#FFFFFF] border border-[#E8E5DD] flex items-center justify-center text-[#2E7D32] font-mono font-bold text-sm">
              01
            </div>
            <h3 className="text-base font-bold font-mono text-[#1F2933]">Algorithmic Valuation</h3>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              Collectors select e-waste materials from standardized taxonomies. The valuation engine calculates benchmark rates adjusted by weight, functional condition, and regional market indices.
            </p>
          </div>

          <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-3">
            <div className="w-9 h-9 bg-[#FFFFFF] border border-[#E8E5DD] flex items-center justify-center text-[#2E7D32] font-mono font-bold text-sm">
              02
            </div>
            <h3 className="text-base font-bold font-mono text-[#1F2933]">Direct Recycler Bidding</h3>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              Authorized recyclers review available lots, compare material grades, and place competitive bids. Zero middleman extortion ensures maximum revenue realization for grassroots collectors.
            </p>
          </div>

          <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-3">
            <div className="w-9 h-9 bg-[#FFFFFF] border border-[#E8E5DD] flex items-center justify-center text-[#2E7D32] font-mono font-bold text-sm">
              03
            </div>
            <h3 className="text-base font-bold font-mono text-[#1F2933]">Cryptographic Handover</h3>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              Physical custody transfer is cryptographically verified on-site via one-time dynamic QR tokens, GPS coordinate confirmation, and weighbridge evidence records.
            </p>
          </div>
        </div>
      </section>

      {/* 3. MATERIAL TAXONOMY BROWSER */}
      <section className="w-full space-y-6">
        <div className="flex items-end justify-between border-b border-[#FFFFFF] pb-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#2E7D32]">Standardized Taxonomy</span>
            <h2 className="text-xl sm:text-2xl font-bold font-mono text-[#1F2933] uppercase">Classified E-Waste Streams</h2>
          </div>
          <NextLink href="/catalog" className="text-xs font-mono text-[#2E7D32] hover:underline">
            View Complete Catalog →
          </NextLink>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3" role="status" aria-label="Loading catalog">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center text-xs font-mono text-[#6B7280] border border-[#FFFFFF] bg-[#EFEDE6]">
            Catalog unavailable right now.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map((cat) => {
              const Icon = categoryIcons[cat.id] || Box;
              return (
                <NextLink
                  key={cat.id || cat.name}
                  href={`/catalog?category=${cat.id}`}
                  className="border border-[#FFFFFF] bg-[#EFEDE6] p-4 hover:border-[#2E7D32] hover:bg-[#FFFFFF] transition-colors flex flex-col items-start justify-between min-h-[120px] group"
                >
                  <Icon className="w-5 h-5 text-[#2E7D32] group-hover:scale-110 transition-transform" />
                  <div className="mt-4">
                    <h4 className="text-xs font-mono font-bold text-[#1F2933] group-hover:text-[#2E7D32] transition-colors leading-tight">
                      {cat.name}
                    </h4>
                    <span className="text-[10px] font-mono text-[#6B7280] block mt-1">
                      {cat.subcategories?.length || 0} sub-classes
                    </span>
                  </div>
                </NextLink>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. LIVE MARKETPLACE PREVIEW */}
      <section className="w-full space-y-6">
        <div className="flex items-end justify-between border-b border-[#FFFFFF] pb-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#2E7D32]">Marketplace Stream</span>
            <h2 className="text-xl sm:text-2xl font-bold font-mono text-[#1F2933] uppercase">Active Recovery Listings</h2>
          </div>
          <NextLink href="/marketplace" className="text-xs font-mono text-[#2E7D32] hover:underline">
            Browse All Active Listings →
          </NextLink>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="status" aria-label="Loading listings">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : recentListings.length === 0 ? (
          <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-12 text-center space-y-3">
            <Recycle className="w-8 h-8 text-[#5B7F3A] mx-auto" />
            <h3 className="text-base font-mono font-bold text-[#1F2933]">No material listings yet.</h3>
            <p className="text-xs font-mono text-[#4B5563] max-w-md mx-auto">
              New batches posted by registered collectors will appear here in real time.
            </p>
            <div className="pt-2">
              <NextLink href="/collector/create-listing" className="btn-primary text-xs">
                Create First Listing
              </NextLink>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentListings.map((item) => (
              <NextLink
                key={item._id}
                href={`/marketplace/${item._id}`}
                className="border border-[#FFFFFF] bg-[#EFEDE6] hover:border-[#2E7D32] transition-colors flex flex-col justify-between group"
              >
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="px-2 py-0.5 bg-[#FFFFFF] text-[#2E7D32] border border-[#E8E5DD]">
                      {item.categoryName}
                    </span>
                    <span className="text-[#4B5563]">
                      {item.unit === 'UNIT' ? `${item.quantity} Units` : `${item.weight} kg`}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold font-mono text-[#1F2933] group-hover:text-[#2E7D32] transition-colors line-clamp-1">
                      {item.title}
                    </h4>
                    <p className="text-xs text-[#4B5563] line-clamp-2 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-mono text-[#6B7280]">
                    <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
                    <span>{item.location?.city || 'Delhi NCR'}</span>
                  </div>
                </div>

                <div className="px-5 py-3 bg-[#FFFFFF] border-t border-[#E8E5DD] flex items-center justify-between">
                  <div>
                    <div className="text-[9px] uppercase font-mono text-[#6B7280]">Valuation</div>
                    <div className="text-sm font-bold font-mono text-[#2E7D32]">
                      ₹{item.estimatedValue?.toLocaleString('en-IN') || 0}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#1F2933] group-hover:text-[#2E7D32]">
                    Inspect Lot →
                  </span>
                </div>
              </NextLink>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
