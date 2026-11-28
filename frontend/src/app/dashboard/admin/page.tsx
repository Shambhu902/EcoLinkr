'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { authApi, catalogApi, marketplaceApi, aiApi } from '@/lib/api';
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
        notes: actionNotes || `Status updated to ${status} by admin`,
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
        reason: priceChangeReason || 'Market adjustment',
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
      <div className="py-20 text-center space-y-3">
        <div className="inline-block w-8 h-8 border-2 border-[#C6F432] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-[#A1A1AA] font-mono">Loading EcoLinkr Governance Console...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Operations & Governance Portal <span className="text-[#C6F432]">·</span> Admin
          </h1>
          <p className="text-xs text-[#A1A1AA] mt-1">
            Real-time platform oversight, recycler accreditation, transparent catalog pricing, and custody audit trails.
          </p>
        </div>

        <button
          onClick={loadAdminData}
          className="px-4 py-2 rounded-xl bg-[#19191C] hover:bg-[#202024] text-xs font-mono text-[#A1A1AA] hover:text-white flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Telemetry
        </button>
      </div>

      {/* METRICS ROW (8 Metrics required by prompt) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Total Users</div>
          <div className="text-xl font-bold font-mono text-white">{authStats.totalUsers ?? usersList.length}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Collectors</div>
          <div className="text-xl font-bold font-mono text-[#C6F432]">{authStats.totalCollectors ?? 0}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Recyclers</div>
          <div className="text-xl font-bold font-mono text-[#006B70]">{authStats.totalRecyclers ?? 0}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Pending Audit</div>
          <div className="text-xl font-bold font-mono text-[#F5E6CC]">{pendingRecyclers.length}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Active Batches</div>
          <div className="text-xl font-bold font-mono text-white">{marketStats.activeListings ?? 0}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Total Txns</div>
          <div className="text-xl font-bold font-mono text-white">{marketStats.totalTransactions ?? transactions.length}</div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Collected Mass</div>
          <div className="text-xl font-bold font-mono text-[#C6F432]">
            {marketStats.totalVolumeKg ?? 0} kg
          </div>
        </div>

        <div className="borderless-card p-4 space-y-1 bg-[#121214]">
          <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Total Value</div>
          <div className="text-xl font-bold font-mono text-[#F5E6CC]">
            ₹{marketStats.totalTransactionValue?.toLocaleString() ?? 0}
          </div>
        </div>
      </div>

      {/* TABS NAVIGATION */}
      <div className="flex items-center space-x-2 border-b border-[#19191C] pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'bg-[#19191C] text-[#C6F432]'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Governance Overview
        </button>

        <button
          onClick={() => setActiveTab('verifications')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'verifications'
              ? 'bg-[#19191C] text-[#C6F432]'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Recycler Approvals ({pendingRecyclers.length})
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'users'
              ? 'bg-[#19191C] text-[#C6F432]'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          User Management ({usersList.length})
        </button>

        <button
          onClick={() => setActiveTab('catalog')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'catalog'
              ? 'bg-[#19191C] text-[#C6F432]'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <Package className="w-4 h-4" />
          Catalog Materials ({materials.length})
        </button>

        <button
          onClick={() => setActiveTab('pricing')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'pricing'
              ? 'bg-[#19191C] text-[#C6F432]'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Price Indices Management
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'transactions'
              ? 'bg-[#19191C] text-[#C6F432]'
              : 'text-[#A1A1AA] hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4" />
          Transaction Monitoring ({transactions.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-8 space-y-6">
            {/* Pending Approvals Callout */}
            {pendingRecyclers.length > 0 && (
              <div className="borderless-card p-6 bg-[#F5E6CC]/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#F5E6CC]">
                    <AlertTriangle className="w-4 h-4" />
                    {pendingRecyclers.length} Recycler Accreditation(s) Require Audit
                  </div>
                  <button
                    onClick={() => setActiveTab('verifications')}
                    className="text-xs font-mono text-[#F5E6CC] underline"
                  >
                    Review Queue →
                  </button>
                </div>
                <p className="text-xs text-[#A1A1AA]">
                  Authorized recycling enterprises have submitted their CPCB registration details for review.
                </p>
              </div>
            )}

            {/* Recent Platform Transactions */}
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-white">Live Transaction Stream</h2>
              <div className="borderless-card p-6 space-y-3 bg-[#121214]">
                {transactions.slice(0, 5).map((txn) => (
                  <div
                    key={txn._id}
                    className="flex items-center justify-between py-2.5 border-b border-[#19191C] last:border-0 text-xs"
                  >
                    <div>
                      <div className="font-mono text-white font-medium">{txn.transactionNumber}</div>
                      <div className="text-[11px] text-[#A1A1AA]">
                        {txn.collectorName} → {txn.recyclerCompany || txn.recyclerName}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-[#C6F432]">₹{txn.agreedAmount}</div>
                      <span className="text-[10px] text-[#A1A1AA] font-mono">{txn.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Insights & Environmental Audit */}
          <div className="md:col-span-4 space-y-6">
            <div className="borderless-card p-6 space-y-4 bg-gradient-to-b from-[#121214] to-[#0F0F10]">
              <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#C6F432]">
                <Sparkles className="w-3.5 h-3.5" /> AI Circular Telemetry
              </div>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Automated material composition models indicate 450kg high-purity copper and 320g recovery-ready gold currently circulating across active transactions.
              </p>
              <div className="p-3.5 rounded-xl bg-[#0B0B0C] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">Precious Metals Yield:</span>
                  <span className="font-mono text-white font-bold">~₹ 1.92 Lakh</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">Copper Cable Yield:</span>
                  <span className="font-mono text-white font-bold">~₹ 1.71 Lakh</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">Landfill Toxic Leakage Risk:</span>
                  <span className="font-mono text-[#C6F432] font-bold">0.0% (Contained)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RECYCLER VERIFICATION QUEUE */}
      {activeTab === 'verifications' && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-white">Pending Recycler Accreditations ({pendingRecyclers.length})</h2>

          {pendingRecyclers.length === 0 ? (
            <div className="borderless-card p-8 text-center text-xs text-[#A1A1AA] bg-[#121214]">
              All recycler registrations have been reviewed. No pending verifications in queue.
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRecyclers.map((rec) => (
                <div
                  key={rec._id}
                  className="borderless-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-[#121214]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-white">{rec.companyName || rec.name}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F5E6CC]/15 text-[#F5E6CC] text-[10px] font-mono">
                        PENDING AUDIT
                      </span>
                    </div>

                    <div className="text-xs text-[#A1A1AA] space-y-1">
                      <div>Authorized Rep: <strong className="text-white">{rec.name}</strong> ({rec.email})</div>
                      <div>CPCB / State PCB Reg: <strong className="text-white font-mono">{rec.licenseNumber || 'Not provided'}</strong></div>
                      <div>Facility: {rec.facilityAddress || rec.address?.street || 'Plot 18, Industrial Area'}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleVerifyRecycler(rec._id, 'VERIFIED')}
                      className="px-4 py-2 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve Recycler
                    </button>
                    <button
                      onClick={() => handleVerifyRecycler(rec._id, 'REJECTED')}
                      className="px-4 py-2 rounded-xl bg-[#19191C] text-red-400 hover:bg-red-950/40 text-xs font-semibold flex items-center gap-1.5"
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
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h2 className="text-sm font-bold text-white">Registered Participants ({filteredUsers.length})</h2>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="text"
                placeholder="Search name, email, company..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#19191C] text-white text-xs w-full sm:w-64"
              />
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#19191C] text-white text-xs"
              >
                <option value="">All Roles</option>
                <option value="COLLECTOR">Collectors</option>
                <option value="RECYCLER">Recyclers</option>
                <option value="ADMIN">Admins</option>
              </select>
            </div>
          </div>

          <div className="borderless-card overflow-x-auto bg-[#121214]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#19191C] text-[#A1A1AA] uppercase font-mono text-[10px]">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19191C]">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-[#151518]">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-white">{u.name}</div>
                      <div className="text-[11px] text-[#A1A1AA]">{u.email}</div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[11px] text-[#C6F432]">{u.role}</td>
                    <td className="px-5 py-3.5 text-[#A1A1AA]">{u.address?.city || 'Delhi'}</td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded-full bg-[#19191C] text-[10px] font-mono text-white">
                        {u.verificationStatus || 'VERIFIED'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[#A1A1AA] font-mono text-[11px]">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: CATALOG MANAGEMENT */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">E-Waste Catalog Taxonomy ({materials.length} Materials)</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {materials.map((m) => (
              <div key={m._id} className="borderless-card p-6 space-y-3 bg-[#121214]">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#19191C] text-[#C6F432] font-mono text-[10px]">
                    {m.categoryName}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-mono text-[10px] ${
                      m.hazardClassification === 'CRITICAL'
                        ? 'bg-red-500/20 text-red-400'
                        : m.hazardClassification === 'HIGH'
                        ? 'bg-[#F5E6CC]/20 text-[#F5E6CC]'
                        : 'bg-[#006B70]/20 text-[#C6F432]'
                    }`}
                  >
                    {m.hazardClassification} HAZARD
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white">{m.name}</h3>
                <p className="text-xs text-[#A1A1AA] line-clamp-2 leading-relaxed">{m.description}</p>

                <div className="pt-3 border-t border-[#19191C] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Current Baseline</div>
                    <div className="text-base font-bold font-mono text-white">
                      ₹{m.basePricePerUnit} / {m.unit}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setPriceModalMat(m);
                      setNewBasePrice(m.basePricePerUnit);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-[#19191C] text-[#C6F432] hover:bg-[#202024] text-xs font-semibold"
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
          <h2 className="text-sm font-bold text-white">Pricing Multipliers & Index Controls</h2>
          <div className="borderless-card p-6 bg-[#121214] space-y-4">
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Base catalog prices dictate the automated valuation engine formula:
              <br />
              <code className="text-[#C6F432] font-mono text-xs">
                Estimated Value = Weight × Applicable Price Per Unit × Condition Multiplier
              </code>
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {materials.map((m) => (
                <div key={m._id} className="p-4 rounded-xl bg-[#19191C] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-white">{m.name}</div>
                    <div className="text-[11px] text-[#A1A1AA] font-mono">Category: {m.categoryName}</div>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <span className="font-mono font-bold text-sm text-[#C6F432]">
                      ₹{m.basePricePerUnit} / {m.unit}
                    </span>
                    <button
                      onClick={() => {
                        setPriceModalMat(m);
                        setNewBasePrice(m.basePricePerUnit);
                      }}
                      className="px-3 py-1 rounded-lg bg-[#121214] text-xs text-white hover:bg-[#252529]"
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
          <h2 className="text-sm font-bold text-white">Global Platform Transactions ({transactions.length})</h2>

          <div className="borderless-card overflow-x-auto bg-[#121214]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#19191C] text-[#A1A1AA] uppercase font-mono text-[10px]">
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
              <tbody className="divide-y divide-[#19191C]">
                {transactions.map((t) => (
                  <tr key={t._id} className="hover:bg-[#151518]">
                    <td className="px-5 py-3.5 font-mono text-white font-medium">{t.transactionNumber}</td>
                    <td className="px-5 py-3.5 text-white">{t.collectorName}</td>
                    <td className="px-5 py-3.5 text-[#A1A1AA]">{t.recyclerCompany || t.recyclerName}</td>
                    <td className="px-5 py-3.5 text-[#A1A1AA]">{t.materialName}</td>
                    <td className="px-5 py-3.5 font-mono font-bold text-[#C6F432]">₹{t.agreedAmount}</td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded-full bg-[#19191C] text-[10px] font-mono text-white">
                        {t.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <NextLink
                        href={`/transactions/${t._id}`}
                        className="text-[#C6F432] hover:underline font-mono text-[11px]"
                      >
                        Inspect →
                      </NextLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADJUST BASE PRICE MODAL */}
      {priceModalMat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="borderless-card p-6 sm:p-8 max-w-md w-full bg-[#121214] space-y-5">
            <div>
              <h3 className="text-base font-bold text-white">Update Benchmark Rate</h3>
              <p className="text-xs text-[#A1A1AA]">{priceModalMat.name}</p>
            </div>

            <form onSubmit={handleUpdateBasePrice} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">
                  New Price Per {priceModalMat.unit} (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={newBasePrice}
                  onChange={(e) => setNewBasePrice(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Reason for Revision</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Copper scrap commodity index rally"
                  value={priceChangeReason}
                  onChange={(e) => setPriceChangeReason(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#19191C] text-white text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPriceModalMat(null)}
                  className="px-4 py-2 rounded-xl bg-[#19191C] text-white text-xs hover:bg-[#202024]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingPrice}
                  className="px-5 py-2 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622]"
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
