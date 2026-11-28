'use client';

import React from 'react';
import NextLink from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, Recycle, Target, Globe, Cpu, Users, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="space-y-20 py-8">
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-6 pt-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121214] text-[#C6F432] text-xs font-mono uppercase tracking-wider">
          <Recycle className="w-3.5 h-3.5" />
          Mission & Vision
        </div>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
          Pioneering India&apos;s Responsible{' '}
          <span className="text-[#C6F432]">E-Waste Revolution.</span>
        </h1>
        <p className="text-lg text-[#A1A1AA] leading-relaxed">
          EcoLinkr is the certified digital bridge between decentralized e-waste collectors and government-authorized, CPCB-compliant recyclers. We eliminate informal, hazard-prone dumping by establishing transparent pricing, AI material identification, and auditable physical handovers.
        </p>
      </section>

      {/* Core Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="borderless-card p-8 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#C6F432]/10 flex items-center justify-center text-[#C6F432]">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white">Direct Marketplace</h3>
          <p className="text-sm text-[#A1A1AA] leading-relaxed">
            Removing predatory middlemen. Collectors list electronic scrap directly to verified recycling facilities, receiving fair market valuation driven by live metal recovery indices.
          </p>
        </div>

        <div className="borderless-card p-8 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#006B70]/20 flex items-center justify-center text-[#F5E6CC]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white">Cryptographic Verification</h3>
          <p className="text-sm text-[#A1A1AA] leading-relaxed">
            Every transaction is safeguarded by time-stamped cryptographic QR verification and dual-party GPS coordinates, ensuring total custody chain tracking and compliance audit readiness.
          </p>
        </div>

        <div className="borderless-card p-8 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F5E6CC]/10 flex items-center justify-center text-[#F5E6CC]">
            <Cpu className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white">AI-Assisted Processing</h3>
          <p className="text-sm text-[#A1A1AA] leading-relaxed">
            Computer vision models assist collectors in classifying electronic equipment, assessing hazard levels, and identifying high-yield precious metals like gold, palladium, and copper.
          </p>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="borderless-card p-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-black text-[#C6F432]">100%</div>
            <div className="text-xs uppercase tracking-wider text-[#A1A1AA] mt-1 font-mono">CPCB Compliant</div>
          </div>
          <div>
            <div className="text-4xl font-black text-white">9+</div>
            <div className="text-xs uppercase tracking-wider text-[#A1A1AA] mt-1 font-mono">Material Categories</div>
          </div>
          <div>
            <div className="text-4xl font-black text-[#F5E6CC]">0%</div>
            <div className="text-xs uppercase tracking-wider text-[#A1A1AA] mt-1 font-mono">Informal Dumping</div>
          </div>
          <div>
            <div className="text-4xl font-black text-[#006B70]">24/7</div>
            <div className="text-xs uppercase tracking-wider text-[#A1A1AA] mt-1 font-mono">Verified Auditing</div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="borderless-card p-12 text-center space-y-6">
        <h2 className="text-3xl font-black text-white">Ready to join the circular economy?</h2>
        <p className="text-[#A1A1AA] max-w-xl mx-auto text-sm leading-relaxed">
          Whether you have discarded consumer electronics or operate an authorized recycling facility, EcoLinkr provides the tools and security you need.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <NextLink
            href="/register"
            className="px-6 py-3.5 rounded-2xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-sm hover:bg-[#B5E622] transition-transform hover:scale-[1.02] flex items-center gap-2"
          >
            Create Free Account
            <ArrowRight className="w-4 h-4" />
          </NextLink>
          <NextLink
            href="/catalog"
            className="px-6 py-3.5 rounded-2xl bg-[#19191C] text-white font-medium text-sm hover:bg-[#202024] transition-colors"
          >
            Browse E-Waste Catalog
          </NextLink>
        </div>
      </section>
    </div>
  );
}
