import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { AppLayout } from '@/components/AppLayout';

export const metadata: Metadata = {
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
      <body className="min-h-screen bg-[#111311] text-[#F4F6F1] flex flex-col antialiased selection:bg-[#39FF14] selection:text-[#111311] w-full m-0 p-0">
        <AuthProvider>
          <AppLayout>{children}</AppLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
