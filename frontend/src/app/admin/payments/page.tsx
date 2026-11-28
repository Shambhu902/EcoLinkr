'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
import { toast } from '@/lib/toast';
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

// The API populates `transactionId` with the full transaction document; normalise to a display string.
const txnRef = (p: any): string => {
  const t = p?.transactionId;
  if (!t) return '';
  if (typeof t === 'string') return t;
  return String(t.transactionNumber || t._id || '');
};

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
      toast.error(err.message || 'Failed to load payment records. Please try again.');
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
    const txnStr = txnRef(p).toLowerCase();
    const orderStr = (p.orderId || p.paymentReferenceId || '').toLowerCase();
    return idStr.includes(term) || txnStr.includes(term) || orderStr.includes(term);
  });

  return (
    <div className="w-full space-y-6 pb-12">
      <AdminNav />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#FFFFFF] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#2E7D32]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32]">ADMIN CONSOLE</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#1F2933]">
            PAYMENT & ESCROW SETTLEMENTS
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
            Administer platform payment transactions, external gateway integrations, escrow lock status, and settlement history.
          </p>
        </div>
        <button
          onClick={loadPaymentData}
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Payments
        </button>
      </div>

      {/* Payment Gateway Integration Status Notice */}
      <div className="card p-5 bg-[#EFEDE6] border border-[#FFFFFF] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className={`w-4 h-4 ${
                providerStatus.isExternalConfigured ? 'text-[#2E7D32]' : 'text-yellow-400'
              }`}
            />
            <span className="font-bold text-[#1F2933] font-mono text-xs uppercase tracking-wider">
              Payment Gateway Mode: {providerStatus.provider || 'INTERNAL_ESCROW_SANDBOX'}
            </span>
          </div>
          <p className="text-xs text-[#4B5563] max-w-2xl font-sans">
            {providerStatus.notice ||
              'Operating in platform escrow verification mode with cryptographically signed settlements.'}
          </p>
        </div>
        <span
          className={`px-2.5 py-1 text-[10px] font-mono uppercase border ${
            providerStatus.isExternalConfigured
              ? 'border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF]'
              : 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
          }`}
        >
          {providerStatus.isExternalConfigured ? 'LIVE GATEWAY ACTIVE' : 'INTERNAL ESCROW ACTIVE'}
        </span>
      </div>

      {/* Financial Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#6B7280]">Total Volume Settled</span>
          <div className="text-2xl font-bold font-mono text-[#1F2933]">₹{totalVolume.toLocaleString()}</div>
        </div>
        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#6B7280]">Released to Collectors</span>
          <div className="text-2xl font-bold font-mono text-[#2E7D32]">
            ₹{releasedFunds.toLocaleString()}
          </div>
        </div>
        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#6B7280]">Escrow Locked Funds</span>
          <div className="text-2xl font-bold font-mono text-[#1B5E20]">
            ₹{escrowLockedFunds.toLocaleString()}
          </div>
        </div>
        <div className="card p-4 bg-[#EFEDE6] border border-[#FFFFFF] space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#6B7280]">Pending Settlement Dues</span>
          <div className="text-2xl font-bold font-mono text-[#E8E5DD]">
            ₹{pendingDues.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto">
          {['ALL', 'PENDING', 'ESCROW_LOCKED', 'RELEASED', 'COMPLETED', 'FAILED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all border ${
                statusFilter === st
                  ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
                  : 'bg-[#EFEDE6] text-[#4B5563] hover:text-[#1F2933] border-[#FFFFFF]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            placeholder="Search by Order ID, Transaction ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9 pr-4 py-1.5 text-xs font-mono w-64"
          />
        </div>
      </div>

      {/* Payments Table */}
      <div className="card overflow-x-auto bg-[#EFEDE6] border border-[#FFFFFF]">
        <table className="w-full text-left text-xs font-sans">
          <thead className="bg-[#F7F5F0] text-[#6B7280] uppercase font-mono text-[10px] border-b border-[#FFFFFF]">
            <tr>
              <th className="px-5 py-3">Reference & Order ID</th>
              <th className="px-5 py-3">Transaction Ref</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Method & Provider</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FFFFFF]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-xs font-mono text-[#6B7280]">
                  <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-[#2E7D32]" />
                  Loading payment records...
                </td>
              </tr>
            ) : filteredPayments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-xs font-mono text-[#6B7280]">
                  No payment records found matching criteria.
                </td>
              </tr>
            ) : (
              filteredPayments.map((p) => (
                <tr key={p._id || p.id} className="hover:bg-[#FFFFFF]/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-mono text-[#1F2933] font-bold">
                      {p.orderId || p.paymentReferenceId || `PAY-${(p._id || p.id).slice(-8)}`}
                    </div>
                    <div className="text-[10px] text-[#6B7280] font-mono">
                      {new Date(p.createdAt).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[11px] text-[#2E7D32]">
                    #{txnRef(p).slice(-8).toUpperCase()}
                  </td>
                  <td className="px-5 py-3.5 font-mono font-bold text-[#1F2933] text-sm">
                    ₹{p.amount || 0}
                  </td>
                  <td className="px-5 py-3.5 text-[#4B5563]">
                    <div className="text-[#1F2933] font-mono text-xs">{p.paymentMethod || 'UPI / Bank Escrow'}</div>
                    <div className="text-[10px] text-[#6B7280] font-mono">{p.provider || 'INTERNAL_ESCROW'}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] font-mono uppercase border ${
                        p.status === 'RELEASED' || p.status === 'COMPLETED'
                          ? 'border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF]'
                          : p.status === 'ESCROW_LOCKED'
                          ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                          : 'border-[#FFFFFF] text-[#6B7280] bg-[#F7F5F0]'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => setSelectedPayment(p)}
                      className="btn-secondary px-2.5 py-1 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 ml-auto"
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

      {/* Payment Inspector Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="card w-full max-w-md bg-[#EFEDE6] border border-[#FFFFFF] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-3">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#2E7D32] uppercase">
                  {selectedPayment.status}
                </span>
                <h3 className="text-base font-bold font-mono text-[#1F2933] mt-1">Payment Settlement Details</h3>
              </div>
              <button onClick={() => setSelectedPayment(null)} className="text-[#6B7280] hover:text-[#1F2933]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-[#F7F5F0] border border-[#FFFFFF] space-y-2 text-xs font-mono">
              <div className="flex justify-between text-[#6B7280]">
                <span>Amount:</span>
                <span className="text-[#2E7D32] font-bold text-sm">₹{selectedPayment.amount}</span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Order ID:</span>
                <span className="text-[#1F2933]">{selectedPayment.orderId || 'N/A'}</span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Transaction ID:</span>
                <span className="text-[#2E7D32]">{txnRef(selectedPayment)}</span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Payment Method:</span>
                <span className="text-[#1F2933]">{selectedPayment.paymentMethod || 'UPI Escrow'}</span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Provider:</span>
                <span className="text-[#1F2933]">{selectedPayment.provider || 'INTERNAL_ESCROW'}</span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Created At:</span>
                <span className="text-[#1F2933]">
                  {new Date(selectedPayment.createdAt).toLocaleString()}
                </span>
              </div>
              {selectedPayment.verifiedAt && (
                <div className="flex justify-between text-[#6B7280]">
                  <span>Verified At:</span>
                  <span className="text-[#2E7D32]">
                    {new Date(selectedPayment.verifiedAt).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-[#FFFFFF] flex justify-end">
              <button
                onClick={() => setSelectedPayment(null)}
                className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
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