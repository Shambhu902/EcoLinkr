'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
import {
  CreditCard,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Search,
  Filter,
  Eye,
  Lock,
  ArrowUpRight,
  Clock,
  X,
  FileText,
} from 'lucide-react';

export default function AdminPaymentsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [providerStatus, setProviderStatus] = useState<any>({});
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Inspector
  const [selectedPayment, setSelectedPayment] = useState<any | null>(null);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login?redirect=/admin/payments');
      return;
    }
    if (user && user.role === 'ADMIN') {
      loadPaymentData();
    }
  }, [user, isAuthenticated, isLoading, statusFilter]);

  const loadPaymentData = async () => {
    setLoading(true);
    try {
      const [statusRes, payRes]: any = await Promise.all([
        marketplaceApi.getPaymentProviderStatus().catch(() => ({})),
        marketplaceApi.getPayments({
          status: statusFilter === 'ALL' ? undefined : statusFilter,
        }),
      ]);
      setProviderStatus(statusRes || {});
      setPayments(payRes.payments || []);
    } catch (err: any) {
      console.error('Failed to load payment telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalVolume = payments.reduce((acc, p) => acc + (p.amount || 0), 0);
  const releasedFunds = payments
    .filter((p) => p.status === 'RELEASED' || p.status === 'COMPLETED')
    .reduce((acc, p) => acc + (p.amount || 0), 0);
  const escrowLockedFunds = payments
    .filter((p) => p.status === 'ESCROW_LOCKED')
    .reduce((acc, p) => acc + (p.amount || 0), 0);
  const pendingDues = payments
    .filter((p) => p.status === 'PENDING')
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const filteredPayments = payments.filter((p) => {
    if (!search) return true;
    const term = search.toLowerCase();
    const idStr = (p._id || p.id || '').toLowerCase();
    const txnStr = (p.transactionId || '').toLowerCase();
    const orderStr = (p.orderId || p.paymentReferenceId || '').toLowerCase();
    return idStr.includes(term) || txnStr.includes(term) || orderStr.includes(term);
  });

  return (
    <div className="space-y-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">Payment & Escrow Management</h1>
          <p className="text-sm text-[#A1A1AA]">
            Administer platform payment transactions, external gateway integrations, escrow lock status, and settlement history.
          </p>
        </div>
        <button
          onClick={loadPaymentData}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#121214] text-white text-xs hover:bg-[#1A1A1E] transition-colors self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Payments
        </button>
      </div>

      {/* Admin Navigation */}
      <AdminNav />

      {/* Payment Gateway Integration Status Notice */}
      <div
        className={`p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
          providerStatus.isExternalConfigured
            ? 'bg-[#C6F432]/10 text-white'
            : 'bg-[#18181B] text-[#A1A1AA]'
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className={`w-4 h-4 ${
                providerStatus.isExternalConfigured ? 'text-[#C6F432]' : 'text-amber-400'
              }`}
            />
            <span className="font-bold text-white text-sm">
              Payment Gateway Mode: {providerStatus.provider || 'INTERNAL_ESCROW_SANDBOX'}
            </span>
          </div>
          <p className="text-xs text-[#A1A1AA] max-w-2xl">
            {providerStatus.notice ||
              'Operating in platform escrow verification mode with cryptographically signed settlements.'}
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold ${
            providerStatus.isExternalConfigured
              ? 'bg-[#C6F432] text-[#0B0B0C]'
              : 'bg-amber-500/20 text-amber-300'
          }`}
        >
          {providerStatus.isExternalConfigured ? 'LIVE GATEWAY ACTIVE' : 'PENDING EXTERNAL CONFIG'}
        </span>
      </div>

      {/* Financial Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#121214] space-y-1">
          <span className="text-xs text-[#A1A1AA]">Total Volume Settled</span>
          <div className="text-2xl font-black font-mono text-white">₹{totalVolume.toLocaleString()}</div>
        </div>
        <div className="p-5 rounded-2xl bg-[#121214] space-y-1">
          <span className="text-xs text-[#A1A1AA]">Released to Collectors</span>
          <div className="text-2xl font-black font-mono text-[#C6F432]">
            ₹{releasedFunds.toLocaleString()}
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-[#121214] space-y-1">
          <span className="text-xs text-[#A1A1AA]">Escrow Locked Funds</span>
          <div className="text-2xl font-black font-mono text-amber-400">
            ₹{escrowLockedFunds.toLocaleString()}
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-[#121214] space-y-1">
          <span className="text-xs text-[#A1A1AA]">Pending Settlement Dues</span>
          <div className="text-2xl font-black font-mono text-[#F5E6CC]">
            ₹{pendingDues.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#121214] rounded-xl w-max">
          {['ALL', 'PENDING', 'ESCROW_LOCKED', 'RELEASED', 'COMPLETED', 'FAILED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === st
                  ? 'bg-[#C6F432] text-[#0B0B0C] font-bold'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="text"
            placeholder="Search by Order ID, Transaction ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl bg-[#121214] text-white text-xs w-64 focus:ring-1 focus:ring-[#C6F432]"
          />
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-[#121214] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1A1A1E] text-[#A1A1AA] uppercase font-mono">
              <tr>
                <th className="px-5 py-4">Reference & Order ID</th>
                <th className="px-5 py-4">Transaction Ref</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Method & Provider</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1E]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#A1A1AA]">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#C6F432]" />
                    Loading payment records...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#A1A1AA]">
                    No payment records found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p._id || p.id} className="hover:bg-[#161619] transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-mono text-white font-bold">
                        {p.orderId || p.paymentReferenceId || `PAY-${(p._id || p.id).slice(-8)}`}
                      </div>
                      <div className="text-[10px] text-[#A1A1AA]">
                        {new Date(p.createdAt).toLocaleString()}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-[11px] text-[#C6F432]">
                      #{(p.transactionId || '').slice(-8).toUpperCase()}
                    </td>
                    <td className="px-5 py-4 font-mono font-bold text-white text-sm">
                      ₹{p.amount || 0}
                    </td>
                    <td className="px-5 py-4 text-[#A1A1AA]">
                      <div className="text-white font-medium">{p.paymentMethod || 'UPI / Bank Escrow'}</div>
                      <div className="text-[10px] font-mono">{p.provider || 'INTERNAL_ESCROW'}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                          p.status === 'RELEASED' || p.status === 'COMPLETED'
                            ? 'bg-[#C6F432]/10 text-[#C6F432]'
                            : p.status === 'ESCROW_LOCKED'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedPayment(p)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#1A1A1E] text-white hover:bg-[#27272A] transition-colors flex items-center gap-1.5 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" /> Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Inspector Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#121214] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1A1A1E] text-[#C6F432]">
                  {selectedPayment.status}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">Payment Settlement Details</h3>
              </div>
              <button onClick={() => setSelectedPayment(null)} className="text-[#A1A1AA] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#1A1A1E] space-y-2 text-xs font-mono">
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Amount:</span>
                <span className="text-white font-bold text-sm">₹{selectedPayment.amount}</span>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Order ID:</span>
                <span className="text-white">{selectedPayment.orderId || 'N/A'}</span>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Transaction ID:</span>
                <span className="text-[#C6F432]">{selectedPayment.transactionId}</span>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Payment Method:</span>
                <span className="text-white">{selectedPayment.paymentMethod || 'UPI Escrow'}</span>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Provider:</span>
                <span className="text-white">{selectedPayment.provider || 'INTERNAL_ESCROW'}</span>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Created At:</span>
                <span className="text-white">
                  {new Date(selectedPayment.createdAt).toLocaleString()}
                </span>
              </div>
              {selectedPayment.verifiedAt && (
                <div className="flex justify-between text-[#A1A1AA]">
                  <span>Verified At:</span>
                  <span className="text-[#C6F432]">
                    {new Date(selectedPayment.verifiedAt).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-[#1E1E22] flex justify-end">
              <button
                onClick={() => setSelectedPayment(null)}
                className="px-4 py-2 rounded-xl bg-[#1A1A1E] text-white hover:bg-[#27272A] text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
