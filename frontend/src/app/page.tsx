'use client';

import React, { useEffect, useState } from 'react';
import NextLink from 'next/link';
import { motion } from 'framer-motion';
import {
  Recycle,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  QrCode,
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
  Award,
} from 'lucide-react';
import { catalogApi, marketplaceApi } from '@/lib/api';

export default function HomePage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [recentListings, setRecentListings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [catRes, marketRes]: any = await Promise.all([
          catalogApi.getCategories().catch(() => ({ categories: [] })),
          marketplaceApi.getListings({ status: 'AVAILABLE' }).catch(() => ({ listings: [] })),
        ]);
        if (catRes.categories) setCategories(catRes.categories);
        if (marketRes.listings) setRecentListings(marketRes.listings.slice(0, 3));
      } catch (err) {
        console.error('Error fetching landing data:', err);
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
    <div className="space-y-24 py-8">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121214] text-[#C6F432] text-xs font-mono uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#C6F432] animate-pulse"></span>
              Next-Gen E-Waste Microservices Architecture
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.1]">
              Turning E-Waste Into{' '}
              <span className="text-[#C6F432] underline decoration-[#C6F432]/30 underline-offset-8">
                Opportunity.
              </span>
            </h1>

            <p className="text-lg text-[#A1A1AA] max-w-xl leading-relaxed">
              India&apos;s unified circular marketplace connecting collectors with verified recyclers. Transparent data-driven pricing, AI-assisted estimation, and cryptographic QR handover validation.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <NextLink
                href="/marketplace"
                className="px-6 py-3.5 rounded-2xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-sm hover:bg-[#B5E622] transition-transform hover:scale-[1.02] flex items-center gap-2"
              >
                Explore Marketplace
                <ArrowRight className="w-4 h-4" />
              </NextLink>

              <NextLink
                href="/pricing"
                className="px-6 py-3.5 rounded-2xl bg-[#121214] text-white font-medium text-sm hover:bg-[#19191C] transition-colors flex items-center gap-2"
              >
                Instant Price Calculator
              </NextLink>

              <NextLink
                href="/register?role=RECYCLER"
                className="px-6 py-3.5 rounded-2xl bg-transparent text-[#F5E6CC] hover:text-white font-medium text-sm transition-colors"
              >
                Recycler Onboarding →
              </NextLink>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-[#19191C]">
              <div>
                <div className="text-2xl font-bold text-white font-mono">100%</div>
                <div className="text-xs text-[#A1A1AA]">Audit Traceability</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#C6F432] font-mono">₹ 0</div>
                <div className="text-xs text-[#A1A1AA]">Middleman Fees</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#F5E6CC] font-mono">CPCB</div>
                <div className="text-xs text-[#A1A1AA]">Compliant Standards</div>
              </div>
            </div>
          </motion.div>

          {/* Right Visual Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            <div className="borderless-card p-6 sm:p-8 space-y-6 relative overflow-hidden bg-gradient-to-b from-[#121214] to-[#0F0F10]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#006B70]/30 flex items-center justify-center text-[#C6F432]">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Cryptographic Handover</h3>
                    <p className="text-xs text-[#A1A1AA]">Verified Custody Transfer</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#C6F432]/10 text-[#C6F432] text-xs font-mono">
                  ACTIVE SAGA
                </span>
              </div>

              {/* Simulation Visual Box */}
              <div className="p-4 rounded-xl bg-[#0B0B0C] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A1A1AA]">Handover Protocol:</span>
                  <span className="font-mono text-white">TXN-2026-OKHLA-98</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A1A1AA]">GPS Proximity Validation:</span>
                  <span className="text-[#C6F432] font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 18m separation (Passed)
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A1A1AA]">Weight Tolerance Check:</span>
                  <span className="font-mono text-white">45.0 kg (±0.0% dev)</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A1A1AA]">Instant Settlement:</span>
                  <span className="font-mono font-bold text-[#F5E6CC]">₹ 18,900 UPI</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs text-[#A1A1AA] flex items-center justify-between">
                  <span>Verification Stages</span>
                  <span className="font-mono text-[#C6F432]">4 of 4 Complete</span>
                </div>
                <div className="w-full bg-[#19191C] h-2 rounded-full overflow-hidden">
                  <div className="bg-[#C6F432] h-full w-full rounded-full transition-all"></div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 text-xs text-[#A1A1AA]">
                <span className="flex items-center gap-1">
                  <QrCode className="w-4 h-4 text-[#C6F432]" /> Tamper-Proof Token
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-[#006B70]" /> Geofence Authenticated
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. PLATFORM INTRODUCTION */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-[#C6F432]">Architecture & Trust</h2>
          <h3 className="text-3xl font-bold tracking-tight text-white">
            Transforming Informal E-Waste Into High-Yield Circular Materials
          </h3>
          <p className="text-sm text-[#A1A1AA] leading-relaxed">
            Over 90% of discarded electronic assets end up in unorganized, hazardous scrap yards. EcoLinkr establishes an equitable ecosystem with auditable material lifecycles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="borderless-card p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#19191C] flex items-center justify-center text-[#C6F432]">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h4 className="text-base font-semibold text-white">Algorithmic Valuation</h4>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Data-driven pricing updated with global scrap metal commodity indices and condition modifiers. No subjective low-ball offers.
            </p>
          </div>

          <div className="borderless-card p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#19191C] flex items-center justify-center text-[#F5E6CC]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-base font-semibold text-white">Verified Recyclers Only</h4>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Every recycler undergo rigorous regulatory screening, facility verification, and compliance checks before submitting offers.
            </p>
          </div>

          <div className="borderless-card p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#19191C] flex items-center justify-center text-[#006B70]">
              <Leaf className="w-5 h-5 text-[#C6F432]" />
            </div>
            <h4 className="text-base font-semibold text-white">Safe Hazard Custody</h4>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Automated safety guidance, hazard classifications, and handling protocols for batteries, CRT screens, and heavy metals.
            </p>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-[#C6F432]">End-to-End Workflow</h2>
          <h3 className="text-3xl font-bold tracking-tight text-white">How EcoLinkr Operates</h3>
          <p className="text-sm text-[#A1A1AA]">A seamless, auditable 3-step loop between collectors and certified recyclers.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          <div className="borderless-card p-8 space-y-4 relative">
            <div className="w-10 h-10 rounded-2xl bg-[#C6F432] text-[#0B0B0C] font-mono font-bold flex items-center justify-center text-sm">
              01
            </div>
            <h4 className="text-lg font-bold text-white">Record & Value</h4>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Collector lists e-waste items with weight and photos. The catalog engine instantly computes a fair benchmark range.
            </p>
            <ul className="text-xs text-[#A1A1AA] space-y-1.5 pt-2">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C6F432]" /> Instant weight multiplier
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C6F432]" /> AI condition scoring
              </li>
            </ul>
          </div>

          <div className="borderless-card p-8 space-y-4 relative">
            <div className="w-10 h-10 rounded-2xl bg-[#F5E6CC] text-[#0B0B0C] font-mono font-bold flex items-center justify-center text-sm">
              02
            </div>
            <h4 className="text-lg font-bold text-white">Bid & Compare</h4>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Certified recyclers within service radius inspect listings and submit binding purchase offers with pickup timelines.
            </p>
            <ul className="text-xs text-[#A1A1AA] space-y-1.5 pt-2">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F5E6CC]" /> Recycler pricing overrides
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F5E6CC]" /> Multi-offer comparison
              </li>
            </ul>
          </div>

          <div className="borderless-card p-8 space-y-4 relative">
            <div className="w-10 h-10 rounded-2xl bg-[#006B70] text-white font-mono font-bold flex items-center justify-center text-sm">
              03
            </div>
            <h4 className="text-lg font-bold text-white">QR Geofenced Handover</h4>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Both parties meet, scan secure QR code, verify GPS coordinates, record final weight, and settle payment digitally.
            </p>
            <ul className="text-xs text-[#A1A1AA] space-y-1.5 pt-2">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#006B70]" /> Cryptographic token check
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#006B70]" /> Immutable transaction log
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. MATERIAL CATEGORIES */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#C6F432]">E-Waste Taxonomy</h2>
            <h3 className="text-2xl font-bold tracking-tight text-white">Supported Material Categories</h3>
          </div>
          <NextLink href="/catalog" className="text-xs font-medium text-[#C6F432] hover:underline flex items-center gap-1">
            View full catalog ({categories.length} categories) →
          </NextLink>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => {
            const Icon = categoryIcons[cat.id] || Box;
            return (
              <NextLink
                key={cat.id}
                href={`/catalog?category=${cat.id}`}
                className="borderless-card-interactive p-5 flex flex-col items-center text-center space-y-3 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#19191C] group-hover:bg-[#C6F432] flex items-center justify-center transition-colors">
                  <Icon className="w-6 h-6 text-[#C6F432] group-hover:text-[#0B0B0C] transition-colors" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white group-hover:text-[#C6F432] transition-colors">
                    {cat.name}
                  </h4>
                  <p className="text-[11px] text-[#A1A1AA] font-mono mt-0.5">
                    {cat.totalItems} material types
                  </p>
                </div>
              </NextLink>
            );
          })}
        </div>
      </section>

      {/* 5. MARKETPLACE PREVIEW */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#C6F432]">Live Marketplace</h2>
            <h3 className="text-2xl font-bold tracking-tight text-white">Active Electronic Waste Listings</h3>
          </div>
          <NextLink href="/marketplace" className="text-xs font-medium text-[#C6F432] hover:underline flex items-center gap-1">
            Browse all available listings →
          </NextLink>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recentListings.map((item) => (
            <NextLink
              key={item._id}
              href={`/marketplace/${item._id}`}
              className="borderless-card-interactive overflow-hidden flex flex-col justify-between group"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-[#19191C] text-[#C6F432] font-mono text-[10px]">
                    {item.categoryName}
                  </span>
                  <span className="text-[#A1A1AA] font-mono">{item.unit === 'UNIT' ? `${item.quantity} Units` : `${item.weight} kg`}</span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-white group-hover:text-[#C6F432] transition-colors line-clamp-1">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#A1A1AA] line-clamp-2 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                  <MapPin className="w-3.5 h-3.5 text-[#006B70]" />
                  <span>{item.location?.city || 'Delhi NCR'}</span>
                </div>
              </div>

              <div className="px-6 py-4 bg-[#141416] flex items-center justify-between border-t border-transparent">
                <div>
                  <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Estimated Value</div>
                  <div className="text-lg font-bold text-white font-mono">₹{item.estimatedValue?.toLocaleString()}</div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] text-xs font-semibold group-hover:bg-[#B5E622] transition-colors">
                  View Details
                </span>
              </div>
            </NextLink>
          ))}
        </div>
      </section>

      {/* 6. SUSTAINABILITY & CIRCULAR IMPACT */}
      <section className="borderless-card p-8 sm:p-12 relative overflow-hidden bg-gradient-to-r from-[#121214] via-[#141416] to-[#0F0F10]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#006B70]/30 text-[#C6F432] text-xs font-mono">
              <Leaf className="w-3.5 h-3.5" /> Environmental Accounting
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Every Kilogram Traceably Recovered Protects Waterways & Diverts Toxic Leachate
            </h3>
            <p className="text-sm text-[#A1A1AA] leading-relaxed max-w-2xl">
              By redirecting circuit boards, lithium batteries, and leaded components directly into certified hydrometallurgical and smelting channels, EcoLinkr mitigates toxic mercury, lead, and cadmium seepage into groundwater.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-4">
            <div className="bg-[#0B0B0C] p-4 rounded-2xl space-y-1">
              <div className="text-2xl font-bold font-mono text-[#C6F432]">3,450 kg</div>
              <div className="text-xs text-[#A1A1AA]">CO2 Avoided This Month</div>
            </div>
            <div className="bg-[#0B0B0C] p-4 rounded-2xl space-y-1">
              <div className="text-2xl font-bold font-mono text-[#F5E6CC]">2,850 kg</div>
              <div className="text-xs text-[#A1A1AA]">Landfill Mass Traceably Diverted</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
