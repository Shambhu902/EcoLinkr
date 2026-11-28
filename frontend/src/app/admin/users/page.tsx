'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
import {
  Users,
  Search,
  ShieldCheck,
  ShieldAlert,
  ArrowLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { PageLoader, Spinner } from '@/components/ui/Spinner';

export default function AdminUsersPage() {
  const { user, isAuthenticated, isLoading, isAdmin } = useAuth();
  const router = useRouter();

  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login?redirect=/admin/users');
      return;
    }
    if (user && user.role === 'ADMIN') {
      loadUsers();
    }
  }, [user, isAuthenticated, isLoading, roleFilter]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res: any = await authApi.getUsers({
        role: roleFilter || undefined,
        search: search || undefined,
      });
      setUsers(res.users || []);
    } catch (err: any) {
      console.error('Failed to load users:', err);
      toast.error(err.message || 'Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    if (!confirm(`Are you sure you want to mark this account as ${newStatus}?`)) return;

    setActionLoading(userId);
    try {
      await authApi.updateUserStatus(userId, {
        accountStatus: newStatus,
        reason: `Administrative status update to ${newStatus}`,
      });
      toast.success(newStatus === 'ACTIVE' ? 'Account reactivated.' : 'Account suspended.');
      await loadUsers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update account status.');
    } finally {
      setActionLoading(null);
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
            PARTICIPANT DIRECTORY
          </h1>
          <p className="text-xs text-[#4B5563] mt-1 font-sans">
            Inspect and govern registered collectors, verified recyclers, and staff permissions.
          </p>
        </div>

        <NextLink
          href="/dashboard/admin"
          className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
        </NextLink>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
            placeholder="Search by name, email, or company..."
            className="input-field w-full pl-10 pr-4 py-2 text-xs font-mono"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {['', 'COLLECTOR', 'RECYCLER', 'ADMIN'].map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all border ${
                roleFilter === role
                  ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
                  : 'bg-[#EFEDE6] text-[#4B5563] hover:text-[#1F2933] border-[#FFFFFF]'
              }`}
            >
              {role || 'ALL ROLES'}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-x-auto bg-[#EFEDE6] border border-[#FFFFFF]">
        {loading ? (
          <PageLoader label="Loading directory..." />
        ) : users.length === 0 ? (
          <div className="text-center py-12 text-xs font-mono text-[#6B7280]">
            No users found matching search criteria.
          </div>
        ) : (
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-[#F7F5F0] text-[#6B7280] uppercase font-mono text-[10px] border-b border-[#FFFFFF]">
              <tr>
                <th className="px-5 py-3">Name / Entity</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Verification</th>
                <th className="px-5 py-3">Account Status</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FFFFFF]">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-[#FFFFFF]/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-[#1F2933] font-mono">{u.name}</div>
                    {u.companyName && (
                      <div className="text-[10px] text-[#4B5563] font-mono">{u.companyName}</div>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-[#4B5563] font-mono">{u.email}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2 py-0.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[10px] font-mono text-[#2E7D32] uppercase">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono uppercase border ${
                        u.verificationStatus === 'VERIFIED'
                          ? 'border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF]'
                          : u.verificationStatus === 'PENDING'
                          ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                          : 'border-red-500/40 text-red-400 bg-red-950/20'
                      }`}
                    >
                      {u.verificationStatus || 'VERIFIED'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono uppercase border ${
                        u.accountStatus === 'SUSPENDED'
                          ? 'border-red-500/40 text-red-400 bg-red-950/20'
                          : 'border-[#2E7D32]/40 text-[#2E7D32] bg-[#FFFFFF]'
                      }`}
                    >
                      {u.accountStatus || 'ACTIVE'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[#6B7280] font-mono text-[11px]">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active'}
                  </td>
                  <td className="px-5 py-3.5">
                    {u.role !== 'ADMIN' && (
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(u._id, u.accountStatus || 'ACTIVE')}
                        disabled={actionLoading === u._id}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-colors border disabled:opacity-60 disabled:cursor-not-allowed ${
                          u.accountStatus === 'SUSPENDED'
                            ? 'border-[#2E7D32]/50 text-[#2E7D32] hover:bg-[#2E7D32]/10'
                            : 'border-red-500/50 text-red-400 hover:bg-red-950/30'
                        }`}
                      >
                        {actionLoading === u._id && <Spinner className="w-3 h-3" />}
                        {u.accountStatus === 'SUSPENDED' ? 'Activate' : 'Suspend'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}