'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { marketplaceApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
import {
  ArrowRightLeft,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  QrCode,
  MapPin,
  Clock,
  ShieldAlert,
  ShieldCheck,
  CreditCard,
  X,
} from 'lucide-react';

export default function AdminTransactionsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Detail Modal
  const [selectedTxn, setSelectedTxn] = useState<any | null>(null);
  const [selectedTxnDetails, setSelectedTxnDetails] = useState<any | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Dispute resolution form
  const [resolveAction, setResolveAction] = useState<'COMPLETE' | 'CANCEL'>('COMPLETE');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolving, setResolving] = useState(false);

  // Notification
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login?redirect=/admin/transactions');
      return;
    }
    if (user && user.role === 'ADMIN') {
      loadTransactions();
    }
  }, [user, isAuthenticated, isLoading, statusFilter]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const res: any = await marketplaceApi.getTransactions({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      });
      setTransactions(res.transactions || []);
    } catch (err: any) {
      console.error('Failed to load transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  const openTransactionDetails = async (txn: any) => {
    setSelectedTxn(txn);
    setLoadingDetails(true);
    try {
      const res: any = await marketplaceApi.getTransactionById(txn._id || txn.id);
      setSelectedTxnDetails(res);
    } catch (err) {
      console.error('Failed to load txn details:', err);
      setSelectedTxnDetails(null);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleResolveDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTxn) return;
    setResolving(true);
    try {
      const txnId = selectedTxn._id || selectedTxn.id;
      if (resolveAction === 'COMPLETE') {
        await marketplaceApi.completeTransaction(txnId, {
          completionNotes: `Admin dispute resolution: ${resolutionNotes || 'Manually resolved and closed by Administrator.'}`,
        });
        setToast({ type: 'success', text: 'Dispute resolved: Transaction marked as COMPLETED.' });
      } else {
        await marketplaceApi.cancelTransaction(txnId, {
          reason: `Admin dispute cancellation: ${resolutionNotes || 'Cancelled by Administrator after review.'}`,
          actor: 'ADMIN',
        });
        setToast({ type: 'success', text: 'Dispute resolved: Transaction CANCELLED.' });
      }
      setSelectedTxn(null);
      setSelectedTxnDetails(null);
      await loadTransactions();
    } catch (err: any) {
      setToast({ type: 'error', text: err.message || 'Failed to resolve dispute.' });
    } finally {
      setResolving(false);
    }
  };

  const filteredTxns = transactions.filter((t) => {
    if (!search) return true;
    const term = search.toLowerCase();
    const idStr = (t._id || t.id || '').toLowerCase();
    const titleStr = (t.listingTitle || '').toLowerCase();
    const colStr = (t.collectorName || '').toLowerCase();
    const recStr = (t.recyclerName || t.recyclerCompany || '').toLowerCase();
    return idStr.includes(term) || titleStr.includes(term) || colStr.includes(term) || recStr.includes(term);
  });

  return (
    <div className="space-y-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">Transaction Oversight</h1>
          <p className="text-sm text-[#A1A1AA]">
            Full transaction ledger, cryptographic handover verification, evidence logs, and dispute mediation.
          </p>
        </div>
        <button
          onClick={loadTransactions}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#121214] text-white text-xs hover:bg-[#1A1A1E] transition-colors self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Transactions
        </button>
      </div>

      {/* Admin Navigation */}
      <AdminNav />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl text-xs font-medium ${
            toast.type === 'success' ? 'bg-[#C6F432]/10 text-[#C6F432]' : 'bg-red-500/10 text-red-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span>{toast.text}</span>
          </div>
          <button onClick={() => setToast(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Status Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#121214] rounded-xl w-max">
          {[
            'ALL',
            'INITIATED',
            'HANDOVER_PENDING',
            'HANDOVER_COMPLETED',
            'SETTLEMENT_PENDING',
            'COMPLETED',
            'DISPUTED',
            'CANCELLED',
          ].map((st) => (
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
            placeholder="Search by ID, collector, recycler..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl bg-[#121214] text-white text-xs w-64 focus:ring-1 focus:ring-[#C6F432]"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-[#121214] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1A1A1E] text-[#A1A1AA] uppercase font-mono">
              <tr>
                <th className="px-5 py-4">Transaction ID & Item</th>
                <th className="px-5 py-4">Parties</th>
                <th className="px-5 py-4">Agreed Rate / Value</th>
                <th className="px-5 py-4">Handover State</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1E]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#A1A1AA]">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#C6F432]" />
                    Loading platform transactions...
                  </td>
                </tr>
              ) : filteredTxns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#A1A1AA]">
                    No transactions found matching filter.
                  </td>
                </tr>
              ) : (
                filteredTxns.map((t) => (
                  <tr key={t._id || t.id} className="hover:bg-[#161619] transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-mono text-[11px] text-[#C6F432]">
                        #{(t._id || t.id || '').slice(-8).toUpperCase()}
                      </div>
                      <div className="font-bold text-white text-sm line-clamp-1">{t.listingTitle || 'E-waste Material'}</div>
                      <div className="text-[10px] text-[#A1A1AA]">
                        {new Date(t.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-white font-medium">Col: {t.collectorName || 'Collector'}</div>
                      <div className="text-[11px] text-[#A1A1AA]">
                        Rec: {t.recyclerCompany || t.recyclerName || 'Recycler'}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono">
                      <div className="text-white font-bold">
                        ₹{t.agreedTotalAmount || t.agreedAmount || 0}
                      </div>
                      <div className="text-[10px] text-[#A1A1AA]">
                        {t.agreedWeightKg || 0} kg @ ₹{t.agreedPricePerKg || 0}/kg
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <QrCode
                          className={`w-3.5 h-3.5 ${
                            t.handover?.qrCodeVerified ? 'text-[#C6F432]' : 'text-zinc-600'
                          }`}
                        />
                        <span className="text-[11px] text-[#A1A1AA]">
                          {t.handover?.status || 'PENDING'}
                        </span>
                      </div>
                      {t.handover?.evidence?.location && (
                        <div className="text-[9px] text-[#A1A1AA] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-2.5 h-2.5 text-[#C6F432]" /> GPS Tagged
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                          t.status === 'COMPLETED'
                            ? 'bg-[#C6F432]/10 text-[#C6F432]'
                            : t.status === 'DISPUTED'
                            ? 'bg-red-500/20 text-red-400'
                            : t.status.includes('HANDOVER')
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-zinc-800 text-zinc-300'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => openTransactionDetails(t)}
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

      {/* Transaction Details & Dispute Resolution Modal */}
      {selectedTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-[#121214] rounded-2xl p-6 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1A1A1E] text-[#C6F432]">
                  {selectedTxn.status}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">
                  Transaction #{(selectedTxn._id || selectedTxn.id || '').toUpperCase()}
                </h3>
              </div>
              <button
                onClick={() => {
                  setSelectedTxn(null);
                  setSelectedTxnDetails(null);
                }}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
              {/* Financial & Weight Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[#1A1A1E]">
                  <span className="text-[#A1A1AA] text-[10px]">Agreed Weight</span>
                  <div className="text-white font-mono font-bold mt-0.5">
                    {selectedTxn.agreedWeightKg || 0} kg
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#1A1A1E]">
                  <span className="text-[#A1A1AA] text-[10px]">Actual Measured</span>
                  <div className="text-[#C6F432] font-mono font-bold mt-0.5">
                    {selectedTxn.handover?.actualWeightMeasuredKg || selectedTxn.agreedWeightKg || 0} kg
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#1A1A1E]">
                  <span className="text-[#A1A1AA] text-[10px]">Agreed Price</span>
                  <div className="text-white font-mono font-bold mt-0.5">
                    ₹{selectedTxn.agreedTotalAmount || 0}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#1A1A1E]">
                  <span className="text-[#A1A1AA] text-[10px]">Payment Status</span>
                  <div className="text-[#F5E6CC] font-mono font-bold mt-0.5">
                    {selectedTxn.paymentStatus || 'PENDING'}
                  </div>
                </div>
              </div>

              {/* Handover & QR Evidence Section */}
              <div className="p-4 rounded-xl bg-[#1A1A1E] space-y-2">
                <div className="font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#C6F432]" />
                  Cryptographic Handover Verification
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-[#A1A1AA] text-[10px]">QR Code Status:</span>
                    <div className="font-mono text-white">
                      {selectedTxn.handover?.qrCodeVerified ? (
                        <span className="text-[#C6F432] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Verified by Recycler
                        </span>
                      ) : (
                        <span className="text-amber-400">Pending Recycler Scan</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="text-[#A1A1AA] text-[10px]">Collector Confirmation:</span>
                    <div className="text-white">
                      {selectedTxn.handover?.collectorConfirmed ? 'Confirmed' : 'Pending'}
                    </div>
                  </div>
                </div>

                {selectedTxn.handover?.evidence && (
                  <div className="pt-2 border-t border-[#27272A] text-[11px] text-[#A1A1AA]">
                    <div>
                      GPS Evidence: Lat {selectedTxn.handover.evidence.location?.lat || 'N/A'}, Lng{' '}
                      {selectedTxn.handover.evidence.location?.lng || 'N/A'} (Acc:{' '}
                      {selectedTxn.handover.evidence.location?.accuracyMeters || 0}m)
                    </div>
                    {selectedTxn.handover.evidence.photoUrl && (
                      <div className="mt-1">
                        Photo Evidence: <span className="text-[#C6F432]">Attached</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Dispute Resolution Section (if disputed or admin override) */}
              <div className="p-4 rounded-xl bg-[#18181B] space-y-3">
                <h4 className="font-bold text-white flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  Dispute Resolution & Administrative Override
                </h4>

                {selectedTxn.status === 'DISPUTED' && (
                  <div className="p-3 rounded-lg bg-red-900/20 text-red-300 text-xs">
                    Dispute Reason: {selectedTxn.dispute?.reason || 'Weight or payment mismatch flagged.'}
                  </div>
                )}

                <form onSubmit={handleResolveDispute} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <label
                      onClick={() => setResolveAction('COMPLETE')}
                      className={`p-3 rounded-xl cursor-pointer text-center font-bold text-xs transition-colors ${
                        resolveAction === 'COMPLETE'
                          ? 'bg-[#C6F432] text-[#0B0B0C]'
                          : 'bg-[#1A1A1E] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      Override to COMPLETED
                    </label>
                    <label
                      onClick={() => setResolveAction('CANCEL')}
                      className={`p-3 rounded-xl cursor-pointer text-center font-bold text-xs transition-colors ${
                        resolveAction === 'CANCEL'
                          ? 'bg-red-500 text-white'
                          : 'bg-[#1A1A1E] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      Override to CANCELLED
                    </label>
                  </div>

                  <div>
                    <label className="block text-[#A1A1AA] mb-1">Administrative Audit Reason *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Weighbridge calibration certificate verified, released funds."
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#121214] text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={resolving}
                    className="w-full py-2.5 rounded-xl bg-white text-[#0B0B0C] font-bold text-xs hover:bg-[#E4E4E7] transition-colors"
                  >
                    {resolving ? 'Executing Resolution...' : `Apply Resolution (${resolveAction})`}
                  </button>
                </form>
              </div>
            </div>

            <div className="pt-2 border-t border-[#1E1E22] flex justify-end">
              <button
                onClick={() => {
                  setSelectedTxn(null);
                  setSelectedTxnDetails(null);
                }}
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
