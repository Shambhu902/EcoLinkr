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
    <nav className="sticky top-0 z-50 bg-[#111311]/95 border-b border-[#202620] backdrop-blur-md w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo - Sharp Rectangular Industrial Styling */}
          <NextLink href="/" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 bg-[#39FF14] flex items-center justify-center transition-transform group-hover:scale-105 border border-[#39FF14]">
              <Recycle className="w-5 h-5 text-[#111311]" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black tracking-tight text-[#F4F6F1] flex items-center gap-1 font-mono">
                ECO<span className="text-[#39FF14]">LINKR</span>
              </span>
              <span className="text-[9px] tracking-widest text-[#737C73] uppercase font-mono">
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
                      ? 'bg-[#202620] text-[#39FF14] border-[#39FF14]/40'
                      : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#191D19] border-transparent'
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
                    ? 'bg-[#202620] text-[#39FF14] border-[#39FF14]'
                    : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#191D19] border-transparent'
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
                  className="flex items-center space-x-3 bg-[#191D19] border border-[#202620] hover:border-[#39FF14]/50 px-3 py-1.5 transition-all"
                >
                  <div className="w-7 h-7 bg-[#202620] border border-[#292F29] flex items-center justify-center text-[#39FF14] font-mono font-bold text-xs">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-medium text-[#F4F6F1] max-w-[120px] truncate">
                      {user.name}
                    </span>
                    <span className="text-[9px] text-[#39FF14] font-mono uppercase tracking-wider">
                      {user.role}
                    </span>
                  </div>
                </NextLink>

                <button
                  onClick={logout}
                  title="Sign Out"
                  className="p-2 bg-[#191D19] border border-[#202620] hover:border-red-500/50 text-[#A2AAA0] hover:text-red-400 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <NextLink
                  href="/login"
                  className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#A2AAA0] hover:text-[#F4F6F1] transition-colors border border-transparent hover:border-[#292F29]"
                >
                  Sign In
                </NextLink>
                <NextLink
                  href="/register"
                  className="px-4 py-2 bg-[#39FF14] text-[#111311] text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#A3FF12] transition-colors border border-[#39FF14]"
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
              className="p-2 bg-[#191D19] border border-[#202620] text-[#A2AAA0] hover:text-[#F4F6F1]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#191D19] border-t border-[#202620] px-4 pt-3 pb-6 space-y-2">
          {navLinks.map((link) => (
            <NextLink
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 text-xs font-mono uppercase tracking-wider text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#202620] border-l-2 border-transparent hover:border-[#39FF14]"
            >
              {link.name}
            </NextLink>
          ))}

          {isAuthenticated && (
            <NextLink
              href={getDashboardLink()}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 text-xs font-mono uppercase tracking-wider text-[#39FF14] bg-[#202620] border-l-2 border-[#39FF14]"
            >
              Dashboard ({user?.role})
            </NextLink>
          )}

          <div className="pt-3 border-t border-[#202620] flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <NextLink
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-xs font-mono text-[#F4F6F1] bg-[#202620]"
                >
                  Profile ({user?.name})
                </NextLink>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-mono text-red-400 bg-[#202620]"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <NextLink
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center px-4 py-2.5 text-xs font-mono uppercase tracking-wider text-[#F4F6F1] bg-[#202620] border border-[#292F29]"
                >
                  Sign In
                </NextLink>
                <NextLink
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center px-4 py-2.5 text-xs font-mono uppercase font-bold tracking-wider text-[#111311] bg-[#39FF14] border border-[#39FF14]"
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
