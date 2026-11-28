'use client';

import React from 'react';
import NextLink from 'next/link';
import { Recycle, ShieldCheck, Cpu, Leaf } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#111311] border-t border-[#202620] pt-12 pb-8 mt-16 w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-[#39FF14] flex items-center justify-center border border-[#39FF14]">
                <Recycle className="w-4 h-4 text-[#111311]" />
              </div>
              <span className="text-lg font-black tracking-tight text-[#F4F6F1] font-mono">
                ECO<span className="text-[#39FF14]">LINKR</span>
              </span>
            </div>
            <p className="text-xs text-[#A2AAA0] leading-relaxed">
              Industrial e-waste recovery ecosystem connecting collectors with verified recyclers through algorithmic valuation, transparent bidding, and cryptographic QR handover verification.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#191D19] border border-[#202620] text-[#39FF14] text-[10px] font-mono uppercase tracking-wider">
                <Leaf className="w-3 h-3 text-[#39FF14]" />
                Zero Landfill Infrastructure
              </span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h4 className="text-[11px] uppercase font-mono tracking-wider text-[#F4F6F1] font-bold">Platform</h4>
            <ul className="space-y-2 text-xs font-mono text-[#A2AAA0]">
              <li>
                <NextLink href="/marketplace" className="hover:text-[#39FF14] transition-colors">
                  Material Marketplace
                </NextLink>
              </li>
              <li>
                <NextLink href="/catalog" className="hover:text-[#39FF14] transition-colors">
                  E-Waste Taxonomy
                </NextLink>
              </li>
              <li>
                <NextLink href="/pricing" className="hover:text-[#39FF14] transition-colors">
                  Index Pricing
                </NextLink>
              </li>
              <li>
                <NextLink href="/how-it-works" className="hover:text-[#39FF14] transition-colors">
                  Workflow Protocol
                </NextLink>
              </li>
            </ul>
          </div>

          {/* Participant Roles */}
          <div className="space-y-3">
            <h4 className="text-[11px] uppercase font-mono tracking-wider text-[#F4F6F1] font-bold">Ecosystem</h4>
            <ul className="space-y-2 text-xs font-mono text-[#A2AAA0]">
              <li>
                <NextLink href="/register?role=COLLECTOR" className="hover:text-[#39FF14] transition-colors">
                  Collector Registration
                </NextLink>
              </li>
              <li>
                <NextLink href="/register?role=RECYCLER" className="hover:text-[#39FF14] transition-colors">
                  Recycler Authorization
                </NextLink>
              </li>
              <li>
                <NextLink href="/login" className="hover:text-[#39FF14] transition-colors">
                  Operations Portal
                </NextLink>
              </li>
              <li>
                <NextLink href="/about" className="hover:text-[#39FF14] transition-colors">
                  Compliance & Standards
                </NextLink>
              </li>
            </ul>
          </div>

          {/* Trust & Verification */}
          <div className="space-y-3">
            <h4 className="text-[11px] uppercase font-mono tracking-wider text-[#F4F6F1] font-bold">Verification Engine</h4>
            <div className="bg-[#191D19] border border-[#202620] p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#F4F6F1] text-xs font-mono font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#39FF14]" />
                Cryptographic Custody Transfer
              </div>
              <p className="text-[11px] text-[#A2AAA0] leading-relaxed">
                HMAC-SHA256 QR tokens, GPS coordinate matching, and digital evidence capture ensure tamper-evident custody handovers.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-[#737C73] border-t border-[#202620] gap-4">
          <p>© {new Date().getFullYear()} EcoLinkr Platform. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <span>Security By Design</span>
            <span>Microservices Architecture</span>
            <span className="text-[#39FF14] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#39FF14] animate-pulse inline-block"></span>
              All Systems Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
