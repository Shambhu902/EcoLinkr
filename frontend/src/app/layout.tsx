import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { AppLayout } from '@/components/AppLayout';
import { Toaster } from '@/components/ui/Toaster';
import { RouteProgress } from '@/components/ui/RouteProgress';

export const metadata: Metadata = {
  icons: { icon: '/icon.svg', shortcut: '/icon.svg', apple: '/icon.svg' },
  title: 'EcoLinkr — Industrial Circular E-Waste Platform',
  description:
    'A unified circular e-waste platform connecting collectors and certified recyclers through transparent valuation, instant marketplace bidding, and cryptographic handover verification.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-transparent text-[#1F2933] flex flex-col antialiased selection:bg-[#2E7D32] selection:text-white w-full m-0 p-0">
        <RouteProgress />
        <AuthProvider>
          <AppLayout>{children}</AppLayout>
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
