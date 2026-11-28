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
  ];

  return (
    <div className="w-full overflow-x-auto py-2 mb-6 border-b border-[#FFFFFF]">
      <div className="flex items-center gap-1 bg-[#EFEDE6] p-1 border border-[#FFFFFF] w-max min-w-full">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <NextLink
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
                isActive
                  ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
                  : 'text-[#4B5563] hover:text-[#1F2933] hover:bg-[#FFFFFF] border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </NextLink>
          );
        })}
      </div>
    </div>
  );
}
