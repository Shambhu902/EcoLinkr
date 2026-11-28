'use client';

import React from 'react';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Package,
  DollarSign,
  ShoppingBag,
  ArrowRightLeft,
  CreditCard,
  BarChart3,
  FileText,
} from 'lucide-react';

export default function AdminNav() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Overview', href: '/dashboard/admin', icon: LayoutDashboard },
    { label: 'Users', href: '/admin/users', icon: Users },
    { label: 'Verifications', href: '/admin/verifications', icon: ShieldCheck },
    { label: 'Catalog', href: '/admin/catalog', icon: Package },
    { label: 'Pricing', href: '/admin/pricing', icon: DollarSign },
    { label: 'Marketplace', href: '/admin/marketplace', icon: ShoppingBag },
    { label: 'Transactions', href: '/admin/transactions', icon: ArrowRightLeft },
    { label: 'Payments', href: '/admin/payments', icon: CreditCard },
    { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { label: 'Audit Logs', href: '/admin/audit-logs', icon: FileText },
  ];

  return (
    <div className="w-full overflow-x-auto scrollbar-none py-2 mb-6">
      <div className="flex items-center gap-1.5 p-1.5 bg-[#121214] rounded-2xl w-max min-w-full">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <NextLink
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-[#C6F432] text-[#0B0B0C] font-semibold shadow-sm'
                  : 'text-[#A1A1AA] hover:text-white hover:bg-[#1A1A1E]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#0B0B0C]' : 'text-[#A1A1AA]'}`} />
              <span>{item.label}</span>
            </NextLink>
          );
        })}
      </div>
    </div>
  );
}
