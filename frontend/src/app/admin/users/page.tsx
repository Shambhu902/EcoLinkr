'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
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
          <h1 className="text-3xl font-black text-white">Platform User Directory</h1>
          <p className="text-sm text-[#A1A1AA]">
            Inspect registered collectors, recycling organizations, and staff roles.
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
            placeholder="Search by name, email, or company..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#121214] text-white text-xs focus:ring-1 focus:ring-[#C6F432]"
          />
        </div>

        <div className="flex items-center gap-2">
          {['', 'COLLECTOR', 'RECYCLER', 'ADMIN'].map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-colors ${
                roleFilter === role
                  ? 'bg-[#C6F432] text-[#0B0B0C] font-semibold'
                  : 'bg-[#121214] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {role || 'ALL ROLES'}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="borderless-card p-6 space-y-4">
        {loading ? (
          <div className="text-center py-8 text-sm text-[#A1A1AA]">Loading directory...</div>
        ) : users.length === 0 ? (
          <div className="text-center py-8 text-sm text-[#A1A1AA]">No users found matching search criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#19191C] text-[#A1A1AA]">
                  <th className="pb-3 font-medium">Name / Company</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Verification</th>
                  <th className="pb-3 font-medium">Account Status</th>
                  <th className="pb-3 font-medium">Joined</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19191C]">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-[#19191C]/50 transition-colors">
                    <td className="py-3 text-white">
                      <div>{u.name}</div>
                      {u.companyName && (
                        <div className="text-[10px] text-[#A1A1AA]">{u.companyName}</div>
                      )}
                    </td>
                    <td className="py-3 text-[#A1A1AA]">{u.email}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded bg-[#19191C] text-[10px] font-bold">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.verificationStatus === 'VERIFIED'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : u.verificationStatus === 'PENDING'
                            ? 'bg-amber-500/10 text-amber-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}
                      >
                        {u.verificationStatus || 'VERIFIED'}
                      </span>
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.accountStatus === 'SUSPENDED'
                            ? 'bg-red-500/10 text-red-400'
                            : 'bg-emerald-500/10 text-emerald-400'
                        }`}
                      >
                        {u.accountStatus || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="py-3 text-[#A1A1AA]">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="py-3">
                      {u.role !== 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u._id, u.accountStatus || 'ACTIVE')}
                          disabled={actionLoading === u._id}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-colors ${
                            u.accountStatus === 'SUSPENDED'
                              ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                              : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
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
          </div>
        )}
      </div>
    </div>
  );
}
