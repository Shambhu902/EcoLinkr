'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  Recycle,
  LayoutDashboard,
  ShoppingBag,
  BookOpen,
  DollarSign,
  User,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, isCollector, isRecycler, isAdmin } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDashboardLink = () => {
    if (isAdmin) return '/dashboard/admin';
    if (isRecycler) return '/dashboard/recycler';
    return '/dashboard/collector';
  };

  const navLinks = [
    { name: 'Marketplace', href: '/marketplace', icon: ShoppingBag },
    { name: 'Catalog', href: '/catalog', icon: BookOpen },
    { name: 'Pricing', href: '/pricing', icon: DollarSign },
    { name: 'How It Works', href: '/how-it-works', icon: Sparkles },
    { name: 'About', href: '/about', icon: ShieldCheck },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-[#F7F5F0]/95 border-b border-[#FFFFFF] backdrop-blur-md w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo - Sharp Rectangular Industrial Styling */}
          <NextLink href="/" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 bg-[#2E7D32] flex items-center justify-center transition-transform group-hover:scale-105 border border-[#2E7D32]">
              <Recycle className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black tracking-tight text-[#1F2933] flex items-center gap-1 font-mono">
                ECO<span className="text-[#2E7D32]">LINKR</span>
              </span>
              <span className="text-[9px] tracking-widest text-[#6B7280] uppercase font-mono">
                CIRCULAR RECOVERY
              </span>
            </div>
          </NextLink>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <NextLink
                  key={link.name}
                  href={link.href}
                  className={`flex items-center space-x-2 px-3.5 py-2 text-xs font-mono uppercase tracking-wider transition-colors border ${
                    isActive
                      ? 'bg-[#FFFFFF] text-[#2E7D32] border-[#2E7D32]/40'
                      : 'text-[#4B5563] hover:text-[#1F2933] hover:bg-[#EFEDE6] border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.name}</span>
                </NextLink>
              );
            })}

            {isAuthenticated && (
              <NextLink
                href={getDashboardLink()}
                className={`flex items-center space-x-2 px-3.5 py-2 text-xs font-mono uppercase tracking-wider transition-colors border ${
                  pathname?.startsWith('/dashboard')
                    ? 'bg-[#FFFFFF] text-[#2E7D32] border-[#2E7D32]'
                    : 'text-[#4B5563] hover:text-[#1F2933] hover:bg-[#EFEDE6] border-transparent'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </NextLink>
            )}
          </div>

          {/* Auth Actions / User Section */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated && user ? (
              <div className="flex items-center space-x-2">
                <NextLink
                  href="/profile"
                  className="flex items-center space-x-3 bg-[#EFEDE6] border border-[#FFFFFF] hover:border-[#2E7D32]/50 px-3 py-1.5 transition-all"
                >
                  <div className="w-7 h-7 bg-[#FFFFFF] border border-[#E8E5DD] flex items-center justify-center text-[#2E7D32] font-mono font-bold text-xs">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-medium text-[#1F2933] max-w-[120px] truncate">
                      {user.name}
                    </span>
                    <span className="text-[9px] text-[#2E7D32] font-mono uppercase tracking-wider">
                      {user.role}
                    </span>
                  </div>
                </NextLink>

                <button
                  onClick={logout}
                  title="Sign Out"
                  aria-label="Sign out"
                  className="p-2 bg-[#EFEDE6] border border-[#FFFFFF] hover:border-red-500/50 text-[#4B5563] hover:text-red-400 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <NextLink
                  href="/login"
                  className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#4B5563] hover:text-[#1F2933] transition-colors border border-transparent hover:border-[#E8E5DD]"
                >
                  Sign In
                </NextLink>
                <NextLink
                  href="/register"
                  className="px-4 py-2 bg-[#2E7D32] text-white text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#1B5E20] transition-colors border border-[#2E7D32]"
                >
                  Get Started
                </NextLink>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 bg-[#EFEDE6] border border-[#FFFFFF] text-[#4B5563] hover:text-[#1F2933]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#EFEDE6] border-t border-[#FFFFFF] px-4 pt-3 pb-6 space-y-2">
          {navLinks.map((link) => (
            <NextLink
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 text-xs font-mono uppercase tracking-wider text-[#4B5563] hover:text-[#1F2933] hover:bg-[#FFFFFF] border-l-2 border-transparent hover:border-[#2E7D32]"
            >
              {link.name}
            </NextLink>
          ))}

          {isAuthenticated && (
            <NextLink
              href={getDashboardLink()}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 text-xs font-mono uppercase tracking-wider text-[#2E7D32] bg-[#FFFFFF] border-l-2 border-[#2E7D32]"
            >
              Dashboard ({user?.role})
            </NextLink>
          )}

          <div className="pt-3 border-t border-[#FFFFFF] flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <NextLink
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-xs font-mono text-[#1F2933] bg-[#FFFFFF]"
                >
                  Profile ({user?.name})
                </NextLink>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-mono text-red-400 bg-[#FFFFFF]"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <NextLink
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center px-4 py-2.5 text-xs font-mono uppercase tracking-wider text-[#1F2933] bg-[#FFFFFF] border border-[#E8E5DD]"
                >
                  Sign In
                </NextLink>
                <NextLink
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center px-4 py-2.5 text-xs font-mono uppercase font-bold tracking-wider text-white bg-[#2E7D32] border border-[#2E7D32]"
                >
                  Get Started
                </NextLink>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
