'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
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
import { toast } from '@/lib/toast';
import { PageLoader } from '@/components/ui/Spinner';
import { LoadingButton } from '@/components/ui/LoadingButton';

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
    } catch (err: any) {
      console.error('Failed to load pending verifications:', err);
      toast.error(err.message || 'Failed to load verification requests. Please try again.');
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
        notes: notes || `Marked ${actionType} by admin governance`,
      });
      setActionRecycler(null);
      await loadPending();
      toast.success(`Recycler marked as ${actionType}.`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to update recycler verification status.');
    } finally {
      setIsProcessing(false);
    }
  };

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
            RECYCLER VERIFICATION QUEUE
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
            Audit business credentials, CPCB registration documents, and grant marketplace trading access.
          </p>
        </div>

        <NextLink
          href="/dashboard/admin"
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
        </NextLink>
      </div>

      {loading ? (
        <div className="card bg-[#EFEDE6] border border-[#FFFFFF]">
          <PageLoader label="Loading verification requests..." />
        </div>
      ) : pendingRecyclers.length === 0 ? (
        <div className="card p-12 text-center space-y-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <CheckCircle2 className="w-8 h-8 text-[#2E7D32] mx-auto" />
          <h3 className="text-sm font-bold font-mono text-[#1F2933]">All caught up</h3>
          <p className="text-xs text-[#6B7280] max-w-sm mx-auto font-sans">
            There are currently no recycling facilities waiting for administrative verification.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingRecyclers.map((rec) => (
            <div
              key={rec._id}
              className="card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#EFEDE6] border border-[#FFFFFF]"
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-mono uppercase border border-yellow-500/40 text-yellow-400 bg-yellow-950/20">
                    PENDING VERIFICATION
                  </span>
                  <span className="text-xs text-[#6B7280] font-mono">
                    Submitted: {new Date(rec.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-base font-bold font-mono text-[#1F2933]">{rec.companyName || rec.name}</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#4B5563] font-mono pt-1">
                  <div>Contact: <span className="text-[#1F2933]">{rec.contactPerson || rec.name}</span> ({rec.email})</div>
                  <div>Phone: {rec.phone || 'Not provided'}</div>
                  <div>License: <span className="text-[#2E7D32]">{rec.licenseNumber || rec.registrationNumber || 'Pending Document'}</span></div>
                  <div>Facility: {rec.facilityAddress || rec.address?.street || 'Not provided'}</div>
                </div>

                {rec.acceptedCategories && rec.acceptedCategories.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {rec.acceptedCategories.map((c: string) => (
                      <span key={c} className="px-2 py-0.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[10px] font-mono text-[#4B5563]">
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenAction(rec, 'VERIFIED')}
                  className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Certify
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenAction(rec, 'REJECTED')}
                  className="px-3.5 py-2 border border-red-500/40 text-red-400 hover:bg-red-950/30 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Verification Modal */}
      {actionRecycler && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="card p-6 w-full max-w-md space-y-4 bg-[#EFEDE6] border border-[#FFFFFF]">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32] mb-1">AUDIT ACTION</div>
              <h3 className="text-base font-bold font-mono text-[#1F2933] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2E7D32]" />
                {actionType === 'VERIFIED' ? 'Approve Recycler' : 'Reject Recycler'}
              </h3>
            </div>

            <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF] text-xs font-mono space-y-1">
              <div className="text-[#1F2933] font-bold">{actionRecycler.companyName || actionRecycler.name}</div>
              <div className="text-[#4B5563]">{actionRecycler.email}</div>
            </div>

            <form onSubmit={handleConfirmAction} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#4B5563]">
                  Audit Log Reason / Notes
                </label>
                <textarea
                  rows={3}
                  required
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record administrative justification..."
                  className="input-field w-full px-4 py-2.5 text-xs font-sans resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#FFFFFF]">
                <button
                  type="button"
                  onClick={() => setActionRecycler(null)}
                  className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  Cancel
                </button>
                <LoadingButton
                  type="submit"
                  loading={isProcessing}
                  loadingText="Recording..."
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider border disabled:opacity-60 ${
                    actionType === 'VERIFIED'
                      ? 'btn-primary'
                      : 'border-red-500 bg-red-600 text-white hover:bg-red-700'
                  }`}
                >
                  {`Confirm ${actionType}`}
                </LoadingButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}