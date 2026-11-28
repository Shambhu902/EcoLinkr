'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileText,
  Building2,
  ArrowLeft,
  AlertCircle,
  Clock,
} from 'lucide-react';

export default function AdminVerificationsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [pendingRecyclers, setPendingRecyclers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Action Modal
  const [actionRecycler, setActionRecycler] = useState<any | null>(null);
  const [actionType, setActionType] = useState<'VERIFIED' | 'REJECTED' | 'SUSPENDED'>('VERIFIED');
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login?redirect=/admin/verifications');
      return;
    }
    if (user && user.role === 'ADMIN') {
      loadPending();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadPending = async () => {
    setLoading(true);
    try {
      const res: any = await authApi.getPendingRecyclers();
      setPendingRecyclers(res.recyclers || []);
    } catch (err) {
      console.error('Failed to load pending verifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAction = (rec: any, type: 'VERIFIED' | 'REJECTED' | 'SUSPENDED') => {
    setActionRecycler(rec);
    setActionType(type);
    setNotes(type === 'VERIFIED' ? 'Approved upon CPCB certificate inspection' : '');
  };

  const handleConfirmAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionRecycler) return;

    setIsProcessing(true);
    try {
      await authApi.verifyRecycler(actionRecycler._id, {
        status: actionType,
        notes: notes || `Marked ${actionType} by admin`,
      });
      setActionRecycler(null);
      await loadPending();
      alert(`Recycler status updated to ${actionType}!`);
    } catch (err: any) {
      alert(err.message || 'Verification update failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <NextLink
            href="/dashboard/admin"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Overview
          </NextLink>
          <h1 className="text-3xl font-black text-white">Pending Recycler Verifications</h1>
          <p className="text-sm text-[#A1A1AA]">
            Review business credentials, CPCB registration certificates, and grant marketplace access.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="borderless-card p-12 text-center text-[#A1A1AA] text-sm">
          Loading verification requests...
        </div>
      ) : pendingRecyclers.length === 0 ? (
        <div className="borderless-card p-12 text-center space-y-4">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <h3 className="text-base font-bold text-white">All caught up!</h3>
          <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto">
            There are currently no recycling facilities waiting for administrative verification.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingRecyclers.map((rec) => (
            <div
              key={rec._id}
              className="borderless-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono uppercase font-bold bg-amber-500/10 text-amber-400">
                    PENDING VERIFICATION
                  </span>
                  <span className="text-xs text-[#A1A1AA] font-mono">
                    Submitted: {new Date(rec.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white">{rec.companyName || rec.name}</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#A1A1AA] font-mono pt-1">
                  <div>Contact: {rec.contactPerson || rec.name} ({rec.email})</div>
                  <div>Phone: {rec.phone || 'Not provided'}</div>
                  <div>License: {rec.licenseNumber || rec.registrationNumber || 'Pending Document'}</div>
                  <div>Facility: {rec.facilityAddress || rec.address?.street || 'Not provided'}</div>
                </div>

                {rec.acceptedCategories && rec.acceptedCategories.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {rec.acceptedCategories.map((c: string) => (
                      <span key={c} className="px-2 py-0.5 rounded bg-[#19191C] text-[10px] text-zinc-300">
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenAction(rec, 'VERIFIED')}
                  className="px-4 py-2 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve & Certify
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenAction(rec, 'REJECTED')}
                  className="px-3.5 py-2 rounded-xl bg-red-500/10 text-red-400 font-medium text-xs hover:bg-red-500/20 transition-colors flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Verification Modal */}
      {actionRecycler && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="borderless-card p-6 w-full max-w-md space-y-4 bg-[#121214]">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C6F432]" />
              {actionType === 'VERIFIED' ? 'Approve Recycler' : 'Reject Recycler'}
            </h3>

            <div className="p-3 rounded-xl bg-[#19191C] text-xs font-mono space-y-1">
              <div className="text-white font-bold">{actionRecycler.companyName || actionRecycler.name}</div>
              <div className="text-[#A1A1AA]">{actionRecycler.email}</div>
            </div>

            <form onSubmit={handleConfirmAction} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Audit Log Reason / Notes
                </label>
                <textarea
                  rows={3}
                  required
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record administrative justification..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActionRecycler(null)}
                  className="px-4 py-2 rounded-xl text-xs text-[#A1A1AA] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-50 ${
                    actionType === 'VERIFIED'
                      ? 'bg-[#C6F432] text-[#0B0B0C] hover:bg-[#B5E622]'
                      : 'bg-red-500 text-white hover:bg-red-600'
                  }`}
                >
                  {isProcessing ? 'Recording...' : `Confirm ${actionType}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
