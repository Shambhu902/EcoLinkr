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
    } catch (err) {
      console.error('Failed to load users:', err);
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
      await loadUsers();
    } catch (err: any) {
      alert(err.message || 'Status update failed');
    } finally {
      setActionLoading(null);
    }
  };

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
            PARTICIPANT DIRECTORY
          </h1>
          <p className="text-xs text-[#A2AAA0] mt-1 font-sans">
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
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737C73]" />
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
                  ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
                  : 'bg-[#191D19] text-[#A2AAA0] hover:text-[#F4F6F1] border-[#202620]'
              }`}
            >
              {role || 'ALL ROLES'}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-x-auto bg-[#191D19] border border-[#202620]">
        {loading ? (
          <div className="text-center py-12 text-xs font-mono text-[#A2AAA0] tracking-wider uppercase">
            Loading directory...
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12 text-xs font-mono text-[#737C73]">
            No users found matching search criteria.
          </div>
        ) : (
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-[#111311] text-[#737C73] uppercase font-mono text-[10px] border-b border-[#202620]">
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
            <tbody className="divide-y divide-[#202620]">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-[#202620]/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-[#F4F6F1] font-mono">{u.name}</div>
                    {u.companyName && (
                      <div className="text-[10px] text-[#A2AAA0] font-mono">{u.companyName}</div>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-[#A2AAA0] font-mono">{u.email}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2 py-0.5 bg-[#111311] border border-[#202620] text-[10px] font-mono text-[#39FF14] uppercase">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono uppercase border ${
                        u.verificationStatus === 'VERIFIED'
                          ? 'border-[#39FF14]/40 text-[#39FF14] bg-[#202620]'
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
                          : 'border-[#39FF14]/40 text-[#39FF14] bg-[#202620]'
                      }`}
                    >
                      {u.accountStatus || 'ACTIVE'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[#737C73] font-mono text-[11px]">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active'}
                  </td>
                  <td className="px-5 py-3.5">
                    {u.role !== 'ADMIN' && (
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(u._id, u.accountStatus || 'ACTIVE')}
                        disabled={actionLoading === u._id}
                        className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-colors border ${
                          u.accountStatus === 'SUSPENDED'
                            ? 'border-[#39FF14]/50 text-[#39FF14] hover:bg-[#39FF14]/10'
                            : 'border-red-500/50 text-red-400 hover:bg-red-950/30'
                        }`}
                      >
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