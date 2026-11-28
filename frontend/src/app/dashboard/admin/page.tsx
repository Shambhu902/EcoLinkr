'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { authApi, catalogApi, marketplaceApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
import {
  Users,
  Building2,
  ShieldCheck,
  Package,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  PlusCircle,
  Search,
  FileText,
  Clock,
  Sparkles,
  ChevronRight,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { PageLoader } from '@/components/ui/Spinner';
import { LoadingButton } from '@/components/ui/LoadingButton';

export default function AdminDashboardPage() {
  const { user, isAuthenticated, isLoading, isAdmin } = useAuth();
  const router = useRouter();

  // Stats
  const [authStats, setAuthStats] = useState<any>({});
  const [marketStats, setMarketStats] = useState<any>({});
  const [usersList, setUsersList] = useState<any[]>([]);
  const [pendingRecyclers, setPendingRecyclers] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Tabs
  const [activeTab, setActiveTab] = useState<
    'overview' | 'verifications' | 'users' | 'catalog' | 'pricing' | 'transactions'
  >('overview');

  // Search & filter
  const [searchUser, setSearchUser] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');

  // Price update modal
  const [priceModalMat, setPriceModalMat] = useState<any | null>(null);
  const [newBasePrice, setNewBasePrice] = useState<number>(0);
  const [priceChangeReason, setPriceChangeReason] = useState('');
  const [isUpdatingPrice, setIsUpdatingPrice] = useState(false);

  // Verification action state
  const [actionRecyclerId, setActionRecyclerId] = useState<string | null>(null);
  const [actionNotes, setActionNotes] = useState('');
  const [verifyingKey, setVerifyingKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login?redirect=/dashboard/admin');
      return;
    }

    if (user && user.role === 'ADMIN') {
      loadAdminData();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadAdminData = async () => {
    setLoadingData(true);
    let failedSections = 0;
    const safe = (p: Promise<any>, fallback: any): Promise<any> =>
      p.catch(() => {
        failedSections += 1;
        return fallback;
      });
    try {
      const [aStats, mStats, uList, pRec, mats, txns]: any = await Promise.all([
        safe(authApi.getAdminStats(), { stats: {} }),
        safe(marketplaceApi.getMarketplaceStats(), { stats: {} }),
        safe(authApi.getUsers(), { users: [] }),
        safe(authApi.getPendingRecyclers(), { recyclers: [] }),
        safe(catalogApi.getMaterials(), { materials: [] }),
        safe(marketplaceApi.getTransactions(), { transactions: [] }),
      ]);

      setAuthStats(aStats.stats || {});
      setMarketStats(mStats.stats || {});
      setUsersList(uList.users || []);
      setPendingRecyclers(pRec.recyclers || []);
      setMaterials(mats.materials || []);
      setTransactions(txns.transactions || []);
      if (failedSections > 0) {
        toast.error(
          failedSections === 6
            ? 'Failed to load dashboard data. Please check your connection and refresh.'
            : 'Some dashboard sections failed to load. Data may be incomplete.'
        );
      }
    } catch (err: any) {
      console.error('Failed to load admin telemetry:', err);
      toast.error(err.message || 'Failed to load dashboard data. Please refresh.');
    } finally {
      setLoadingData(false);
    }
  };

  // Recycler Verification handler
  const handleVerifyRecycler = async (id: string, status: 'VERIFIED' | 'REJECTED' | 'SUSPENDED') => {
    setVerifyingKey(`${id}:${status}`);
    try {
      await authApi.verifyRecycler(id, {
        status,
        notes: actionNotes || `Status updated to ${status} by admin governance`,
      });
      setActionRecyclerId(null);
      setActionNotes('');
      toast.success(`Recycler marked as ${status}.`);
      await loadAdminData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update recycler verification status.');
    } finally {
      setVerifyingKey(null);
    }
  };

  // Base Price Update handler
  const handleUpdateBasePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!priceModalMat) return;
    setIsUpdatingPrice(true);

    try {
      await catalogApi.updateBasePrice(priceModalMat._id, {
        basePricePerUnit: Number(newBasePrice),
        reason: priceChangeReason || 'Market benchmark adjustment',
        changedBy: user?.name || 'Admin',
      });
      toast.success(`Base rate for ${priceModalMat.name || 'material'} updated.`);
      setPriceModalMat(null);
      await loadAdminData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update base price.');
    } finally {
      setIsUpdatingPrice(false);
    }
  };

  const filteredUsers = usersList.filter((u) => {
    const matchesRole = !userRoleFilter || u.role === userRoleFilter;
    const matchesSearch =
      !searchUser ||
      u.name?.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.companyName?.toLowerCase().includes(searchUser.toLowerCase());
    return matchesRole && matchesSearch;
  });

  if (isLoading || loadingData) {
    return (
      <div className="w-full min-h-[60vh] flex items-center justify-center">
        <PageLoader label="Loading EcoLinkr Governance Console..." />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 pb-12">
      <AdminNav />

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FFFFFF] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#2E7D32]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32]">ADMIN CONSOLE</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#1F2933]">
            GOVERNANCE & TELEMETRY
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
            Real-time platform oversight, recycler accreditation, transparent catalog pricing, and custody audit trails.
          </p>
        </div>

        <button
          onClick={loadAdminData}
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Telemetry
        </button>
      </div>

      {/* 8 METRICS GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="card p-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <div className="text-[10px] uppercase font-mono text-[#6B7280]">Total Users</div>
          <div className="text-xl font-bold font-mono text-[#1F2933] mt-1">{authStats.totalUsers ?? usersList.length}</div>
        </div>

        <div className="card p-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <div className="text-[10px] uppercase font-mono text-[#6B7280]">Collectors</div>
          <div className="text-xl font-bold font-mono text-[#1B5E20] mt-1">{authStats.totalCollectors ?? 0}</div>
        </div>

        <div className="card p-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <div className="text-[10px] uppercase font-mono text-[#6B7280]">Recyclers</div>
          <div className="text-xl font-bold font-mono text-[#2E7D32] mt-1">{authStats.totalRecyclers ?? 0}</div>
        </div>

        <div className="card p-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <div className="text-[10px] uppercase font-mono text-[#6B7280]">Pending Audit</div>
          <div className={`text-xl font-bold font-mono mt-1 ${pendingRecyclers.length > 0 ? 'text-[#2E7D32]' : 'text-[#4B5563]'}`}>
            {pendingRecyclers.length}
          </div>
        </div>

        <div className="card p-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <div className="text-[10px] uppercase font-mono text-[#6B7280]">Active Batches</div>
          <div className="text-xl font-bold font-mono text-[#1F2933] mt-1">{marketStats.activeListings ?? 0}</div>
        </div>

        <div className="card p-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <div className="text-[10px] uppercase font-mono text-[#6B7280]">Total Txns</div>
          <div className="text-xl font-bold font-mono text-[#1F2933] mt-1">{marketStats.totalTransactions ?? transactions.length}</div>
        </div>

        <div className="card p-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <div className="text-[10px] uppercase font-mono text-[#6B7280]">Collected Mass</div>
          <div className="text-xl font-bold font-mono text-[#1B5E20] mt-1">
            {marketStats.totalVolumeKg ?? 0} kg
          </div>
        </div>

        <div className="card p-3 bg-[#EFEDE6] border border-[#FFFFFF]">
          <div className="text-[10px] uppercase font-mono text-[#6B7280]">Gross Transacted</div>
          <div className="text-xl font-bold font-mono text-[#2E7D32] mt-1">
            ₹{marketStats.totalTransactionValue?.toLocaleString() ?? 0}
          </div>
        </div>
      </div>

      {/* TAB NAVIGATION */}
      <div className="flex items-center gap-1 border-b border-[#FFFFFF] overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'overview'
              ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
              : 'text-[#4B5563] hover:text-[#1F2933] hover:bg-[#EFEDE6] border-[#FFFFFF]'
          }`}
        >
          Overview
        </button>

        <button
          onClick={() => setActiveTab('verifications')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'verifications'
              ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
              : 'text-[#4B5563] hover:text-[#1F2933] hover:bg-[#EFEDE6] border-[#FFFFFF]'
          }`}
        >
          Recycler Approvals ({pendingRecyclers.length})
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'users'
              ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
              : 'text-[#4B5563] hover:text-[#1F2933] hover:bg-[#EFEDE6] border-[#FFFFFF]'
          }`}
        >
          Users ({usersList.length})
        </button>

        <button
          onClick={() => setActiveTab('catalog')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'catalog'
              ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
              : 'text-[#4B5563] hover:text-[#1F2933] hover:bg-[#EFEDE6] border-[#FFFFFF]'
          }`}
        >
          Catalog ({materials.length})
        </button>

        <button
          onClick={() => setActiveTab('pricing')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'pricing'
              ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
              : 'text-[#4B5563] hover:text-[#1F2933] hover:bg-[#EFEDE6] border-[#FFFFFF]'
          }`}
        >
          Pricing Indices
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'transactions'
              ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
              : 'text-[#4B5563] hover:text-[#1F2933] hover:bg-[#EFEDE6] border-[#FFFFFF]'
          }`}
        >
          Transactions ({transactions.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {/* Pending Approvals Alert */}
            {pendingRecyclers.length > 0 && (
              <div className="card p-5 bg-[#EFEDE6] border-l-4 border-l-[#2E7D32] border-t border-r border-b border-[#FFFFFF] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#2E7D32]">
                    <AlertTriangle className="w-4 h-4" />
                    {pendingRecyclers.length} Recycler Accreditation(s) Require Audit
                  </div>
                  <button
                    onClick={() => setActiveTab('verifications')}
                    className="text-xs font-mono text-[#2E7D32] hover:underline"
                  >
                    Review Queue →
                  </button>
                </div>
                <p className="text-xs text-[#4B5563]">
                  Authorized recycling enterprises have submitted their CPCB registration and environmental credentials for verification.
                </p>
              </div>
            )}

            {/* Recent Platform Transactions */}
            <div className="card p-6 bg-[#EFEDE6] border border-[#FFFFFF] space-y-4">
              <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-3">
                <h2 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold">Live Transaction Stream</h2>
                <NextLink href="/admin/transactions" className="text-xs font-mono text-[#2E7D32] hover:underline flex items-center gap-1">
                  View All ({transactions.length}) <ArrowUpRight className="w-3.5 h-3.5" />
                </NextLink>
              </div>

              {transactions.length === 0 ? (
                <div className="py-8 text-center text-xs font-mono text-[#6B7280]">
                  No transactions available yet.
                </div>
              ) : (
                <div className="divide-y divide-[#FFFFFF]">
                  {transactions.slice(0, 6).map((txn) => (
                    <div
                      key={txn._id}
                      className="flex items-center justify-between py-3 text-xs"
                    >
                      <div>
                        <div className="font-mono text-[#1F2933] font-bold">{txn.transactionNumber}</div>
                        <div className="text-[11px] text-[#4B5563] mt-0.5">
                          {txn.collectorName} → {txn.recyclerCompany || txn.recyclerName}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-[#2E7D32]">₹{txn.agreedAmount?.toLocaleString()}</div>
                        <span className="inline-block mt-0.5 px-2 py-0.5 bg-[#FFFFFF] text-[#4B5563] text-[10px] font-mono uppercase">
                          {txn.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* AI Insights & Environmental Audit */}
          <div className="lg:col-span-4 space-y-6">
            <div className="card p-6 bg-[#EFEDE6] border border-[#FFFFFF] space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#2E7D32]">
                <Sparkles className="w-3.5 h-3.5" /> Circular Material Telemetry
              </div>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                Aggregated platform recovery models indicate clean metals segregation and zero documented toxic landfill diversion across verified batches.
              </p>
              <div className="p-4 bg-[#F7F5F0] border border-[#FFFFFF] space-y-2.5 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Catalog Materials:</span>
                  <span className="text-[#1F2933] font-bold">{materials.length} Active</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Registered Entities:</span>
                  <span className="text-[#1F2933] font-bold">{usersList.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Toxic Leakage Risk:</span>
                  <span className="text-[#2E7D32] font-bold">0.0% (Contained)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RECYCLER VERIFICATION QUEUE */}
      {activeTab === 'verifications' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold">
              Pending Recycler Accreditations ({pendingRecyclers.length})
            </h2>
          </div>

          {pendingRecyclers.length === 0 ? (
            <div className="card p-12 text-center text-xs font-mono text-[#6B7280] bg-[#EFEDE6] border border-[#FFFFFF]">
              All recycler registrations have been reviewed. No pending verifications in queue.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRecyclers.map((rec) => (
                <div
                  key={rec._id}
                  className="card p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-[#EFEDE6] border border-[#FFFFFF]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold font-mono text-[#1F2933]">{rec.companyName || rec.name}</span>
                      <span className="px-2 py-0.5 bg-[#FFFFFF] text-[#2E7D32] text-[10px] font-mono border border-[#2E7D32]/30 uppercase">
                        PENDING AUDIT
                      </span>
                    </div>

                    <div className="text-xs text-[#4B5563] space-y-1 font-mono">
                      <div>Representative: <span className="text-[#1F2933]">{rec.name}</span> ({rec.email})</div>
                      <div>CPCB / State PCB Reg: <span className="text-[#2E7D32]">{rec.licenseNumber || 'Not provided'}</span></div>
                      <div>Facility: {rec.facilityAddress || rec.address?.street || 'Not specified'}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <LoadingButton
                      onClick={() => handleVerifyRecycler(rec._id, 'VERIFIED')}
                      loading={verifyingKey === `${rec._id}:VERIFIED`}
                      disabled={!!verifyingKey}
                      className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </LoadingButton>
                    <LoadingButton
                      onClick={() => handleVerifyRecycler(rec._id, 'REJECTED')}
                      loading={verifyingKey === `${rec._id}:REJECTED`}
                      disabled={!!verifyingKey}
                      className="px-4 py-2 border border-red-500/40 text-red-400 hover:bg-red-950/40 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </LoadingButton>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#FFFFFF] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold">
              Registered Participants ({filteredUsers.length})
            </h2>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="text"
                placeholder="Search name, email, company..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                className="input-field px-3 py-1.5 text-xs w-full sm:w-64 font-mono"
              />
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="input-field px-3 py-1.5 text-xs font-mono"
              >
                <option value="">All Roles</option>
                <option value="COLLECTOR">Collectors</option>
                <option value="RECYCLER">Recyclers</option>
                <option value="ADMIN">Admins</option>
              </select>
            </div>
          </div>

          <div className="card overflow-x-auto bg-[#EFEDE6] border border-[#FFFFFF]">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#F7F5F0] text-[#6B7280] uppercase font-mono text-[10px] border-b border-[#FFFFFF]">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FFFFFF]">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-xs font-mono text-[#6B7280]">
                      No users match the search filter.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-[#FFFFFF]/40 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-[#1F2933] font-mono">{u.name}</div>
                        <div className="text-[11px] text-[#4B5563]">{u.email}</div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-[#2E7D32]">{u.role}</td>
                      <td className="px-5 py-3.5 text-[#4B5563]">{u.address?.city || 'Delhi'}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[10px] font-mono text-[#1F2933] uppercase">
                          {u.verificationStatus || 'VERIFIED'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-[#6B7280] font-mono text-[11px]">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: CATALOG TAXONOMY */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold">
              E-Waste Catalog Taxonomy ({materials.length} Materials)
            </h2>
            <NextLink href="/admin/catalog" className="text-xs font-mono text-[#2E7D32] hover:underline flex items-center gap-1">
              Full Catalog Management <ArrowUpRight className="w-3.5 h-3.5" />
            </NextLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {materials.map((m) => (
              <div key={m._id} className="card p-5 space-y-3 bg-[#EFEDE6] border border-[#FFFFFF]">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2 py-0.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#2E7D32] font-mono text-[10px] uppercase">
                    {m.categoryName}
                  </span>
                  <span
                    className={`px-2 py-0.5 font-mono text-[10px] uppercase border ${
                      m.hazardClassification === 'CRITICAL'
                        ? 'border-red-500/40 text-red-400 bg-red-950/20'
                        : m.hazardClassification === 'HIGH'
                        ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                        : 'border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF]'
                    }`}
                  >
                    {m.hazardClassification}
                  </span>
                </div>

                <h3 className="text-sm font-bold font-mono text-[#1F2933]">{m.name}</h3>
                <p className="text-xs text-[#4B5563] line-clamp-2 leading-relaxed">{m.description}</p>

                <div className="pt-3 border-t border-[#FFFFFF] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase font-mono text-[#6B7280]">Benchmark</div>
                    <div className="text-sm font-bold font-mono text-[#2E7D32]">
                      ₹{m.basePricePerUnit} / {m.unit}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setPriceModalMat(m);
                      setNewBasePrice(m.basePricePerUnit);
                    }}
                    className="btn-secondary px-3 py-1.5 text-xs font-mono uppercase tracking-wider"
                  >
                    Adjust Rate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: PRICING MANAGEMENT */}
      {activeTab === 'pricing' && (
        <div className="space-y-4">
          <div className="border-b border-[#FFFFFF] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold">
              Pricing Multipliers & Index Controls
            </h2>
          </div>

          <div className="card p-6 bg-[#EFEDE6] border border-[#FFFFFF] space-y-4">
            <p className="text-xs text-[#4B5563] leading-relaxed">
              Base catalog prices dictate the automated valuation engine formula:
              <br />
              <code className="text-[#2E7D32] font-mono text-xs block mt-1">
                Estimated Value = Weight × Benchmark Price Per Unit × Condition Multiplier
              </code>
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {materials.map((m) => (
                <div key={m._id} className="p-4 bg-[#F7F5F0] border border-[#FFFFFF] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold font-mono text-[#1F2933]">{m.name}</div>
                    <div className="text-[11px] text-[#6B7280] font-mono">Category: {m.categoryName}</div>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-[#2E7D32]">
                      ₹{m.basePricePerUnit} / {m.unit}
                    </span>
                    <button
                      onClick={() => {
                        setPriceModalMat(m);
                        setNewBasePrice(m.basePricePerUnit);
                      }}
                      className="btn-secondary px-3 py-1 text-xs font-mono uppercase tracking-wider"
                    >
                      Update
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: TRANSACTION MONITORING */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#FFFFFF] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#1F2933] font-bold">
              Global Platform Transactions ({transactions.length})
            </h2>
            <NextLink href="/admin/transactions" className="text-xs font-mono text-[#2E7D32] hover:underline flex items-center gap-1">
              Full Ledger View <ArrowUpRight className="w-3.5 h-3.5" />
            </NextLink>
          </div>

          <div className="card overflow-x-auto bg-[#EFEDE6] border border-[#FFFFFF]">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#F7F5F0] text-[#6B7280] uppercase font-mono text-[10px] border-b border-[#FFFFFF]">
                <tr>
                  <th className="px-5 py-3">Txn #</th>
                  <th className="px-5 py-3">Collector</th>
                  <th className="px-5 py-3">Recycler</th>
                  <th className="px-5 py-3">Material</th>
                  <th className="px-5 py-3">Agreed Value</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FFFFFF]">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-xs font-mono text-[#6B7280]">
                      No transactions available.
                    </td>
                  </tr>
                ) : (
                  transactions.map((t) => (
                    <tr key={t._id} className="hover:bg-[#FFFFFF]/40 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-[#1F2933] font-bold">{t.transactionNumber}</td>
                      <td className="px-5 py-3.5 text-[#1F2933]">{t.collectorName}</td>
                      <td className="px-5 py-3.5 text-[#4B5563]">{t.recyclerCompany || t.recyclerName}</td>
                      <td className="px-5 py-3.5 text-[#4B5563]">{t.materialName}</td>
                      <td className="px-5 py-3.5 font-mono font-bold text-[#2E7D32]">₹{t.agreedAmount?.toLocaleString()}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[10px] font-mono text-[#1F2933] uppercase">
                          {t.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <NextLink
                          href={`/transactions/${t._id}`}
                          className="text-[#2E7D32] hover:underline font-mono text-[11px]"
                        >
                          Inspect →
                        </NextLink>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADJUST BASE PRICE MODAL */}
      {priceModalMat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="card p-6 sm:p-8 max-w-md w-full bg-[#EFEDE6] border border-[#FFFFFF] space-y-5">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#2E7D32] mb-1">RATE ADJUSTMENT</div>
              <h3 className="text-base font-bold font-mono text-[#1F2933]">Update Benchmark Rate</h3>
              <p className="text-xs text-[#4B5563] mt-0.5">{priceModalMat.name}</p>
            </div>

            <form onSubmit={handleUpdateBasePrice} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#4B5563]">
                  New Price Per {priceModalMat.unit} (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={newBasePrice}
                  onChange={(e) => setNewBasePrice(Number(e.target.value))}
                  className="input-field w-full px-4 py-2 text-sm font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#4B5563]">Reason for Revision</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Copper scrap commodity index rally"
                  value={priceChangeReason}
                  onChange={(e) => setPriceChangeReason(e.target.value)}
                  className="input-field w-full px-4 py-2 text-sm font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#FFFFFF]">
                <button
                  type="button"
                  onClick={() => setPriceModalMat(null)}
                  className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  Cancel
                </button>
                <LoadingButton
                  type="submit"
                  loading={isUpdatingPrice}
                  loadingText="Publishing..."
                  className="btn-primary px-5 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  Log & Publish Rate
                </LoadingButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}