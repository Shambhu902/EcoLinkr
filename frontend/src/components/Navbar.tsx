'use client';

import React, { useState } from 'react';
import Link from 'next/navigation';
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
    <nav className="sticky top-0 z-50 bg-[#0B0B0C]/90 backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <NextLink href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-2xl bg-[#C6F432] flex items-center justify-center transition-transform group-hover:scale-105">
              <Recycle className="w-5 h-5 text-[#0B0B0C]" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1">
                Eco<span className="text-[#C6F432]">Linkr</span>
              </span>
              <span className="text-[10px] tracking-wider text-[#A1A1AA] uppercase font-mono">
                Circular E-Waste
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
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#19191C] text-[#C6F432]'
                      : 'text-[#A1A1AA] hover:text-white hover:bg-[#121214]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </NextLink>
              );
            })}

            {isAuthenticated && (
              <NextLink
                href={getDashboardLink()}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  pathname?.startsWith('/dashboard')
                    ? 'bg-[#19191C] text-[#C6F432]'
                    : 'text-[#A1A1AA] hover:text-white hover:bg-[#121214]'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </NextLink>
            )}
          </div>

          {/* Auth Actions / User Pill */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated && user ? (
              <div className="flex items-center space-x-3">
                <NextLink
                  href="/profile"
                  className="flex items-center space-x-3 bg-[#121214] hover:bg-[#19191C] px-3.5 py-2 rounded-2xl transition-all"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#006B70] flex items-center justify-center text-white font-semibold text-xs">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-medium text-white max-w-[120px] truncate">
                      {user.name}
                    </span>
                    <span className="text-[10px] text-[#C6F432] font-mono uppercase tracking-wider">
                      {user.role}
                    </span>
                  </div>
                </NextLink>

                <button
                  onClick={logout}
                  title="Log out"
                  className="p-2.5 rounded-xl bg-[#121214] hover:bg-[#19191C] text-[#A1A1AA] hover:text-red-400 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <NextLink
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-[#A1A1AA] hover:text-white transition-colors"
                >
                  Sign In
                </NextLink>
                <NextLink
                  href="/register"
                  className="px-5 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] text-sm font-semibold hover:bg-[#B5E622] transition-transform hover:scale-[1.02] shadow-sm"
                >
                  Join EcoLinkr
                </NextLink>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-[#121214] text-[#A1A1AA] hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#121214] px-4 pt-2 pb-6 space-y-2 borderless-card rounded-b-2xl mx-2 mb-2">
          {navLinks.map((link) => (
            <NextLink
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-3 rounded-xl text-base font-medium text-[#A1A1AA] hover:text-white hover:bg-[#19191C]"
            >
              {link.name}
            </NextLink>
          ))}

          {isAuthenticated && (
            <NextLink
              href={getDashboardLink()}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-3 rounded-xl text-base font-medium text-[#C6F432] bg-[#19191C]"
            >
              Dashboard ({user?.role})
            </NextLink>
          )}

          <div className="pt-4 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <NextLink
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-3 rounded-xl text-sm font-medium text-white bg-[#19191C]"
                >
                  Profile ({user?.name})
                </NextLink>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-red-400 bg-[#19191C]"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <NextLink
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center px-4 py-3 rounded-xl text-sm font-medium text-white bg-[#19191C]"
                >
                  Sign In
                </NextLink>
                <NextLink
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center px-4 py-3 rounded-xl text-sm font-semibold text-[#0B0B0C] bg-[#C6F432]"
                >
                  Join EcoLinkr
                </NextLink>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
