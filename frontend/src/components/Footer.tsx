'use client';

import React from 'react';
import NextLink from 'next/link';
import { Recycle, ArrowUpRight, ShieldCheck, Cpu, Leaf } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0B0B0C] border-t border-transparent pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 pb-12">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-2xl bg-[#C6F432] flex items-center justify-center">
                <Recycle className="w-5 h-5 text-[#0B0B0C]" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Eco<span className="text-[#C6F432]">Linkr</span>
              </span>
            </div>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Empowering responsible e-waste recovery with real-time valuation, transparent recycler matching, and cryptographic handover verification.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121214] text-[#C6F432] text-xs font-mono">
                <Leaf className="w-3.5 h-3.5" />
                Zero Landfill Mission
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-mono tracking-wider text-white">Platform</h4>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              <li>
                <NextLink href="/marketplace" className="hover:text-white transition-colors">
                  Material Marketplace
                </NextLink>
              </li>
              <li>
                <NextLink href="/catalog" className="hover:text-white transition-colors">
                  E-Waste Taxonomy
                </NextLink>
              </li>
              <li>
                <NextLink href="/pricing" className="hover:text-white transition-colors">
                  Transparent Pricing
                </NextLink>
              </li>
              <li>
                <NextLink href="/catalog?hazard=CRITICAL" className="hover:text-white transition-colors">
                  Hazard Guidelines
                </NextLink>
              </li>
            </ul>
          </div>

          {/* Participant Roles */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-mono tracking-wider text-white">Ecosystem</h4>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              <li>
                <NextLink href="/register?role=COLLECTOR" className="hover:text-white transition-colors">
                  Collector Onboarding
                </NextLink>
              </li>
              <li>
                <NextLink href="/register?role=RECYCLER" className="hover:text-white transition-colors">
                  Recycler Certification
                </NextLink>
              </li>
              <li>
                <NextLink href="/login" className="hover:text-white transition-colors">
                  Enterprise Portal
                </NextLink>
              </li>
              <li>
                <NextLink href="/pricing" className="hover:text-white transition-colors">
                  Fair Valuation Engine
                </NextLink>
              </li>
            </ul>
          </div>

          {/* Standards & Trust */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-mono tracking-wider text-white">Trust & Verification</h4>
            <div className="bg-[#121214] p-4 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-white text-xs font-medium">
                <ShieldCheck className="w-4 h-4 text-[#C6F432]" />
                CPCB Compliant Handover
              </div>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Cryptographic QR codes, GPS geofencing, and photo evidence ensure verifiable custody transfers.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#A1A1AA] border-t border-[#19191C]/50 gap-4">
          <p>© {new Date().getFullYear()} EcoLinkr Technologies. Turning E-Waste Into Opportunity.</p>
          <div className="flex items-center space-x-6">
            <span>Security by Design</span>
            <span>Microservices Architecture</span>
            <span className="text-[#C6F432]">All Systems Operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
