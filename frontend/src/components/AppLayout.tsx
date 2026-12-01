'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { DarkBackdrop } from '@/components/ui/DarkBackdrop';

const AUTH_ROUTES = ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute = AUTH_ROUTES.includes(pathname || '');

  if (isAuthRoute) {
    return (
      <div className="auth-root w-full min-h-[100dvh] flex flex-col">
        {children}
      </div>
    );
  }

  return (
    <>
      <DarkBackdrop />
      <Navbar />
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
      <Footer />
    </>
  );
}
