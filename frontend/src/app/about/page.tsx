'use client';

import React from 'react';
import NextLink from 'next/link';
import { ShieldCheck, Recycle, Target, Globe, Cpu, Users, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="w-full space-y-10 pb-12">
      {/* Hero Section */}
      <section className="border-b border-[#FFFFFF] pb-8 pt-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="inline-block w-2.5 h-2.5 bg-[#2E7D32]"></span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32]">MISSION & PLATFORM ARCHITECTURE</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-mono font-bold tracking-tight text-[#1F2933]">
          PIONEERING INDIA&apos;S AUDITABLE E-WASTE INFRASTRUCTURE
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5563] mt-2 font-sans max-w-3xl leading-relaxed">
          EcoLinkr is the certified digital bridge connecting decentralized e-waste collectors with authorized, CPCB-compliant recyclers. We eliminate hazardous informal dumping through algorithmic valuation, AI-driven material identification, and cryptographic physical custody chains.
        </p>
      </section>

      {/* Core Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6 bg-[#EFEDE6] border border-[#FFFFFF] space-y-3">
          <div className="w-10 h-10 bg-[#F7F5F0] border border-[#FFFFFF] flex items-center justify-center text-[#2E7D32]">
            <Target className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold font-mono text-[#1F2933]">Direct Marketplace Disintermediation</h3>
          <p className="text-xs text-[#4B5563] leading-relaxed font-sans">
            Removing predatory informal middlemen. Collectors list electronic scrap directly to verified recycling facilities, receiving fair market value derived from global metal indices.
          </p>
        </div>

        <div className="card p-6 bg-[#EFEDE6] border border-[#FFFFFF] space-y-3">
          <div className="w-10 h-10 bg-[#F7F5F0] border border-[#FFFFFF] flex items-center justify-center text-[#1B5E20]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold font-mono text-[#1F2933]">Cryptographic Handover Protocols</h3>
          <p className="text-xs text-[#4B5563] leading-relaxed font-sans">
            Every transaction is enforced by ephemeral cryptographic QR verification, GPS coordinates, and photographic evidence, establishing a tamper-proof chain of custody.
          </p>
        </div>

        <div className="card p-6 bg-[#EFEDE6] border border-[#FFFFFF] space-y-3">
          <div className="w-10 h-10 bg-[#F7F5F0] border border-[#FFFFFF] flex items-center justify-center text-[#2E7D32]">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold font-mono text-[#1F2933]">AI Computer Vision Classification</h3>
          <p className="text-xs text-[#4B5563] leading-relaxed font-sans">
            Deep-learning vision models assist collectors in classifying electronic assemblies, evaluating hazardous substances, and forecasting precious metal recovery yields.
          </p>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="card p-6 sm:p-8 bg-[#EFEDE6] border border-[#FFFFFF]">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl font-bold font-mono text-[#2E7D32]">100%</div>
            <div className="text-[10px] uppercase tracking-wider text-[#6B7280] mt-1 font-mono">CPCB Aligned</div>
          </div>
          <div>
            <div className="text-3xl font-bold font-mono text-[#1F2933]">9+</div>
            <div className="text-[10px] uppercase tracking-wider text-[#6B7280] mt-1 font-mono">Material Categories</div>
          </div>
          <div>
            <div className="text-3xl font-bold font-mono text-[#1B5E20]">0.0%</div>
            <div className="text-[10px] uppercase tracking-wider text-[#6B7280] mt-1 font-mono">Toxic Landfill Diversion</div>
          </div>
          <div>
            <div className="text-3xl font-bold font-mono text-[#2E7D32]">24/7</div>
            <div className="text-[10px] uppercase tracking-wider text-[#6B7280] mt-1 font-mono">Verified Ledger</div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="card p-8 sm:p-12 bg-[#EFEDE6] border border-[#FFFFFF] text-center space-y-4">
        <h2 className="text-2xl font-bold font-mono text-[#1F2933]">READY TO JOIN THE CIRCULAR INFRASTRUCTURE?</h2>
        <p className="text-xs text-[#4B5563] max-w-xl mx-auto font-sans leading-relaxed">
          Whether you hold decommissioned enterprise electronics or manage an authorized recycling facility, EcoLinkr equips you with compliant custody management.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <NextLink
            href="/register"
            className="btn-primary px-6 py-2.5 text-xs font-mono uppercase tracking-wider flex items-center gap-2"
          >
            Create Platform Account
            <ArrowRight className="w-4 h-4" />
          </NextLink>
          <NextLink
            href="/catalog"
            className="btn-secondary px-6 py-2.5 text-xs font-mono uppercase tracking-wider"
          >
            Inspect E-Waste Catalog
          </NextLink>
        </div>
      </section>
    </div>
  );
}