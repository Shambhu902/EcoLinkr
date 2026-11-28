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
    <div className="w-full space-y-6 pb-12">
      <AdminNav />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#202620] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#39FF14]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#39FF14]">ADMIN CONSOLE</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#F4F6F1]">
            TRANSACTION AUDIT & SETTLEMENT
          </h1>
          <p className="text-xs text-[#A2AAA0] mt-1 font-sans">
            Full transaction ledger, cryptographic handover verification, evidence inspection, and dispute mediation.
          </p>
        </div>
        <button
          onClick={loadTransactions}
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Transactions
        </button>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`flex items-center justify-between p-3.5 text-xs font-mono uppercase tracking-wider border ${
            toast.type === 'success' ? 'bg-[#191D19] border-[#39FF14]/50 text-[#39FF14]' : 'bg-red-950/20 border-red-500/50 text-red-400'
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto">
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
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all border ${
                statusFilter === st
                  ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
                  : 'bg-[#191D19] text-[#A2AAA0] hover:text-[#F4F6F1] border-[#202620]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#737C73]" />
          <input
            type="text"
            placeholder="Search by ID, collector, recycler..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9 pr-4 py-1.5 text-xs font-mono w-64"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="card overflow-x-auto bg-[#191D19] border border-[#202620]">
        <table className="w-full text-left text-xs font-sans">
          <thead className="bg-[#111311] text-[#737C73] uppercase font-mono text-[10px] border-b border-[#202620]">
            <tr>
              <th className="px-5 py-3">Txn ID & Item</th>
              <th className="px-5 py-3">Parties</th>
              <th className="px-5 py-3">Agreed Value</th>
              <th className="px-5 py-3">Handover State</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#202620]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-xs font-mono text-[#737C73]">
                  <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-[#39FF14]" />
                  Loading platform transactions...
                </td>
              </tr>
            ) : filteredTxns.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-xs font-mono text-[#737C73]">
                  No transactions available.
                </td>
              </tr>
            ) : (
              filteredTxns.map((t) => (
                <tr key={t._id || t.id} className="hover:bg-[#202620]/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-mono text-[11px] text-[#39FF14]">
                      #{(t._id || t.id || '').slice(-8).toUpperCase()}
                    </div>
                    <div className="font-bold text-[#F4F6F1] text-xs line-clamp-1">{t.listingTitle || 'E-waste Material'}</div>
                    <div className="text-[10px] text-[#737C73] font-mono">
                      {new Date(t.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="text-[#F4F6F1] font-mono">Col: {t.collectorName || 'Collector'}</div>
                    <div className="text-[11px] text-[#A2AAA0] font-mono">
                      Rec: {t.recyclerCompany || t.recyclerName || 'Recycler'}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono">
                    <div className="text-[#39FF14] font-bold">
                      ₹{t.agreedTotalAmount || t.agreedAmount || 0}
                    </div>
                    <div className="text-[10px] text-[#737C73]">
                      {t.agreedWeightKg || 0} kg @ ₹{t.agreedPricePerKg || 0}/kg
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5 font-mono">
                      <QrCode
                        className={`w-3.5 h-3.5 ${
                          t.handover?.qrCodeVerified ? 'text-[#39FF14]' : 'text-[#737C73]'
                        }`}
                      />
                      <span className="text-[11px] text-[#A2AAA0]">
                        {t.handover?.status || 'PENDING'}
                      </span>
                    </div>
                    {t.handover?.evidence?.location && (
                      <div className="text-[9px] text-[#737C73] flex items-center gap-1 mt-0.5 font-mono">
                        <MapPin className="w-2.5 h-2.5 text-[#39FF14]" /> GPS Tagged
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] font-mono uppercase border ${
                        t.status === 'COMPLETED'
                          ? 'border-[#39FF14]/40 text-[#39FF14] bg-[#202620]'
                          : t.status === 'DISPUTED'
                          ? 'border-red-500/40 text-red-400 bg-red-950/20'
                          : t.status.includes('HANDOVER')
                          ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                          : 'border-[#202620] text-[#737C73] bg-[#111311]'
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => openTransactionDetails(t)}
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

      {/* Transaction Details & Dispute Resolution Modal */}
      {selectedTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
          <div className="card w-full max-w-2xl bg-[#191D19] border border-[#202620] p-6 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#202620] pb-3">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-[#111311] border border-[#202620] text-[#39FF14] uppercase">
                  {selectedTxn.status}
                </span>
                <h3 className="text-base font-bold font-mono text-[#F4F6F1] mt-1">
                  Transaction #{(selectedTxn._id || selectedTxn.id || '').toUpperCase()}
                </h3>
              </div>
              <button
                onClick={() => {
                  setSelectedTxn(null);
                  setSelectedTxnDetails(null);
                }}
                className="text-[#737C73] hover:text-[#F4F6F1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {/* Financial & Weight Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-3 bg-[#111311] border border-[#202620]">
                  <span className="text-[#737C73] font-mono uppercase text-[10px]">Agreed Mass</span>
                  <div className="text-[#F4F6F1] font-mono font-bold mt-0.5">
                    {selectedTxn.agreedWeightKg || 0} kg
                  </div>
                </div>
                <div className="p-3 bg-[#111311] border border-[#202620]">
                  <span className="text-[#737C73] font-mono uppercase text-[10px]">Measured Mass</span>
                  <div className="text-[#39FF14] font-mono font-bold mt-0.5">
                    {selectedTxn.handover?.actualWeightMeasuredKg || selectedTxn.agreedWeightKg || 0} kg
                  </div>
                </div>
                <div className="p-3 bg-[#111311] border border-[#202620]">
                  <span className="text-[#737C73] font-mono uppercase text-[10px]">Agreed Total</span>
                  <div className="text-[#39FF14] font-mono font-bold mt-0.5">
                    ₹{selectedTxn.agreedTotalAmount || 0}
                  </div>
                </div>
                <div className="p-3 bg-[#111311] border border-[#202620]">
                  <span className="text-[#737C73] font-mono uppercase text-[10px]">Payment State</span>
                  <div className="text-[#A3FF12] font-mono font-bold mt-0.5">
                    {selectedTxn.paymentStatus || 'PENDING'}
                  </div>
                </div>
              </div>

              {/* Handover & QR Evidence Section */}
              <div className="p-4 bg-[#111311] border border-[#202620] space-y-2">
                <div className="font-mono text-xs uppercase tracking-wider text-[#F4F6F1] font-bold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#39FF14]" />
                  Cryptographic Handover Verification
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-[#737C73] text-[10px] font-mono uppercase">QR Code Status:</span>
                    <div className="font-mono text-xs mt-0.5">
                      {selectedTxn.handover?.qrCodeVerified ? (
                        <span className="text-[#39FF14] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verified by Recycler
                        </span>
                      ) : (
                        <span className="text-yellow-400">Pending Recycler Scan</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="text-[#737C73] text-[10px] font-mono uppercase">Collector Confirmation:</span>
                    <div className="text-[#F4F6F1] font-mono text-xs mt-0.5">
                      {selectedTxn.handover?.collectorConfirmed ? 'Confirmed' : 'Pending'}
                    </div>
                  </div>
                </div>

                {selectedTxn.handover?.evidence && (
                  <div className="pt-2 border-t border-[#202620] text-[11px] text-[#A2AAA0] font-mono">
                    <div>
                      GPS Evidence: Lat {selectedTxn.handover.evidence.location?.lat || 'N/A'}, Lng{' '}
                      {selectedTxn.handover.evidence.location?.lng || 'N/A'} (Acc:{' '}
                      {selectedTxn.handover.evidence.location?.accuracyMeters || 0}m)
                    </div>
                    {selectedTxn.handover.evidence.photoUrl && (
                      <div className="mt-1">
                        Photo Evidence: <span className="text-[#39FF14]">Attached</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Dispute Resolution Section */}
              <div className="p-4 bg-[#111311] border border-[#202620] space-y-3">
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#F4F6F1] font-bold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-yellow-400" />
                  Dispute Resolution & Administrative Override
                </h4>

                {selectedTxn.status === 'DISPUTED' && (
                  <div className="p-3 bg-red-950/30 border border-red-500/40 text-red-300 text-xs font-mono">
                    Dispute Reason: {selectedTxn.dispute?.reason || 'Weight or payment mismatch flagged.'}
                  </div>
                )}

                <form onSubmit={handleResolveDispute} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setResolveAction('COMPLETE')}
                      className={`p-2.5 text-center font-mono text-xs uppercase tracking-wider transition-all border ${
                        resolveAction === 'COMPLETE'
                          ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
                          : 'bg-[#191D19] text-[#A2AAA0] hover:text-[#F4F6F1] border-[#202620]'
                      }`}
                    >
                      Override to COMPLETED
                    </button>
                    <button
                      type="button"
                      onClick={() => setResolveAction('CANCEL')}
                      className={`p-2.5 text-center font-mono text-xs uppercase tracking-wider transition-all border ${
                        resolveAction === 'CANCEL'
                          ? 'bg-red-500 text-white font-bold border-red-500'
                          : 'bg-[#191D19] text-[#A2AAA0] hover:text-[#F4F6F1] border-[#202620]'
                      }`}
                    >
                      Override to CANCELLED
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Administrative Audit Reason *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Weighbridge calibration certificate verified, released funds."
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      className="input-field w-full px-3 py-2 text-xs font-sans"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={resolving}
                    className="btn-primary w-full py-2 text-xs font-mono uppercase tracking-wider"
                  >
                    {resolving ? 'Executing Resolution...' : `Apply Resolution (${resolveAction})`}
                  </button>
                </form>
              </div>
            </div>

            <div className="pt-3 border-t border-[#202620] flex justify-end">
              <button
                onClick={() => {
                  setSelectedTxn(null);
                  setSelectedTxnDetails(null);
                }}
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