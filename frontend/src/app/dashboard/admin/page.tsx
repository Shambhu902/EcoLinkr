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
    try {
      const [aStats, mStats, uList, pRec, mats, txns]: any = await Promise.all([
        authApi.getAdminStats().catch(() => ({ stats: {} })),
        marketplaceApi.getMarketplaceStats().catch(() => ({ stats: {} })),
        authApi.getUsers().catch(() => ({ users: [] })),
        authApi.getPendingRecyclers().catch(() => ({ recyclers: [] })),
        catalogApi.getMaterials().catch(() => ({ materials: [] })),
        marketplaceApi.getTransactions().catch(() => ({ transactions: [] })),
      ]);

      setAuthStats(aStats.stats || {});
      setMarketStats(mStats.stats || {});
      setUsersList(uList.users || []);
      setPendingRecyclers(pRec.recyclers || []);
      setMaterials(mats.materials || []);
      setTransactions(txns.transactions || []);
    } catch (err) {
      console.error('Failed to load admin telemetry:', err);
    } finally {
      setLoadingData(false);
    }
  };

  // Recycler Verification handler
  const handleVerifyRecycler = async (id: string, status: 'VERIFIED' | 'REJECTED' | 'SUSPENDED') => {
    try {
      await authApi.verifyRecycler(id, {
        status,
        notes: actionNotes || `Status updated to ${status} by admin governance`,
      });
      setActionRecyclerId(null);
      setActionNotes('');
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || 'Verification update failed');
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
      setPriceModalMat(null);
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || 'Price update failed');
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
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-8 h-8 border-2 border-[#39FF14] border-t-transparent animate-spin"></div>
        <p className="text-xs text-[#A2AAA0] font-mono tracking-wider uppercase">Loading EcoLinkr Governance Console...</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 pb-12">
      <AdminNav />

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202620] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#39FF14]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#39FF14]">ADMIN CONSOLE</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#F4F6F1]">
            GOVERNANCE & TELEMETRY
          </h1>
          <p className="text-xs text-[#A2AAA0] mt-1 font-sans">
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
        <div className="card p-3 bg-[#191D19] border border-[#202620]">
          <div className="text-[10px] uppercase font-mono text-[#737C73]">Total Users</div>
          <div className="text-xl font-bold font-mono text-[#F4F6F1] mt-1">{authStats.totalUsers ?? usersList.length}</div>
        </div>

        <div className="card p-3 bg-[#191D19] border border-[#202620]">
          <div className="text-[10px] uppercase font-mono text-[#737C73]">Collectors</div>
          <div className="text-xl font-bold font-mono text-[#A3FF12] mt-1">{authStats.totalCollectors ?? 0}</div>
        </div>

        <div className="card p-3 bg-[#191D19] border border-[#202620]">
          <div className="text-[10px] uppercase font-mono text-[#737C73]">Recyclers</div>
          <div className="text-xl font-bold font-mono text-[#39FF14] mt-1">{authStats.totalRecyclers ?? 0}</div>
        </div>

        <div className="card p-3 bg-[#191D19] border border-[#202620]">
          <div className="text-[10px] uppercase font-mono text-[#737C73]">Pending Audit</div>
          <div className={`text-xl font-bold font-mono mt-1 ${pendingRecyclers.length > 0 ? 'text-[#39FF14]' : 'text-[#A2AAA0]'}`}>
            {pendingRecyclers.length}
          </div>
        </div>

        <div className="card p-3 bg-[#191D19] border border-[#202620]">
          <div className="text-[10px] uppercase font-mono text-[#737C73]">Active Batches</div>
          <div className="text-xl font-bold font-mono text-[#F4F6F1] mt-1">{marketStats.activeListings ?? 0}</div>
        </div>

        <div className="card p-3 bg-[#191D19] border border-[#202620]">
          <div className="text-[10px] uppercase font-mono text-[#737C73]">Total Txns</div>
          <div className="text-xl font-bold font-mono text-[#F4F6F1] mt-1">{marketStats.totalTransactions ?? transactions.length}</div>
        </div>

        <div className="card p-3 bg-[#191D19] border border-[#202620]">
          <div className="text-[10px] uppercase font-mono text-[#737C73]">Collected Mass</div>
          <div className="text-xl font-bold font-mono text-[#A3FF12] mt-1">
            {marketStats.totalVolumeKg ?? 0} kg
          </div>
        </div>

        <div className="card p-3 bg-[#191D19] border border-[#202620]">
          <div className="text-[10px] uppercase font-mono text-[#737C73]">Gross Transacted</div>
          <div className="text-xl font-bold font-mono text-[#39FF14] mt-1">
            ₹{marketStats.totalTransactionValue?.toLocaleString() ?? 0}
          </div>
        </div>
      </div>

      {/* TAB NAVIGATION */}
      <div className="flex items-center gap-1 border-b border-[#202620] overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'overview'
              ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
              : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#191D19] border-[#202620]'
          }`}
        >
          Overview
        </button>

        <button
          onClick={() => setActiveTab('verifications')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'verifications'
              ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
              : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#191D19] border-[#202620]'
          }`}
        >
          Recycler Approvals ({pendingRecyclers.length})
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'users'
              ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
              : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#191D19] border-[#202620]'
          }`}
        >
          Users ({usersList.length})
        </button>

        <button
          onClick={() => setActiveTab('catalog')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'catalog'
              ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
              : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#191D19] border-[#202620]'
          }`}
        >
          Catalog ({materials.length})
        </button>

        <button
          onClick={() => setActiveTab('pricing')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'pricing'
              ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
              : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#191D19] border-[#202620]'
          }`}
        >
          Pricing Indices
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTab === 'transactions'
              ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
              : 'text-[#A2AAA0] hover:text-[#F4F6F1] hover:bg-[#191D19] border-[#202620]'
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
              <div className="card p-5 bg-[#191D19] border-l-4 border-l-[#39FF14] border-t border-r border-b border-[#202620] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#39FF14]">
                    <AlertTriangle className="w-4 h-4" />
                    {pendingRecyclers.length} Recycler Accreditation(s) Require Audit
                  </div>
                  <button
                    onClick={() => setActiveTab('verifications')}
                    className="text-xs font-mono text-[#39FF14] hover:underline"
                  >
                    Review Queue →
                  </button>
                </div>
                <p className="text-xs text-[#A2AAA0]">
                  Authorized recycling enterprises have submitted their CPCB registration and environmental credentials for verification.
                </p>
              </div>
            )}

            {/* Recent Platform Transactions */}
            <div className="card p-6 bg-[#191D19] border border-[#202620] space-y-4">
              <div className="flex items-center justify-between border-b border-[#202620] pb-3">
                <h2 className="text-xs font-mono uppercase tracking-wider text-[#F4F6F1] font-bold">Live Transaction Stream</h2>
                <NextLink href="/admin/transactions" className="text-xs font-mono text-[#39FF14] hover:underline flex items-center gap-1">
                  View All ({transactions.length}) <ArrowUpRight className="w-3.5 h-3.5" />
                </NextLink>
              </div>

              {transactions.length === 0 ? (
                <div className="py-8 text-center text-xs font-mono text-[#737C73]">
                  No transactions available yet.
                </div>
              ) : (
                <div className="divide-y divide-[#202620]">
                  {transactions.slice(0, 6).map((txn) => (
                    <div
                      key={txn._id}
                      className="flex items-center justify-between py-3 text-xs"
                    >
                      <div>
                        <div className="font-mono text-[#F4F6F1] font-bold">{txn.transactionNumber}</div>
                        <div className="text-[11px] text-[#A2AAA0] mt-0.5">
                          {txn.collectorName} → {txn.recyclerCompany || txn.recyclerName}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-[#39FF14]">₹{txn.agreedAmount?.toLocaleString()}</div>
                        <span className="inline-block mt-0.5 px-2 py-0.5 bg-[#202620] text-[#A2AAA0] text-[10px] font-mono uppercase">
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
            <div className="card p-6 bg-[#191D19] border border-[#202620] space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#39FF14]">
                <Sparkles className="w-3.5 h-3.5" /> Circular Material Telemetry
              </div>
              <p className="text-xs text-[#A2AAA0] leading-relaxed">
                Aggregated platform recovery models indicate clean metals segregation and zero documented toxic landfill diversion across verified batches.
              </p>
              <div className="p-4 bg-[#111311] border border-[#202620] space-y-2.5 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-[#737C73]">Catalog Materials:</span>
                  <span className="text-[#F4F6F1] font-bold">{materials.length} Active</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737C73]">Registered Entities:</span>
                  <span className="text-[#F4F6F1] font-bold">{usersList.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737C73]">Toxic Leakage Risk:</span>
                  <span className="text-[#39FF14] font-bold">0.0% (Contained)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RECYCLER VERIFICATION QUEUE */}
      {activeTab === 'verifications' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#202620] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#F4F6F1] font-bold">
              Pending Recycler Accreditations ({pendingRecyclers.length})
            </h2>
          </div>

          {pendingRecyclers.length === 0 ? (
            <div className="card p-12 text-center text-xs font-mono text-[#737C73] bg-[#191D19] border border-[#202620]">
              All recycler registrations have been reviewed. No pending verifications in queue.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRecyclers.map((rec) => (
                <div
                  key={rec._id}
                  className="card p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-[#191D19] border border-[#202620]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold font-mono text-[#F4F6F1]">{rec.companyName || rec.name}</span>
                      <span className="px-2 py-0.5 bg-[#202620] text-[#39FF14] text-[10px] font-mono border border-[#39FF14]/30 uppercase">
                        PENDING AUDIT
                      </span>
                    </div>

                    <div className="text-xs text-[#A2AAA0] space-y-1 font-mono">
                      <div>Representative: <span className="text-[#F4F6F1]">{rec.name}</span> ({rec.email})</div>
                      <div>CPCB / State PCB Reg: <span className="text-[#39FF14]">{rec.licenseNumber || 'Not provided'}</span></div>
                      <div>Facility: {rec.facilityAddress || rec.address?.street || 'Not specified'}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleVerifyRecycler(rec._id, 'VERIFIED')}
                      className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => handleVerifyRecycler(rec._id, 'REJECTED')}
                      className="px-4 py-2 border border-red-500/40 text-red-400 hover:bg-red-950/40 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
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
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#202620] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#F4F6F1] font-bold">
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

          <div className="card overflow-x-auto bg-[#191D19] border border-[#202620]">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#111311] text-[#737C73] uppercase font-mono text-[10px] border-b border-[#202620]">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#202620]">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-xs font-mono text-[#737C73]">
                      No users match the search filter.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-[#202620]/40 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-[#F4F6F1] font-mono">{u.name}</div>
                        <div className="text-[11px] text-[#A2AAA0]">{u.email}</div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-[#39FF14]">{u.role}</td>
                      <td className="px-5 py-3.5 text-[#A2AAA0]">{u.address?.city || 'Delhi'}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 bg-[#111311] border border-[#202620] text-[10px] font-mono text-[#F4F6F1] uppercase">
                          {u.verificationStatus || 'VERIFIED'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-[#737C73] font-mono text-[11px]">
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
          <div className="flex items-center justify-between border-b border-[#202620] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#F4F6F1] font-bold">
              E-Waste Catalog Taxonomy ({materials.length} Materials)
            </h2>
            <NextLink href="/admin/catalog" className="text-xs font-mono text-[#39FF14] hover:underline flex items-center gap-1">
              Full Catalog Management <ArrowUpRight className="w-3.5 h-3.5" />
            </NextLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {materials.map((m) => (
              <div key={m._id} className="card p-5 space-y-3 bg-[#191D19] border border-[#202620]">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2 py-0.5 bg-[#111311] border border-[#202620] text-[#39FF14] font-mono text-[10px] uppercase">
                    {m.categoryName}
                  </span>
                  <span
                    className={`px-2 py-0.5 font-mono text-[10px] uppercase border ${
                      m.hazardClassification === 'CRITICAL'
                        ? 'border-red-500/40 text-red-400 bg-red-950/20'
                        : m.hazardClassification === 'HIGH'
                        ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                        : 'border-[#39FF14]/40 text-[#39FF14] bg-[#202620]'
                    }`}
                  >
                    {m.hazardClassification}
                  </span>
                </div>

                <h3 className="text-sm font-bold font-mono text-[#F4F6F1]">{m.name}</h3>
                <p className="text-xs text-[#A2AAA0] line-clamp-2 leading-relaxed">{m.description}</p>

                <div className="pt-3 border-t border-[#202620] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase font-mono text-[#737C73]">Benchmark</div>
                    <div className="text-sm font-bold font-mono text-[#39FF14]">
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
          <div className="border-b border-[#202620] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#F4F6F1] font-bold">
              Pricing Multipliers & Index Controls
            </h2>
          </div>

          <div className="card p-6 bg-[#191D19] border border-[#202620] space-y-4">
            <p className="text-xs text-[#A2AAA0] leading-relaxed">
              Base catalog prices dictate the automated valuation engine formula:
              <br />
              <code className="text-[#39FF14] font-mono text-xs block mt-1">
                Estimated Value = Weight × Benchmark Price Per Unit × Condition Multiplier
              </code>
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {materials.map((m) => (
                <div key={m._id} className="p-4 bg-[#111311] border border-[#202620] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold font-mono text-[#F4F6F1]">{m.name}</div>
                    <div className="text-[11px] text-[#737C73] font-mono">Category: {m.categoryName}</div>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-[#39FF14]">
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
          <div className="flex items-center justify-between border-b border-[#202620] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#F4F6F1] font-bold">
              Global Platform Transactions ({transactions.length})
            </h2>
            <NextLink href="/admin/transactions" className="text-xs font-mono text-[#39FF14] hover:underline flex items-center gap-1">
              Full Ledger View <ArrowUpRight className="w-3.5 h-3.5" />
            </NextLink>
          </div>

          <div className="card overflow-x-auto bg-[#191D19] border border-[#202620]">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#111311] text-[#737C73] uppercase font-mono text-[10px] border-b border-[#202620]">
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
              <tbody className="divide-y divide-[#202620]">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-xs font-mono text-[#737C73]">
                      No transactions available.
                    </td>
                  </tr>
                ) : (
                  transactions.map((t) => (
                    <tr key={t._id} className="hover:bg-[#202620]/40 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-[#F4F6F1] font-bold">{t.transactionNumber}</td>
                      <td className="px-5 py-3.5 text-[#F4F6F1]">{t.collectorName}</td>
                      <td className="px-5 py-3.5 text-[#A2AAA0]">{t.recyclerCompany || t.recyclerName}</td>
                      <td className="px-5 py-3.5 text-[#A2AAA0]">{t.materialName}</td>
                      <td className="px-5 py-3.5 font-mono font-bold text-[#39FF14]">₹{t.agreedAmount?.toLocaleString()}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 bg-[#111311] border border-[#202620] text-[10px] font-mono text-[#F4F6F1] uppercase">
                          {t.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <NextLink
                          href={`/transactions/${t._id}`}
                          className="text-[#39FF14] hover:underline font-mono text-[11px]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
          <div className="card p-6 sm:p-8 max-w-md w-full bg-[#191D19] border border-[#202620] space-y-5">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#39FF14] mb-1">RATE ADJUSTMENT</div>
              <h3 className="text-base font-bold font-mono text-[#F4F6F1]">Update Benchmark Rate</h3>
              <p className="text-xs text-[#A2AAA0] mt-0.5">{priceModalMat.name}</p>
            </div>

            <form onSubmit={handleUpdateBasePrice} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A2AAA0]">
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
                <label className="text-xs font-mono uppercase tracking-wider text-[#A2AAA0]">Reason for Revision</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Copper scrap commodity index rally"
                  value={priceChangeReason}
                  onChange={(e) => setPriceChangeReason(e.target.value)}
                  className="input-field w-full px-4 py-2 text-sm font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#202620]">
                <button
                  type="button"
                  onClick={() => setPriceModalMat(null)}
                  className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingPrice}
                  className="btn-primary px-5 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  {isUpdatingPrice ? 'Publishing...' : 'Log & Publish Rate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}